<?php

// Tests unitaires de ratelimit.php : php tests/limite/ratelimit.test.php
require __DIR__ . '/../../ratelimit.php';

$echecs = 0;
function verifier(string $nom, bool $ok): void
{
    global $echecs;
    echo ($ok ? '✅ ' : '❌ ') . $nom . PHP_EOL;
    if (!$ok) {
        $echecs++;
    }
}

function dossier_neuf(): string
{
    $d = sys_get_temp_dir() . '/proxygirls-limite-' . bin2hex(random_bytes(4));
    mkdir($d, 0700);
    return $d;
}

// error_log vers un fichier pour pouvoir le relire
$journal = sys_get_temp_dir() . '/proxygirls-limite-journal-' . bin2hex(random_bytes(4));
ini_set('error_log', $journal);
$t = 1_000_000;

// IPv4 : 5 envois autorisés, le 6e refusé, une autre adresse non touchée
$d = dossier_neuf();
$r = [];
for ($i = 0; $i < 6; $i++) {
    $r[] = ratelimit_verifier($d, '203.0.113.7', $t + $i)['autorise'];
}
verifier('IPv4 : 5 envois autorisés, le 6e refusé', $r === [true, true, true, true, true, false]);
verifier('IPv4 : une autre adresse n’est pas touchée', ratelimit_verifier($d, '203.0.113.8', $t + 10)['autorise']);

// Fenêtre d’une heure : le délai annoncé est exact, puis l’envoi repasse
$refus = ratelimit_verifier($d, '203.0.113.7', $t + 100);
verifier('Délai annoncé = fin de la fenêtre du plus ancien envoi', !$refus['autorise'] && $refus['attente'] === 3600 - 100);
verifier('Après 1 heure, l’envoi est de nouveau autorisé', ratelimit_verifier($d, '203.0.113.7', $t + 3600 + 1)['autorise']);

// IPv6 : même /64 = même quota ; /64 différent = quota séparé
$d = dossier_neuf();
$r = [];
for ($i = 0; $i < 6; $i++) {
    $r[] = ratelimit_verifier($d, '2001:db8:aaaa:bbbb:' . dechex($i + 1) . '::' . dechex($i + 1), $t)['autorise'];
}
verifier('IPv6 : six adresses du même /64 partagent le quota', $r === [true, true, true, true, true, false]);
verifier('IPv6 : un autre /64 ne partage pas le quota', ratelimit_verifier($d, '2001:db8:aaaa:cccc::1', $t)['autorise']);
$d = dossier_neuf();
$r = [];
for ($i = 0; $i < 6; $i++) {
    $r[] = ratelimit_verifier($d, '2001:db8:aaaa:' . dechex($i + 1) . '::1', $t)['autorise'];
}
verifier('IPv6 : six /64 différents ont chacun leur quota', $r === [true, true, true, true, true, true]);

// IPv4 présentée en IPv6
$d = dossier_neuf();
for ($i = 0; $i < 5; $i++) {
    ratelimit_verifier($d, '198.51.100.9', $t);
}
verifier('::ffff:a.b.c.d compte comme l’IPv4', !ratelimit_verifier($d, '::ffff:198.51.100.9', $t)['autorise']);

// Aucune adresse en clair dans les fichiers
$contenu = file_get_contents($d . '/ratelimit.json') . file_get_contents($d . '/.ratelimit_salt');
verifier('Aucune adresse IP en clair dans le stockage', strpos($contenu, '198.51.100.9') === false);
verifier('Fichiers en 0600', (fileperms($d . '/ratelimit.json') & 0777) === 0600 && (fileperms($d . '/.ratelimit_salt') & 0777) === 0600);

// Plafond de 10 000 empreintes : les plus anciennes sont supprimées et l’incident est journalisé
$d = dossier_neuf();
$sel = ratelimit_sel($d);
$donnees = [];
for ($i = 0; $i < 10000; $i++) {
    $donnees['e' . $i] = [$t + $i];
}
file_put_contents($d . '/ratelimit.json', json_encode($donnees));
$r = ratelimit_verifier($d, '203.0.113.50', $t + 10000, fenetre: 100000);
$apres = json_decode(file_get_contents($d . '/ratelimit.json'), true);
verifier('Plafond : le fichier revient à 10 000 empreintes', count($apres) === 10000);
verifier('Plafond : la plus ancienne est supprimée, la nouvelle conservée', !isset($apres['e0']) && isset($apres['e1']) && isset($apres[ratelimit_empreinte('203.0.113.50', $sel)]));
verifier('Plafond : une ligne écrite dans error_log', strpos((string) @file_get_contents($journal), 'Plafond de 10000') !== false);
verifier('Plafond : l’envoi reste autorisé', $r['autorise']);

// Sel vide, trop court ou valide
$d = dossier_neuf();
$sel = ratelimit_sel($d);
verifier('Sel : créé avec la longueur prévue', strlen($sel) === RATELIMIT_SEL_LONGUEUR);
verifier('Sel valide : conservé d’un appel à l’autre', ratelimit_sel($d) === $sel);
file_put_contents($journal, '');
file_put_contents($d . '/.ratelimit_salt', 'court');
$neuf = ratelimit_sel($d);
verifier('Sel trop court : régénéré à la longueur prévue', $neuf !== 'court' && strlen($neuf) === RATELIMIT_SEL_LONGUEUR);
verifier('Sel trop court : le fichier contient le nouveau sel', file_get_contents($d . '/.ratelimit_salt') === $neuf);
verifier('Sel trop court : une ligne écrite dans error_log', strpos((string) file_get_contents($journal), 'Sel trop court') !== false);
verifier('Sel régénéré : fichier en 0600', (fileperms($d . '/.ratelimit_salt') & 0777) === 0600);
file_put_contents($journal, '');
file_put_contents($d . '/.ratelimit_salt', '');
$neuf = ratelimit_sel($d);
verifier('Sel vide : régénéré à la longueur prévue', strlen($neuf) === RATELIMIT_SEL_LONGUEUR);
verifier('Sel vide : une ligne écrite dans error_log', strpos((string) file_get_contents($journal), 'Sel trop court') !== false);
verifier('Sel vide : envoi toujours limité normalement', ratelimit_verifier($d, '203.0.113.2', $t)['autorise']);

// Fichier illisible : le formulaire continue d’envoyer
$d = dossier_neuf();
file_put_contents($d . '/ratelimit.json', '{pas du json');
verifier('JSON corrompu : envoi autorisé', ratelimit_verifier($d, '203.0.113.1', $t)['autorise']);
verifier('JSON corrompu : fichier remis à zéro puis réécrit', is_array(json_decode(file_get_contents($d . '/ratelimit.json'), true)));
$d = dossier_neuf();
mkdir($d . '/ratelimit.json');
verifier('Fichier inutilisable (c’est un dossier) : envoi autorisé', ratelimit_verifier($d, '203.0.113.1', $t)['autorise']);
verifier('Adresse inconnue : envoi autorisé', ratelimit_verifier(dossier_neuf(), 'unknown', $t)['autorise']);

exit($echecs === 0 ? 0 : 1);
