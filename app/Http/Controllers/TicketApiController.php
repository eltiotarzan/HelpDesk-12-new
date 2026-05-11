<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

class TicketApiController extends Controller
{
    public function index()
    {
        $tickets = DB::connection('ms_tickets')->table('tickets')->get();
        return response()->json($tickets);
    }

    public function store(Request $request)
    {
        $usuario_id = $request->usuario_id;

        // Comunicación: Verificar usuario en MS usuarios
        $response = Http::get("http://localhost:8000/api/ms/usuarios/{$usuario_id}");
        if ($response->failed() || !$response->json()) {
            return response()->json(['error' => 'Usuario no encontrado'], 404);
        }

        $usuario = $response->json();
        $data = $request->only(['titulo', 'descripcion', 'prioridad', 'categoria_id']);
        $data['estado'] = 'abierto';
        $data['usuario_id'] = $usuario_id;
        $data['usuario_email'] = $usuario['email'];
        $id = DB::connection('ms_tickets')->table('tickets')->insertGetId($data);
        return response()->json(['id' => $id, 'message' => 'Ticket creado']);
    }

    public function show($id)
    {
        $ticket = DB::connection('ms_tickets')->table('tickets')->find($id);
        return response()->json($ticket);
    }

    public function update(Request $request, $id)
    {
        $data = $request->only(['estado', 'tecnico_id', 'tecnico_email', 'solucion']);
        DB::connection('ms_tickets')->table('tickets')->where('id', $id)->update($data);
        return response()->json(['message' => 'Ticket actualizado']);
    }

    public function destroy($id)
    {
        DB::connection('ms_tickets')->table('tickets')->where('id', $id)->delete();
        return response()->json(['message' => 'Ticket eliminado']);
    }
}
