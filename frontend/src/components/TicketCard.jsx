import { formatDateTimeBR } from "../utils/dateUtils";

export default function TicketCard({ ticket, onEncerrar }) {
  const ativo = ticket.ativo;
  return (
    <div className="ticket-card">
      <div className="flex items-start gap-4">
        <div className="text-4xl">🎟️</div>
        <div className="flex-1">
          <div className="font-bold text-lg mb-3">
            Ticket #{ticket.id}
          </div>
          
          <div className="space-y-2 text-sm">
            <div><strong>Nome do cliente:</strong> {ticket.cliente?.nome ?? "-"}</div>
            <div><strong>Placa do carro:</strong> {ticket.carro?.placa ?? "-"}</div>
            <div><strong>Hora de entrada:</strong> {formatDateTimeBR(ticket.hora_entrada)}</div>
            {ticket.hora_saida && (
              <div><strong>Hora de saída:</strong> {formatDateTimeBR(ticket.hora_saida)}</div>
            )}
            {ticket.total_pago && (
              <div><strong>Total pago:</strong> R$ {Number(ticket.total_pago).toFixed(2)}</div>
            )}
          </div>

          {ativo && (
            <div className="mt-4 text-center">
              <button
                onClick={() => onEncerrar(ticket)}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded font-semibold transition"
              >
                🗑️ Encerrar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
