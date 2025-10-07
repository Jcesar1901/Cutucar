import { useState, useEffect } from "react";
import api from "../api";

export default function ModalCadastrarUsuario({ isOpen, onClose, onUserUpdated }) {
  const [usuarios, setUsuarios] = useState([]);
  const [form, setForm] = useState({ nome: "", foto: "", is_current: false });
  const [selecionado, setSelecionado] = useState("");

  useEffect(() => {
    if (isOpen) {
      fetchUsuarios();
      // Bloquear scroll do body quando modal está aberto
      document.body.style.overflow = 'hidden';
    } else {
      // Restaurar scroll do body quando modal é fechado
      document.body.style.overflow = 'unset';
    }
    
    // Cleanup quando componente é desmontado
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const fetchUsuarios = async () => {
    try {
      const res = await api.get("/usuarios");
      setUsuarios(res.data);
    } catch (error) {
      console.error("Erro ao buscar usuários:", error);
    }
  };

  const closeModal = () => {
    setForm({ nome: "", foto: "", is_current: false });
    setSelecionado("");
    onClose();
  };

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
  };

  const salvarUsuario = async () => {
    if (!form.nome.trim()) {
      alert("Por favor, digite o nome do usuário");
      return;
    }

    try {
      await api.post("/usuarios", form);
      alert("Usuário cadastrado com sucesso!");
      closeModal();
      onUserUpdated();
    } catch (error) {
      console.error("Erro ao cadastrar usuário:", error);
      alert("Erro ao cadastrar usuário");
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
      onUserUpdated();
    } catch (error) {
      console.error("Erro ao definir usuário atual:", error);
      alert("Erro ao definir usuário atual");
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="modal-overlay animate-fadeIn" 
      onClick={closeModal}
    >
      <div 
        className="modal-content-custom animate-slideIn"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Cadastrar Usuário</h2>
          <button 
            onClick={closeModal}
            className="text-gray-500 hover:text-gray-700 text-2xl transition-colors"
          >
            ×
          </button>
        </div>

        <div className="mb-5">
          <div className="font-medium mb-2 text-gray-900">Criar novo usuário</div>
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Nome *</label>
              <input
                name="nome"
                value={form.nome}
                onChange={onChange}
                placeholder="Digite o nome do usuário"
                className="border border-gray-300 p-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">URL da Foto (opcional)</label>
              <input
                name="foto"
                value={form.foto}
                onChange={onChange}
                placeholder="https://exemplo.com/foto.jpg"
                className="border border-gray-300 p-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                name="is_current"
                checked={form.is_current}
                onChange={onChange}
                id="is_current_modal"
              />
              <label htmlFor="is_current_modal" className="text-sm text-gray-700">
                Definir como usuário atual do sistema
              </label>
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <button 
              onClick={salvarUsuario} 
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
            >
              Salvar Usuário
            </button>
          </div>
        </div>

        <hr className="my-4" />

        <div>
          <div className="font-medium mb-2 text-gray-900">Ou selecionar usuário existente</div>
          <div className="flex items-center gap-2">
            <select
              value={selecionado}
              onChange={(e) => setSelecionado(e.target.value)}
              className="border border-gray-300 p-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
            >
              <option value="">Selecione um usuário</option>
              {usuarios.map(u => (
                <option key={u.id} value={u.id}>
                  {u.nome}
                </option>
              ))}
            </select>
            <button
              onClick={definirAtualExistente}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors whitespace-nowrap"
            >
              Usar
            </button>
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <button 
            onClick={closeModal}
            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}