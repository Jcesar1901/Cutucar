<?php
// Teste de conexão com MySQL

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$config = [
    'host' => '127.0.0.1',
    'port' => 3306,
    'database' => 'cutucar',
    'username' => 'root',
    'password' => ''
];

$resultado = [
    'status' => 'testing',
    'timestamp' => date('Y-m-d H:i:s'),
    'config' => $config,
    'testes' => []
];

try {
    // Teste 1: Conexão básica
    $resultado['testes']['conexao_basica'] = [
        'status' => 'testing',
        'detalhes' => 'Tentando conectar ao MySQL...'
    ];
    
    $dsn = "mysql:host={$config['host']};port={$config['port']};charset=utf8mb4";
    $pdo = new PDO($dsn, $config['username'], $config['password']);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    $resultado['testes']['conexao_basica'] = [
        'status' => 'success',
        'detalhes' => 'Conexão com MySQL estabelecida com sucesso'
    ];
    
    // Teste 2: Verificar se banco existe
    $resultado['testes']['banco_existe'] = [
        'status' => 'testing',
        'detalhes' => 'Verificando se banco cutucar existe...'
    ];
    
    $stmt = $pdo->query("SHOW DATABASES LIKE 'cutucar'");
    $bancoExiste = $stmt->rowCount() > 0;
    
    if ($bancoExiste) {
        $resultado['testes']['banco_existe'] = [
            'status' => 'success',
            'detalhes' => 'Banco de dados cutucar encontrado'
        ];
        
        // Teste 3: Conectar ao banco específico
        $dsn = "mysql:host={$config['host']};port={$config['port']};dbname={$config['database']};charset=utf8mb4";
        $pdo = new PDO($dsn, $config['username'], $config['password']);
        
        // Teste 4: Verificar tabela clientes
        $resultado['testes']['tabela_clientes'] = [
            'status' => 'testing',
            'detalhes' => 'Verificando se tabela clientes existe...'
        ];
        
        $stmt = $pdo->query("SHOW TABLES LIKE 'clientes'");
        $tabelaExiste = $stmt->rowCount() > 0;
        
        if ($tabelaExiste) {
            $resultado['testes']['tabela_clientes'] = [
                'status' => 'success',
                'detalhes' => 'Tabela clientes encontrada'
            ];
            
            // Teste 5: Contar registros
            $stmt = $pdo->query("SELECT COUNT(*) as total FROM clientes");
            $total = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
            
            $resultado['testes']['dados_clientes'] = [
                'status' => 'success',
                'detalhes' => "Encontrados {$total} clientes na tabela"
            ];
            
            // Teste 6: Buscar alguns clientes
            if ($total > 0) {
                $stmt = $pdo->query("SELECT id, nome, cpf, telefone, ativo FROM clientes LIMIT 5");
                $clientes = $stmt->fetchAll(PDO::FETCH_ASSOC);
                
                $resultado['testes']['amostra_dados'] = [
                    'status' => 'success',
                    'detalhes' => 'Amostra dos dados',
                    'dados' => $clientes
                ];
            }
            
        } else {
            $resultado['testes']['tabela_clientes'] = [
                'status' => 'error',
                'detalhes' => 'Tabela clientes não encontrada'
            ];
        }
        
    } else {
        $resultado['testes']['banco_existe'] = [
            'status' => 'error',
            'detalhes' => 'Banco de dados cutucar não encontrado'
        ];
    }
    
    $resultado['status'] = 'completed';
    
} catch (PDOException $e) {
    $resultado['status'] = 'error';
    $resultado['erro'] = $e->getMessage();
    $resultado['testes']['erro_pdo'] = [
        'status' => 'error',
        'detalhes' => $e->getMessage()
    ];
} catch (Exception $e) {
    $resultado['status'] = 'error';
    $resultado['erro'] = $e->getMessage();
}

echo json_encode($resultado, JSON_PRETTY_PRINT);
?>