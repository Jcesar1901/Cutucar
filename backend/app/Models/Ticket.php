<?php

    namespace App\Models;

    use Illuminate\Database\Eloquent\Factories\HasFactory;
    use Illuminate\Database\Eloquent\Model;

    class Ticket extends Model
    {
        use HasFactory;

        protected $table = 'tickets';

        protected $fillable = [
            'cliente_id','carro_id','vaga_id','tipo_estadia',
            'hora_entrada','hora_saida','valor_pago','ativo'
        ];

        protected $casts = [
            'hora_entrada' => 'datetime',
            'hora_saida'   => 'datetime',
            'ativo' => 'boolean',
        ];

        public function cliente(){ return $this->belongsTo(Cliente::class); }
        public function carro(){ return $this->belongsTo(Carro::class); }
        public function vaga(){ return $this->belongsTo(Vaga::class); }
    }
