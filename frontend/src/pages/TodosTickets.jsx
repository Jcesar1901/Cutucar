import { useEffect, useMemo, useState } from "react";
import api from "../api";
import { formatDateTimeBR, formatDateForInput } from "../utils/dateUtils";

export default function TodosTickets() {
  const [tickets, setTickets] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [carros, setCarros] = useState([]);
  const [vagas, setVagas] = useState([]);
  const [carrosCliente, setCarrosCliente] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showEncerrarModal, setShowEncerrarModal] = useState(false);
  const [showEditSaidaModal, setShowEditSaidaModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    cliente_id: "",
    carro_id: "",
    vaga_id: "",
    tipo_estadia: "hora",
    hora_entrada: "",
  });

  const [encerrarData, setEncerrarData] = useState({
    hora_saida: "",
  });

  const [editSaidaData, setEditSaidaData] = useState({
    hora_saida: "",
  });

  // Filtra apenas clientes ativos e ordena alfabeticamente
  const clientesAtivos = useMemo(
    () => {
      const filtrados = clientes
        .filter((c) => c.ativo === true)
        .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR', { 
          sensitivity: 'accent',
          ignorePunctuation: true,
          numeric: true
        }));
      return filtrados;
    },
    [clientes]
  );

  // Clientes para o select
  const clientesParaSelect = useMemo(() => {
    return clientesAtivos;
  }, [clientesAtivos]);

  // IDs dos carros que já estão ocupados (em tickets ativos)
  const carrosOcupados = useMemo(() => {
    return tickets.filter(ticket => ticket.ativo).map(ticket => ticket.carro_id).filter(Boolean);
  }, [tickets]);

  // Carros do cliente filtrados (excluindo os ocupados)
  const carrosDisponiveis = useMemo(() => {
    const disponiveis = carrosCliente.filter(carro => !carrosOcupados.includes(carro.id));
    return disponiveis;
  }, [carrosCliente, carrosOcupados]);

  // Filtra apenas vagas disponíveis
  const vagasDisponiveis = useMemo(
    () => vagas.filter((v) => v.disponivel === true),
    [vagas]
  );

  // Filtra vagas baseado no tipo de estadia selecionado
  const vagasFiltradas = useMemo(() => {
    if (!formData.tipo_estadia) {
      return vagasDisponiveis;
    }
    
    const tipoVagaMap = {
      'hora': 1,
      'diaria': 2,
      'mensal': 3
    };
    
    const tipoVagaDesejado = tipoVagaMap[formData.tipo_estadia];
    return vagasDisponiveis.filter(vaga => vaga.tipo_vaga === tipoVagaDesejado);
  }, [vagasDisponiveis, formData.tipo_estadia]);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      console.log("Carregando todos os tickets...");
      const [ticketsRes, clientesRes, carrosRes, vagasRes] = await Promise.all([
        api.get("/tickets"), // Carrega TODOS os tickets (ativos e inativos)
        api.get("/clientes"),
        api.get("/carros?with=cliente"),
        api.get("/vagas-livres"),
      ]);
      setTickets(ticketsRes.data);
      setClientes(clientesRes.data);
      setCarros(carrosRes.data);
      setVagas(vagasRes.data);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'tipo_estadia') {
      setFormData((s) => ({ ...s, [name]: value, vaga_id: '' }));
    } else {
      setFormData((s) => ({ ...s, [name]: value }));
    }
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleEncerrarChange = (e) => {
    const { name, value } = e.target;
    setEncerrarData((s) => ({ ...s, [name]: value }));
  };

  const handleEditSaidaChange = (e) => {
    const { name, value } = e.target;
    setEditSaidaData((s) => ({ ...s, [name]: value }));
  };

  const onClienteChange = async (e) => {
    const cliente_id = e.target.value;
    setFormData((s) => ({ ...s, cliente_id, carro_id: "" }));
    if (cliente_id) {
      try {
        const res = await api.get(`/clientes/${cliente_id}/carros`);
        setCarrosCliente(res.data);
      } catch (error) {
        console.error("Erro ao carregar carros do cliente:", error);
        setCarrosCliente([]);
      }
    } else {
      setCarrosCliente([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const newErrors = {};
    if (!formData.cliente_id) newErrors.cliente_id = 'Cliente é obrigatório';
    if (!formData.carro_id) newErrors.carro_id = 'Carro é obrigatório';
    if (!formData.vaga_id) newErrors.vaga_id = 'Vaga é obrigatória';
    if (!formData.hora_entrada) newErrors.hora_entrada = 'Hora de entrada é obrigatória';
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      if (isEditing) {
        await api.put(`/tickets/${selectedTicket.id}`, formData);
      } else {
        await api.post("/tickets", formData);
      }
      setShowModal(false);
      resetForm();
      fetchAll();
    } catch (error) {
      console.error("Erro ao salvar ticket:", error);
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        alert("Erro ao salvar ticket");
      }
    }
  };

  const resetForm = () => {
    setFormData({
      cliente_id: "",
      carro_id: "",
      vaga_id: "",
      tipo_estadia: "hora",
      hora_entrada: "",
    });
    setCarrosCliente([]);
    setErrors({});
    setIsEditing(false);
    setSelectedTicket(null);
  };

  const handleEdit = (ticket) => {
    setSelectedTicket(ticket);
    
    if (!ticket.ativo) {
      // Para tickets inativos, abrir modal específico para editar apenas hora de saída
      setEditSaidaData({
        hora_saida: ticket.hora_saida?.substring(0, 16) || "",
      });
      setShowEditSaidaModal(true);
    } else {
      // Para tickets ativos, usar o modal completo
      setFormData({
        cliente_id: ticket.cliente_id,
        carro_id: ticket.carro_id,
        vaga_id: ticket.vaga_id,
        tipo_estadia: ticket.tipo_estadia,
        hora_entrada: formatDateForInput(ticket.hora_entrada),
      });
      setIsEditing(true);
      setShowModal(true);
      
      if (ticket.cliente_id) {
        api.get(`/clientes/${ticket.cliente_id}/carros`)
          .then(res => setCarrosCliente(res.data))
          .catch(error => console.error("Erro ao carregar carros:", error));
      }
    }
  };

  const handleEncerrar = (ticket) => {
    setSelectedTicket(ticket);
    setEncerrarData({ hora_saida: "" });
    setShowEncerrarModal(true);
  };

  const confirmEncerrar = async () => {
    if (!selectedTicket || !encerrarData.hora_saida) {
      alert("Informe a hora de saída");
      return;
    }
    
    try {
      await api.post(`/tickets/${selectedTicket.id}/encerrar`, { 
        hora_saida: encerrarData.hora_saida 
      });
      setShowEncerrarModal(false);
      setSelectedTicket(null);
      setEncerrarData({ hora_saida: "" });
      fetchAll();
    } catch (error) {
      console.error("Erro ao encerrar ticket:", error);
      alert("Erro ao encerrar ticket");
    }
  };

  const handleEditSaidaSubmit = async () => {
    if (!selectedTicket || !editSaidaData.hora_saida) {
      alert("Informe a hora de saída");
      return;
    }
    
    try {
      await api.put(`/tickets/${selectedTicket.id}`, { 
        hora_saida: editSaidaData.hora_saida 
      });
      setShowEditSaidaModal(false);
      setSelectedTicket(null);
      setEditSaidaData({ hora_saida: "" });
      fetchAll();
    } catch (error) {
      console.error("Erro ao atualizar hora de saída:", error);
      alert("Erro ao atualizar hora de saída");
    }
  };

  const handleCreateNew = () => {
    resetForm();
    setShowModal(true);
  };

  // Estatísticas dos tickets
  const ticketsStats = useMemo(() => {
    const ativos = tickets.filter(t => t.ativo).length;
    const inativos = tickets.filter(t => !t.ativo).length;
    return {
      total: tickets.length,
      ativos,
      inativos
    };
  }, [tickets]);

  // Função para converter tipo_estadia em texto
  const getTipoEstadiaTexto = (tipo_estadia) => {
    switch(tipo_estadia) {
      case 'hora': return 'Por hora';
      case 'diaria': return 'Diária';
      case 'mensal': return 'Mensal';
      default: return 'Não definido';
    }
  };

  return (
    <div className="dashboard-container-white">
      <div className="dashboard-welcome-header">
        <span className="home-icon">🎟️</span>
        <span className="welcome-text">Todos os Tickets</span>
      </div>
      
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: '16px',
        marginBottom: '24px',
        paddingLeft: '20px',
        paddingRight: '20px'
      }}>
        <button
          onClick={handleCreateNew}
          className="btn-primary"
        >
          + Novo Ticket
        </button>
        
        <div style={{
          display: 'flex',
          gap: '24px',
          fontSize: '14px',
          color: '#6b7280'
        }}>
          <span>Total: <strong>{ticketsStats.total}</strong></span>
          <span>Ativos: <strong>{ticketsStats.ativos}</strong></span>
          <span>Encerrados: <strong>{ticketsStats.inativos}</strong></span>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
        gap: '20px',
        padding: '0 20px'
      }}>
        {tickets.length === 0 ? (
          <div style={{
            gridColumn: '1 / -1',
            textAlign: 'center',
            padding: '60px 20px',
            color: '#6b7280'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎟️</div>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px', color: '#374151' }}>
              Nenhum ticket encontrado
            </h3>
            <p>Clique em "Novo Ticket" para criar o primeiro ticket.</p>
          </div>
        ) : (
          tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="bg-white shadow-lg rounded-lg p-6"
              style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                border: ticket.ativo ? '2px solid #10b981' : '2px solid #9ca3af',
                transition: 'transform 0.2s ease, border-color 0.2s ease'
              }}
              onMouseEnter={e => {
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={e => {
                e.target.style.transform = 'translateY(0)';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                <div
                  style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    backgroundColor: ticket.ativo ? '#10b981' : '#9ca3af',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    color: 'white',
                    flexShrink: 0,
                    border: '2px solid #f3f4f6'
                  }}
                >
                  🎟️
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h2 style={{ 
                    fontSize: '18px', 
                    fontWeight: '600', 
                    margin: '0 0 6px 0',
                    color: '#1f2937',
                    lineHeight: '1.2'
                  }}>
                    Ticket #{ticket.id}
                  </h2>
                  
                  <div style={{
                    display: 'inline-block',
                    backgroundColor: '#f3f4f6',
                    color: '#374151',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: '500',
                    marginBottom: '8px'
                  }}>
                    {getTipoEstadiaTexto(ticket.tipo_estadia)}
                  </div>
                  
                  <p style={{ 
                    fontSize: '14px', 
                    color: ticket.ativo ? '#10b981' : '#ef4444', 
                    margin: '4px 0',
                    fontWeight: '600'
                  }}>
                    {ticket.ativo ? 'ATIVO' : 'ENCERRADO'}
                  </p>
                  <p style={{ 
                    fontSize: '14px', 
                    color: '#6b7280', 
                    margin: '4px 0',
                    fontWeight: '500'
                  }}>
                    Cliente: {ticket.cliente?.nome || 'N/A'}
                  </p>
                  <p style={{ 
                    fontSize: '14px', 
                    color: '#6b7280', 
                    margin: '4px 0',
                    fontWeight: '500'
                  }}>
                    Carro: {ticket.carro?.placa || 'N/A'}
                  </p>
                  <p style={{ 
                    fontSize: '14px', 
                    color: '#6b7280', 
                    margin: '4px 0',
                    fontWeight: '500'
                  }}>
                    Vaga: {ticket.vaga?.numero || 'N/A'}
                  </p>
                  <p style={{ 
                    fontSize: '12px', 
                    color: '#9ca3af', 
                    margin: '4px 0'
                  }}>
                    Entrada: {formatDateTimeBR(ticket.hora_entrada)}
                  </p>
                  {!ticket.ativo && (
                    <p style={{ 
                      fontSize: '12px', 
                      color: '#9ca3af', 
                      margin: '4px 0'
                    }}>
                      Saída: {formatDateTimeBR(ticket.hora_saida)}
                    </p>
                  )}
                  {!ticket.ativo && ticket.valor_pago && (
                    <p style={{ 
                      fontSize: '14px', 
                      color: '#059669', 
                      margin: '4px 0',
                      fontWeight: '600'
                    }}>
                      Total a pagar: R$ {parseFloat(ticket.valor_pago).toFixed(2)}
                    </p>
                  )}
                </div>
              </div>
              
              <div style={{ 
                display: 'flex', 
                gap: '6px', 
                justifyContent: 'flex-end',
                marginTop: '8px'
              }}>
                <button
                  onClick={() => handleEdit(ticket)}
                  style={{
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 16px',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s ease'
                  }}
                  onMouseEnter={e => e.target.style.backgroundColor = '#2563eb'}
                  onMouseLeave={e => e.target.style.backgroundColor = '#3b82f6'}
                >
                  ✏️ Editar
                </button>
                {ticket.ativo && (
                  <button
                    onClick={() => handleEncerrar(ticket)}
                    style={{
                      backgroundColor: '#ef4444',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '8px 16px',
                      fontSize: '14px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'background-color 0.2s ease'
                    }}
                    onMouseEnter={e => e.target.style.backgroundColor = '#dc2626'}
                    onMouseLeave={e => e.target.style.backgroundColor = '#ef4444'}
                  >
                    🔚 Encerrar
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal de Novo/Editar Ticket */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>{isEditing ? 'Editar Ticket' : 'Novo Ticket'}</h2>
              <button 
                onClick={() => setShowModal(false)}
                className="modal-close"
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Cliente * ({clientesParaSelect.length} clientes disponíveis)</label>
                  <select
                    name="cliente_id"
                    value={formData.cliente_id}
                    onChange={onClienteChange}
                    className={errors.cliente_id ? 'error' : ''}
                  >
                    <option value="">Selecione um cliente</option>
                    {clientesParaSelect.map((cliente) => (
                      <option key={cliente.id} value={cliente.id}>
                        ID:{cliente.id} - {cliente.nome} - {cliente.cpf} - {cliente.telefone}
                      </option>
                    ))}
                  </select>
                  {errors.cliente_id && <span className="error-message">{errors.cliente_id}</span>}
                </div>

                <div className="form-group">
                  <label>Carro * ({carrosDisponiveis.length} carros disponíveis)</label>
                  <select
                    name="carro_id"
                    value={formData.carro_id}
                    onChange={handleChange}
                    className={errors.carro_id ? 'error' : ''}
                    disabled={!formData.cliente_id}
                  >
                    <option value="">
                      {formData.cliente_id 
                        ? (carrosDisponiveis.length > 0 
                            ? 'Selecione um carro disponível' 
                            : 'Todos os carros do cliente estão ocupados')
                        : 'Selecione um cliente primeiro'
                      }
                    </option>
                    {carrosDisponiveis.map(carro => (
                      <option key={carro.id} value={carro.id}>
                        {carro.placa}
                      </option>
                    ))}
                  </select>
                  {errors.carro_id && <span className="error-message">{errors.carro_id}</span>}
                </div>

                <div className="form-group">
                  <label>Tipo de Estadia *</label>
                  <select
                    name="tipo_estadia"
                    value={formData.tipo_estadia}
                    onChange={handleChange}
                  >
                    <option value="hora">Por hora - R$ 5,00/hora</option>
                    <option value="diaria">Diária - R$ 25,00/dia</option>
                    <option value="mensal">Mensal - R$ 200,00/mês</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Vaga * ({vagasFiltradas.length} vagas disponíveis)</label>
                  <select
                    name="vaga_id"
                    value={formData.vaga_id}
                    onChange={handleChange}
                    className={errors.vaga_id ? 'error' : ''}
                  >
                    <option value="">
                      {formData.tipo_estadia 
                        ? `Selecione uma vaga para ${formData.tipo_estadia}` 
                        : 'Selecione o tipo de estadia primeiro'
                      }
                    </option>
                    {vagasFiltradas.map(vaga => (
                      <option key={vaga.id} value={vaga.id}>
                        Vaga {vaga.numero}
                      </option>
                    ))}
                  </select>
                  {errors.vaga_id && <span className="error-message">{errors.vaga_id}</span>}
                </div>

                <div className="form-group">
                  <label>Hora de Entrada *</label>
                  <input
                    type="datetime-local"
                    name="hora_entrada"
                    value={formData.hora_entrada}
                    onChange={handleChange}
                    className={errors.hora_entrada ? 'error' : ''}
                    style={{
                      width: '60%',
                      padding: '8px',
                      fontSize: '14px'
                    }}
                  />
                  {errors.hora_entrada && <span className="error-message">{errors.hora_entrada}</span>}
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="btn btn-secondary"
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {isEditing ? 'Atualizar' : 'Criar'} Ticket
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Encerrar Ticket */}
      {showEncerrarModal && selectedTicket && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>Encerrar Ticket #{selectedTicket.id}</h2>
              <button 
                onClick={() => setShowEncerrarModal(false)}
                className="modal-close"
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="ticket-summary">
                <p><strong>Cliente:</strong> {selectedTicket.cliente?.nome}</p>
                <p><strong>Carro:</strong> {selectedTicket.carro?.placa}</p>
                <p><strong>Entrada:</strong> {formatDateTimeBR(selectedTicket.hora_entrada)}</p>
              </div>
              
              <div className="form-group">
                <label>Hora de Saída *</label>
                <input
                  type="datetime-local"
                  name="hora_saida"
                  value={encerrarData.hora_saida}
                  onChange={handleEncerrarChange}
                  required
                  style={{
                    width: '60%',
                    padding: '8px',
                    fontSize: '14px'
                  }}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setShowEncerrarModal(false)}
                  className="btn btn-secondary"
                >
                  Cancelar
                </button>
                <button 
                  onClick={confirmEncerrar}
                  className="btn btn-danger"
                >
                  Encerrar Ticket
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Editar Hora de Saída (Tickets Inativos) */}
      {showEditSaidaModal && selectedTicket && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>Editar Hora de Saída - Ticket #{selectedTicket.id}</h2>
              <button 
                onClick={() => setShowEditSaidaModal(false)}
                className="modal-close"
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="ticket-summary" style={{ marginBottom: '20px', padding: '16px', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
                <p><strong>Cliente:</strong> {selectedTicket.cliente?.nome}</p>
                <p><strong>Carro:</strong> {selectedTicket.carro?.placa}</p>
                <p><strong>Entrada:</strong> {formatDateTimeBR(selectedTicket.hora_entrada)}</p>
              </div>
              
              <div className="form-group">
                <label>Hora de Saída *</label>
                <input
                  type="datetime-local"
                  name="hora_saida"
                  value={editSaidaData.hora_saida}
                  onChange={handleEditSaidaChange}
                  required
                  style={{
                    width: '60%',
                    padding: '8px',
                    border: '2px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setShowEditSaidaModal(false)}
                  className="btn btn-secondary"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleEditSaidaSubmit}
                  className="btn btn-primary"
                >
                  Salvar Alteração
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
