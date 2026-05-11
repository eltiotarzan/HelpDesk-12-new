<?php
// app/Http/Controllers/Api/TicketController.php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ticket;
use App\Models\HistorialTicket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class TicketController extends Controller
{
    // GET /api/tickets
    public function index(Request $request)
    {
        $query = Ticket::with(['usuario', 'tecnico', 'categoria']);

        if ($request->has('estado'))    $query->where('estado', $request->estado);
        if ($request->has('prioridad')) $query->where('prioridad', $request->prioridad);
        if ($request->has('tecnico_id')) $query->where('tecnico_id', $request->tecnico_id);
        if ($request->has('usuario_id')) $query->where('usuario_id', $request->usuario_id);

        return response()->json($query->orderByDesc('created_at')->paginate(15));
    }

    // POST /api/tickets
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'titulo'       => 'required|string|max:200',
            'descripcion'  => 'required|string',
            'prioridad'    => 'in:baja,media,alta,critica',
            'usuario_id'   => 'required|exists:usuarios,id',
            'categoria_id' => 'nullable|exists:categorias,id',
            'tecnico_id'   => 'nullable|exists:tecnicos,id',
        ]);

        if ($validator->fails())
            return response()->json(['errors' => $validator->errors()], 422);

        try {
            DB::beginTransaction();

            // Usa el stored procedure
            DB::statement('CALL sp_crear_ticket(?, ?, ?, ?, ?)', [
                $request->titulo,
                $request->descripcion,
                $request->prioridad ?? 'media',
                $request->usuario_id,
                $request->categoria_id,
            ]);

            $ticket = Ticket::with(['usuario','categoria'])->latest()->first();

            if ($request->filled('tecnico_id') && $ticket) {
                $ticket->tecnico_id = $request->tecnico_id;
                $ticket->save();
            }

            DB::commit();
            return response()->json($ticket ? $ticket->fresh(['usuario','tecnico','categoria']) : null, 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    // GET /api/tickets/{id}
    public function show($id)
    {
        $ticket = Ticket::with(['usuario','tecnico','categoria'])->findOrFail($id);
        return response()->json($ticket);
    }

    // PUT /api/tickets/{id}
    public function update(Request $request, $id)
    {
        $ticket = Ticket::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'titulo'       => 'sometimes|string|max:200',
            'descripcion'  => 'sometimes|string',
            'prioridad'    => 'sometimes|in:baja,media,alta,critica',
            'categoria_id' => 'nullable|exists:categorias,id',
        ]);

        if ($validator->fails())
            return response()->json(['errors' => $validator->errors()], 422);

        $ticket->update($request->only(['titulo','descripcion','prioridad','categoria_id']));
        return response()->json($ticket->fresh(['usuario','tecnico','categoria']));
    }

    // DELETE /api/tickets/{id}
    public function destroy($id)
    {
        $ticket = Ticket::findOrFail($id);
        $ticket->historial()->delete();
        $ticket->delete();
        return response()->json(['message' => 'Ticket eliminado']);
    }

    // POST /api/tickets/{id}/asignar
    public function asignarTecnico(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'tecnico_id' => 'required|exists:tecnicos,id',
            'comentario' => 'nullable|string',
        ]);

        if ($validator->fails())
            return response()->json(['errors' => $validator->errors()], 422);

        $result = DB::select('CALL sp_asignar_tecnico(?, ?, ?)', [
            $id,
            $request->tecnico_id,
            $request->comentario ?? null,
        ]);

        return response()->json([
            'mensaje' => $result[0]->mensaje ?? 'Operación completada',
            'ticket'  => Ticket::with(['tecnico'])->find($id),
        ]);
    }

    // PATCH /api/tickets/{id}/estado
    public function cambiarEstado(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'estado'     => 'required|in:abierto,en_proceso,resuelto,cerrado',
            'solucion'   => 'nullable|string',
            'usuario'    => 'nullable|string',
            'tecnico_id' => 'nullable|exists:tecnicos,id',
        ]);

        if ($validator->fails())
            return response()->json(['errors' => $validator->errors()], 422);

        $result = DB::select('CALL sp_cambiar_estado(?, ?, ?, ?)', [
            $id,
            $request->estado,
            $request->solucion ?? null,
            $request->usuario ?? 'Sistema',
        ]);

        $ticket = Ticket::findOrFail($id);
        $updates = [];

        if ($request->has('tecnico_id')) {
            $updates['tecnico_id'] = $request->tecnico_id;
        }

        if ($request->has('solucion')) {
            $updates['solucion'] = $request->solucion;
        }

        if (in_array($request->estado, ['resuelto', 'cerrado'], true) && is_null($ticket->resuelto_at)) {
            $updates['resuelto_at'] = now();
        }

        if (!empty($updates)) {
            $ticket->update($updates);
        }

        return response()->json([
            'mensaje' => $result[0]->mensaje ?? 'Estado actualizado',
            'ticket'  => Ticket::with(['usuario','tecnico','categoria'])->find($id),
        ]);
    }

    // GET /api/tickets/{id}/historial
    public function historial($id)
    {
        $historial = HistorialTicket::where('ticket_id', $id)
            ->orderBy('fecha', 'desc')
            ->get();
        return response()->json($historial);
    }
}
