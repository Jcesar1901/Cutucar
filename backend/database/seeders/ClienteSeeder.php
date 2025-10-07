<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Cliente;

class ClienteSeeder extends Seeder
{
    public function run(): void
    {
        Cliente::insert([
            [
                'nome' => 'João Silva Santos',
                'cpf' => '123.456.789-01',
                'telefone' => '(11) 99999-1234',
                'ativo' => true,
                'foto' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
                'created_at' => now(),
                'updated_at' => now()
            ],
            [
                'nome' => 'Maria Oliveira Costa',
                'cpf' => '987.654.321-01',
                'telefone' => '(11) 98888-5678',
                'ativo' => true,
                'foto' => 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
                'created_at' => now(),
                'updated_at' => now()
            ]
        ]);
    }
}

