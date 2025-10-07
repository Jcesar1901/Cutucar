<?php

require_once __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';

echo "=== TESTE DE ROTAS DO LARAVEL ===\n";

// Carregar as rotas
$app->boot();

// Obter todas as rotas registradas
$router = $app->make('router');
$routes = $router->getRoutes();

echo "Total de rotas registradas: " . count($routes) . "\n\n";

echo "=== ROTAS API ===\n";
foreach ($routes as $route) {
    $uri = $route->uri();
    $methods = implode('|', $route->methods());
    if (strpos($uri, 'api/') === 0) {
        echo "$methods - $uri\n";
    }
}

echo "\n=== TESTE ESPECÍFICO API CLIENTES ===\n";
$clienteRoutes = [];
foreach ($routes as $route) {
    $uri = $route->uri();
    if (strpos($uri, 'api/clientes') === 0) {
        $methods = implode('|', $route->methods());
        $action = $route->getActionName();
        echo "$methods - $uri -> $action\n";
        $clienteRoutes[] = $uri;
    }
}

if (empty($clienteRoutes)) {
    echo "❌ NENHUMA ROTA DE CLIENTES ENCONTRADA!\n";
} else {
    echo "✅ Rotas de clientes encontradas!\n";
}

echo "\n=== TESTE DO CONTROLLER ===\n";
try {
    $controller = new \App\Http\Controllers\ClienteController();
    echo "✅ ClienteController carregado com sucesso!\n";
} catch (Exception $e) {
    echo "❌ Erro ao carregar ClienteController: " . $e->getMessage() . "\n";
}

echo "\n=== TESTE DO MODEL ===\n";
try {
    $cliente = new \App\Models\Cliente();
    echo "✅ Model Cliente carregado com sucesso!\n";
} catch (Exception $e) {
    echo "❌ Erro ao carregar Model Cliente: " . $e->getMessage() . "\n";
}