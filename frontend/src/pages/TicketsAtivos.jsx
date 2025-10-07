import { useEffect, useMemo, useState } from "react";
import api from "../api";
import { formatDateTimeBR, formatDateForInput } from "../utils/dateUtils";

export default function TicketsAtivos() {
  const [tickets, setTickets] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [carros, setCarros] = useState([]);
  const [vagas, setVagas] = useState([]);
  const [carrosCliente, setCarrosCliente] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showEncerrarModal, setShowEncerrarModal] = useState(false);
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

  // Filtra apenas clientes ativos e ordena alfabeticamente (mesma lógica do Carros.jsx)
  const clientesAtivos = useMemo(
    () => {
      const filtrados = clientes
        .filter((c) => c.ativo === true)
        .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR', { 
          sensitivity: 'accent',
          ignorePunctuation: true,
          numeric: true
        }));
      console.log("Clientes filtrados (ativos):", filtrados);
      return filtrados;
    },
    [clientes]
  );

  // Clientes para o select: apenas os ativos (sem lógica de edição para tickets)
  const clientesParaSelect = useMemo(() => {
    return clientesAtivos;
  }, [clientesAtivos]);

  // IDs dos carros que já estão ocupados (em tickets ativos)
  const carrosOcupados = useMemo(() => {
    return tickets.map(ticket => ticket.carro_id).filter(Boolean);
  }, [tickets]);

  // Carros do cliente filtrados (excluindo os ocupados)
  const carrosDisponiveis = useMemo(() => {
    const disponiveis = carrosCliente.filter(carro => !carrosOcupados.includes(carro.id));
    console.log("Carros ocupados:", carrosOcupados);
    console.log("Carros do cliente:", carrosCliente.map(c => c.id));
    console.log("Carros disponíveis:", disponiveis.map(c => c.id));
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
      console.log("Nenhum tipo de estadia selecionado, mostrando todas as vagas disponíveis");
      return vagasDisponiveis; // Se não selecionou tipo, mostra todas disponíveis
    }
    
    // Mapear tipo_estadia para tipo_vaga
    const tipoVagaMap = {
      'hora': 1,
      'diaria': 2,
      'mensal': 3
    };
    
    const tipoVagaDesejado = tipoVagaMap[formData.tipo_estadia];
    const filtradas = vagasDisponiveis.filter(vaga => vaga.tipo_vaga === tipoVagaDesejado);
    console.log(`Vagas filtradas para tipo "${formData.tipo_estadia}" (tipo_vaga=${tipoVagaDesejado}):`, filtradas);
    return filtradas;
  }, [vagasDisponiveis, formData.tipo_estadia]);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      console.log("Carregando dados de tickets...");
      const [ticketsRes, clientesRes, carrosRes, vagasRes] = await Promise.all([
        api.get("/tickets-ativos"),
        api.get("/clientes"), // Carrega todos os clientes (mesma lógica do Carros.jsx)
        api.get("/carros?with=cliente"),
        api.get("/vagas-livres"), // Carrega apenas vagas disponíveis
      ]);
      console.log("Tickets carregados:", ticketsRes.data);
      console.log("Todos os clientes carregados:", clientesRes.data);
      console.log("Clientes ativos encontrados:", clientesRes.data.filter(c => c.ativo === true));
      console.log("Vagas livres carregadas:", vagasRes.data);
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
    
    // Se mudou o tipo de estadia, limpar a vaga selecionada
    if (name === 'tipo_estadia') {
      setFormData((s) => ({ ...s, [name]: value, vaga_id: '' }));
    } else {
      setFormData((s) => ({ ...s, [name]: value }));
    }
    
    // Limpar erro específico quando o usuário começar a digitar
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleEncerrarChange = (e) => {
    const { name, value } = e.target;
    setEncerrarData((s) => ({ ...s, [name]: value }));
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

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.cliente_id) {
      newErrors.cliente_id = 'Cliente é obrigatório';
    }
    if (!formData.carro_id) {
      newErrors.carro_id = 'Carro é obrigatório';
    }
    if (!formData.vaga_id) {
      newErrors.vaga_id = 'Vaga é obrigatória';
    }
    if (!formData.hora_entrada) {
      newErrors.hora_entrada = 'Hora de entrada é obrigatória';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const payload = {
        cliente_id: parseInt(formData.cliente_id),
        carro_id: parseInt(formData.carro_id),
        vaga_id: parseInt(formData.vaga_id),
        tipo_estadia: formData.tipo_estadia,
        hora_entrada: formData.hora_entrada
      };
      
      console.log("Enviando dados do ticket:", payload);
      
      let response;
      if (isEditing) {
        response = await api.put(`/tickets/${selectedTicket.id}`, payload);
      } else {
        response = await api.post("/tickets", payload);
      }
      
      console.log("Ticket salvo:", response.data);
      
      setShowModal(false);
      resetForm();
      fetchAll();
    } catch (error) {
      console.error("Erro ao salvar ticket:", error);
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else if (error.response?.data?.message) {
        alert("Erro: " + error.response.data.message);
      }
    }
  };

  const handleEdit = async (ticket) => {
    console.log("=== EDITANDO TICKET ===");
    console.log("Ticket completo:", ticket);
    
    setSelectedTicket(ticket);
    setIsEditing(true);
    
    // Carregar carros do cliente
    if (ticket.cliente_id) {
      try {
        const res = await api.get(`/clientes/${ticket.cliente_id}/carros`);
        setCarrosCliente(res.data);
      } catch (error) {
        console.error("Erro ao carregar carros do cliente:", error);
        setCarrosCliente([]);
      }
    }
    
    const novoFormData = {
      cliente_id: ticket.cliente_id ? String(ticket.cliente_id) : "",
      carro_id: ticket.carro_id ? String(ticket.carro_id) : "",
      vaga_id: ticket.vaga_id ? String(ticket.vaga_id) : "",
      tipo_estadia: ticket.tipo_estadia || "hora",
      hora_entrada: formatDateForInput(ticket.hora_entrada),
    };
    
    console.log("Novo form data:", novoFormData);
    setFormData(novoFormData);
    setShowModal(true);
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

  const handleCreateNew = () => {
    resetForm();
    setShowModal(true);
  };

  // Função para converter tipo_estadia em texto
  const getTipoEstadiaTexto = (tipo_estadia) => {
    switch(tipo_estadia) {
      case 'hora': return 'Por hora';
      case 'diaria': return 'Diária';
      case 'mensal': return 'Mensal';
      default: return 'Não definido';
    }
  };

  // Estatísticas dos tickets
  const ticketsStats = useMemo(() => {
    const total = tickets.length;
    
    return { total };
  }, [tickets]);

  return (
    <div className="dashboard-container-white">
      <div className="dashboard-welcome-header">
        <span className="home-icon">🎟️</span>
        <span className="welcome-text">Tickets Ativos</span>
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
          <span>Total Ativos: <strong>{ticketsStats.total}</strong></span>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
        gap: '20px',
        padding: '0 20px'
      }}>
        {tickets.map((ticket) => (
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
              border: '2px solid #10b981',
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
                  backgroundColor: '#10b981',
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
                  color: '#10b981', 
                  margin: '4px 0',
                  fontWeight: '600'
                }}>
                  ATIVO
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
            </div>
          </div>
        ))}
        
        {tickets.length === 0 && (
          <div style={{
            gridColumn: '1 / -1',
            textAlign: 'center',
            padding: '60px 20px',
            color: '#6b7280'
          }}>
            <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🎟️</div>
            <h3 style={{ 
              fontSize: '1.5rem', 
              fontWeight: '600', 
              margin: '0 0 8px 0',
              color: '#374151'
            }}>
              Nenhum ticket ativo
            </h3>
            <p style={{ 
              fontSize: '1rem', 
              margin: '0',
              color: '#6b7280'
            }}>
              Clique em "Novo Ticket" para começar
            </p>
          </div>
        )}
      </div>

      {/* Modal Principal */}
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
              <div className="form-group">
                <label>Cliente * ({clientesParaSelect.length} clientes disponíveis)</label>
                <select
                  name="cliente_id"
                  value={formData.cliente_id}
                  onChange={onClienteChange}
                  className={errors.cliente_id ? 'error' : ''}
                >
                  <option value="">Selecione um cliente</option>
                  {clientesParaSelect.length === 0 && (
                    <option value="" disabled>
                      Nenhum cliente ativo encontrado
                    </option>
                  )}
                  {clientesParaSelect.map((cliente) => {
                    const clienteId = String(cliente.id);
                    const isSelected = clienteId === formData.cliente_id;
                    console.log(`Cliente ${cliente.nome} (ID: ${clienteId}) - Selected: ${isSelected} - FormData: ${formData.cliente_id}`);
                    
                    return (
                      <option key={cliente.id} value={clienteId}>
                        ID:{cliente.id} - {cliente.nome} - {cliente.cpf} - {cliente.telefone}
                        {!cliente.ativo && ' (INATIVO)'}
                      </option>
                    );
                  })}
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
                <label>Vaga * ({vagasFiltradas.length} vagas disponíveis para {formData.tipo_estadia || 'tipo selecionado'})</label>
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
                />
                {errors.hora_entrada && <span className="error-message">{errors.hora_entrada}</span>}
              </div>
            </div>
            
            <div className="modal-actions">
              <button 
                onClick={() => setShowModal(false)}
                className="btn-secondary"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSubmit}
                className="btn-primary"
              >
                {isEditing ? 'Atualizar' : 'Cadastrar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Encerrar Ticket */}
      {showEncerrarModal && selectedTicket && (
        <div className="modal-overlay">
          <div className="modal-container modal-small">
            <div className="modal-header">
              <h2>Encerrar Ticket</h2>
            </div>
            
            <div className="modal-body">
              <div className="delete-confirmation">
                <div className="warning-icon">🔚</div>
                <p>Encerrar o ticket #{selectedTicket.id}?</p>
                <div className="item-details">
                  <strong>Cliente:</strong> {selectedTicket.cliente?.nome}<br/>
                  <strong>Carro:</strong> {selectedTicket.carro?.placa}<br/>
                  <strong>Vaga:</strong> {selectedTicket.vaga?.numero}
                </div>
                
                <div className="form-group" style={{ marginTop: '16px' }}>
                  <label>Hora de Saída *</label>
                  <input
                    type="datetime-local"
                    name="hora_saida"
                    value={encerrarData.hora_saida}
                    onChange={handleEncerrarChange}
                    style={{ width: '100%' }}
                  />
                </div>
              </div>
            </div>
            
            <div className="modal-actions">
              <button 
                onClick={() => setShowEncerrarModal(false)}
                className="btn-secondary"
              >
                Cancelar
              </button>
              <button 
                onClick={confirmEncerrar}
                className="btn-danger"
              >
                Encerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
