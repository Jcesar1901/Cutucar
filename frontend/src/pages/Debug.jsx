import { useState } from 'react';
import api from '../api';

export default function DebugPage() {
  const [logs, setLogs] = useState([]);
  
  const adicionarLog = (mensagem, tipo = 'info') => {
    const novoLog = {
      id: Date.now(),
      timestamp: new Date().toLocaleTimeString(),
      mensagem,
      tipo
    };
    setLogs(prev => [...prev, novoLog]);
  };
  
  const limparLogs = () => setLogs([]);
  
  const testarConexaoBasica = async () => {
    adicionarLog('🔍 Testando conexão básica...');
    try {
      const response = await fetch('http://localhost:8000');
      adicionarLog(`✅ Laravel respondeu: ${response.status}`, 'success');
    } catch (error) {
      adicionarLog(`❌ Erro Laravel: ${error.message}`, 'error');
    }
  };
  
  const testarRotaTest = async () => {
    adicionarLog('🔍 Testando /api/test...');
    try {
      const response = await fetch('http://localhost:8000/api/test');
      const data = await response.json();
      adicionarLog(`✅ /api/test: ${JSON.stringify(data)}`, 'success');
    } catch (error) {
      adicionarLog(`❌ Erro /api/test: ${error.message}`, 'error');
    }
  };
  
  const testarAPIClientes = async () => {
    adicionarLog('🔍 Testando api.get("/clientes") via axios...');
    try {
      const response = await api.get('/clientes');
      adicionarLog(`✅ Status: ${response.status}`, 'success');
      adicionarLog(`✅ Dados: ${JSON.stringify(response.data)}`, 'success');
      adicionarLog(`📊 Total: ${Array.isArray(response.data) ? response.data.length : 'Não é array'}`, 'success');
    } catch (error) {
      adicionarLog(`❌ Erro axios: ${error.message}`, 'error');
      adicionarLog(`❌ Status: ${error.response?.status}`, 'error');
      adicionarLog(`❌ Data: ${JSON.stringify(error.response?.data)}`, 'error');
      adicionarLog(`❌ URL: ${error.config?.url}`, 'error');
    }
  };
  
  const testarFetchDireto = async () => {
    adicionarLog('🔍 Testando fetch direto...');
    try {
      const response = await fetch('http://localhost:8000/api/clientes', {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });
      
      adicionarLog(`📊 Status: ${response.status}`);
      
      if (response.ok) {
        const data = await response.json();
        adicionarLog(`✅ Fetch direto: ${JSON.stringify(data)}`, 'success');
      } else {
        const errorText = await response.text();
        adicionarLog(`❌ Erro ${response.status}: ${errorText}`, 'error');
      }
    } catch (error) {
      adicionarLog(`❌ Erro fetch: ${error.message}`, 'error');
    }
  };
  
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">🔍 Debug de Conexão API</h1>
      
      <div className="mb-6 space-x-2">
        <button onClick={testarConexaoBasica} className="bg-blue-500 text-white px-4 py-2 rounded">
          1. Testar Laravel
        </button>
        <button onClick={testarRotaTest} className="bg-green-500 text-white px-4 py-2 rounded">
          2. Testar /api/test
        </button>
        <button onClick={testarAPIClientes} className="bg-purple-500 text-white px-4 py-2 rounded">
          3. Testar API Clientes (axios)
        </button>
        <button onClick={testarFetchDireto} className="bg-orange-500 text-white px-4 py-2 rounded">
          4. Testar Fetch Direto
        </button>
        <button onClick={limparLogs} className="bg-gray-500 text-white px-4 py-2 rounded">
          🧹 Limpar
        </button>
      </div>
      
      <div className="border rounded p-4 h-96 overflow-y-auto bg-gray-50">
        {logs.length === 0 ? (
          <p className="text-gray-500">Clique nos botões acima para começar os testes...</p>
        ) : (
          logs.map(log => (
            <div 
              key={log.id} 
              className={`mb-2 p-2 rounded text-sm ${
                log.tipo === 'success' ? 'bg-green-100 text-green-800' :
                log.tipo === 'error' ? 'bg-red-100 text-red-800' :
                'bg-blue-100 text-blue-800'
              }`}
            >
              <strong>[{log.timestamp}]</strong> {log.mensagem}
            </div>
          ))
        )}
      </div>
      
      <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
        <h3 className="font-bold text-yellow-800">Informações do ambiente:</h3>
        <p><strong>VITE_API_URL:</strong> {import.meta.env.VITE_API_URL || 'não definido'}</p>
        <p><strong>URL atual:</strong> {window.location.href}</p>
        <p><strong>User Agent:</strong> {navigator.userAgent.substring(0, 100)}...</p>
      </div>
    </div>
  );
}