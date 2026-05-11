<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class UsuarioApiController extends Controller
{
    public function index()
    {
        $usuarios = DB::connection('ms_usuarios')->table('usuarios')->get();
        return response()->json($usuarios);
    }

    public function store(Request $request)
    {
        $data = $request->only(['nombre', 'apellido', 'email', 'telefono', 'tipo']);
        $id = DB::connection('ms_usuarios')->table('usuarios')->insertGetId($data);
        return response()->json(['id' => $id, 'message' => 'Usuario creado']);
    }

    public function show($id)
    {
        $usuario = DB::connection('ms_usuarios')->table('usuarios')->find($id);
        return response()->json($usuario);
    }

    public function update(Request $request, $id)
    {
        $data = $request->only(['nombre', 'apellido', 'email', 'telefono', 'tipo', 'activo']);
        DB::connection('ms_usuarios')->table('usuarios')->where('id', $id)->update($data);
        return response()->json(['message' => 'Usuario actualizado']);
    }

    public function destroy($id)
    {
        DB::connection('ms_usuarios')->table('usuarios')->where('id', $id)->delete();
        return response()->json(['message' => 'Usuario eliminado']);
    }
}
