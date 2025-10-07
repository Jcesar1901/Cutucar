<?php

    use Illuminate\Database\Migrations\Migration;
    use Illuminate\Database\Schema\Blueprint;
    use Illuminate\Support\Facades\Schema;

    return new class extends Migration {
        public function up(): void
        {
            Schema::create('carros', function (Blueprint $table) {
                $table->id();
                $table->string('placa', 10)->unique();
                $table->foreignId('cliente_id')->constrained('clientes')->cascadeOnDelete();
                $table->timestamps();
            });
        }

        public function down(): void
        {
            Schema::dropIfExists('carros');
        }
    };
