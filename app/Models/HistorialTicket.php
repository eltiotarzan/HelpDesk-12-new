<?php

// ============================================================
// app/Models/HistorialTicket.php
// ============================================================
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class HistorialTicket extends Model
{
    protected $table    = 'historial_tickets';
    protected $fillable = ['ticket_id','estado_ant','estado_nvo','comentario','usuario'];
    public $timestamps  = false;
    protected $casts    = ['fecha' => 'datetime'];
    public function ticket() { return $this->belongsTo(Ticket::class); }
}
