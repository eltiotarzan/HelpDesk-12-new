<?php
// routes/api.php
// ============================================================
// SISTEMA HELP DESK - Rutas API (Laravel)
// ============================================================

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\UsuarioController;
use App\Http\Controllers\Api\TecnicoController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\CategoriaController;
use App\Http\Controllers\Api\ReporteController;

// ---- Usuarios ----
Route::apiResource('usuarios',   UsuarioController::class);

// ---- Técnicos ----
Route::apiResource('tecnicos',   TecnicoController::class);

// ---- Categorías ----
Route::apiResource('categorias', CategoriaController::class);

// ---- Tickets (CRUD + acciones extra) ----
Route::apiResource('tickets',    TicketController::class);
Route::post('tickets/{id}/asignar',        [TicketController::class, 'asignarTecnico']);
Route::patch('tickets/{id}/estado',        [TicketController::class, 'cambiarEstado']);
Route::get('tickets/{id}/historial',       [TicketController::class, 'historial']);

// ---- Reportes ----
Route::get('reportes/resumen',             [ReporteController::class, 'resumen']);
Route::get('reportes/por-tecnico',         [ReporteController::class, 'porTecnico']);
Route::get('reportes/por-categoria',       [ReporteController::class, 'porCategoria']);
Route::get('reportes/auditoria',           [ReporteController::class, 'auditoria']);

// ---- Microservicios ----
Route::prefix('ms')->group(function () {
    Route::apiResource('usuarios', \App\Http\Controllers\UsuarioApiController::class);
    Route::apiResource('tickets', \App\Http\Controllers\TicketApiController::class);
    Route::get('reportes', [\App\Http\Controllers\ReporteApiController::class, 'index']);
    Route::get('reportes/desempeno', [\App\Http\Controllers\ReporteApiController::class, 'desempeno']);
});
