<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tickets', function (Blueprint $table) {
            $table->id();
            $table->string('titulo');
            $table->text('descripcion');
            $table->enum('prioridad', ['baja', 'media', 'alta', 'urgente']);
            $table->enum('estado', ['abierto', 'en_progreso', 'resuelto', 'cerrado']);
            $table->foreignId('usuario_id')->constrained('usuarios');
            $table->foreignId('tecnico_id')->nullable()->constrained('tecnicos');
            $table->foreignId('categoria_id')->constrained('categorias');
            $table->text('solucion')->nullable();
            $table->timestamp('resuelto_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tickets');
    }
};
