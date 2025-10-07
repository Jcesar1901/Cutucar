<?php

    use Illuminate\Database\Migrations\Migration;
    use Illuminate\Database\Schema\Blueprint;
    use Illuminate\Support\Facades\Schema;

    return new class extends Migration {
        public function up(): void
        {
            Schema::create('usuarios', function (Blueprint $table) {
                $table->id();
                $table->string('nome', 100);
                $table->string('foto', 255)->nullable();
                $table->boolean('is_current')->default(false);
                $table->timestamps();
            });
        }

        public function down(): void
        {
            Schema::dropIfExists('usuarios');
        }
    };
