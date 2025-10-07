<?php

require_once __DIR__ . '/vendor/autoload.php';

use Illuminate\Support\Facades\DB;

// Bootstrap da aplicação Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

try {
    echo "Inserindo dados de teste para carros...\n\n";
    
    // Primeiro, vamos pegar alguns clientes existentes
    $clientes = DB::table('clientes')->limit(5)->get();
    
    if ($clientes->isEmpty()) {
        echo "⚠️ Nenhum cliente encontrado. Execute primeiro o script de dados de clientes.\n";
        exit(1);
    }
    
    // Dados de carros de teste
    $carros = [
        ['placa' => 'ABC1234', 'cliente_id' => $clientes[0]->id],
        ['placa' => 'DEF5678', 'cliente_id' => $clientes[1]->id],
        ['placa' => 'GHI9012', 'cliente_id' => $clientes[0]->id], // Mesmo cliente pode ter vários carros
        ['placa' => 'JKL3456', 'cliente_id' => $clientes[2]->id],
        ['placa' => 'MNO7890', 'cliente_id' => $clientes[3]->id],
        ['placa' => 'PQR1A23', 'cliente_id' => $clientes[1]->id], // Formato Mercosul
        ['placa' => 'STU2B45', 'cliente_id' => $clientes[4]->id], // Formato Mercosul
    ];
    
    foreach ($carros as $index => $carro) {
        // Verificar se a placa já existe
        $exists = DB::table('carros')->where('placa', $carro['placa'])->exists();
        
        if (!$exists) {
            DB::table('carros')->insert([
                'placa' => $carro['placa'],
                'cliente_id' => $carro['cliente_id'],
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            
            echo "✅ Carro inserido: {$carro['placa']} (Cliente ID: {$carro['cliente_id']})\n";
        } else {
            echo "⚠️ Carro já existe: {$carro['placa']}\n";
        }
    }
    
    // Mostrar estatísticas
    $totalCarros = DB::table('carros')->count();
    echo "\n📊 Total de carros no banco: {$totalCarros}\n";
    
    // Mostrar relação clientes x carros
    echo "\n🔗 Relação Clientes x Carros:\n";
    $relacoes = DB::table('clientes')
        ->leftJoin('carros', 'clientes.id', '=', 'carros.cliente_id')
        ->select('clientes.nome', 'carros.placa')
        ->orderBy('clientes.nome')
        ->get();
    
    $clienteAtual = '';
    foreach ($relacoes as $relacao) {
        if ($clienteAtual !== $relacao->nome) {
            echo "\n👤 {$relacao->nome}:\n";
            $clienteAtual = $relacao->nome;
        }
        if ($relacao->placa) {
            echo "  🚗 {$relacao->placa}\n";
        } else {
            echo "  (sem carros cadastrados)\n";
        }
    }
    
    echo "\n✅ Dados de carros inseridos com sucesso!\n";
    
} catch (Exception $e) {
    echo "❌ Erro: " . $e->getMessage() . "\n";
    echo "Stack trace: " . $e->getTraceAsString() . "\n";
}