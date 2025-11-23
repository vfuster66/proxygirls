<?php

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');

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
$allowed_origins = ['https://www.proxygirls.fr', 'https://proxygirls.fr', 'http://localhost', 'http://127.0.0.1'];
$origin = $_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '';

$origin_valid = false;
if (!empty($origin)) {
    foreach ($allowed_origins as $allowed) {
        if (strpos($origin, $allowed) === 0) {
            $origin_valid = true;
            break;
        }
    }
}

// Si l'origine n'est pas valide, vérifier le Referer
if (!$origin_valid && !empty($_SERVER['HTTP_REFERER'])) {
    $referer = parse_url($_SERVER['HTTP_REFERER'], PHP_URL_HOST);
    foreach ($allowed_origins as $allowed) {
        $allowed_host = parse_url($allowed, PHP_URL_HOST) ?? $allowed;
        if ($referer === $allowed_host || strpos($referer, $allowed_host) !== false) {
            $origin_valid = true;
            break;
        }
    }
}

// En développement local, autoriser sans vérification stricte
if (!$origin_valid && (strpos($_SERVER['HTTP_HOST'] ?? '', 'localhost') !== false || strpos($_SERVER['HTTP_HOST'] ?? '', '127.0.0.1') !== false)) {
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

// Configuration
$to = 'contact@proxygirls.fr';
$from = 'contact@proxygirls.fr';
$subject_prefix = '[ProxyGirl\'s] Contact depuis le site';

function cleanInput($data)
{
    $data = trim($data);
    $data = stripslashes($data);
    $data = preg_replace("/[\r\n]+/", '', $data);
    $data = htmlspecialchars($data, ENT_QUOTES, 'UTF-8');
    return $data;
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
}

if (empty($firstname)) {
    $errors['firstname'] = 'Le prénom est obligatoire.';
}

if (empty($email)) {
    $errors['email'] = 'L\'email est obligatoire.';
} elseif (!isValidEmail($email)) {
    $errors['email'] = 'L\'email n\'est pas valide.';
} elseif (cleanEmailForHeader($email) === false) {
    $errors['email'] = 'L\'adresse email n\'est pas valide.';
}

if (empty($message)) {
    $errors['message'] = 'Le message est obligatoire.';
} elseif (strlen($message) < 10) {
    $errors['message'] = 'Le message doit contenir au moins 10 caractères.';
}

// Protection contre les messages trop longs
if (strlen($message) > 5000) {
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

// Vérifier le token CSRF
$csrf_token = $_POST['csrf_token'] ?? '';
if (empty($csrf_token) || !hash_equals($_SESSION['csrf_token'], $csrf_token)) {
    // Logger la tentative de CSRF
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    error_log(sprintf(
        '[SECURITY] Tentative CSRF bloquée - IP: %s - Time: %s',
        $ip,
        date('Y-m-d H:i:s')
    ));

    http_response_code(403);
    echo json_encode([
        'success' => false,
        'error' => 'Token de sécurité invalide. Veuillez recharger la page et réessayer.'
    ]);
    exit;
}

$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$ipKey = 'submission_' . md5($ip);
$sessionKey = 'last_submission';

$lastSubmissionIP = isset($_SESSION[$ipKey]) ? $_SESSION[$ipKey] : 0;
$lastSubmissionSession = isset($_SESSION[$sessionKey]) ? $_SESSION[$sessionKey] : 0;
$timeSinceLastSubmissionIP = time() - $lastSubmissionIP;
$timeSinceLastSubmissionSession = time() - $lastSubmissionSession;

if ($timeSinceLastSubmissionIP < 30 || $timeSinceLastSubmissionSession < 30) {
    http_response_code(429);
    echo json_encode([
        'success' => false,
        'error' => 'Veuillez attendre quelques instants avant de renvoyer un message.'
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
        'errors' => ['email' => 'L\'adresse email n\'est pas valide.']
    ]);
    exit;
}

$subject = $subject_prefix . ' - ' . $safeFirstname . ' ' . $safeName;

$email_body = "Nouveau message depuis le formulaire de contact du site ProxyGirl's\n\n";
$email_body .= "---\n";
$email_body .= "Nom : " . $safeName . "\n";
$email_body .= "Prénom : " . $safeFirstname . "\n";
$email_body .= "Email : " . $safeEmail . "\n";
$email_body .= "---\n\n";
$email_body .= "Message :\n\n";
$email_body .= $message . "\n";
$email_body .= "---\n\n";
$email_body .= "Date : " . date('d/m/Y à H:i:s') . "\n";
$email_body .= "IP : " . $ip . "\n";

$headers = "From: " . $from . "\r\n";
$headers .= "Reply-To: " . $safeEmail . "\r\n";
$headers .= "X-Mailer: PHP/" . phpversion() . "\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
$headers .= "Content-Transfer-Encoding: 8bit\r\n";

// Envoi de l'email
$mail_sent = @mail($to, $subject, $email_body, $headers);

if ($mail_sent) {
    $_SESSION[$ipKey] = time();
    $_SESSION[$sessionKey] = time();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Votre message a été envoyé avec succès ! Nous vous répondrons dans les plus brefs délais.'
    ]);
} else {
    // Logger l'erreur avec plus de détails
    $error_details = error_get_last();
    $log_message = sprintf(
        '[CONTACT_FORM_ERROR] Erreur envoi email - IP: %s - Email: %s - Time: %s - Error: %s',
        $ip,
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
        'error' => 'Une erreur est survenue lors de l\'envoi du message. Veuillez réessayer plus tard ou nous contacter directement à contact@proxygirls.fr'
    ]);
}
