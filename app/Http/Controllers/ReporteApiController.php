<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReporteApiController extends Controller
{
    public function index()
    {
        $metricas = DB::connection('ms_reportes')->table('vw_metricas_semana')->get();
        return response()->json($metricas);
    }

    public function desempeno()
    {
        $desempeno = DB::connection('ms_reportes')->table('vw_ranking_tecnicos')->get();
        return response()->json($desempeno);
    }
}
