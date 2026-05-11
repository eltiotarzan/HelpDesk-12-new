<?php

namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Usuario extends Model
{
    protected $table    = 'usuarios';
    const UPDATED_AT = null;
    protected $fillable = ['nombre','apellido','email','telefono','tipo','activo'];
    public function tickets() { return $this->hasMany(Ticket::class); }
}

