<?php
// Teste de conexão e diagnóstico da API

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$diagnostico = [
    'status' => 'success',
    'timestamp' => date('Y-m-d H:i:s'),
    'servidor' => [
        'php_version' => phpversion(),
        'metodo' => $_SERVER['REQUEST_METHOD'],
        'uri' => $_SERVER['REQUEST_URI'],
        'host' => $_SERVER['HTTP_HOST'] ?? 'localhost',
    ],
    'arquivos' => [
        'clientes_json_existe' => file_exists(__DIR__ . '/../storage/clientes.json'),
        'api_clientes_existe' => file_exists(__DIR__ . '/clientes.php'),
        'storage_writeable' => is_writable(__DIR__ . '/../storage')
    ]
];

// Teste de leitura dos dados
$dataFile = __DIR__ . '/../storage/clientes.json';
if (file_exists($dataFile)) {
    $content = file_get_contents($dataFile);
    $clientes = json_decode($content, true);
    $diagnostico['dados'] = [
        'total_clientes' => count($clientes),
        'arquivo_tamanho' => filesize($dataFile) . ' bytes',
        'ultimo_modificado' => date('Y-m-d H:i:s', filemtime($dataFile))
    ];
} else {
    $diagnostico['dados'] = [
        'erro' => 'Arquivo de clientes não encontrado'
    ];
}

echo json_encode($diagnostico, JSON_PRETTY_PRINT);
?>