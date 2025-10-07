<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Cliente;
use Illuminate\Http\Request;

    class ClienteController extends Controller
    {
        public function index(Request $request)
        {
            $query = Cliente::query();
            
            // Filtrar apenas clientes ativos se solicitado
            if ($request->has('ativo') && $request->ativo == 1) {
                $query->where('ativo', true);
            }
            
            return $query->orderBy('id', 'desc')->get();
        }

        public function store(Request $request)
        {
            $data = $request->validate([
                'nome' => 'required|string|max:255',
                'cpf' => 'required|string|max:14|unique:clientes,cpf',
                'telefone' => 'required|string|max:15',
                'ativo' => 'required|in:0,1,true,false',
                'foto' => 'sometimes|nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            ]);

            // Converter ativo para boolean
            $data['ativo'] = in_array($data['ativo'], ['1', 'true', true], true);

            // Processar upload da foto se existir
            if ($request->hasFile('foto')) {
                $foto = $request->file('foto');
                $nomeArquivo = time() . '_' . $foto->getClientOriginalName();
                $foto->move(public_path('storage/fotos'), $nomeArquivo);
                $data['foto'] = 'storage/fotos/' . $nomeArquivo;
            } else {
                // Não incluir o campo foto se não há upload
                unset($data['foto']);
            }

            $cliente = Cliente::create($data);
            return response()->json($cliente, 201);
        }

        public function show($id)
        {
            return Cliente::findOrFail($id);
        }

    public function update(Request $request, $id)
    {
        \Log::info('Update request received', ['id' => $id, 'data' => $request->all()]);
        
        $cliente = Cliente::findOrFail($id);

        // Se apenas o campo 'ativo' está sendo enviado, validar apenas ele
        if ($request->has('ativo') && count($request->all()) === 1) {
            $data = $request->validate([
                'ativo' => 'required|boolean',
            ]);
        } else {
            // Validação completa para update completo
            $data = $request->validate([
                'nome' => 'required|string|max:255',
                'cpf' => 'required|string|max:14|unique:clientes,cpf,' . $cliente->id,
                'telefone' => 'required|string|max:15',
                'ativo' => 'required|in:0,1,true,false',
                'foto' => 'sometimes|nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            ]);

            // Converter ativo para boolean
            $data['ativo'] = in_array($data['ativo'], ['1', 'true', true], true);

            // Processar upload da nova foto se existir
            if ($request->hasFile('foto')) {
                // Deletar foto antiga se existir
                if ($cliente->foto && file_exists(public_path($cliente->foto))) {
                    unlink(public_path($cliente->foto));
                }
                
                $foto = $request->file('foto');
                $nomeArquivo = time() . '_' . $foto->getClientOriginalName();
                $foto->move(public_path('storage/fotos'), $nomeArquivo);
                $data['foto'] = 'storage/fotos/' . $nomeArquivo;
            } else {
                // Se não há nova foto, remover do array de dados para não sobrescrever
                unset($data['foto']);
            }
        }

        $cliente->update($data);
        \Log::info('Cliente updated successfully', ['cliente' => $cliente]);
        return response()->json($cliente);
    }        public function destroy($id)
        {
            $cliente = Cliente::findOrFail($id);
            $cliente->delete();
            return response()->json(null, 204);
        }
    }
