<?php

    namespace App\Http\Controllers;

    use App\Models\Ticket;
    use App\Models\Vaga;
    use App\Models\Carro;
    use Illuminate\Http\Request;
    use Illuminate\Support\Carbon;

    class TicketController extends Controller
    {
        // valores base por tipo de estadia 
        private array $tarifas = [
            'hora'  => 5.00, // R$ 5,00 por hora
            'diaria'=> 25.00, // R$ 25,00 por dia
            'mensal'=> 200.00, // R$ 200,00 por mês
        ];

        public function index(Request $request)
        {
            $q = Ticket::with(['cliente','carro','vaga'])->orderBy('id','desc');

            if ($request->has('ativos')) {
                $ativos = filter_var($request->get('ativos'), FILTER_VALIDATE_BOOLEAN);
                $q->where('ativo', $ativos);
            }
            return $q->get();
        }

        // Todos (separação é feita no frontend)
        public function todos()
        {
            return Ticket::with(['cliente','carro','vaga'])
                ->orderBy('id','desc')->get();
        }

        // Ativos
        public function ativos()
        {
            return Ticket::with(['cliente','carro','vaga'])
                ->where('ativo', true)->orderBy('id','desc')->get();
        }

        // Criar ticket (entrada de veículo)
        public function store(Request $request)
        {
            $data = $request->validate([
                'cliente_id'   => 'required|exists:clientes,id',
                'carro_id'     => 'required|exists:carros,id',
                'vaga_id'      => 'required|exists:vagas,id',
                'tipo_estadia' => 'required|in:hora,diaria,mensal',
                'hora_entrada' => 'required|date',
            ]);

            // garantir vaga livre
            $vaga = Vaga::findOrFail($data['vaga_id']);
            if ($vaga->ocupada) {
                return response()->json(['message'=>'Vaga já ocupada'], 422);
            }

            $data['ativo'] = true;
            $ticket = Ticket::create($data);

            // marca vaga como ocupada
            $vaga->update(['ocupada' => true]);

            return response()->json($ticket->load(['cliente','carro','vaga']), 201);
        }

        public function show($id)
        {
            return Ticket::with(['cliente','carro','vaga'])->findOrFail($id);
        }

        // Encerrar ticket (hora_saida + cálculo + liberar vaga)
        public function encerrar(Request $request, $id)
        {
            $ticket = Ticket::with('vaga')->findOrFail($id);

            if (!$ticket->ativo) {
                return response()->json(['message'=>'Ticket já encerrado'], 422);
            }

            $data = $request->validate([
                'hora_saida' => 'required|date'
            ]);

            $horaEntrada = Carbon::parse($ticket->hora_entrada);
            $horaSaida   = Carbon::parse($data['hora_saida']);
            if ($horaSaida->lessThanOrEqualTo($horaEntrada)) {
                return response()->json(['message'=>'Hora de saída inválida'], 422);
            }

            $total = $this->calcularTotal($ticket->tipo_estadia, $horaEntrada, $horaSaida);

            $ticket->update([
                'hora_saida' => $horaSaida,
                'valor_pago' => $total,
                'ativo'      => false
            ]);

            // liberar vaga
            if ($ticket->vaga) {
                $ticket->vaga->update(['ocupada' => false]);
            }

            return $ticket->fresh()->load(['cliente','carro','vaga']);
        }

        // Utilitário: carros por cliente (para select dinâmico)
        public function carrosPorCliente($clienteId)
        {
            return Carro::where('cliente_id', $clienteId)->orderBy('placa')->get();
        }

        private function calcularTotal(string $tipo, Carbon $entrada, Carbon $saida): float
        {
            // Calcular diferença total em minutos
            $minutos = $entrada->diffInMinutes($saida);
            
            if ($tipo === 'hora') {
                // Para estadia por hora: R$ 5,00 por hora
                // Qualquer fração de hora é cobrada como hora completa
                // Mínimo: 1 hora
                $horas = max(1, (int) ceil($minutos / 60));
                return $horas * $this->tarifas['hora'];
            }
            
            if ($tipo === 'diaria') {
                // Para estadia diária: R$ 25,00 por dia
                // Qualquer fração de dia é cobrada como dia completo
                // Mínimo: 1 dia
                $dias = max(1, (int) ceil($minutos / (60 * 24)));
                return $dias * $this->tarifas['diaria'];
            }
            
            if ($tipo === 'mensal') {
                // Para estadia mensal: R$ 200,00 por mês
                // Qualquer fração de mês é cobrada como mês completo
                // Mínimo: 1 mês (considerando 30 dias)
                $meses = max(1, (int) ceil($minutos / (60 * 24 * 30)));
                return $meses * $this->tarifas['mensal'];
            }
            
            // Fallback (não deveria acontecer)
            return 0.00;
        }

        // Atualização genérica (não usada para encerrar)
        public function update(Request $request, $id)
        {
            $ticket = Ticket::findOrFail($id);
            $data = $request->validate([
                'cliente_id'   => 'exists:clientes,id',
                'carro_id'     => 'exists:carros,id',
                'vaga_id'      => 'exists:vagas,id',
                'tipo_estadia' => 'in:hora,diaria,mensal',
                'hora_entrada' => 'date',
                'hora_saida'   => 'nullable|date',
            ]);
            
            // Se está atualizando hora_saida de um ticket inativo, recalcular valor_pago
            if (isset($data['hora_saida']) && !$ticket->ativo && $ticket->hora_entrada) {
                $horaEntrada = Carbon::parse($ticket->hora_entrada);
                $horaSaida = Carbon::parse($data['hora_saida']);
                
                if ($horaSaida->lessThanOrEqualTo($horaEntrada)) {
                    return response()->json(['message' => 'Hora de saída deve ser posterior à hora de entrada'], 422);
                }
                
                $data['valor_pago'] = $this->calcularTotal($ticket->tipo_estadia, $horaEntrada, $horaSaida);
            }
            
            $ticket->update($data);
            return $ticket->load(['cliente','carro','vaga']);
        }

        public function destroy($id)
        {
            $t = Ticket::findOrFail($id);
            if ($t->ativo && $t->vaga) {
                $t->vaga->update(['ocupada' => false]);
            }
            $t->delete();
            return response()->json(null, 204);
        }
    }
