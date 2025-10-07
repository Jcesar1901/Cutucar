import { useEffect, useState } from "react";

export default function ClientesSimples() {
  const [clientes, setClientes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    nome: "",
    cpf: "",
    telefone: "",
    ativo: true,
    foto: ""
  });
  const [showNotification, setShowNotification] = useState(false);

  const API_BASE = 'http://localhost:8000/api';

  useEffect(() => {
    fetchClientes();
  }, []);

  const fetchClientes = async () => {
    try {
      console.log('🔄 Buscando clientes com fetch...');
      
      const response = await fetch(`${API_BASE}/clientes.php`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      
      console.log('📡 Status da resposta:', response.status);
      console.log('📡 Response OK:', response.ok);
      
      const data = await response.json();
      console.log('📊 Dados recebidos:', data);
      
      // Extrair array de clientes
      const clientesArray = data.data || data || [];
      console.log('👥 Clientes encontrados:', clientesArray.length);
      
      setClientes(clientesArray);
      
    } catch (error) {
      console.error('❌ Erro ao buscar clientes:', error);
      setClientes([]);
    }
  };

  const handleSubmit = async () => {
    try {
      console.log('🚀 Criando cliente com fetch...');
      console.log('📝 Dados do formulário:', formData);
      
      const response = await fetch(`${API_BASE}/clientes.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      
      console.log('📡 Status da criação:', response.status);
      
      const data = await response.json();
      console.log('📊 Resposta da criação:', data);
      
      if (response.ok) {
        console.log('✅ Cliente criado com sucesso!');
        setShowModal(false);
        setFormData({ nome: "", cpf: "", telefone: "", ativo: true, foto: "" });
        setShowNotification(true);
        
        // Recarregar lista
        await fetchClientes();
        
        // Auto-hide notification
        setTimeout(() => {
          setShowNotification(false);
        }, 3000);
        
      } else {
        throw new Error(`Erro HTTP: ${response.status}`);
      }
      
    } catch (error) {
      console.error('❌ Erro ao criar cliente:', error);
      alert('Erro ao criar cliente: ' + error.message);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  return (
    <div className="clientes-container">
      <div className="clientes-header">
        <span className="clientes-icon">👥</span>
        <span className="clientes-title">Clientes (Teste com Fetch)</span>
      </div>
      
      <div className="clientes-actions">
        <button
          onClick={() => setShowModal(true)}
          className="btn-novo-cliente"
        >
          ➕ Novo Cliente
        </button>
        <button
          onClick={fetchClientes}
          style={{
            background: '#28a745',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '5px',
            marginLeft: '10px',
            cursor: 'pointer'
          }}
        >
          🔄 Recarregar
        </button>
      </div>

      {/* Notification */}
      {showNotification && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: '#28a745',
          color: 'white',
          padding: '15px 20px',
          borderRadius: '5px',
          zIndex: 1000,
        }}>
          ✅ Cliente criado com sucesso!
        </div>
      )}

      <div className="clientes-grid">
        {clientes.map((cliente, index) => (
          <div key={cliente.id || index} className="cliente-card">
            <div className="cliente-info">
              <img
                src={cliente.foto || "https://via.placeholder.com/60"}
                alt="foto"
                className="cliente-avatar"
              />
              <div className="cliente-dados">
                <h2 className="cliente-nome">{cliente.nome}</h2>
                <p className="cliente-cpf">CPF: {cliente.cpf}</p>
                <p className="cliente-telefone">Telefone: {cliente.telefone}</p>
              </div>
            </div>
            
            <div className="cliente-status">
              <span className={`status-badge ${cliente.ativo ? 'ativo' : 'inativo'}`}>
                {cliente.ativo ? "Ativo" : "Inativo"}
              </span>
            </div>
          </div>
        ))}
      </div>

      {clientes.length === 0 && (
        <div className="glass-container p-12 text-center">
          <div className="text-6xl mb-4">👥</div>
          <h3 className="text-xl font-bold text-white mb-2">Nenhum cliente encontrado</h3>
          <p className="text-white/80 mb-6">Teste a comunicação com a API!</p>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary"
          >
            ➕ Adicionar Cliente
          </button>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            padding: '30px',
            borderRadius: '10px',
            width: '90%',
            maxWidth: '500px'
          }}>
            <h2 style={{ marginBottom: '20px' }}>➕ Novo Cliente</h2>
            
            <div style={{ marginBottom: '15px' }}>
              <label>Nome:</label>
              <input
                name="nome"
                value={formData.nome}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '5px',
                  marginTop: '5px'
                }}
              />
            </div>
            
            <div style={{ marginBottom: '15px' }}>
              <label>CPF:</label>
              <input
                name="cpf"
                value={formData.cpf}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '5px',
                  marginTop: '5px'
                }}
              />
            </div>
            
            <div style={{ marginBottom: '15px' }}>
              <label>Telefone:</label>
              <input
                name="telefone"
                value={formData.telefone}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '5px',
                  marginTop: '5px'
                }}
              />
            </div>
            
            <div style={{ marginBottom: '15px' }}>
              <label>
                <input
                  type="checkbox"
                  name="ativo"
                  checked={formData.ativo}
                  onChange={handleInputChange}
                  style={{ marginRight: '10px' }}
                />
                Cliente Ativo
              </label>
            </div>
            
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={handleSubmit}
                style={{
                  background: '#007bff',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  flex: 1
                }}
              >
                💾 Salvar
              </button>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: '#6c757d',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '5px',
                  cursor: 'pointer'
                }}
              >
                ❌ Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}