import { useEffect, useMemo, useState } from "react";
import api from "../api";

export default function Carros() {
  const [carros, setCarros] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedCarro, setSelectedCarro] = useState(null);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    placa: "",
    cliente_id: "",
  });

  const clientesAtivos = useMemo(
    () => clientes
      .filter((c) => c.ativo === true)
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR', { 
        sensitivity: 'accent',
        ignorePunctuation: true,
        numeric: true
      })),
    [clientes]
  );

  // Clientes para o select: inclui todos os ativos + o cliente atual do carro (se estiver editando)
  const clientesParaSelect = useMemo(() => {
    let clientesDisponiveis = [...clientesAtivos];
    
    // Se estamos editando e o cliente do carro não está na lista de ativos, adicionar ele
    if (isEditing && selectedCarro && selectedCarro.cliente) {
      const clienteDoCarroEstaAtivo = clientesAtivos.find(c => c.id === selectedCarro.cliente_id);
      if (!clienteDoCarroEstaAtivo) {
        clientesDisponiveis.push(selectedCarro.cliente);
        // Reordenar a lista
        clientesDisponiveis.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR', { 
          sensitivity: 'accent',
          ignorePunctuation: true,
          numeric: true
        }));
      }
    }
    
    return clientesDisponiveis;
  }, [clientesAtivos, isEditing, selectedCarro]);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      console.log("Carregando dados de carros e clientes...");
      const [carsRes, cliRes] = await Promise.all([
        api.get("/carros?with=cliente"),
        api.get("/clientes"),
      ]);
      console.log("Carros carregados:", carsRes.data);
      console.log("Clientes carregados:", cliRes.data);
      setCarros(carsRes.data);
      setClientes(cliRes.data);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((s) => ({ ...s, [name]: value }));
    // Limpar erro específico quando o usuário começar a digitar
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const resetForm = () => {
    setFormData({
      placa: "",
      cliente_id: "",
    });
    setErrors({});
    setIsEditing(false);
    setSelectedCarro(null);
  };

  const formatPlaca = (placa) => {
    // Remove caracteres não alfanuméricos e converte para maiúsculas
    const cleaned = placa.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    
    // Formato brasileiro: ABC1234 ou ABC1D23 (Mercosul)
    if (cleaned.length <= 7) {
      // Formato antigo: ABC1234
      return cleaned.replace(/^([A-Z]{0,3})([0-9]{0,4})$/, '$1$2');
    } else {
      // Formato Mercosul: ABC1D23
      return cleaned.replace(/^([A-Z]{0,3})([0-9])([A-Z])([0-9]{0,2})$/, '$1$2$3$4');
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.placa.trim()) {
      newErrors.placa = 'Placa é obrigatória';
    } else if (formData.placa.length < 7) {
      newErrors.placa = 'Placa deve ter pelo menos 7 caracteres';
    }
    
    if (!formData.cliente_id) {
      newErrors.cliente_id = 'Cliente é obrigatório';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const payload = {
        placa: formData.placa.trim().toUpperCase(),
        cliente_id: parseInt(formData.cliente_id)
      };
      
      console.log("Enviando dados do carro:", payload);
      
      let response;
      if (isEditing) {
        response = await api.put(`/carros/${selectedCarro.id}`, payload);
      } else {
        response = await api.post("/carros", payload);
      }
      
      console.log("Carro salvo:", response.data);
      
      setShowModal(false);
      resetForm();
      fetchAll();
    } catch (error) {
      console.error("Erro ao salvar carro:", error);
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else if (error.response?.data?.message) {
        alert("Erro: " + error.response.data.message);
      }
    }
  };

  const handleEdit = (carro) => {
    console.log("=== EDITANDO CARRO ===");
    console.log("Carro completo:", carro);
    console.log("Cliente ID do carro:", carro.cliente_id);
    console.log("Cliente do carro:", carro.cliente);
    console.log("Clientes disponíveis:", clientes.length);
    console.log("Clientes ativos:", clientesAtivos.length);
    
    setSelectedCarro(carro);
    setIsEditing(true);
    
    // Definir os dados do formulário
    const novoFormData = {
      placa: carro.placa || "",
      cliente_id: carro.cliente_id ? String(carro.cliente_id) : "",
    };
    
    console.log("Novo form data:", novoFormData);
    setFormData(novoFormData);
    setShowModal(true);
  };

  const handleDelete = (carro) => {
    setSelectedCarro(carro);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedCarro) return;
    
    try {
      await api.delete(`/carros/${selectedCarro.id}`);
      setShowDeleteModal(false);
      setSelectedCarro(null);
      fetchAll();
    } catch (error) {
      console.error("Erro ao excluir carro:", error);
    }
  };

  const handleCreateNew = () => {
    resetForm();
    setShowModal(true);
  };

  return (
    <div className="dashboard-container-white">
      <div className="dashboard-welcome-header">
        <span className="home-icon">🚗</span>
        <span className="welcome-text">Carros Cadastrados</span>
      </div>
      
      <div style={{
        display: 'flex',
        justifyContent: 'flex-start',
        marginTop: '16px',
        marginBottom: '32px',
        paddingLeft: '20px'
      }}>
        <button
          onClick={handleCreateNew}
          className="btn-primary"
        >
          + Novo Carro
        </button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '20px',
        padding: '0 20px'
      }}>
        {carros.map((carro) => (
          <div
            key={carro.id}
            className="bg-white shadow-lg rounded-lg p-6"
            style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              border: '1px solid rgba(0, 0, 0, 0.1)',
              transition: 'transform 0.2s ease, border-color 0.2s ease'
            }}
            onMouseEnter={e => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.borderColor = 'rgba(59, 130, 246, 0.3)';
            }}
            onMouseLeave={e => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.borderColor = 'rgba(0, 0, 0, 0.1)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
              <div
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  backgroundColor: '#3b82f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  color: 'white',
                  flexShrink: 0,
                  border: '2px solid #f3f4f6'
                }}
              >
                🚗
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h2 style={{ 
                  fontSize: '18px', 
                  fontWeight: '600', 
                  margin: '0 0 6px 0',
                  color: '#1f2937',
                  lineHeight: '1.2'
                }}>
                  {carro.placa}
                </h2>
                <p style={{ 
                  fontSize: '14px', 
                  color: '#6b7280', 
                  margin: '4px 0',
                  fontWeight: '500'
                }}>
                  Cliente: {carro.cliente?.nome || 'N/A'}
                </p>
                <p style={{ 
                  fontSize: '14px', 
                  color: '#6b7280', 
                  margin: '4px 0',
                  fontWeight: '500'
                }}>
                  CPF: {carro.cliente?.cpf || 'N/A'}
                </p>
                <p style={{ 
                  fontSize: '12px', 
                  color: '#9ca3af', 
                  margin: '4px 0'
                }}>
                  ID do cliente: {carro.cliente_id}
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
                onClick={() => handleEdit(carro)}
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
                onClick={() => handleDelete(carro)}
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
                🗑️ Excluir
              </button>
            </div>
          </div>
        ))}
        
        {carros.length === 0 && (
          <div style={{
            gridColumn: '1 / -1',
            textAlign: 'center',
            padding: '60px 20px',
            color: '#6b7280'
          }}>
            <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🚗</div>
            <h3 style={{ 
              fontSize: '1.5rem', 
              fontWeight: '600', 
              margin: '0 0 8px 0',
              color: '#374151'
            }}>
              Nenhum carro cadastrado
            </h3>
            <p style={{ 
              fontSize: '1rem', 
              margin: '0',
              color: '#6b7280'
            }}>
              Clique em "Novo Carro" para começar
            </p>
          </div>
        )}
      </div>

      {/* Modal Principal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>{isEditing ? 'Editar Carro' : 'Novo Carro'}</h2>
              <button 
                onClick={() => setShowModal(false)}
                className="modal-close"
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>Placa *</label>
                <input
                  type="text"
                  name="placa"
                  value={formData.placa}
                  onChange={(e) => {
                    const formatted = formatPlaca(e.target.value);
                    setFormData(prev => ({ ...prev, placa: formatted }));
                    if (errors.placa) {
                      setErrors(prev => ({ ...prev, placa: '' }));
                    }
                  }}
                  placeholder="ABC1234 ou ABC1D23"
                  maxLength="8"
                  className={errors.placa ? 'error' : ''}
                  style={{
                    width: '200px',
                    maxWidth: '200px'
                  }}
                />
                {errors.placa && <span className="error-message">{errors.placa}</span>}
              </div>

              <div className="form-group">
                <label>Cliente * ({clientesParaSelect.length} clientes disponíveis)</label>
                <select
                  name="cliente_id"
                  value={formData.cliente_id}
                  onChange={handleChange}
                  className={errors.cliente_id ? 'error' : ''}
                >
                  <option value="">Selecione um cliente</option>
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
                {clientesAtivos.length === 0 && (
                  <div className="info-message">
                    ⚠️ Nenhum cliente ativo encontrado. Ative alguns clientes primeiro.
                  </div>
                )}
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

      {/* Modal de Confirmação de Exclusão */}
      {showDeleteModal && selectedCarro && (
        <div className="modal-overlay">
          <div className="modal-container modal-small">
            <div className="modal-header">
              <h2>Confirmar Exclusão</h2>
            </div>
            
            <div className="modal-body">
              <div className="delete-confirmation">
                <div className="warning-icon">⚠️</div>
                <p>Tem certeza que deseja excluir este carro?</p>
                <div className="item-details">
                  <strong>Placa:</strong> {selectedCarro.placa}<br/>
                  <strong>Cliente:</strong> {selectedCarro.cliente?.nome || 'N/A'}
                </div>
                <p className="warning-text">Esta ação não pode ser desfeita.</p>
              </div>
            </div>
            
            <div className="modal-actions">
              <button 
                onClick={() => setShowDeleteModal(false)}
                className="btn-secondary"
              >
                Cancelar
              </button>
              <button 
                onClick={confirmDelete}
                className="btn-danger"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
