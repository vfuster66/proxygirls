<?php

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');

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
        'error' => 'Origine non autorisée'
    ]);
    exit;
}

// Configuration de la session avec sécurité renforcée
if (session_status() === PHP_SESSION_NONE) {
    ini_set('session.cookie_httponly', '1');
    ini_set('session.cookie_samesite', 'Lax');

    if (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on') {
        ini_set('session.cookie_secure', '1');
    }

    ini_set('session.use_strict_mode', '1');

    session_start();
} else {
    session_start();
}

if (!isset($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

echo json_encode(['csrf_token' => $_SESSION['csrf_token']]);
