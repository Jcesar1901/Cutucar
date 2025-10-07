import { useEffect, useMemo, useState } from "react";
import api from "../api";
import { formatDateTimeBR } from "../utils/dateUtils";

export default function Vagas() {
  const [vagas, setVagas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [carros, setCarros] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showEncerrarModal, setShowEncerrarModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedVaga, setSelectedVaga] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    tipo_vaga: 1,
  });

  const [encerrarData, setEncerrarData] = useState({
    hora_saida: "",
  });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      console.log("Carregando dados de vagas...");
      const [vagasRes, clientesRes, carrosRes] = await Promise.all([
        api.get("/vagas"),
        api.get("/clientes"),
        api.get("/carros?with=cliente"),
      ]);
      console.log("Vagas carregadas:", vagasRes.data);
      setVagas(vagasRes.data);
      setClientes(clientesRes.data);
      setCarros(carrosRes.data);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((s) => ({ 
      ...s, 
      [name]: type === 'checkbox' ? checked : value 
    }));
    // Limpar erro específico quando o usuário começar a digitar
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const resetForm = () => {
    setFormData({
      tipo_vaga: 1,
    });
    setErrors({});
    setIsEditing(false);
    setSelectedVaga(null);
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.tipo_vaga || ![1, 2, 3].includes(parseInt(formData.tipo_vaga))) {
      newErrors.tipo_vaga = 'Tipo de vaga é obrigatório';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const payload = {
        tipo_vaga: parseInt(formData.tipo_vaga)
      };
      
      console.log("Enviando dados da vaga:", payload);
      
      let response;
      if (isEditing) {
        response = await api.put(`/vagas/${selectedVaga.id}`, payload);
      } else {
        response = await api.post("/vagas", payload);
      }
      
      console.log("Vaga salva:", response.data);
      
      setShowModal(false);
      resetForm();
      fetchAll();
    } catch (error) {
      console.error("Erro ao salvar vaga:", error);
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else if (error.response?.data?.message) {
        alert("Erro: " + error.response.data.message);
      }
    }
  };

  const handleEdit = (vaga) => {
    console.log("=== EDITANDO VAGA ===");
    console.log("Vaga completa:", vaga);
    
    setSelectedVaga(vaga);
    setIsEditing(true);
    
    const novoFormData = {
      tipo_vaga: vaga.tipo_vaga || 1,
    };
    
    console.log("Novo form data:", novoFormData);
    setFormData(novoFormData);
    setShowModal(true);
  };

  const handleEncerrar = (vaga) => {
    if (vaga.ticket_ativo) {
      setSelectedVaga(vaga);
      setSelectedTicket(vaga.ticket_ativo);
      setEncerrarData({ hora_saida: "" });
      setShowEncerrarModal(true);
    }
  };

  const handleEncerrarChange = (e) => {
    const { name, value } = e.target;
    setEncerrarData((s) => ({ ...s, [name]: value }));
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
      setSelectedVaga(null);
      setEncerrarData({ hora_saida: "" });
      fetchAll(); // Recarrega as vagas para atualizar o status
    } catch (error) {
      console.error("Erro ao encerrar ticket:", error);
      alert("Erro ao encerrar ticket");
    }
  };



  const handleCreateNew = () => {
    resetForm();
    setShowModal(true);
  };

  // Função para converter tipo_vaga em texto
  const getTipoVagaTexto = (tipo_vaga) => {
    switch(tipo_vaga) {
      case 1: return 'Por hora';
      case 2: return 'Diária';
      case 3: return 'Mensal';
      default: return 'Não definido';
    }
  };

  // Estatísticas das vagas
  const vagasStats = useMemo(() => {
    const total = vagas.length;
    const ocupadas = vagas.filter(v => v.ocupada).length;
    const livres = total - ocupadas;
    
    return { total, ocupadas, livres };
  }, [vagas]);

  return (
    <div className="dashboard-container-white">
      <div className="dashboard-welcome-header">
        <span className="home-icon">🅿️</span>
        <span className="welcome-text">Gerenciamento de Vagas</span>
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
          + Nova Vaga
        </button>
        
        <div style={{
          display: 'flex',
          gap: '24px',
          fontSize: '14px',
          color: '#6b7280'
        }}>
          <span>Total: <strong>{vagasStats.total}</strong></span>
          <span style={{ color: '#059669' }}>Livres: <strong>{vagasStats.livres}</strong></span>
          <span style={{ color: '#dc2626' }}>Ocupadas: <strong>{vagasStats.ocupadas}</strong></span>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '20px',
        padding: '0 20px'
      }}>
        {vagas.map((vaga) => (
          <div
            key={vaga.id}
            className="bg-white shadow-lg rounded-lg p-6"
            style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              border: `2px solid ${vaga.ocupada ? '#dc2626' : '#059669'}`,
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
                  backgroundColor: vaga.ocupada ? '#dc2626' : '#059669',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  color: 'white',
                  flexShrink: 0,
                  border: '2px solid #f3f4f6'
                }}
              >
                🅿️
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h2 style={{ 
                  fontSize: '18px', 
                  fontWeight: '600', 
                  margin: '0 0 6px 0',
                  color: '#1f2937',
                  lineHeight: '1.2'
                }}>
                  Vaga número {vaga.numero}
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
                  {getTipoVagaTexto(vaga.tipo_vaga)}
                </div>
                
                {vaga.ocupada && vaga.ticket_ativo ? (
                  <>
                    <p style={{ 
                      fontSize: '14px', 
                      color: '#dc2626', 
                      margin: '4px 0',
                      fontWeight: '600'
                    }}>
                      OCUPADA
                    </p>
                    <p style={{ 
                      fontSize: '14px', 
                      color: '#6b7280', 
                      margin: '4px 0',
                      fontWeight: '500'
                    }}>
                      Carro: {vaga.ticket_ativo.carro?.placa || 'N/A'}
                    </p>
                    <p style={{ 
                      fontSize: '14px', 
                      color: '#6b7280', 
                      margin: '4px 0',
                      fontWeight: '500'
                    }}>
                      Cliente: {vaga.ticket_ativo.cliente?.nome || 'N/A'}
                    </p>
                    <p style={{ 
                      fontSize: '12px', 
                      color: '#9ca3af', 
                      margin: '4px 0'
                    }}>
                      Entrada: {formatDateTimeBR(vaga.ticket_ativo.hora_entrada)}
                    </p>
                  </>
                ) : (
                  <>
                    <p style={{ 
                      fontSize: '14px', 
                      color: '#059669', 
                      margin: '4px 0',
                      fontWeight: '600'
                    }}>
                      LIVRE
                    </p>
                    <p style={{ 
                      fontSize: '12px', 
                      color: '#9ca3af', 
                      margin: '4px 0'
                    }}>
                      Disponível para uso
                    </p>
                  </>
                )}
              </div>
            </div>
            
            <div style={{ 
              display: 'flex', 
              justifyContent: 'flex-end',
              marginTop: '8px'
            }}>
              {vaga.ocupada && vaga.ticket_ativo ? (
                <button
                  onClick={() => handleEncerrar(vaga)}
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
              ) : (
                <button
                  onClick={() => handleEdit(vaga)}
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
              )}
            </div>
          </div>
        ))}
        
        {vagas.length === 0 && (
          <div style={{
            gridColumn: '1 / -1',
            textAlign: 'center',
            padding: '60px 20px',
            color: '#6b7280'
          }}>
            <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🅿️</div>
            <h3 style={{ 
              fontSize: '1.5rem', 
              fontWeight: '600', 
              margin: '0 0 8px 0',
              color: '#374151'
            }}>
              Nenhuma vaga cadastrada
            </h3>
            <p style={{ 
              fontSize: '1rem', 
              margin: '0',
              color: '#6b7280'
            }}>
              Clique em "Nova Vaga" para começar
            </p>
          </div>
        )}
      </div>

      {/* Modal Principal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>{isEditing ? 'Editar Vaga' : 'Nova Vaga'}</h2>
              <button 
                onClick={() => setShowModal(false)}
                className="modal-close"
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>Tipo de Vaga *</label>
                <div style={{ 
                  backgroundColor: '#f8f9fa', 
                  padding: '12px', 
                  borderRadius: '8px', 
                  marginBottom: '12px',
                  fontSize: '14px',
                  color: '#6b7280'
                }}>
                  <strong>Valores por tipo de vaga:</strong><br/>
                  • Por hora: R$ 5,00/hora<br/>
                  • Diária: R$ 25,00/dia<br/>
                  • Mensal: R$ 200,00/mês
                </div>
                <select
                  name="tipo_vaga"
                  value={formData.tipo_vaga}
                  onChange={handleChange}
                  className={errors.tipo_vaga ? 'error' : ''}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1px solid #d1d5db',
                    fontSize: '14px'
                  }}
                >
                  <option value={1}>Por hora - R$ 5,00/hora</option>
                  <option value={2}>Diária - R$ 25,00/dia</option>
                  <option value={3}>Mensal - R$ 200,00/mês</option>
                </select>
                {errors.tipo_vaga && <span className="error-message">{errors.tipo_vaga}</span>}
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
      {showEncerrarModal && selectedTicket && selectedVaga && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>Encerrar Ticket - Vaga {selectedVaga.numero}</h2>
              <button 
                onClick={() => setShowEncerrarModal(false)}
                className="modal-close"
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="ticket-summary" style={{ 
                marginBottom: '20px', 
                padding: '16px', 
                backgroundColor: '#f9fafb', 
                borderRadius: '8px' 
              }}>
                <p><strong>Cliente:</strong> {selectedTicket.cliente?.nome}</p>
                <p><strong>Carro:</strong> {selectedTicket.carro?.placa}</p>
                <p><strong>Vaga:</strong> {selectedVaga.numero} ({selectedVaga.tipo_vaga === 1 ? 'Por hora' : selectedVaga.tipo_vaga === 2 ? 'Diária' : 'Mensal'})</p>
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
                    fontSize: '14px',
                    border: '2px solid #d1d5db',
                    borderRadius: '8px'
                  }}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setShowEncerrarModal(false)}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
                <button 
                  onClick={confirmEncerrar}
                  className="btn-primary"
                  style={{ backgroundColor: '#ef4444' }}
                >
                  Encerrar Ticket
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
