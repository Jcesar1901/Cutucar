import { useEffect, useState } from "react";
import api from "../api";

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [statusModal, setStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState(null);
  const [formData, setFormData] = useState({
    nome: "",
    cpf: "",
    telefone: "",
    ativo: true,
    foto: null,
  });
  const [selectedCliente, setSelectedCliente] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchClientes();
  }, []);

  const fetchClientes = async () => {
    try {
      setLoading(true);
      const res = await api.get("/clientes");
      setClientes(res.data);
    } catch (err) {
      console.error("Erro ao carregar clientes:", err);
      setError("Erro ao carregar clientes.");
    } finally {
      setLoading(false);
    }
  };

  const formatCPF = (value) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0,3)}.${digits.slice(3)}`;
    if (digits.length <= 9) return `${digits.slice(0,3)}.${digits.slice(3,6)}.${digits.slice(6)}`;
    return `${digits.slice(0,3)}.${digits.slice(3,6)}.${digits.slice(6,9)}-${digits.slice(9,11)}`;
  };

  const formatTelefone = (value) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length <= 2) return digits;
    if (digits.length <= 7) return `(${digits.slice(0,2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0,2)}) ${digits.slice(2,7)}-${digits.slice(7,11)}`;
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    
    // Limpar erro quando o usuário começar a digitar
    if (error && (name === "nome" || name === "cpf" || name === "telefone")) {
      setError("");
    }
    
    if (name === "cpf") setFormData(prev => ({ ...prev, cpf: formatCPF(value) }));
    else if (name === "telefone") setFormData(prev => ({ ...prev, telefone: formatTelefone(value) }));
    else if (name === "foto" && files && files[0]) setFormData(prev => ({ ...prev, foto: files[0] }));
    else if (type === "checkbox") setFormData(prev => ({ ...prev, [name]: checked }));
    else setFormData(prev => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({ nome: "", cpf: "", telefone: "", ativo: true, foto: null });
    setSelectedCliente(null);
  };

  const validateForm = () => {
    if (!formData.nome || !formData.nome.trim()) {
      setError("Campo nome não pode ficar em branco");
      return false;
    }
    if (!formData.cpf || !formData.cpf.trim()) {
      setError("CPF não pode ficar em branco");
      return false;
    }
    if (!formData.telefone || !formData.telefone.trim()) {
      setError("Telefone não pode ficar em branco");
      return false;
    }
    return true;
  };

  const handleCancel = () => {
    resetForm();
    setShowModal(false);
    setEditModal(false);
    setError("");
  };

  const handleSubmit = async () => {
    // Validar campos obrigatórios
    if (!validateForm()) {
      return;
    }

    try {
      // Usar FormData para enviar arquivos
      const data = new FormData();
      data.append('nome', formData.nome.trim());
      data.append('cpf', formData.cpf.trim());
      data.append('telefone', formData.telefone.trim());
      data.append('ativo', formData.ativo ? '1' : '0');
      
      // Só adicionar foto se realmente há um arquivo
      if (formData.foto && formData.foto instanceof File) {
        data.append('foto', formData.foto);
      }

      await api.post("/clientes", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setShowModal(false);
      resetForm();
      fetchClientes();
      setError(""); // Limpar erro em caso de sucesso
    } catch (err) {
      console.error(err);
      
      if (err.response?.data?.errors) {
        // Tratar erros de validação do backend
        const errors = err.response.data.errors;
        
        if (errors.cpf) {
          setError("Este CPF já está cadastrado");
        } else if (errors.nome) {
          setError("Erro no campo nome");
        } else if (errors.telefone) {
          setError("Erro no campo telefone");
        } else {
          setError("Erro de validação. Verifique os dados informados.");
        }
      } else {
        setError("Erro ao salvar cliente.");
      }
    }
  };

  const handleUpdate = async () => {
    // Validar campos obrigatórios
    if (!validateForm()) {
      return;
    }

    try {
      if (!selectedCliente) return;
      
      // Usar FormData para enviar arquivos
      const data = new FormData();
      data.append('nome', formData.nome.trim());
      data.append('cpf', formData.cpf.trim());
      data.append('telefone', formData.telefone.trim());
      data.append('ativo', formData.ativo ? '1' : '0');
      
      // Só adicionar foto se realmente há um arquivo novo
      if (formData.foto && formData.foto instanceof File) {
        data.append('foto', formData.foto);
      }
      
      // Laravel precisa do _method para PUT com FormData
      data.append('_method', 'PUT');

      await api.post(`/clientes/${selectedCliente.id}`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setEditModal(false);
      resetForm();
      fetchClientes();
      setError(""); // Limpar erro em caso de sucesso
    } catch (err) {
      console.error(err);
      
      if (err.response?.data?.errors) {
        // Tratar erros de validação do backend
        const errors = err.response.data.errors;
        
        if (errors.cpf) {
          setError("Este CPF já está cadastrado");
        } else if (errors.nome) {
          setError("Erro no campo nome");
        } else if (errors.telefone) {
          setError("Erro no campo telefone");
        } else {
          setError("Erro de validação. Verifique os dados informados.");
        }
      } else {
        setError("Erro ao atualizar cliente.");
      }
    }
  };

  const openStatusModal = (cliente) => {
    setSelectedCliente(cliente);
    setNewStatus(cliente.ativo);
    setStatusModal(true);
  };

  const toggleAtivo = async () => {
    try {
      console.log('Alterando status do cliente:', selectedCliente.id, 'para:', newStatus);
      const response = await api.put(`/clientes/${selectedCliente.id}`, { ativo: newStatus });
      console.log('Resposta da API:', response.data);
      setStatusModal(false);
      setNewStatus(null);
      setSelectedCliente(null);
      fetchClientes();
      setError(""); // Limpar erro em caso de sucesso
    } catch (err) {
      console.error('Erro completo:', err);
      console.error('Response data:', err.response?.data);
      console.error('Response status:', err.response?.status);
      setError(`Erro ao alterar estado do cliente: ${err.response?.data?.message || err.message}`);
    }
  };

  const handleCancelStatus = () => {
    setStatusModal(false);
    setSelectedCliente(null);
    setNewStatus(null);
    setError("");
  };

  return (
    <div className="clientes-container" style={{ padding: '24px' }}>
      <div className="dashboard-welcome-header">
        <span className="home-icon">👥</span>
        <span className="welcome-text">Clientes</span>
      </div>
      
      <div style={{
        display: 'flex',
        justifyContent: 'flex-start',
        marginTop: '16px',
        marginBottom: '32px',
        paddingLeft: '20px'
      }}>
        <button
          onClick={() => setShowModal(true)}
          className="btn-primary"
        >
          + Novo Cliente
        </button>
      </div>

      {loading && <p>Carregando clientes...</p>}
      {error && <p className="text-red-600">{error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6" style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', 
        gap: '24px',
        marginTop: '24px'
      }}>
        {clientes.map(cliente => (
          <div 
            key={cliente.id} 
            className="bg-white shadow-lg rounded-lg p-6"
            style={{
              backgroundColor: 'white',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
              borderRadius: '12px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              border: '1px solid rgba(0, 0, 0, 0.05)',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease'
            }}
            onMouseEnter={e => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
            }}
            onMouseLeave={e => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
              <img
                src={cliente.foto ? `http://localhost:8000/${cliente.foto}` : "https://via.placeholder.com/60"}
                alt="foto"
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '3px solid #f3f4f6',
                  flexShrink: 0
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <h2 style={{ 
                  fontSize: '20px', 
                  fontWeight: '600', 
                  margin: '0 0 8px 0',
                  color: '#1f2937',
                  lineHeight: '1.2'
                }}>
                  {cliente.nome}
                </h2>
                <p style={{ 
                  fontSize: '14px', 
                  color: '#6b7280', 
                  margin: '4px 0',
                  fontWeight: '500'
                }}>
                  CPF: {cliente.cpf}
                </p>
                <p style={{ 
                  fontSize: '14px', 
                  color: '#6b7280', 
                  margin: '4px 0',
                  fontWeight: '500'
                }}>
                  Telefone: {cliente.telefone}
                </p>
              </div>
              <span
                style={{
                  padding: '6px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'white',
                  backgroundColor: cliente.ativo ? '#10b981' : '#ef4444',
                  alignSelf: 'flex-start',
                  whiteSpace: 'nowrap'
                }}
              >
                {cliente.ativo ? "Ativo" : "Inativo"}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '12px', marginTop: '20px', justifyContent: 'flex-start' }}>
              <button
                onClick={() => {
                  setSelectedCliente(cliente);
                  setFormData({ ...cliente, foto: null });
                  setEditModal(true);
                }}
                style={{
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 4px rgba(59, 130, 246, 0.3)'
                }}
                onMouseEnter={e => {
                  e.target.style.backgroundColor = '#2563eb';
                  e.target.style.transform = 'translateY(-1px)';
                  e.target.style.boxShadow = '0 4px 8px rgba(59, 130, 246, 0.4)';
                }}
                onMouseLeave={e => {
                  e.target.style.backgroundColor = '#3b82f6';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 2px 4px rgba(59, 130, 246, 0.3)';
                }}
              >
                ✏️ Editar
              </button>
              <button
                onClick={() => openStatusModal(cliente)}
                style={{
                  backgroundColor: '#ef4444',
                  color: 'white',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 4px rgba(239, 68, 68, 0.3)'
                }}
                onMouseEnter={e => {
                  e.target.style.backgroundColor = '#dc2626';
                  e.target.style.transform = 'translateY(-1px)';
                  e.target.style.boxShadow = '0 4px 8px rgba(239, 68, 68, 0.4)';
                }}
                onMouseLeave={e => {
                  e.target.style.backgroundColor = '#ef4444';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 2px 4px rgba(239, 68, 68, 0.3)';
                }}
              >
                � Alterar estado
              </button>
            </div>
          </div>
        ))}
      </div>

      {(showModal || editModal) && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 10000,
            backdropFilter: 'blur(4px)'
          }}
          onClick={handleCancel}
        >
          <div
            style={{
              backgroundColor: 'white',
              borderRadius: '16px',
              padding: '40px',
              width: '100%',
              maxWidth: '550px',
              maxHeight: '95vh',
              overflowY: 'auto',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05)',
              margin: '20px',
              position: 'relative'
            }}
            onClick={e => e.stopPropagation()}
          >
            <h2 style={{
              fontSize: '24px',
              fontWeight: '700',
              marginBottom: '24px',
              textAlign: 'center',
              color: '#1f2937',
              borderBottom: '2px solid #f3f4f6',
              paddingBottom: '16px'
            }}>
              {showModal ? "✨ Novo Cliente" : "✏️ Editar Cliente"}
            </h2>

            {error && (
              <div style={{
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '8px',
                padding: '12px',
                marginBottom: '16px'
              }}>
                <p style={{ color: '#dc2626', fontWeight: '600', margin: 0 }}>❌ {error}</p>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ marginBottom: '4px' }}>
                <label style={{ 
                  display: 'block', 
                  fontSize: '14px', 
                  fontWeight: '600', 
                  color: '#374151',
                  marginBottom: '6px'
                }}>
                  Nome do Cliente
                </label>
                <input
                  name="nome"
                  placeholder="Digite o nome completo"
                  value={formData.nome}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '10px',
                    fontSize: '15px',
                    outline: 'none',
                    transition: 'all 0.2s ease',
                    backgroundColor: '#ffffff',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit'
                  }}
                  onFocus={e => {
                    e.target.style.borderColor = '#3b82f6';
                    e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = '#e5e7eb';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
              
              <div style={{ marginBottom: '4px' }}>
                <label style={{ 
                  display: 'block', 
                  fontSize: '14px', 
                  fontWeight: '600', 
                  color: '#374151',
                  marginBottom: '6px'
                }}>
                  CPF
                </label>
                <input
                  name="cpf"
                  placeholder="000.000.000-00"
                  value={formData.cpf}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '10px',
                    fontSize: '15px',
                    outline: 'none',
                    transition: 'all 0.2s ease',
                    backgroundColor: '#ffffff',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit'
                  }}
                  onFocus={e => {
                    e.target.style.borderColor = '#3b82f6';
                    e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = '#e5e7eb';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
              
              <div style={{ marginBottom: '4px' }}>
                <label style={{ 
                  display: 'block', 
                  fontSize: '14px', 
                  fontWeight: '600', 
                  color: '#374151',
                  marginBottom: '6px'
                }}>
                  Telefone
                </label>
                <input
                  name="telefone"
                  placeholder="(00) 00000-0000"
                  value={formData.telefone}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '10px',
                    fontSize: '15px',
                    outline: 'none',
                    transition: 'all 0.2s ease',
                    backgroundColor: '#ffffff',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit'
                  }}
                  onFocus={e => {
                    e.target.style.borderColor = '#3b82f6';
                    e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = '#e5e7eb';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
              
              <div style={{ marginBottom: '4px' }}>
                <label style={{ 
                  display: 'block', 
                  fontSize: '14px', 
                  fontWeight: '600', 
                  color: '#374151',
                  marginBottom: '6px'
                }}>
                  Foto do Cliente
                </label>
                <input
                  type="file"
                  name="foto"
                  accept="image/*"
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    border: '2px dashed #d1d5db',
                    borderRadius: '10px',
                    fontSize: '15px',
                    cursor: 'pointer',
                    backgroundColor: '#f8fafc',
                    transition: 'all 0.2s ease',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit'
                  }}
                  onMouseEnter={e => {
                    e.target.style.borderColor = '#3b82f6';
                    e.target.style.backgroundColor = '#f0f9ff';
                  }}
                  onMouseLeave={e => {
                    e.target.style.borderColor = '#d1d5db';
                    e.target.style.backgroundColor = '#f8fafc';
                  }}
                />
              </div>
              {formData.foto && (
                <div style={{ textAlign: 'center', marginTop: '8px' }}>
                  <img
                    src={URL.createObjectURL(formData.foto)}
                    alt="Preview"
                    style={{
                      width: '100px',
                      height: '100px',
                      objectFit: 'cover',
                      borderRadius: '50%',
                      border: '4px solid #e5e7eb',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                </div>
              )}
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '16px',
                backgroundColor: '#f3f4f6',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'background-color 0.2s ease'
              }}
              onMouseEnter={e => e.target.style.backgroundColor = '#e5e7eb'}
              onMouseLeave={e => e.target.style.backgroundColor = '#f3f4f6'}
              >
                <input
                  type="checkbox"
                  name="ativo"
                  checked={formData.ativo}
                  onChange={handleInputChange}
                  style={{
                    width: '20px',
                    height: '20px',
                    accentColor: '#3b82f6'
                  }}
                />
                <span style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#374151'
                }}>
                  {formData.ativo ? "✅ Cliente Ativo" : "❌ Cliente Inativo"}
                </span>
              </label>
            </div>

            <div style={{ 
              display: 'flex', 
              gap: '16px', 
              marginTop: '32px',
              paddingTop: '24px',
              borderTop: '2px solid #f3f4f6'
            }}>
              <button
                onClick={showModal ? handleSubmit : handleUpdate}
                style={{
                  flex: '1',
                  backgroundColor: '#10b981',
                  color: 'white',
                  padding: '14px 24px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: '600',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.3)'
                }}
                onMouseEnter={e => {
                  e.target.style.backgroundColor = '#059669';
                  e.target.style.transform = 'translateY(-1px)';
                  e.target.style.boxShadow = '0 8px 12px -1px rgba(16, 185, 129, 0.4)';
                }}
                onMouseLeave={e => {
                  e.target.style.backgroundColor = '#10b981';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 6px -1px rgba(16, 185, 129, 0.3)';
                }}
              >
                {showModal ? "💾 Salvar Cliente" : "✅ Atualizar Cliente"}
              </button>
              <button
                onClick={handleCancel}
                style={{
                  flex: '1',
                  backgroundColor: '#ef4444',
                  color: 'white',
                  padding: '14px 24px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: '600',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 4px 6px -1px rgba(239, 68, 68, 0.3)'
                }}
                onMouseEnter={e => {
                  e.target.style.backgroundColor = '#dc2626';
                  e.target.style.transform = 'translateY(-1px)';
                  e.target.style.boxShadow = '0 8px 12px -1px rgba(239, 68, 68, 0.4)';
                }}
                onMouseLeave={e => {
                  e.target.style.backgroundColor = '#ef4444';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 6px -1px rgba(239, 68, 68, 0.3)';
                }}
              >
                ❌ Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {statusModal && selectedCliente && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 10000,
            backdropFilter: 'blur(4px)'
          }}
          onClick={handleCancelStatus}
        >
          <div
            style={{
              backgroundColor: 'white',
              borderRadius: '16px',
              padding: '32px',
              width: '100%',
              maxWidth: '400px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              margin: '20px',
              textAlign: 'center'
            }}
            onClick={e => e.stopPropagation()}
          >
            <h2 style={{
              fontSize: '24px',
              fontWeight: '700',
              marginBottom: '16px',
              color: '#1f2937'
            }}>
              🔄 Alterar Status
            </h2>

            <p style={{
              fontSize: '16px',
              color: '#6b7280',
              marginBottom: '24px',
              lineHeight: '1.5'
            }}>
              Selecione o status para o cliente <strong>{selectedCliente.nome}</strong>:
            </p>

            <div style={{
              backgroundColor: '#f8fafc',
              border: '2px solid #e2e8f0',
              borderRadius: '12px',
              padding: '20px',
              marginBottom: '24px',
              textAlign: 'left'
            }}>
              <label style={{ 
                display: 'block',
                fontSize: '14px', 
                fontWeight: '600', 
                color: '#4a5568',
                marginBottom: '8px'
              }}>
                Status do Cliente:
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value === 'true')}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: '16px',
                  border: '2px solid #d1d5db',
                  borderRadius: '8px',
                  backgroundColor: 'white',
                  color: '#374151',
                  cursor: 'pointer',
                  outline: 'none',
                  transition: 'all 0.2s ease'
                }}
                onFocus={e => e.target.style.borderColor = '#3b82f6'}
                onBlur={e => e.target.style.borderColor = '#d1d5db'}
              >
                <option value={true}>✅ Ativo</option>
                <option value={false}>❌ Inativo</option>
              </select>
            </div>

            {error && (
              <div style={{
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '8px',
                padding: '12px',
                marginBottom: '16px'
              }}>
                <p style={{ color: '#dc2626', fontWeight: '600', margin: 0 }}>❌ {error}</p>
              </div>
            )}

            <div style={{ display: 'flex', gap: '16px' }}>
              <button
                onClick={toggleAtivo}
                style={{
                  flex: '1',
                  backgroundColor: '#10b981',
                  color: 'white',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: '600',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.3)'
                }}
                onMouseEnter={e => {
                  e.target.style.backgroundColor = '#059669';
                  e.target.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={e => {
                  e.target.style.backgroundColor = '#10b981';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                ✅ Confirmar
              </button>
              <button
                onClick={handleCancelStatus}
                style={{
                  flex: '1',
                  backgroundColor: '#6b7280',
                  color: 'white',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: '600',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 4px 6px -1px rgba(107, 114, 128, 0.3)'
                }}
                onMouseEnter={e => {
                  e.target.style.backgroundColor = '#4b5563';
                  e.target.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={e => {
                  e.target.style.backgroundColor = '#6b7280';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                ❌ Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {!loading && clientes.length === 0 && (
        <p className="mt-6 text-center text-gray-600">
          Nenhum cliente encontrado. Adicione seu primeiro cliente!
        </p>
      )}
    </div>
  );
}
