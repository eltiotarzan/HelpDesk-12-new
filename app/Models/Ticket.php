<?php
// ============================================================
// app/Models/Ticket.php
// ============================================================
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Ticket extends Model
{
    protected $table    = 'tickets';
    protected $fillable = [
        'titulo','descripcion','prioridad','estado',
        'usuario_id','tecnico_id','categoria_id','solucion','resuelto_at'
    ];
    protected $casts = ['created_at'=>'datetime','updated_at'=>'datetime','resuelto_at'=>'datetime'];

    public function usuario()   { return $this->belongsTo(Usuario::class); }
    public function tecnico()   { return $this->belongsTo(Tecnico::class); }
    public function categoria() { return $this->belongsTo(Categoria::class); }
    public function historial() { return $this->hasMany(HistorialTicket::class); }
}

