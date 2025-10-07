<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Rota de teste
Route::get('test', function() {
    return response()->json(['message' => 'API funcionando!']);
});

// Rota de usuário atual
Route::get('/usuario-atual', [\App\Http\Controllers\UsuarioController::class, 'atual']);

// Rotas de clientes
Route::apiResource('clientes', \App\Http\Controllers\ClienteController::class);

// Rotas de carros
Route::apiResource('carros', \App\Http\Controllers\CarroController::class);

// Rotas de vagas
Route::apiResource('vagas', \App\Http\Controllers\VagaController::class);
Route::get('/vagas-livres', [\App\Http\Controllers\VagaController::class, 'livres']);

// Rotas de tickets
Route::apiResource('tickets', \App\Http\Controllers\TicketController::class);
Route::get('/tickets-ativos', [\App\Http\Controllers\TicketController::class, 'ativos']);
Route::post('/tickets/{id}/encerrar', [\App\Http\Controllers\TicketController::class, 'encerrar']);
Route::get('/clientes/{id}/carros', [\App\Http\Controllers\TicketController::class, 'carrosPorCliente']);

// Rotas de usuários
Route::apiResource('usuarios', \App\Http\Controllers\UsuarioController::class);
Route::post('/usuarios/{id}/definir-atual', [\App\Http\Controllers\UsuarioController::class, 'setAtual']);

// Endpoint temporário para limpar valores null na foto
Route::get('/cleanup-photos', function () {
    $updated = \App\Models\Cliente::whereNull('foto')
        ->orWhere('foto', 'null')
        ->orWhere('foto', '')
        ->update(['foto' => null]);
    
    return response()->json([
        'message' => 'Limpeza concluída',
        'updated_records' => $updated
    ]);
});

// Endpoint para estatísticas do dashboard
Route::get('/dashboard-stats', function () {
    $stats = [
        'clientes_total' => \App\Models\Cliente::count(),
        'clientes_ativos' => \App\Models\Cliente::where('ativo', true)->count(),
        'clientes_inativos' => \App\Models\Cliente::where('ativo', false)->count(),
        'carros_total' => \App\Models\Carro::count(),
        'tickets_ativos' => \App\Models\Ticket::where('ativo', true)->count(),
        'tickets_total' => \App\Models\Ticket::count(),
        'vagas_livres' => \App\Models\Vaga::where('ocupada', false)->count(),
        'vagas_totais' => \App\Models\Vaga::count(),
    ];
    
    return response()->json($stats);
});
