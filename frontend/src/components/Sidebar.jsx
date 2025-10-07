import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api";

export default function Sidebar() {
  const [user, setUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [usuarios, setUsuarios] = useState([]);
  const [form, setForm] = useState({ nome: "", foto: "", is_current: false });
  const [selecionado, setSelecionado] = useState("");
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const location = useLocation();

  const fetchUser = async () => {
    try {
      const res = await api.get("/usuario-atual");
      setUser(res.data ?? null);
    } catch {
      setUser(null);
    }
  };

  const fetchUsuarios = async () => {
    try {
      const res = await api.get("/usuarios");
      setUsuarios(res.data);
    } catch (error) {
      console.error("Erro ao buscar usuários:", error);
    }
  };

    const definirAtualExistente = async () => {
    if (!selecionado) {
      alert("Selecione um usuário existente");
      return;
    }

    try {
      await api.post(`/usuarios/${selecionado}/definir-atual`);
      alert("Usuário definido como atual!");
      closeModal();
      fetchUser();
    } catch (error) {
      console.error("Erro ao definir usuário atual:", error);
      alert("Erro ao definir usuário atual");
    }
  };

  const trocarUsuario = async (usuarioId) => {
    try {
      await api.post(`/usuarios/${usuarioId}/definir-atual`);
      setShowUserDropdown(false);
      fetchUser();
    } catch (error) {
      console.error("Erro ao trocar usuário:", error);
      alert("Erro ao trocar usuário");
    }
  };

  // Buscar usuários quando o dropdown for aberto
  useEffect(() => {
    if (showUserDropdown) {
      fetchUsuarios();
    }
  }, [showUserDropdown]);

  // Fechar dropdown quando clicar fora
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showUserDropdown && !event.target.closest('.user-area')) {
        setShowUserDropdown(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [showUserDropdown]);

  useEffect(() => {
    fetchUser();
    fetchUsuarios();
  }, [location.pathname]);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === "currentUserUpdated") fetchUser();
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showUserDropdown && !event.target.closest('.user-area')) {
        setShowUserDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showUserDropdown]);



  const openModal = () => {
    setShowModal(true);
    fetchUsuarios(); // Atualizar lista de usuários quando abrir o modal
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setShowModal(false);
    setForm({ nome: "", foto: null });
    document.body.style.overflow = 'unset';
  };

  const onChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    
    if (name === "foto" && files && files[0]) {
      setForm(prev => ({ ...prev, foto: files[0] }));
    } else if (type === "checkbox") {
      setForm(prev => ({ ...prev, [name]: checked }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const salvarUsuario = async () => {
    if (!form.nome.trim()) {
      alert("Por favor, digite o nome do usuário");
      return;
    }

    try {
      // Usar FormData para enviar arquivos
      const data = new FormData();
      data.append('nome', form.nome.trim());
      
      // Só adicionar foto se realmente há um arquivo
      if (form.foto && form.foto instanceof File) {
        data.append('foto', form.foto);
      }

      await api.post("/usuarios", data);

      alert("Usuário cadastrado com sucesso!");
      closeModal();
      fetchUser();
      fetchUsuarios(); // Atualizar lista de usuários
    } catch (error) {
      console.error("Erro ao cadastrar usuário:", error);
      alert("Erro ao cadastrar usuário");
    }
  };



  return (
    <>
      <div className="sidebar-glass text-white flex flex-col">
        <div className="cutucar-header">
          <div className="flex items-center justify-center gap-2 w-full">
            <span className="text-lg"></span>
            <span className="cutucar-text">Cutucar</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <ul>
            {[
              { path: "/", label: "Painel Admin", icon: "🏠" },
              { path: "/vagas", label: "Vagas", icon: "🅿️" },
              { path: "/carros", label: "Carros", icon: "🚗" },
              { path: "/clientes", label: "Clientes", icon: "👥" },
              { path: "/tickets-ativos", label: "Tickets Ativos", icon: "🎫" },
              { path: "/todos-tickets", label: "Todos os tickets", icon: "📋" }
            ].map((item) => (
              <li key={item.path}>
                <Link 
                  to={item.path}
                  className={`sidebar-link ${location.pathname === item.path ? "active" : ""}`}
                >
                  <span className="sidebar-icon">{item.icon}</span>
                  <span className="sidebar-text">{item.label}</span>
                </Link>
              </li>
            ))}
            <li>
              <button 
                onClick={openModal}
                className="sidebar-link w-full text-left"
              >
                <span className="sidebar-icon">👤</span>
                <span className="sidebar-text">Cadastrar Usuário</span>
              </button>
            </li>
          </ul>
        </nav>

        <div className="user-area">        
          <div 
            className="flex items-center gap-2 w-full cursor-pointer"
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            style={{ cursor: 'pointer' }}
          >
            <img
              src={user?.foto ? `http://localhost:8000/${user.foto}` : "https://via.placeholder.com/24"}
              alt=""
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid rgba(255, 255, 255, 0.3)',
                backgroundColor: 'rgba(255, 255, 255, 0.1)'
              }}
            />
            <span className="user-name">{user?.nome || "Selecionar Usuário"}</span>
            <span className="dropdown-arrow" style={{ 
              transform: showUserDropdown ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease'
            }}>▼</span>
          </div>
          
          {showUserDropdown && (
            <div style={{
              position: 'absolute',
              bottom: '100%',
              left: 0,
              right: 0,
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              borderRadius: '8px',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              marginBottom: '8px',
              maxHeight: '200px',
              overflowY: 'auto',
              zIndex: 1000
            }}>
              {usuarios.map(usuario => (
                <div
                  key={usuario.id}
                  onClick={() => trocarUsuario(usuario.id)}
                  style={{
                    padding: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    cursor: 'pointer',
                    color: '#333',
                    borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
                    transition: 'background-color 0.2s ease',
                    backgroundColor: user?.id === usuario.id ? 'rgba(102, 126, 234, 0.1)' : 'transparent'
                  }}
                  onMouseEnter={e => e.target.style.backgroundColor = 'rgba(102, 126, 234, 0.05)'}
                  onMouseLeave={e => e.target.style.backgroundColor = user?.id === usuario.id ? 'rgba(102, 126, 234, 0.1)' : 'transparent'}
                >
                  <img
                    src={usuario.foto ? `http://localhost:8000/${usuario.foto}` : "https://via.placeholder.com/20"}
                    alt=""
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '1px solid rgba(0, 0, 0, 0.1)',
                      backgroundColor: '#f3f4f6'
                    }}
                  />
                  <span style={{ fontSize: '14px', fontWeight: '500' }}>
                    {usuario.nome}
                  </span>
                  {user?.id === usuario.id && (
                    <span style={{ 
                      marginLeft: 'auto', 
                      fontSize: '12px', 
                      color: '#667eea',
                      fontWeight: '600' 
                    }}>
                      ✓
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div 
          className="modal-overlay" 
          onClick={closeModal}
        >
          <div 
            className="modal-container"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>Cadastrar Usuário</h2>
              <button 
                onClick={closeModal}
                className="modal-close"
              >
                
              </button>
            </div>

            <div className="modal-body">
              <h3 style={{marginBottom: "1rem", fontWeight: "600"}}>Criar novo usuário</h3>
              
              <div className="form-group">
                <label>Nome *</label>
                <input
                  name="nome"
                  value={form.nome}
                  onChange={onChange}
                  placeholder="Digite o nome do usuário"
                />
              </div>
                
              <div className="form-group">
                <label>Foto do Usuário</label>
                <input
                  type="file"
                  name="foto"
                  accept="image/*"
                  onChange={onChange}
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
                />
                {form.foto && (
                  <div style={{ textAlign: 'center', marginTop: '12px' }}>
                    <img
                      src={URL.createObjectURL(form.foto)}
                      alt="Preview"
                      style={{
                        width: '80px',
                        height: '80px',
                        objectFit: 'cover',
                        borderRadius: '50%',
                        border: '3px solid #e5e7eb',
                        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                  </div>
                )}
              </div>

            </div>

            <div className="modal-actions">
              <button 
                onClick={salvarUsuario} 
                className="btn-primary"
              >
                Salvar Usuário
              </button>
              <button 
                onClick={closeModal}
                className="btn-secondary"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}