<?php
header('Content-Type: application/json');

// Script para migrar dados do MySQL para PostgreSQL
echo "<h2>🔄 Migração MySQL → PostgreSQL</h2>\n";
echo "<pre>\n";

// Configurações MySQL (origem)
$mysqlConfig = [
    'host' => 'localhost',
    'port' => 3306,
    'dbname' => 'prova_candidato',
    'username' => 'root',
    'password' => ''
];

// Configurações PostgreSQL (destino)
$pgsqlConfig = [
    'host' => 'localhost',
    'port' => '5432',
    'dbname' => 'cutucar',
    'username' => 'postgres',
    'password' => '1234'
];

$resultado = [
    'timestamp' => date('Y-m-d H:i:s'),
    'mysql_conectado' => false,
    'postgresql_conectado' => false,
    'dados_migrados' => 0,
    'erros' => []
];

try {
    echo "📊 INICIANDO MIGRAÇÃO DE DADOS\n\n";
    
    // Conectar ao MySQL
    echo "🔗 Conectando ao MySQL...\n";
    $mysqlDsn = "mysql:host={$mysqlConfig['host']};port={$mysqlConfig['port']};dbname={$mysqlConfig['dbname']};charset=utf8mb4";
    $mysqlPdo = new PDO($mysqlDsn, $mysqlConfig['username'], $mysqlConfig['password']);
    $mysqlPdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    echo "✅ MySQL conectado com sucesso!\n";
    $resultado['mysql_conectado'] = true;
    
    // Conectar ao PostgreSQL
    echo "🔗 Conectando ao PostgreSQL...\n";
    $pgsqlDsn = "pgsql:host={$pgsqlConfig['host']};port={$pgsqlConfig['port']};dbname={$pgsqlConfig['dbname']}";
    $pgsqlPdo = new PDO($pgsqlDsn, $pgsqlConfig['username'], $pgsqlConfig['password']);
    $pgsqlPdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    echo "✅ PostgreSQL conectado com sucesso!\n\n";
    $resultado['postgresql_conectado'] = true;
    
    // Verificar se existem dados no MySQL
    echo "📋 Verificando dados no MySQL...\n";
    $stmt = $mysqlPdo->query("SHOW TABLES LIKE 'clientes'");
    if ($stmt->rowCount() === 0) {
        echo "⚠️  Tabela 'clientes' não encontrada no MySQL.\n";
        echo "💡 Nada para migrar.\n";
        exit;
    }
    
    $stmt = $mysqlPdo->query("SELECT COUNT(*) FROM clientes");
    $totalMySQL = $stmt->fetchColumn();
    echo "📊 Total de clientes no MySQL: $totalMySQL\n\n";
    
    if ($totalMySQL === 0) {
        echo "⚠️  Nenhum dado para migrar.\n";
        exit;
    }
    
    // Buscar todos os dados do MySQL
    echo "📤 Extraindo dados do MySQL...\n";
    $stmt = $mysqlPdo->query("SELECT * FROM clientes ORDER BY id");
    $clientesMySQL = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo "✅ {$totalMySQL} registros extraídos!\n\n";
    
    // Verificar/criar tabela no PostgreSQL
    echo "🏗️  Verificando estrutura no PostgreSQL...\n";
    $stmt = $pgsqlPdo->query("SELECT to_regclass('public.clientes')");
    $tableExists = $stmt->fetchColumn();
    
    if (!$tableExists) {
        echo "⚠️  Tabela não existe, criando...\n";
        $createTable = "
            CREATE TABLE clientes (
                id SERIAL PRIMARY KEY,
                nome VARCHAR(255) NOT NULL,
                cpf VARCHAR(20) NOT NULL,
                telefone VARCHAR(20) NOT NULL,
                ativo BOOLEAN NOT NULL DEFAULT true,
                foto TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            
            CREATE INDEX idx_clientes_cpf ON clientes(cpf);
            CREATE INDEX idx_clientes_nome ON clientes(nome);
            CREATE INDEX idx_clientes_ativo ON clientes(ativo);
        ";
        $pgsqlPdo->exec($createTable);
        echo "✅ Tabela criada com sucesso!\n";
    } else {
        echo "✅ Tabela já existe!\n";
    }
    
    // Limpar dados existentes no PostgreSQL (opcional)
    echo "🧹 Limpando dados existentes no PostgreSQL...\n";
    $pgsqlPdo->exec("DELETE FROM clientes");
    $pgsqlPdo->exec("ALTER SEQUENCE clientes_id_seq RESTART WITH 1");
    echo "✅ Dados limpos!\n\n";
    
    // Migrar dados
    echo "🚀 Iniciando migração...\n";
    $stmt = $pgsqlPdo->prepare("
        INSERT INTO clientes (nome, cpf, telefone, ativo, foto, created_at, updated_at) 
        VALUES (:nome, :cpf, :telefone, :ativo, :foto, :created_at, :updated_at)
    ");
    
    $migrados = 0;
    foreach ($clientesMySQL as $cliente) {
        try {
            $stmt->execute([
                ':nome' => $cliente['nome'],
                ':cpf' => $cliente['cpf'],
                ':telefone' => $cliente['telefone'],
                ':ativo' => $cliente['ativo'] ? 'true' : 'false',
                ':foto' => $cliente['foto'] ?? '',
                ':created_at' => $cliente['created_at'],
                ':updated_at' => $cliente['updated_at']
            ]);
            $migrados++;
            echo "✅ Cliente '{$cliente['nome']}' migrado\n";
        } catch (Exception $e) {
            echo "❌ Erro ao migrar '{$cliente['nome']}': " . $e->getMessage() . "\n";
            $resultado['erros'][] = "Cliente {$cliente['nome']}: " . $e->getMessage();
        }
    }
    
    // Verificar resultado
    echo "\n📊 RESULTADO DA MIGRAÇÃO:\n";
    $stmt = $pgsqlPdo->query("SELECT COUNT(*) FROM clientes");
    $totalPostgreSQL = $stmt->fetchColumn();
    
    echo "- MySQL: $totalMySQL registros\n";
    echo "- PostgreSQL: $totalPostgreSQL registros\n";
    echo "- Migrados: $migrados registros\n";
    
    $resultado['dados_migrados'] = $migrados;
    
    if ($migrados === $totalMySQL) {
        echo "\n🎉 MIGRAÇÃO CONCLUÍDA COM SUCESSO!\n";
        echo "💡 Todos os dados foram transferidos do MySQL para PostgreSQL.\n";
    } else {
        echo "\n⚠️  MIGRAÇÃO PARCIAL\n";
        echo "💡 Alguns dados podem não ter sido migrados. Verifique os erros.\n";
    }
    
    // Mostrar alguns registros migrados
    echo "\n👥 Primeiros 3 registros no PostgreSQL:\n";
    $stmt = $pgsqlPdo->query("SELECT id, nome, cpf, ativo FROM clientes ORDER BY id LIMIT 3");
    $amostra = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    foreach ($amostra as $cliente) {
        $status = ($cliente['ativo'] === 't' || $cliente['ativo'] === true) ? 'Ativo' : 'Inativo';
        echo "- ID: {$cliente['id']} | {$cliente['nome']} | CPF: {$cliente['cpf']} | Status: $status\n";
    }
    
    echo "\n🚀 Sistema pronto para usar PostgreSQL!\n";
    
} catch (PDOException $e) {
    echo "❌ ERRO DE CONEXÃO: " . $e->getMessage() . "\n\n";
    $resultado['erros'][] = $e->getMessage();
    
} catch (Exception $e) {
    echo "❌ ERRO GERAL: " . $e->getMessage() . "\n\n";
    $resultado['erros'][] = $e->getMessage();
}

echo "</pre>\n";

// Resultado em JSON
echo "<h3>📄 Resultado em JSON:</h3>\n";
echo "<pre>" . json_encode($resultado, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "</pre>\n";
?>