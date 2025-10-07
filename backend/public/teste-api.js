// Teste de comunicação API - Execute este código no console do navegador

console.log('🔬 Iniciando teste de comunicação com a API...');

// Configuração similar ao api.js
const BASE_URL = 'http://localhost:8000/api';

// Teste 1: Fetch direto
async function testeBasico() {
    console.log('📡 Teste 1: Fetch básico');
    try {
        const response = await fetch(`${BASE_URL}/clientes.php`);
        const data = await response.json();
        console.log('✅ Fetch básico funcionou:', data);
        return data;
    } catch (error) {
        console.error('❌ Erro no fetch básico:', error);
        return null;
    }
}

// Teste 2: Axios (se disponível)
async function testeAxios() {
    console.log('📡 Teste 2: Usando Axios');
    
    if (typeof axios === 'undefined') {
        console.log('⚠️ Axios não está disponível neste contexto');
        return null;
    }
    
    try {
        const api = axios.create({
            baseURL: BASE_URL,
        });
        
        // Adicionar interceptor
        api.interceptors.request.use(config => {
            if (config.url && !config.url.includes('.php')) {
                config.url = config.url + '.php';
            }
            console.log('📤 Requisição Axios:', config);
            return config;
        });
        
        const response = await api.get('/clientes');
        console.log('✅ Axios funcionou:', response.data);
        return response.data;
    } catch (error) {
        console.error('❌ Erro no Axios:', error);
        return null;
    }
}

// Teste 3: Simular exatamente o que o React faz
async function testeReactSimulado() {
    console.log('📡 Teste 3: Simulando React + Axios');
    
    // Simular a configuração do arquivo api.js
    const simulatedApi = {
        baseURL: BASE_URL,
        get: async function(endpoint) {
            const url = this.baseURL + endpoint + '.php';
            console.log('📤 URL simulada do React:', url);
            
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });
            
            const data = await response.json();
            return { data };
        }
    };
    
    try {
        const result = await simulatedApi.get('/clientes');
        console.log('✅ Simulação React funcionou:', result);
        
        // Simular o código do fetchClientes
        const clientesData = result.data.data || result.data || [];
        console.log('📊 Clientes extraídos (como no React):', clientesData);
        console.log('📊 Total de clientes:', clientesData.length);
        
        return clientesData;
    } catch (error) {
        console.error('❌ Erro na simulação React:', error);
        return null;
    }
}

// Executar todos os testes
async function executarTodos() {
    console.log('🚀 Executando todos os testes...');
    
    const resultado1 = await testeBasico();
    const resultado2 = await testeAxios();
    const resultado3 = await testeReactSimulado();
    
    console.log('📋 Resumo dos testes:');
    console.log('- Fetch básico:', resultado1 ? '✅ OK' : '❌ FALHA');
    console.log('- Axios:', resultado2 ? '✅ OK' : '❌ FALHA ou N/A');
    console.log('- Simulação React:', resultado3 ? '✅ OK' : '❌ FALHA');
    
    if (resultado1 || resultado3) {
        console.log('🎉 A API está funcionando! O problema pode estar na configuração do React.');
    } else {
        console.log('💥 A API não está respondendo corretamente.');
    }
}

// Executar automaticamente
executarTodos();

// Exportar funções para uso manual
window.testeAPI = {
    basico: testeBasico,
    axios: testeAxios,
    react: testeReactSimulado,
    todos: executarTodos
};