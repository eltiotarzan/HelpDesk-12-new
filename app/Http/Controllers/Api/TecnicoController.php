<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tecnico;
use Illuminate\Http\Request;

class TecnicoController extends Controller
{
    public function index() {
        return response()->json(Tecnico::all());
    }

    public function store(Request $request) {
        $tecnico = Tecnico::create($request->all());
        return response()->json($tecnico, 201);
    }

    public function show($id) {
        return response()->json(Tecnico::findOrFail($id));
    }

    public function update(Request $request, $id) {
        $tecnico = Tecnico::findOrFail($id);
        $tecnico->update($request->all());
        return response()->json($tecnico);
    }

    public function destroy($id) {
        Tecnico::findOrFail($id)->delete();
        return response()->json(['message' => 'Técnico eliminado']);
    }
}