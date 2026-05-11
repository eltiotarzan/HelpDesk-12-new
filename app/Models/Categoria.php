<?php

// ============================================================
// app/Models/Categoria.php
// ============================================================
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Categoria extends Model
{
    protected $table    = 'categorias';
    protected $fillable = ['nombre','descripcion'];
    public $timestamps  = false;
    public function tickets() { return $this->hasMany(Ticket::class); }
}

