<?php

    namespace App\Models;

    use Illuminate\Database\Eloquent\Factories\HasFactory;
    use Illuminate\Database\Eloquent\Model;

    class Vaga extends Model
    {
        use HasFactory;

        protected $table = 'vagas';

        protected $fillable = ['numero', 'ocupada', 'tipo_vaga'];

        protected $casts = ['ocupada' => 'boolean'];

        public function ticketAtivo()
        {
            return $this->hasOne(Ticket::class)->where('ativo', true);
        }
    }
