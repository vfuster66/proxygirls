<?php

// Limite d’envois par adresse IP, partagée par toutes les visiteuses (contrairement à la session).
// Ce fichier ne contient que des fonctions : il n’affiche rien s’il est appelé directement.
//
// Les adresses ne sont jamais écrites en clair : seule leur empreinte (HMAC-SHA256 avec un sel
// secret) est conservée, avec les heures d’envoi, pendant la durée de la fenêtre (1 heure).
// IPv4 : adresse complète. IPv6 : préfixe /64 (un abonnement dispose en général d’un /64 entier).
// Le dossier de stockage doit être inaccessible depuis le web (logs/.htaccess).

const RATELIMIT_MAX = 5;
const RATELIMIT_FENETRE = 3600;
const RATELIMIT_PLAFOND = 10000;
const RATELIMIT_SEL_LONGUEUR = 64;

// Empreinte de l’adresse ; false si l’adresse n’est pas exploitable.
function ratelimit_empreinte(string $ip, string $sel)
{
    $binaire = @inet_pton($ip);
    if ($binaire === false) {
        return false;
    }
    if (strlen($binaire) === 16) {
        // ::ffff:a.b.c.d est une adresse IPv4 présentée en IPv6 : on la ramène à l’IPv4
        if (substr($binaire, 0, 12) === "\0\0\0\0\0\0\0\0\0\0\xff\xff") {
            $binaire = substr($binaire, 12);
        } else {
            $binaire = substr($binaire, 0, 8);
        }
    }
    return substr(hash_hmac('sha256', $binaire, $sel), 0, 32);
}

// Sel secret, créé au premier appel ; false s’il est impossible à lire ou à créer.
// S’il est vide ou plus court que prévu (fichier tronqué ou abîmé), il est régénéré : les quotas
// en cours repartent alors de zéro, et l’incident est écrit dans error_log.
function ratelimit_sel(string $dossier)
{
    $existait = is_file($dossier . '/.ratelimit_salt');
    $poignee = @fopen($dossier . '/.ratelimit_salt', 'c+');
    if ($poignee === false || !flock($poignee, LOCK_EX)) {
        if ($poignee !== false) {
            fclose($poignee);
        }
        return false;
    }
    // Le verrou évite que deux requêtes simultanées génèrent chacune un sel différent
    $sel = stream_get_contents($poignee);
    if (!is_string($sel) || strlen($sel) < RATELIMIT_SEL_LONGUEUR) {
        if ($existait) {
            error_log('[RATELIMIT] Sel trop court, régénéré : les quotas en cours sont remis à zéro');
        }
        $sel = bin2hex(random_bytes(RATELIMIT_SEL_LONGUEUR / 2));
        ftruncate($poignee, 0);
        rewind($poignee);
        fwrite($poignee, $sel);
        fflush($poignee);
        @chmod($dossier . '/.ratelimit_salt', 0600);
    }
    flock($poignee, LOCK_UN);
    fclose($poignee);
    return $sel;
}

// Empreinte courte (12 premiers caractères) pour les journaux, calculée comme la limite d’envois.
// Ne bloque jamais : si le sel ou l’adresse est inutilisable, renvoie « empreinte indisponible ».
function ratelimit_empreinte_courte(string $dossier, string $ip): string
{
    $indisponible = 'empreinte indisponible';
    if (!is_dir($dossier) && !@mkdir($dossier, 0700, true) && !is_dir($dossier)) {
        return $indisponible;
    }
    $sel = ratelimit_sel($dossier);
    $cle = $sel === false ? false : ratelimit_empreinte($ip, $sel);
    return $cle === false ? $indisponible : substr($cle, 0, 12);
}

// Enregistre l’envoi et renvoie ['autorise' => bool, 'attente' => secondes avant le prochain envoi].
// Si le fichier est inutilisable, l’envoi est autorisé (le formulaire doit continuer de fonctionner)
// et l’incident est écrit dans error_log.
function ratelimit_verifier(
    string $dossier,
    string $ip,
    ?int $maintenant = null,
    int $max = RATELIMIT_MAX,
    int $fenetre = RATELIMIT_FENETRE,
    int $plafond = RATELIMIT_PLAFOND
): array {
    $maintenant = $maintenant ?? time();
    $ouvert = ['autorise' => true, 'attente' => 0];

    if (!is_dir($dossier) && !@mkdir($dossier, 0700, true) && !is_dir($dossier)) {
        error_log('[RATELIMIT] Dossier inutilisable : ' . $dossier);
        return $ouvert;
    }
    $sel = ratelimit_sel($dossier);
    $cle = $sel === false ? false : ratelimit_empreinte($ip, $sel);
    if ($cle === false) {
        error_log('[RATELIMIT] Sel ou adresse inutilisable, limite non appliquée');
        return $ouvert;
    }

    $poignee = @fopen($dossier . '/ratelimit.json', 'c+');
    if ($poignee === false || !flock($poignee, LOCK_EX)) {
        error_log('[RATELIMIT] Impossible d’ouvrir ou de verrouiller ratelimit.json, limite non appliquée');
        if ($poignee !== false) {
            fclose($poignee);
        }
        return $ouvert;
    }

    $contenu = stream_get_contents($poignee);
    $donnees = $contenu === '' ? [] : json_decode($contenu, true);
    if (!is_array($donnees)) {
        error_log('[RATELIMIT] ratelimit.json illisible, remis à zéro');
        $donnees = [];
    }

    // Ne garder que les envois de la fenêtre en cours
    foreach ($donnees as $empreinte => $heures) {
        $heures = is_array($heures) ? array_values(array_filter($heures, fn($h) => is_int($h) && $h > $maintenant - $fenetre)) : [];
        if ($heures === []) {
            unset($donnees[$empreinte]);
        } else {
            $donnees[$empreinte] = $heures;
        }
    }

    $resultat = $ouvert;
    $heures = $donnees[$cle] ?? [];
    if (count($heures) >= $max) {
        $resultat = ['autorise' => false, 'attente' => max(1, min($heures) + $fenetre - $maintenant)];
    } else {
        $heures[] = $maintenant;
        $donnees[$cle] = $heures;
    }

    // Plafond de taille : on supprime les empreintes dont le dernier envoi est le plus ancien
    if (count($donnees) > $plafond) {
        uasort($donnees, fn($a, $b) => max($a) <=> max($b));
        $supprimees = count($donnees) - $plafond;
        $donnees = array_slice($donnees, $supprimees, null, true);
        error_log(sprintf('[RATELIMIT] Plafond de %d empreintes dépassé : %d plus anciennes supprimées', $plafond, $supprimees));
    }

    ftruncate($poignee, 0);
    rewind($poignee);
    fwrite($poignee, json_encode($donnees));
    fflush($poignee);
    flock($poignee, LOCK_UN);
    fclose($poignee);
    @chmod($dossier . '/ratelimit.json', 0600);

    return $resultat;
}
