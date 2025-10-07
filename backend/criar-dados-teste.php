<?php

require_once __DIR__ . '/vendor/autoload.php';

use Illuminate\Support\Facades\App;

// Initialize Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

// Create test clients
$clientes = [
    [
        'nome' => 'Maria Santos',
        'cpf' => '98765432100',
        'telefone' => '11888888888',
        'ativo' => true
    ],
    [
        'nome' => 'Pedro Oliveira',
        'cpf' => '45678912300',
        'telefone' => '11777777777',
        'ativo' => false
    ],
    [
        'nome' => 'Ana Costa',
        'cpf' => '78912345600',
        'telefone' => '11666666666',
        'ativo' => true
    ]
];

foreach ($clientes as $clienteData) {
    try {
        $cliente = \App\Models\Cliente::create($clienteData);
        echo "Cliente criado: {$cliente->nome} (ID: {$cliente->id})\n";
    } catch (Exception $e) {
        echo "Erro ao criar cliente {$clienteData['nome']}: " . $e->getMessage() . "\n";
    }
}

echo "\nDados de teste criados com sucesso!\n";