<?php

    namespace App\Http\Controllers;

    use App\Models\Carro;
    use Illuminate\Http\Request;

    class CarroController extends Controller
    {
        public function index(Request $request)
        {
            // suporte a /carros?with=cliente para reduzir round-trips
            $query = Carro::query();

            if ($request->boolean('with') || $request->get('with') === 'cliente') {
                $query->with('cliente');
            }

            return $query->orderBy('id', 'desc')->get();
        }

        public function store(Request $request)
        {
            $data = $request->validate([
                'placa' => 'required|string|max:10|unique:carros,placa',
                'cliente_id' => 'required|exists:clientes,id',
            ]);

            $carro = Carro::create($data);
            return response()->json($carro->load('cliente'), 201);
        }

        public function show($id)
        {
            return Carro::with('cliente')->findOrFail($id);
        }

        public function update(Request $request, $id)
        {
            $carro = Carro::findOrFail($id);

            $data = $request->validate([
                'placa' => 'required|string|max:10|unique:carros,placa,' . $carro->id,
                'cliente_id' => 'required|exists:clientes,id',
            ]);

            $carro->update($data);

            return response()->json($carro->load('cliente'));
        }

        public function destroy($id)
        {
            $carro = Carro::findOrFail($id);
            $carro->delete();
            return response()->json(null, 204);
        }
    }
