<?php

    namespace App\Http\Controllers;

    use App\Models\Usuario;
    use Illuminate\Http\Request;

    class UsuarioController extends Controller
    {
        public function index()
        {
            return Usuario::orderBy('id','desc')->get();
        }

        public function store(Request $request)
        {
            $data = $request->validate([
                'nome' => 'required|string|max:100',
                'foto' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
                'is_current' => 'boolean'
            ]);

            // Processar upload da foto se houver
            if ($request->hasFile('foto')) {
                $foto = $request->file('foto');
                $nomeArquivo = time() . '_' . $foto->getClientOriginalName();
                $foto->move(public_path('storage/usuarios'), $nomeArquivo);
                $data['foto'] = 'storage/usuarios/' . $nomeArquivo;
            } else {
                $data['foto'] = null;
            }

            $usuario = Usuario::create($data);

            // opcional: se vier is_current=true, define como atual
            if (!empty($data['is_current'])) {
                $this->definirAtual($usuario->id);
            }

            return response()->json($usuario, 201);
        }

        public function update(Request $request, $id)
        {
            $usuario = Usuario::findOrFail($id);
            $data = $request->validate([
                'nome' => 'sometimes|string|max:100',
                'foto' => 'sometimes|nullable|string|max:255',
            ]);
            $usuario->update($data);
            return $usuario;
        }

        public function destroy($id)
        {
            Usuario::findOrFail($id)->delete();
            return response()->json(null, 204);
        }

        public function atual()
        {
            $u = Usuario::where('is_current', true)->first();
            return $u ?: response()->json(null, 204);
        }

        public function setAtual($id)
        {
            return $this->definirAtual($id);
        }

        private function definirAtual($id)
        {
            // limpa anteriores
            Usuario::where('is_current', true)->update(['is_current' => false]);

            $usuario = Usuario::findOrFail($id);
            $usuario->is_current = true;
            $usuario->save();

            return $usuario;
        }
    }
