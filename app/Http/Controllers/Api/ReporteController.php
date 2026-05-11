<?php
// app/Http/Controllers/Api/ReporteController.php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

class ReporteController extends Controller
{
    // GET /api/reportes/resumen
    public function resumen()
    {
        $resumen = [
            'total'       => DB::selectOne('SELECT COUNT(*) AS n FROM tickets')->n,
            'abiertos'    => DB::selectOne("SELECT fn_total_tickets_estado('abierto') AS n")->n,
            'en_proceso'  => DB::selectOne("SELECT fn_total_tickets_estado('en_proceso') AS n")->n,
            'resueltos'   => DB::selectOne("SELECT fn_total_tickets_estado('resuelto') AS n")->n,
            'cerrados'    => DB::selectOne("SELECT fn_total_tickets_estado('cerrado') AS n")->n,
            'tiempo_prom_hrs' => DB::selectOne('SELECT fn_tiempo_promedio_resolucion() AS n')->n,
            'por_prioridad' => DB::select(
                'SELECT prioridad, COUNT(*) AS total FROM tickets GROUP BY prioridad'
            ),
        ];
        return response()->json($resumen);
    }

    // GET /api/reportes/por-tecnico
    public function porTecnico()
    {
        $data = DB::select("
            SELECT
              t.id, CONCAT(t.nombre,' ',t.apellido) AS tecnico,
              t.especialidad,
              fn_tickets_tecnico(t.id) AS total_tickets,
              SUM(IF(tk.estado='resuelto',1,0))   AS resueltos,
              SUM(IF(tk.estado='en_proceso',1,0)) AS en_proceso,
              SUM(IF(tk.estado='abierto',1,0))    AS abiertos
            FROM tecnicos t
            LEFT JOIN tickets tk ON tk.tecnico_id = t.id
            GROUP BY t.id
            ORDER BY total_tickets DESC
        ");
        return response()->json($data);
    }

    // GET /api/reportes/por-categoria
    public function porCategoria()
    {
        $data = DB::select("
            SELECT
              c.nombre AS categoria,
              COUNT(tk.id) AS total,
              SUM(IF(tk.estado='resuelto',1,0)) AS resueltos,
              SUM(IF(tk.estado='abierto',1,0))  AS abiertos,
              AVG(TIMESTAMPDIFF(HOUR, tk.created_at, tk.resuelto_at)) AS horas_promedio
            FROM categorias c
            LEFT JOIN tickets tk ON tk.categoria_id = c.id
            GROUP BY c.id
            ORDER BY total DESC
        ");
        return response()->json($data);
    }

    // GET /api/reportes/auditoria
    public function auditoria()
    {
        $data = DB::select("
            SELECT a.*, t.titulo AS ticket_titulo
            FROM auditoria_tickets a
            JOIN tickets t ON a.ticket_id = t.id
            ORDER BY a.fecha DESC
            LIMIT 100
        ");
        return response()->json($data);
    }
}
