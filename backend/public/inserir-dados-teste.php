<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Configuração do banco
$config = [
    'host' => '127.0.0.1',
    'port' => 3306,
    'database' => 'cutucar',
    'username' => 'root',
    'password' => ''
];

$dataFile = __DIR__ . '/../storage/clientes.json';

// Dados de exemplo
$clientesExemplo = [
    [
        'nome' => 'Ana Silva',
        'cpf' => '123.456.789-01',
        'telefone' => '(11) 99999-1111',
        'ativo' => true,
        'foto' => 'https://images.unsplash.com/photo-1494790108755-2616b612b789?w=150&h=150&fit=crop&crop=face'
    ],
    [
        'nome' => 'João Santos',
        'cpf' => '987.654.321-00',
        'telefone' => '(11) 99999-2222',
        'ativo' => true,
        'foto' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
    ],
    [
        'nome' => 'Maria Oliveira',
        'cpf' => '456.789.123-45',
        'telefone' => '(11) 99999-3333',
        'ativo' => false,
        'foto' => 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face'
    ],
    [
        'nome' => 'Pedro Costa',
        'cpf' => '789.123.456-78',
        'telefone' => '(11) 99999-4444',
        'ativo' => true,
        'foto' => 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face'
    ],
    [
        'nome' => 'Carla Ferreira',
        'cpf' => '321.654.987-00',
        'telefone' => '(11) 99999-5555',
        'ativo' => true,
        'foto' => 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face'
    ]
];

$usarMySQL = false;
$pdo = null;

// Tentar conectar ao MySQL
try {
    $dsn = "mysql:host={$config['host']};port={$config['port']};charset=utf8mb4";
    $pdo = new PDO($dsn, $config['username'], $config['password']);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Verificar se banco existe
    $stmt = $pdo->query("SHOW DATABASES LIKE 'cutucar'");
    if ($stmt->rowCount() > 0) {
        // Conectar ao banco específico
        $dsn = "mysql:host={$config['host']};port={$config['port']};dbname={$config['database']};charset=utf8mb4";
        $pdo = new PDO($dsn, $config['username'], $config['password']);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        
        // Verificar se tabela existe
        $stmt = $pdo->query("SHOW TABLES LIKE 'clientes'");
        if ($stmt->rowCount() > 0) {
            $usarMySQL = true;
        } else {
            // Criar tabela
            $createTable = "
                CREATE TABLE clientes (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    nome VARCHAR(255) NOT NULL,
                    cpf VARCHAR(14) NOT NULL,
                    telefone VARCHAR(15) NOT NULL,
                    ativo BOOLEAN DEFAULT TRUE,
                    foto TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                )
            ";
            $pdo->exec($createTable);
            $usarMySQL = true;
        }
    }
} catch (PDOException $e) {
    $usarMySQL = false;
}

$result = [
    'status' => 'success',
    'message' => 'Dados de exemplo inseridos com sucesso',
    'method' => $usarMySQL ? 'mysql' : 'json',
    'clientes_inseridos' => []
];

try {
    if ($usarMySQL) {
        // Limpar tabela primeiro
        $pdo->exec("DELETE FROM clientes");
        $pdo->exec("ALTER TABLE clientes AUTO_INCREMENT = 1");
        
        // Inserir dados no MySQL
        $stmt = $pdo->prepare("INSERT INTO clientes (nome, cpf, telefone, ativo, foto, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())");
        
        foreach ($clientesExemplo as $cliente) {
            $stmt->execute([
                $cliente['nome'],
                $cliente['cpf'],
                $cliente['telefone'],
                $cliente['ativo'] ? 1 : 0,
                $cliente['foto']
            ]);
            
            $cliente['id'] = $pdo->lastInsertId();
            $result['clientes_inseridos'][] = $cliente;
        }
        
    } else {
        // Salvar no arquivo JSON
        $dir = dirname($dataFile);
        if (!is_dir($dir)) {
            mkdir($dir, 0777, true);
        }
        
        // Limpar arquivo anterior
        if (file_exists($dataFile)) {
            unlink($dataFile);
        }
        
        $clientesComId = [];
        foreach ($clientesExemplo as $index => $cliente) {
            $cliente['id'] = $index + 1;
            $cliente['created_at'] = date('Y-m-d H:i:s');
            $cliente['updated_at'] = date('Y-m-d H:i:s');
            $clientesComId[] = $cliente;
        }
        
        file_put_contents($dataFile, json_encode($clientesComId, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
        $result['clientes_inseridos'] = $clientesComId;
    }
    
} catch (Exception $e) {
    $result = [
        'status' => 'error',
        'message' => 'Erro ao inserir dados: ' . $e->getMessage(),
        'method' => $usarMySQL ? 'mysql' : 'json'
    ];
}

echo json_encode($result, JSON_PRETTY_PRINT);
?>