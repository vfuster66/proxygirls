<?php

/**
 * Script de traitement du formulaire de contact
 * ProxyGirl's - contact@proxygirls.fr
 */

// Headers de sécurité
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');

// Autoriser seulement les requêtes POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Méthode non autorisée'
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

session_start();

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
    // Logger l'erreur (en production, utiliser un vrai système de logs)
    error_log('Erreur envoi email formulaire contact : ' . error_get_last()['message']);

    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Une erreur est survenue lors de l\'envoi du message. Veuillez réessayer plus tard ou nous contacter directement à contact@proxygirls.fr'
    ]);
}
