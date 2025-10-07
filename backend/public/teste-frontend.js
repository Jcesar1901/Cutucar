// Adicione este código diretamente no console do navegador quando estiver em http://localhost:5173

console.log('🔬 Teste de Comunicação Frontend-Backend - v2');

// Testar a configuração do axios atual
async function testarConfigAxios() {
    console.log('📡 Testando configuração do Axios...');
    
    // Importar o api do projeto (se possível)
    try {
        // Tentar acessar a configuração do axios
        console.log('⚙️ Configuração atual do axios (se disponível):');
        if (window.api) {
            console.log('- Base URL:', window.api.defaults.baseURL);
            console.log('- Headers:', window.api.defaults.headers);
        } else {
            console.log('⚠️ Objeto api não encontrado no window');
        }
    } catch (error) {
        console.log('⚠️ Erro ao acessar configuração:', error);
    }
}

// Testar requisição GET
async function testarGET() {
    console.log('📥 Testando requisição GET...');
    const baseURL = 'http://localhost:8000/api';
    
    try {
        // Teste com fetch puro
        console.log('🔄 Tentativa 1: Fetch puro');
        const response1 = await fetch(`${baseURL}/clientes.php`);
        const data1 = await response1.json();
        console.log('✅ Fetch puro funcionou:', data1);
        
        // Teste simulando axios
        console.log('🔄 Tentativa 2: Simulando axios');
        const response2 = await fetch(`${baseURL}/clientes.php`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        const data2 = await response2.json();
        console.log('✅ Simulação axios funcionou:', data2);
        
        return data2;
    } catch (error) {
        console.error('❌ Erro no teste GET:', error);
        return null;
    }
}

// Testar requisição POST
async function testarPOST() {
    console.log('📤 Testando requisição POST...');
    const baseURL = 'http://localhost:8000/api';
    
    const dadosTeste = {
        nome: 'Teste Console',
        cpf: '111.222.333-44',
        telefone: '(11) 98888-9999',
        ativo: true,
        foto: 'https://via.placeholder.com/150'
    };
    
    try {
        const response = await fetch(`${baseURL}/clientes.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(dadosTeste)
        });
        
        const data = await response.json();
        console.log('✅ POST funcionou:', data);
        return data;
    } catch (error) {
        console.error('❌ Erro no teste POST:', error);
        return null;
    }
}

// Executar diagnóstico completo
async function diagnosticoCompleto() {
    console.log('🚀 Iniciando diagnóstico completo...');
    
    // Teste 1: Configuração
    testarConfigAxios();
    
    // Teste 2: GET
    const resultadoGET = await testarGET();
    
    // Teste 3: POST
    const resultadoPOST = await testarPOST();
    
    // Teste 4: Verificar se dados foram salvos
    if (resultadoPOST) {
        console.log('🔄 Verificando se dados foram salvos...');
        const verificacao = await testarGET();
        const clientesAtuais = verificacao?.data || verificacao || [];
        console.log('📊 Total de clientes após POST:', clientesAtuais.length);
    }
    
    console.log('📋 Resumo do diagnóstico:');
    console.log('- GET funcionou:', resultadoGET ? '✅' : '❌');
    console.log('- POST funcionou:', resultadoPOST ? '✅' : '❌');
    
    if (resultadoGET && resultadoPOST) {
        console.log('🎉 API está funcionando perfeitamente!');
        console.log('💡 O problema pode estar na configuração do React/Axios');
        
        // Sugestões
        console.log('🔧 Sugestões para corrigir:');
        console.log('1. Verificar se o axios está configurado corretamente');
        console.log('2. Verificar se há interceptors que estão causando problemas');
        console.log('3. Verificar CORS headers');
        console.log('4. Tentar usar fetch() em vez de axios temporariamente');
    } else {
        console.log('💥 Há problemas na comunicação com a API');
    }
}

// Exportar para uso global
window.testeAPI = {
    config: testarConfigAxios,
    get: testarGET,
    post: testarPOST,
    completo: diagnosticoCompleto
};

// Executar automaticamente
diagnosticoCompleto();