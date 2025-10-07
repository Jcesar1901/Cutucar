import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
export default function CadastrarUsuario() {
  const [show, setShow] = useState(false);
  const [usuarios, setUsuarios] = useState([]);
  const [form, setForm] = useState({ nome: "", foto: "" });
  const [selecionado, setSelecionado] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    setShow(true);
    fetchUsuarios();
  }, []);
  const fetchUsuarios = async () => {
    const res = await api.get("/usuarios");
    setUsuarios(res.data);
  };
  const onChange = (e) => setForm(s => ({ ...s, [e.target.name]: e.target.value }));
  const salvar = async () => {
    if (!form.nome) return alert("Coloca um nome, fofinho 💖");
    const res = await api.post("/usuarios", { ...form, is_current: true });
    pulseSidebar();
    fechar();
  };
  const definirAtualExistente = async () => {
    if (!selecionado) return alert("Selecione um usuário existente");
    await api.post(`/usuarios/${selecionado}/definir-atual`);
    pulseSidebar();
    fechar();
  };
  const fechar = () => {
    setShow(false);
    navigate(-1);
  };
  const pulseSidebar = () => {
    localStorage.setItem("currentUserUpdated", Date.now().toString());
  };
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded p-6 w-[520px]">
        <h2 className="text-xl font-semibold mb-4">Cadastrar Usuário</h2>
        <div className="mb-5">
          <div className="font-medium mb-2">Criar novo</div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1">Nome</label>
              <input
                name="nome"
                value={form.nome}
                onChange={onChange}
                placeholder="Seu nome"
                className="border p-2 w-full"
              />
            </div>
            <div>
              <label className="block text-sm mb-1">URL da Foto (opcional)</label>
              <input
                name="foto"
                value={form.foto}
                onChange={onChange}
                placeholder="https:
                className="border p-2 w-full"
              />
            </div>
          </div>
          <div className="flex justify-end mt-3">
            <button onClick={salvar} className="bg-blue-600 text-white px-3 py-2 rounded">
              Salvar e usar
            </button>
          </div>
        </div>
        <hr className="my-4" />
        <div>
          <div className="font-medium mb-2">Ou selecionar existente</div>
          <div className="flex items-center gap-2">
            <select
              value={selecionado}
              onChange={(e)=>setSelecionado(e.target.value)}
              className="border p-2 w-full"
            >
              <option value="">Selecione</option>
              {usuarios.map(u=>(
                <option key={u.id} value={u.id}>
                  {u.nome}
                </option>
              ))}
            </select>
            <button
              onClick={definirAtualExistente}
              className="bg-green-600 text-white px-3 py-2 rounded"
            >
              Usar
            </button>
          </div>
        </div>
        <div className="flex justify-end mt-6">
          <button onClick={fechar}>Fechar</button>
        </div>
      </div>
    </div>
  );
}
