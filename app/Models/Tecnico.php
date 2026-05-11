<?php


// ============================================================
// app/Models/Tecnico.php
// ============================================================
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Tecnico extends Model
{
    protected $table    = 'tecnicos';
    const UPDATED_AT = null;
    protected $fillable = ['nombre','apellido','email','especialidad','activo'];
    public function tickets() { return $this->hasMany(Ticket::class); }
}

