<?php

    namespace App\Http\Controllers;

    use App\Models\Vaga;
    use Illuminate\Http\Request;

    class VagaController extends Controller
    {
    public function index()
    {
        // lista geral com informações do ticket ativo se ocupada
        return Vaga::with(['ticketAtivo.cliente', 'ticketAtivo.carro'])
            ->orderBy('numero')
            ->get();
    }        public function store(Request $request)
        {
            $data = $request->validate([
                'tipo_vaga' => 'required|integer|in:1,2,3'
            ]);
            
            // Gerar próximo número automaticamente
            $ultimoNumero = Vaga::max('numero') ?? 0;
            $proximoNumero = $ultimoNumero + 1;
            
            $vaga = Vaga::create([
                'numero' => $proximoNumero,
                'ocupada' => false,
                'tipo_vaga' => $data['tipo_vaga']
            ]);
            
            return response()->json($vaga, 201);
        }

        public function update(Request $request, $id)
        {
            $vaga = Vaga::findOrFail($id);
            $data = $request->validate([
                'tipo_vaga' => 'integer|in:1,2,3'
            ]);
            $vaga->update($data);
            return $vaga;
        }

        public function destroy($id)
        {
            Vaga::findOrFail($id)->delete();
            return response()->json(null, 204);
        }

        // Vagas livres para cadastro de tickets
        public function livres()
        {
            return Vaga::where('ocupada', false)->orderBy('numero')->get();
        }
    }
