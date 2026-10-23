<?php

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');

header("Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none';");

header('Referrer-Policy: strict-origin-when-cross-origin');

header('Permissions-Policy: geolocation=(), microphone=(), camera=()');

if (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on') {
    header('Strict-Transport-Security: max-age=31536000; includeSubDomains; preload');
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Méthode non autorisée'
    ]);
    exit;
}

// Vérification de l'origine (CSRF protection)
$allowed_origins = ['https://www.proxygirls.fr', 'https://proxygirls.fr'];

// Les origines locales ne sont acceptées qu'avec le serveur intégré de PHP (php -S),
// jamais en production : PHP_SAPI ne dépend pas du client.
$is_local_server = PHP_SAPI === 'cli-server';
if ($is_local_server) {
    $allowed_origins[] = 'http://localhost';
    $allowed_origins[] = 'http://127.0.0.1';
}

// Comparaison exacte du schéma et du nom de domaine (pas de préfixe)
$origin = $_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '';
$origin_parts = parse_url($origin);

$origin_valid = false;
if (is_array($origin_parts) && isset($origin_parts['scheme'], $origin_parts['host'])) {
    $origin_valid = in_array(strtolower($origin_parts['scheme'] . '://' . $origin_parts['host']), $allowed_origins, true);
} elseif ($origin === '' && $is_local_server) {
    // En développement local, autoriser un appel sans Origin ni Referer
    $origin_valid = true;
}

if (!$origin_valid) {
    http_response_code(403);
    echo json_encode([
        'success' => false,
        'error' => 'Origine non autorisée'
    ]);
    exit;
}

// Un champ envoyé sous forme de tableau (name[]=x) ou autre valeur non textuelle : jamais envoyé par le
// formulaire, refusé avant toute lecture des champs (sinon trim() et stripslashes() lèvent une TypeError).
// Tout nouveau champ lu dans $_POST doit figurer dans cette liste.
foreach (['name', 'firstname', 'email', 'message', 'website'] as $champ) {
    if (isset($_POST[$champ]) && !is_string($_POST[$champ])) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error' => 'Les données envoyées ne sont pas valides.'
        ]);
        exit;
    }
}

// Configuration
$to = 'contact@proxygirls.fr';
$from = 'contact@proxygirls.fr';
$subject_prefix = '[ProxyGirl\'s] Contact depuis le site';

// Valeur telle que saisie (sans échappement HTML) : sert aussi à compter les caractères
function cleanInputBrut($data)
{
    $data = trim($data);
    $data = stripslashes($data);
    $data = preg_replace("/[\r\n]+/", '', $data);
    return $data;
}

function cleanInput($data)
{
    return htmlspecialchars(cleanInputBrut($data), ENT_QUOTES, 'UTF-8');
}

// Longueur en caractères (UTF-8), comme la voit la visiteuse. mb_strlen si l'extension mbstring
// existe ; sinon repli sur preg_match_all, puis strlen si le texte n'est pas de l'UTF-8 valide.
function longueur_caracteres($texte)
{
    if (function_exists('mb_strlen')) {
        return mb_strlen($texte, 'UTF-8');
    }
    $nombre = preg_match_all('/./us', $texte);
    return $nombre === false ? strlen($texte) : $nombre;
}

// Le navigateur envoie les sauts de ligne d'un champ multiligne sur 2 caractères (\r\n) alors qu'il
// en compte 1 : on compte comme lui, sans changer le texte envoyé par mail.
function longueur_message($texte)
{
    return longueur_caracteres(str_replace("\r\n", "\n", $texte));
}

function cleanEmailForHeader($email)
{
    $email = trim($email);
    $email = preg_replace("/[\r\n]+/", '', $email);
    $email = filter_var($email, FILTER_SANITIZE_EMAIL);
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return false;
    }
    return $email;
}

// Fonction de validation d'email
function isValidEmail($email)
{
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

$name = isset($_POST['name']) ? cleanInput($_POST['name']) : '';
$firstname = isset($_POST['firstname']) ? cleanInput($_POST['firstname']) : '';
// Longueur de la valeur saisie, avant l'échappement HTML (« D'Arc » compte 5 caractères, pas 10)
$nameLength = isset($_POST['name']) ? longueur_caracteres(cleanInputBrut($_POST['name'])) : 0;
$firstnameLength = isset($_POST['firstname']) ? longueur_caracteres(cleanInputBrut($_POST['firstname'])) : 0;
$emailRaw = isset($_POST['email']) ? $_POST['email'] : '';
$messageRaw = isset($_POST['message']) ? $_POST['message'] : '';
$honeypot = isset($_POST['website']) ? $_POST['website'] : '';

$email = trim(stripslashes($emailRaw));
$message = trim(stripslashes($messageRaw));
if (strlen($message) > 0) {
    $message = preg_replace("/[\r\n]{3,}/", "\n\n", $message);
}

// Protection anti-spam : si le champ honeypot est rempli, c'est un bot
if (!empty($honeypot)) {
    // Logger silencieusement mais ne pas envoyer
    http_response_code(200);
    echo json_encode([
        'success' => true, // On retourne true pour ne pas alerter les bots
        'message' => 'Message envoyé avec succès'
    ]);
    exit;
}

// Validation des champs obligatoires
$errors = [];

if (empty($name)) {
    $errors['name'] = 'Le nom est obligatoire.';
} elseif ($nameLength > 100) {
    $errors['name'] = 'Le nom est trop long (maximum 100 caractères).';
}

if (empty($firstname)) {
    $errors['firstname'] = 'Le prénom est obligatoire.';
} elseif ($firstnameLength > 100) {
    $errors['firstname'] = 'Le prénom est trop long (maximum 100 caractères).';
}

if (empty($email)) {
    $errors['email'] = 'L’adresse e-mail est obligatoire.';
} elseif (!isValidEmail($email) || cleanEmailForHeader($email) === false) {
    $errors['email'] = 'L’adresse e-mail n’est pas valide.';
}

if (empty($message)) {
    $errors['message'] = 'Le message est obligatoire.';
} elseif (longueur_message($message) < 10) {
    $errors['message'] = 'Le message doit contenir au moins 10 caractères.';
}

// Protection contre les messages trop longs
if (longueur_message($message) > 5000) {
    $errors['message'] = 'Le message est trop long (maximum 5000 caractères).';
}

// Configuration de la session avec sécurité renforcée
if (session_status() === PHP_SESSION_NONE) {
    // Configuration des cookies de session
    ini_set('session.cookie_httponly', '1');
    ini_set('session.cookie_samesite', 'Lax');

    // Utiliser Secure uniquement en HTTPS
    if (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on') {
        ini_set('session.cookie_secure', '1');
    }

    // Protection contre la fixation de session
    ini_set('session.use_strict_mode', '1');

    session_start();

    // Régénérer l'ID de session périodiquement pour plus de sécurité
    if (!isset($_SESSION['created'])) {
        $_SESSION['created'] = time();
    } else if (time() - $_SESSION['created'] > 1800) {
        // Régénérer toutes les 30 minutes
        session_regenerate_id(true);
        $_SESSION['created'] = time();
    }
}

// Générer un token CSRF si non présent
if (!isset($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

// Dossier de stockage de la limite d'envois et des journaux ; les adresses IP n'y figurent jamais en clair
require_once __DIR__ . '/ratelimit.php';
$ratelimit_dir = __DIR__ . '/logs';
if ($is_local_server && getenv('PROXYGIRLS_LOGS_DIR')) {
    // Uniquement avec le serveur intégré de PHP : permet aux tests d'utiliser un dossier à part
    $ratelimit_dir = getenv('PROXYGIRLS_LOGS_DIR');
}
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';

// Vérifier le token CSRF
$csrf_token = $_POST['csrf_token'] ?? '';
if (!is_string($csrf_token) || empty($csrf_token) || !hash_equals($_SESSION['csrf_token'], $csrf_token)) {
    // Logger la tentative de CSRF
    error_log(sprintf(
        '[SECURITY] Tentative CSRF bloquée - Empreinte: %s - Time: %s',
        ratelimit_empreinte_courte($ratelimit_dir, $ip),
        date('Y-m-d H:i:s')
    ));

    http_response_code(403);
    echo json_encode([
        'success' => false,
        'error' => 'Ta session a expiré. Recharge la page et réessaie.'
    ]);
    exit;
}

$sessionKey = 'last_submission';

$lastSubmissionSession = isset($_SESSION[$sessionKey]) ? $_SESSION[$sessionKey] : 0;
$timeSinceLastSubmissionSession = time() - $lastSubmissionSession;

if ($timeSinceLastSubmissionSession < 30) {
    http_response_code(429);
    echo json_encode([
        'success' => false,
        'error' => 'Attends quelques instants avant de renvoyer un message.'
    ]);
    exit;
}

// Si des erreurs, les retourner
if (!empty($errors)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'errors' => $errors
    ]);
    exit;
}

$safeEmail = cleanEmailForHeader($email);
$safeName = cleanInput($name);
$safeFirstname = cleanInput($firstname);
if ($safeEmail === false) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'errors' => ['email' => 'L’adresse e-mail n’est pas valide.']
    ]);
    exit;
}

// Limite d'envois par adresse IP (5 par heure), stockée côté serveur
$ratelimit = ratelimit_verifier($ratelimit_dir, $ip);
if (!$ratelimit['autorise']) {
    http_response_code(429);
    header('Retry-After: ' . $ratelimit['attente']);
    // Même délai que Retry-After, arrondi à la minute supérieure
    $minutes = (int) ceil($ratelimit['attente'] / 60);
    echo json_encode([
        'success' => false,
        'error' => 'Trop de messages ont été envoyés depuis ta connexion. Tu pourras réessayer dans '
            . $minutes . ($minutes > 1 ? ' minutes' : ' minute')
            . ', ou nous écrire directement à contact@proxygirls.fr.'
    ]);
    exit;
}

$subject = $subject_prefix . ' - ' . $safeFirstname . ' ' . $safeName;

// Version texte brut (fallback)
$email_body_text = "Nouveau message depuis le formulaire de contact du site ProxyGirl's\n\n";
$email_body_text .= "---\n";
$email_body_text .= "Nom : " . $safeName . "\n";
$email_body_text .= "Prénom : " . $safeFirstname . "\n";
$email_body_text .= "Email : " . $safeEmail . "\n";
$email_body_text .= "---\n\n";
$email_body_text .= "Message :\n\n";
$email_body_text .= $message . "\n";
$email_body_text .= "---\n\n";
$email_body_text .= "Date : " . date('d/m/Y à H:i:s') . "\n";

// Version HTML avec design professionnel
$message_html = nl2br(htmlspecialchars($message, ENT_QUOTES, 'UTF-8'));
$date_formatted = date('d/m/Y à H:i:s');

$email_body_html = '<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Nouveau message de contact</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, \'Segoe UI\', Roboto, \'Helvetica Neue\', Arial, sans-serif; background-color: #f5f7fa; line-height: 1.6;">
    <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f5f7fa; padding: 20px 0;">
        <tr>
            <td align="center" style="padding: 20px 0;">
                <table role="presentation" style="width: 100%; max-width: 600px; background-color: #ffffff; border-radius: 16px; box-shadow: 0 8px 24px rgba(121, 149, 174, 0.15); overflow: hidden;">
                    <!-- En-tête avec gradient -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #7995ae 0%, #9dc5de 50%, #ff00e6 100%); padding: 40px 30px; text-align: center;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700; text-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);">
                                ProxyGirl\'s
                            </h1>
                            <p style="margin: 10px 0 0 0; color: #ffffff; font-size: 16px; opacity: 0.95;">
                                Nouveau message de contact
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Contenu principal -->
                    <tr>
                        <td style="padding: 40px 30px;">
                            <p style="margin: 0 0 20px 0; color: #232e54; font-size: 16px;">
                                Vous avez reçu un nouveau message depuis le formulaire de contact du site ProxyGirl\'s.
                            </p>
                            
                            <!-- Informations du contact -->
                            <div style="background-color: #f8f9fa; border-left: 4px solid #7995ae; padding: 20px; border-radius: 8px; margin: 30px 0;">
                                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                                    <tr>
                                        <td style="padding: 8px 0; color: #514b69; font-size: 14px; font-weight: 600; width: 100px;">
                                            Nom :
                                        </td>
                                        <td style="padding: 8px 0; color: #232e54; font-size: 14px;">
                                            ' . htmlspecialchars($safeName, ENT_QUOTES, 'UTF-8') . '
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 8px 0; color: #514b69; font-size: 14px; font-weight: 600;">
                                            Prénom :
                                        </td>
                                        <td style="padding: 8px 0; color: #232e54; font-size: 14px;">
                                            ' . htmlspecialchars($safeFirstname, ENT_QUOTES, 'UTF-8') . '
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 8px 0; color: #514b69; font-size: 14px; font-weight: 600;">
                                            Email :
                                        </td>
                                        <td style="padding: 8px 0;">
                                            <a href="mailto:' . htmlspecialchars($safeEmail, ENT_QUOTES, 'UTF-8') . '" style="color: #7995ae; text-decoration: none; font-size: 14px;">
                                                ' . htmlspecialchars($safeEmail, ENT_QUOTES, 'UTF-8') . '
                                            </a>
                                        </td>
                                    </tr>
                                </table>
                            </div>
                            
                            <!-- Message -->
                            <div style="margin: 30px 0;">
                                <h2 style="margin: 0 0 15px 0; color: #232e54; font-size: 20px; font-weight: 600; border-bottom: 2px solid #7995ae; padding-bottom: 10px;">
                                    Message
                                </h2>
                                <div style="background-color: #ffffff; border: 1px solid #e8ecf1; border-radius: 8px; padding: 20px; color: #232e54; font-size: 15px; line-height: 1.8;">
                                    ' . $message_html . '
                                </div>
                            </div>
                            
                            <!-- Informations techniques -->
                            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e8ecf1;">
                                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                                    <tr>
                                        <td style="padding: 5px 0; color: #514b69; font-size: 12px;">
                                            <strong>Date :</strong> ' . htmlspecialchars($date_formatted, ENT_QUOTES, 'UTF-8') . '
                                        </td>
                                    </tr>
                                </table>
                            </div>
                            
                            <!-- Bouton de réponse -->
                            <div style="margin-top: 30px; text-align: center;">
                                <a href="mailto:' . htmlspecialchars($safeEmail, ENT_QUOTES, 'UTF-8') . '?subject=Re: ' . rawurlencode($subject) . '" style="display: inline-block; background: linear-gradient(135deg, #7995ae 0%, #9dc5de 50%, #ff00e6 100%); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 15px; box-shadow: 0 4px 12px rgba(121, 149, 174, 0.3);">
                                    Répondre à ' . htmlspecialchars($safeFirstname, ENT_QUOTES, 'UTF-8') . '
                                </a>
                            </div>
                        </td>
                    </tr>
                    
                    <!-- Pied de page -->
                    <tr>
                        <td style="background-color: #232e54; padding: 25px 30px; text-align: center;">
                            <p style="margin: 0; color: #ffffff; font-size: 13px; opacity: 0.9;">
                                Ce message a été envoyé depuis le formulaire de contact de <strong>ProxyGirl\'s</strong>
                            </p>
                            <p style="margin: 10px 0 0 0; color: #ffffff; font-size: 12px; opacity: 0.7;">
                                <a href="https://www.proxygirls.fr" style="color: #9dc5de; text-decoration: none;">www.proxygirls.fr</a>
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>';

// Créer un boundary unique pour le multipart
// Imprévisible, et absente du contenu du message (donc non injectable)
do {
    $boundary = 'pg_' . bin2hex(random_bytes(16));
} while (strpos($email_body_text, $boundary) !== false || strpos($email_body_html, $boundary) !== false);

// Corps de l'email en multipart/alternative
$email_body = "--" . $boundary . "\r\n";
$email_body .= "Content-Type: text/plain; charset=UTF-8\r\n";
$email_body .= "Content-Transfer-Encoding: 8bit\r\n\r\n";
$email_body .= $email_body_text . "\r\n\r\n";
$email_body .= "--" . $boundary . "\r\n";
$email_body .= "Content-Type: text/html; charset=UTF-8\r\n";
$email_body .= "Content-Transfer-Encoding: 8bit\r\n\r\n";
$email_body .= $email_body_html . "\r\n\r\n";
$email_body .= "--" . $boundary . "--";

$headers = "From: " . $from . "\r\n";
$headers .= "Reply-To: " . $safeEmail . "\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: multipart/alternative; boundary=\"" . $boundary . "\"\r\n";

// Envoi de l'email
$mail_sent = @mail($to, $subject, $email_body, $headers);

if ($mail_sent) {
    $_SESSION[$sessionKey] = time();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => "Ton message a été envoyé avec succès\u{00A0}! Nous te répondrons dans les plus brefs délais."
    ]);
} else {
    // Logger l'erreur avec plus de détails
    $error_details = error_get_last();
    $log_message = sprintf(
        '[CONTACT_FORM_ERROR] Erreur envoi email - Empreinte: %s - Email: %s - Time: %s - Error: %s',
        ratelimit_empreinte_courte($ratelimit_dir, $ip),
        $safeEmail ?? 'unknown',
        date('Y-m-d H:i:s'),
        $error_details['message'] ?? 'Unknown error'
    );
    error_log($log_message);

    // Optionnel : écrire dans un fichier de log dédié si possible
    // IMPORTANT: En production, déplacer le dossier logs hors de la racine web
    // Exemple: /var/log/proxygirls/contact_errors.log
    $log_file = __DIR__ . '/logs/contact_errors.log';
    $log_dir = __DIR__ . '/logs';

    // Créer le dossier avec permissions restrictives
    if (!is_dir($log_dir)) {
        @mkdir($log_dir, 0700, true); // 0700 = rwx------ (propriétaire uniquement)
    }

    // Écrire le log si le dossier existe et est accessible
    if (is_dir($log_dir) && is_writable($log_dir)) {
        // S'assurer que le fichier a les bonnes permissions
        if (file_exists($log_file)) {
            @chmod($log_file, 0600); // 0600 = rw------- (propriétaire uniquement)
        }
        @file_put_contents($log_file, $log_message . PHP_EOL, FILE_APPEND | LOCK_EX);
        // Réappliquer les permissions après écriture
        @chmod($log_file, 0600);
    }

    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Une erreur est survenue lors de l’envoi du message. Réessaie plus tard ou écris-nous directement à contact@proxygirls.fr.'
    ]);
}
