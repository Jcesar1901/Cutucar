<?php

// Teste simples de API sem Laravel
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$uri = $_SERVER['REQUEST_URI'];
$method = $_SERVER['REQUEST_METHOD'];

echo json_encode([
    'status' => 'success',
    'message' => 'API de teste funcionando',
    'uri' => $uri,
    'method' => $method,
    'timestamp' => date('Y-m-d H:i:s')
]);
?>