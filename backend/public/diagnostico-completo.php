<?php
header('Content-Type: text/html; charset=utf-8');
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Diagnóstico Completo - Sistema Clientes</title>
    <style>
        body { 
            font-family: Arial, sans-serif; 
            margin: 20px; 
            background: #f5f5f5; 
        }
        .container { 
            max-width: 1200px; 
            margin: 0 auto; 
            background: white; 
            padding: 20px; 
            border-radius: 8px; 
            box-shadow: 0 2px 10px rgba(0,0,0,0.1); 
        }
        .test-section { 
            margin: 20px 0; 
            padding: 15px; 
            border: 1px solid #ddd; 
            border-radius: 5px; 
        }
        .success { 
            background: #d4edda; 
            border-color: #c3e6cb; 
            color: #155724; 
        }
        .error { 
            background: #f8d7da; 
            border-color: #f5c6cb; 
            color: #721c24; 
        }
        .info { 
            background: #d1ecf1; 
            border-color: #bee5eb; 
            color: #0c5460; 
        }
        pre { 
            background: #f8f9fa; 
            padding: 10px; 
            border-radius: 4px; 
            overflow-x: auto; 
        }
        .btn {
            display: inline-block;
            padding: 8px 16px;
            margin: 5px;
            background: #007bff;
            color: white;
            text-decoration: none;
            border-radius: 4px;
            border: none;
            cursor: pointer;
        }
        .btn:hover { background: #0056b3; }
        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin: 20px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🔍 Diagnóstico Completo - Sistema de Clientes</h1>
        <p><strong>Data/Hora:</strong> <?php echo date('d/m/Y H:i:s'); ?></p>
        
        <div class="grid">
            <div class="test-section info">
                <h2>📊 Informações do Sistema</h2>
                <ul>
                    <li><strong>PHP Version:</strong> <?php echo phpversion(); ?></li>
                    <li><strong>Servidor:</strong> <?php echo $_SERVER['SERVER_SOFTWARE'] ?? 'Desconhecido'; ?></li>
                    <li><strong>Diretório Atual:</strong> <?php echo __DIR__; ?></li>
                    <li><strong>URL da API:</strong> http://localhost:8000/api/clientes.php</li>
                    <li><strong>Frontend:</strong> http://localhost:5173</li>
                </ul>
            </div>
            
            <div class="test-section">
                <h2>🔗 Links Úteis</h2>
                <a href="/api/clientes.php" class="btn" target="_blank">📋 API Clientes</a>
                <a href="/teste-mysql.php" class="btn" target="_blank">🗄️ Teste MySQL</a>
                <a href="/inserir-dados-teste.php" class="btn" target="_blank">➕ Inserir Dados</a>
                <a href="http://localhost:5173" class="btn" target="_blank">🎨 Frontend</a>
                <a href="http://localhost:5173/clientes" class="btn" target="_blank">👥 Página Clientes</a>
            </div>
        </div>

        <?php
        // Teste 1: Estrutura de arquivos
        echo '<div class="test-section">';
        echo '<h2>📁 Teste 1: Estrutura de Arquivos</h2>';
        
        $arquivos_essenciais = [
            'API Clientes' => __DIR__ . '/api/clientes.php',
            'Teste MySQL' => __DIR__ . '/teste-mysql.php',
            'Storage Directory' => __DIR__ . '/../storage',
            'Dados JSON' => __DIR__ . '/../storage/clientes.json'
        ];
        
        $todos_arquivos_ok = true;
        foreach ($arquivos_essenciais as $nome => $caminho) {
            $existe = file_exists($caminho);
            $permissao = $existe ? (is_readable($caminho) ? '✅ Legível' : '⚠️ Sem permissão') : '❌ Não existe';
            echo "<p><strong>$nome:</strong> $permissao - <code>$caminho</code></p>";
            if (!$existe) $todos_arquivos_ok = false;
        }
        
        echo '<div class="' . ($todos_arquivos_ok ? 'success' : 'error') . '">';
        echo $todos_arquivos_ok ? '✅ Todos os arquivos essenciais encontrados' : '❌ Alguns arquivos estão faltando';
        echo '</div>';
        echo '</div>';

        // Teste 2: Conexão MySQL
        echo '<div class="test-section">';
        echo '<h2>🗄️ Teste 2: Conexão com MySQL</h2>';
        
        $config = [
            'host' => '127.0.0.1',
            'port' => 3306,
            'database' => 'cutucar',
            'username' => 'root',
            'password' => ''
        ];
        
        $mysql_ok = false;
        $mysql_details = [];
        
        try {
            $dsn = "mysql:host={$config['host']};port={$config['port']};charset=utf8mb4";
            $pdo = new PDO($dsn, $config['username'], $config['password']);
            $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            
            $mysql_details[] = '✅ Conexão básica com MySQL estabelecida';
            
            // Verificar banco
            $stmt = $pdo->query("SHOW DATABASES LIKE 'cutucar'");
            if ($stmt->rowCount() > 0) {
                $mysql_details[] = '✅ Banco de dados "cutucar" encontrado';
                
                // Conectar ao banco específico
                $dsn = "mysql:host={$config['host']};port={$config['port']};dbname={$config['database']};charset=utf8mb4";
                $pdo = new PDO($dsn, $config['username'], $config['password']);
                
                // Verificar tabela
                $stmt = $pdo->query("SHOW TABLES LIKE 'clientes'");
                if ($stmt->rowCount() > 0) {
                    $mysql_details[] = '✅ Tabela "clientes" encontrada';
                    
                    // Contar registros
                    $stmt = $pdo->query("SELECT COUNT(*) as total FROM clientes");
                    $total = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
                    $mysql_details[] = "📊 Total de registros na tabela: $total";
                    
                    $mysql_ok = true;
                } else {
                    $mysql_details[] = '❌ Tabela "clientes" não encontrada';
                }
            } else {
                $mysql_details[] = '❌ Banco de dados "cutucar" não encontrado';
            }
            
        } catch (PDOException $e) {
            $mysql_details[] = '❌ Erro de conexão: ' . $e->getMessage();
        }
        
        foreach ($mysql_details as $detail) {
            echo "<p>$detail</p>";
        }
        
        echo '<div class="' . ($mysql_ok ? 'success' : 'error') . '">';
        echo $mysql_ok ? '✅ MySQL está funcionando corretamente' : '⚠️ MySQL não está disponível - usando fallback JSON';
        echo '</div>';
        echo '</div>';

        // Teste 3: Dados JSON (Fallback)
        echo '<div class="test-section">';
        echo '<h2>📄 Teste 3: Armazenamento JSON (Fallback)</h2>';
        
        $json_file = __DIR__ . '/../storage/clientes.json';
        $json_ok = false;
        $json_data = [];
        
        if (file_exists($json_file)) {
            $content = file_get_contents($json_file);
            $json_data = json_decode($content, true);
            
            if ($json_data !== null) {
                $json_ok = true;
                echo '<p>✅ Arquivo JSON encontrado e válido</p>';
                echo '<p>📊 Total de registros no JSON: ' . count($json_data) . '</p>';
                
                if (count($json_data) > 0) {
                    echo '<p>🔍 Primeiro registro:</p>';
                    echo '<pre>' . json_encode($json_data[0], JSON_PRETTY_PRINT) . '</pre>';
                }
            } else {
                echo '<p>❌ Arquivo JSON inválido</p>';
            }
        } else {
            echo '<p>⚠️ Arquivo JSON não encontrado</p>';
        }
        
        echo '<div class="' . ($json_ok ? 'success' : 'info') . '">';
        echo $json_ok ? '✅ Sistema de fallback JSON funcionando' : 'ℹ️ Sistema JSON será criado quando necessário';
        echo '</div>';
        echo '</div>';

        // Resumo Final
        echo '<div class="test-section">';
        echo '<h2>📋 Resumo Final</h2>';
        
        $testes_passaram = [$todos_arquivos_ok, ($mysql_ok || $json_ok)];
        $total_ok = array_sum($testes_passaram);
        $total_testes = count($testes_passaram);
        
        echo "<p><strong>Testes aprovados:</strong> $total_ok de $total_testes</p>";
        
        if ($total_ok === $total_testes) {
            echo '<div class="success">';
            echo '🎉 <strong>Sistema totalmente funcional!</strong><br>';
            echo '✅ Você pode usar o sistema normalmente<br>';
            echo '🌐 Acesse: <a href="http://localhost:5173/clientes" target="_blank">http://localhost:5173/clientes</a>';
            echo '</div>';
        } else {
            echo '<div class="error">';
            echo '⚠️ <strong>Sistema com problemas</strong><br>';
            if (!$mysql_ok && !$json_ok) {
                echo '• Nem MySQL nem JSON estão funcionando<br>';
            }
            echo '</div>';
        }
        echo '</div>';
        ?>
        
        <div class="test-section info">
            <h2>🔧 Comandos para Resolver Problemas</h2>
            <p><strong>Se o MySQL não estiver funcionando:</strong></p>
            <pre>
# Não tem problema! O sistema usa JSON como fallback automaticamente.
# Se quiser usar MySQL:

# Iniciar MySQL (Windows)
net start mysql

# Criar banco e tabela
mysql -u root -p
CREATE DATABASE cutucar;
USE cutucar;
CREATE TABLE clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    cpf VARCHAR(14) NOT NULL,
    telefone VARCHAR(15) NOT NULL,
    ativo BOOLEAN DEFAULT TRUE,
    foto TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
            </pre>
            
            <p><strong>Para testar o sistema:</strong></p>
            <ol>
                <li>Clique em "➕ Inserir Dados" para criar dados de teste</li>
                <li>Vá para <a href="http://localhost:5173/clientes" target="_blank">👥 Página Clientes</a></li>
                <li>Teste criar, editar e alterar status dos clientes</li>
            </ol>
        </div>
    </div>
</body>
</html>