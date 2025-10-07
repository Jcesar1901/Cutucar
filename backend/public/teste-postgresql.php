<?php
header('Content-Type: application/json');

// Configurações do PostgreSQL - ALTERE CONFORME SUAS CONFIGURAÇÕES
$config = [
    'host' => 'localhost',
    'port' => '5432',
    'dbname' => 'cutucar',
    'username' => 'postgres',
    'password' => '1234'
];

$resultado = [
    'timestamp' => date('Y-m-d H:i:s'),
    'teste_conexao' => false,
    'teste_tabela' => false,
    'dados_exemplo' => false,
    'informacoes' => [],
    'erros' => []
];

try {
    // Teste 1: Conexão básica
    echo "<h2>🐘 Teste de Conexão PostgreSQL</h2>\n";
    echo "<pre>\n";
    
    $dsn = "pgsql:host={$config['host']};port={$config['port']};dbname={$config['dbname']}";
    echo "DSN: $dsn\n";
    echo "Usuário: {$config['username']}\n";
    echo "Tentando conectar...\n\n";
    
    $pdo = new PDO($dsn, $config['username'], $config['password']);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "✅ Conexão estabelecida com sucesso!\n\n";
    $resultado['teste_conexao'] = true;
    
    // Teste 2: Informações do banco
    $stmt = $pdo->query("SELECT version()");
    $version = $stmt->fetchColumn();
    echo "📊 Versão do PostgreSQL: $version\n\n";
    $resultado['informacoes']['versao_postgresql'] = $version;
    
    // Teste 3: Verificar se tabela existe
    echo "🔍 Verificando tabela 'clientes'...\n";
    $stmt = $pdo->query("SELECT to_regclass('public.clientes')");
    $tableExists = $stmt->fetchColumn();
    
    if ($tableExists) {
        echo "✅ Tabela 'clientes' encontrada!\n\n";
        $resultado['teste_tabela'] = true;
        
        // Teste 4: Contar registros
        $stmt = $pdo->query("SELECT COUNT(*) FROM clientes");
        $count = $stmt->fetchColumn();
        echo "📈 Total de clientes: $count\n\n";
        $resultado['informacoes']['total_clientes'] = $count;
        
        if ($count > 0) {
            // Teste 5: Buscar alguns registros
            echo "👥 Primeiros 3 clientes:\n";
            $stmt = $pdo->query("SELECT id, nome, cpf, ativo FROM clientes ORDER BY id LIMIT 3");
            $clientes = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            foreach ($clientes as $cliente) {
                $status = ($cliente['ativo'] === 't' || $cliente['ativo'] === true) ? 'Ativo' : 'Inativo';
                echo "- ID: {$cliente['id']} | {$cliente['nome']} | CPF: {$cliente['cpf']} | Status: $status\n";
            }
            echo "\n";
            $resultado['dados_exemplo'] = true;
            $resultado['informacoes']['amostra_clientes'] = $clientes;
        }
        
        // Teste 6: Estrutura da tabela
        echo "🏗️  Estrutura da tabela:\n";
        $stmt = $pdo->query("
            SELECT column_name, data_type, is_nullable, column_default
            FROM information_schema.columns 
            WHERE table_name = 'clientes' 
            ORDER BY ordinal_position
        ");
        $colunas = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        foreach ($colunas as $coluna) {
            echo "- {$coluna['column_name']}: {$coluna['data_type']} | Nullable: {$coluna['is_nullable']} | Default: {$coluna['column_default']}\n";
        }
        echo "\n";
        $resultado['informacoes']['estrutura_tabela'] = $colunas;
        
    } else {
        echo "⚠️  Tabela 'clientes' não encontrada.\n";
        echo "💡 Execute o script SQL fornecido para criar a estrutura.\n\n";
        $resultado['erros'][] = 'Tabela clientes não encontrada';
    }
    
    // Teste 7: Teste de inserção (se tabela existir)
    if ($tableExists) {
        echo "🧪 Teste de inserção/atualização/exclusão...\n";
        
        // Inserir registro de teste
        $stmt = $pdo->prepare("
            INSERT INTO clientes (nome, cpf, telefone, ativo, foto) 
            VALUES (?, ?, ?, ?, ?) 
            RETURNING id
        ");
        $stmt->execute(['Teste Connection', '000.000.000-00', '(00) 00000-0000', true, '']);
        $testeId = $stmt->fetchColumn();
        echo "✅ Inserção OK - ID: $testeId\n";
        
        // Atualizar registro de teste
        $stmt = $pdo->prepare("UPDATE clientes SET nome = ? WHERE id = ?");
        $stmt->execute(['Teste Connection Updated', $testeId]);
        echo "✅ Atualização OK\n";
        
        // Deletar registro de teste
        $stmt = $pdo->prepare("DELETE FROM clientes WHERE id = ?");
        $stmt->execute([$testeId]);
        echo "✅ Exclusão OK\n\n";
    }
    
    echo "🎉 TODOS OS TESTES PASSARAM!\n";
    echo "🚀 Sistema pronto para usar PostgreSQL!\n\n";
    
    $resultado['status'] = 'sucesso';
    
} catch (PDOException $e) {
    echo "❌ ERRO DE CONEXÃO: " . $e->getMessage() . "\n\n";
    
    echo "🔧 POSSÍVEIS SOLUÇÕES:\n";
    echo "1. Verifique se o PostgreSQL está rodando\n";
    echo "2. Confirme usuário e senha\n";
    echo "3. Verifique se o banco 'prova_candidato' existe\n";
    echo "4. Instale extensão pdo_pgsql do PHP se necessário\n\n";
    
    $resultado['erros'][] = $e->getMessage();
    $resultado['status'] = 'erro_conexao';
    
} catch (Exception $e) {
    echo "❌ ERRO GERAL: " . $e->getMessage() . "\n\n";
    $resultado['erros'][] = $e->getMessage();
    $resultado['status'] = 'erro_geral';
}

echo "</pre>\n";

// Exibir resultado em JSON para debug
echo "<h3>📄 Resultado em JSON:</h3>\n";
echo "<pre>" . json_encode($resultado, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "</pre>\n";
?>