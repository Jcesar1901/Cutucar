<?php

    namespace App\Models;

    use Illuminate\Database\Eloquent\Factories\HasFactory;
    use Illuminate\Database\Eloquent\Model;

    class Cliente extends Model
    {
        use HasFactory;

        protected $table = 'clientes';

        protected $fillable = [
            'nome', 'cpf', 'telefone', 'ativo', 'foto'
        ];

        protected $casts = [
            'ativo' => 'boolean',
        ];

        public function carros()
        {
            return $this->hasMany(Carro::class, 'cliente_id');
        }
    }
