<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Usuario;
use Illuminate\Http\Request;

class UsuarioController extends Controller
{
    public function index() {
        return response()->json(Usuario::all());
    }

    public function store(Request $request) {
        $validated = $request->validate([
            'nombre'   => 'required|string|max:100',
            'apellido' => 'nullable|string|max:100',
            'email'    => 'required|email|unique:usuarios,email',
            'telefono' => 'nullable|string|max:20',
            'tipo'     => 'required|in:cliente,empleado',
            'activo'   => 'sometimes|boolean',
        ]);

        $validated['activo'] = $request->input('activo', true);
        $usuario = Usuario::create($validated);
        return response()->json($usuario, 201);
    }

    public function show($id) {
        return response()->json(Usuario::findOrFail($id));
    }

    public function update(Request $request, $id) {
        $usuario = Usuario::findOrFail($id);
        $usuario->update($request->all());
        return response()->json($usuario);
    }

    public function destroy($id) {
        Usuario::findOrFail($id)->delete();
        return response()->json(['message' => 'Usuario eliminado']);
    }
}