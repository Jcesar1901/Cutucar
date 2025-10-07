<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Configurações do banco PostgreSQL
$host = 'localhost';
$port = '5432';
$dbname = 'cutucar';
$username = 'postgres';
$password = '1234';

$dataFile = '../storage/clientes.json';
$method = $_SERVER['REQUEST_METHOD'];

// Função para usar PostgreSQL via linha de comando
function executarPostgreSQL($comando) {
    $host = 'localhost';
    $port = '5432';
    $dbname = 'cutucar';
    $username = 'postgres';
    $password = '1234';
    
    // Escapar o comando para evitar injeção
    $comandoEscapado = escapeshellarg($comando);
    
    // Definir variável de ambiente para senha
    putenv("PGPASSWORD=$password");
    
    // Executar comando psql
    $psqlCmd = "psql -h $host -p $port -U $username -d $dbname -t -c $comandoEscapado 2>&1";
    
    $output = shell_exec($psqlCmd);
    
    return $output;
}

// Função para ler dados do arquivo JSON (fallback)
function lerClientesJSON($arquivo) {
    if (!file_exists($arquivo)) {
        return [];
    }
    $content = file_get_contents($arquivo);
    return $content ? json_decode($content, true) : [];
}

// Função para salvar dados no arquivo JSON (fallback)
function salvarClientesJSON($arquivo, $dados) {
    $dir = dirname($arquivo);
    if (!is_dir($dir)) {
        mkdir($dir, 0755, true);
    }
    return file_put_contents($arquivo, json_encode($dados, JSON_PRETTY_PRINT));
}

// Função para gerar próximo ID
function proximoId($clientes) {
    if (empty($clientes)) return 1;
    $ids = array_column($clientes, 'id');
    return max($ids) + 1;
}

// Tentar conectar via PostgreSQL primeiro
$usePostgreSQL = false;

try {
    // Tentar via PDO primeiro
    if (extension_loaded('pdo_pgsql')) {
        $dsn = "pgsql:host=$host;port=$port;dbname=$dbname";
        $pdo = new PDO($dsn, $username, $password);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $usePostgreSQL = true;
        $connectionMethod = 'PDO';
    } else {
        // Tentar via linha de comando
        $testResult = executarPostgreSQL("SELECT 1");
        if ($testResult && !strpos($testResult, 'error') && !strpos($testResult, 'command not found')) {
            $usePostgreSQL = true;
            $connectionMethod = 'CLI';
        }
    }
} catch (Exception $e) {
    $usePostgreSQL = false;
}

try {
    if ($usePostgreSQL) {
        // Usar PostgreSQL
        if ($connectionMethod === 'PDO') {
            // Verificar se tabela existe, senão criar
            $tableCheck = $pdo->query("SELECT to_regclass('public.clientes')");
            $tableExists = $tableCheck->fetchColumn();
            
            if (!$tableExists) {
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
                $pdo->exec($createTable);
            }
            
            switch ($method) {
                case 'GET':
                    $stmt = $pdo->query("SELECT * FROM clientes ORDER BY id ASC");
                    $clientes = $stmt->fetchAll(PDO::FETCH_ASSOC);
                    
                    // Converter tipos
                    foreach ($clientes as &$cliente) {
                        $cliente['ativo'] = ($cliente['ativo'] === 't' || $cliente['ativo'] === true);
                        $cliente['id'] = (int)$cliente['id'];
                    }
                    
                    echo json_encode([
                        'success' => true,
                        'data' => $clientes,
                        'total' => count($clientes),
                        'source' => 'postgresql-pdo'
                    ]);
                    break;
                    
                case 'POST':
                    $rawInput = file_get_contents('php://input');
                    $input = json_decode($rawInput, true);
                    
                    if (!$input) {
                        throw new Exception('Dados não fornecidos ou JSON inválido');
                    }
                    
                    $stmt = $pdo->prepare("
                        INSERT INTO clientes (nome, cpf, telefone, ativo, foto) 
                        VALUES (?, ?, ?, ?, ?) RETURNING id
                    ");
                    
                    $stmt->execute([
                        $input['nome'] ?? '',
                        $input['cpf'] ?? '',
                        $input['telefone'] ?? '',
                        ($input['ativo'] ?? true) ? 'true' : 'false',
                        $input['foto'] ?? ''
                    ]);
                    
                    $novoId = $stmt->fetchColumn();
                    
                    // Buscar o cliente recém-criado
                    $stmt = $pdo->prepare("SELECT * FROM clientes WHERE id = ?");
                    $stmt->execute([$novoId]);
                    $novoCliente = $stmt->fetch(PDO::FETCH_ASSOC);
                    
                    $novoCliente['ativo'] = ($novoCliente['ativo'] === 't' || $novoCliente['ativo'] === true);
                    $novoCliente['id'] = (int)$novoCliente['id'];
                    
                    http_response_code(201);
                    echo json_encode([
                        'success' => true,
                        'data' => $novoCliente,
                        'message' => 'Cliente criado com sucesso',
                        'source' => 'postgresql-pdo'
                    ]);
                    break;
                    
                case 'PUT':
                    $pathInfo = $_SERVER['PATH_INFO'] ?? '';
                    $segments = explode('/', trim($pathInfo, '/'));
                    $clienteId = !empty($segments) ? (int)$segments[0] : null;
                    
                    if (!$clienteId) {
                        throw new Exception('ID do cliente não fornecido na URL');
                    }
                    
                    $rawInput = file_get_contents('php://input');
                    $input = json_decode($rawInput, true);
                    
                    if (!$input) {
                        throw new Exception('Dados não fornecidos ou JSON inválido');
                    }
                    
                    $stmt = $pdo->prepare("
                        UPDATE clientes 
                        SET nome = ?, cpf = ?, telefone = ?, ativo = ?, foto = ?
                        WHERE id = ?
                    ");
                    
                    $stmt->execute([
                        $input['nome'] ?? '',
                        $input['cpf'] ?? '',
                        $input['telefone'] ?? '',
                        isset($input['ativo']) ? ($input['ativo'] ? 'true' : 'false') : 'true',
                        $input['foto'] ?? '',
                        $clienteId
                    ]);
                    
                    // Buscar cliente atualizado
                    $stmt = $pdo->prepare("SELECT * FROM clientes WHERE id = ?");
                    $stmt->execute([$clienteId]);
                    $clienteAtualizado = $stmt->fetch(PDO::FETCH_ASSOC);
                    
                    $clienteAtualizado['ativo'] = ($clienteAtualizado['ativo'] === 't' || $clienteAtualizado['ativo'] === true);
                    $clienteAtualizado['id'] = (int)$clienteAtualizado['id'];
                    
                    echo json_encode([
                        'success' => true,
                        'data' => $clienteAtualizado,
                        'message' => 'Cliente atualizado com sucesso',
                        'source' => 'postgresql-pdo'
                    ]);
                    break;
            }
        } else {
            // Usar CLI do PostgreSQL
            switch ($method) {
                case 'GET':
                    $result = executarPostgreSQL("SELECT json_agg(row_to_json(clientes)) FROM clientes ORDER BY id;");
                    if ($result) {
                        $clientes = json_decode(trim($result), true);
                        if ($clientes) {
                            echo json_encode([
                                'success' => true,
                                'data' => $clientes,
                                'total' => count($clientes),
                                'source' => 'postgresql-cli'
                            ]);
                        } else {
                            echo json_encode([
                                'success' => true,
                                'data' => [],
                                'total' => 0,
                                'source' => 'postgresql-cli'
                            ]);
                        }
                    } else {
                        throw new Exception('Erro ao executar consulta PostgreSQL');
                    }
                    break;
                    
                default:
                    throw new Exception('Método não suportado via CLI PostgreSQL');
            }
        }
    } else {
        // Usar JSON como fallback
        $clientes = lerClientesJSON($dataFile);
        
        // Se não há dados, criar alguns dados de exemplo
        if (empty($clientes)) {
            $clientes = [
                [
                    'id' => 1,
                    'nome' => 'João Silva',
                    'cpf' => '123.456.789-00',
                    'telefone' => '(11) 99999-1111',
                    'ativo' => true,
                    'foto' => 'https://via.placeholder.com/100x100?text=JS',
                    'created_at' => date('Y-m-d H:i:s'),
                    'updated_at' => date('Y-m-d H:i:s')
                ],
                [
                    'id' => 2,
                    'nome' => 'Maria Santos',
                    'cpf' => '987.654.321-00',
                    'telefone' => '(11) 88888-2222',
                    'ativo' => true,
                    'foto' => 'https://via.placeholder.com/100x100?text=MS',
                    'created_at' => date('Y-m-d H:i:s'),
                    'updated_at' => date('Y-m-d H:i:s')
                ],
                [
                    'id' => 3,
                    'nome' => 'Pedro Oliveira',
                    'cpf' => '456.789.123-00',
                    'telefone' => '(11) 77777-3333',
                    'ativo' => false,
                    'foto' => 'https://via.placeholder.com/100x100?text=PO',
                    'created_at' => date('Y-m-d H:i:s'),
                    'updated_at' => date('Y-m-d H:i:s')
                ]
            ];
            salvarClientesJSON($dataFile, $clientes);
        }
        
        switch ($method) {
            case 'GET':
                echo json_encode([
                    'success' => true,
                    'data' => $clientes,
                    'total' => count($clientes),
                    'source' => 'json-fallback'
                ]);
                break;
                
            case 'POST':
                $rawInput = file_get_contents('php://input');
                $input = json_decode($rawInput, true);
                
                if (!$input) {
                    throw new Exception('Dados não fornecidos ou JSON inválido');
                }
                
                $novoCliente = [
                    'id' => proximoId($clientes),
                    'nome' => $input['nome'] ?? '',
                    'cpf' => $input['cpf'] ?? '',
                    'telefone' => $input['telefone'] ?? '',
                    'ativo' => $input['ativo'] ?? true,
                    'foto' => $input['foto'] ?? '',
                    'created_at' => date('Y-m-d H:i:s'),
                    'updated_at' => date('Y-m-d H:i:s')
                ];
                
                $clientes[] = $novoCliente;
                salvarClientesJSON($dataFile, $clientes);
                
                http_response_code(201);
                echo json_encode([
                    'success' => true,
                    'data' => $novoCliente,
                    'message' => 'Cliente criado com sucesso',
                    'source' => 'json-fallback'
                ]);
                break;
                
            case 'PUT':
                $pathInfo = $_SERVER['PATH_INFO'] ?? '';
                $segments = explode('/', trim($pathInfo, '/'));
                $clienteId = !empty($segments) ? (int)$segments[0] : null;
                
                if (!$clienteId) {
                    throw new Exception('ID do cliente não fornecido na URL');
                }
                
                $rawInput = file_get_contents('php://input');
                $input = json_decode($rawInput, true);
                
                if (!$input) {
                    throw new Exception('Dados não fornecidos ou JSON inválido');
                }
                
                $clienteIndex = -1;
                foreach ($clientes as $index => $cliente) {
                    if ($cliente['id'] == $clienteId) {
                        $clienteIndex = $index;
                        break;
                    }
                }
                
                if ($clienteIndex === -1) {
                    http_response_code(404);
                    echo json_encode([
                        'success' => false,
                        'error' => 'Cliente não encontrado'
                    ]);
                    exit;
                }
                
                // Atualizar campos fornecidos
                $clientes[$clienteIndex]['nome'] = $input['nome'] ?? $clientes[$clienteIndex]['nome'];
                $clientes[$clienteIndex]['cpf'] = $input['cpf'] ?? $clientes[$clienteIndex]['cpf'];
                $clientes[$clienteIndex]['telefone'] = $input['telefone'] ?? $clientes[$clienteIndex]['telefone'];
                $clientes[$clienteIndex]['ativo'] = isset($input['ativo']) ? $input['ativo'] : $clientes[$clienteIndex]['ativo'];
                $clientes[$clienteIndex]['foto'] = $input['foto'] ?? $clientes[$clienteIndex]['foto'];
                $clientes[$clienteIndex]['updated_at'] = date('Y-m-d H:i:s');
                
                salvarClientesJSON($dataFile, $clientes);
                
                echo json_encode([
                    'success' => true,
                    'data' => $clientes[$clienteIndex],
                    'message' => 'Cliente atualizado com sucesso',
                    'source' => 'json-fallback'
                ]);
                break;
        }
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage(),
        'debug_info' => [
            'method' => $method,
            'file' => $e->getFile(),
            'line' => $e->getLine(),
            'postgresql_available' => $usePostgreSQL ? 'yes' : 'no',
            'connection_method' => $connectionMethod ?? 'none'
        ]
    ]);
}
?>