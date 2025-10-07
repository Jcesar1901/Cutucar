<?php

require_once __DIR__ . '/vendor/autoload.php';

// Initialize Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

echo "=== TESTE DE CONEXÃO DE BANCO ===\n";
echo "Conexão padrão: " . config('database.default') . "\n";
echo "Host: " . config('database.connections.' . config('database.default') . '.host') . "\n";
echo "Database: " . config('database.connections.' . config('database.default') . '.database') . "\n";
echo "Driver: " . config('database.connections.' . config('database.default') . '.driver') . "\n";

try {
    $pdo = \Illuminate\Support\Facades\DB::connection()->getPdo();
    echo "✅ Conexão com banco bem-sucedida!\n";
    
    // Testar se consegue contar clientes
    $count = \Illuminate\Support\Facades\DB::table('clientes')->count();
    echo "Total de clientes na tabela: " . $count . "\n";
    
} catch (Exception $e) {
    echo "❌ Erro na conexão: " . $e->getMessage() . "\n";
}