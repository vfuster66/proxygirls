<?php

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');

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
