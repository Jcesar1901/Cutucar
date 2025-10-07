<?php

// API de clientes com suporte a MySQL e JSON como fallback
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: false');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Log da requisição para debug
error_log("API Request: " . $_SERVER['REQUEST_METHOD'] . " " . $_SERVER['REQUEST_URI']);
error_log("Headers: " . json_encode(getallheaders()));

// Configuração do banco
$config = [
    'host' => '127.0.0.1',
    'port' => 3306,
    'database' => 'cutucar',
    'username' => 'root',
    'password' => ''
];

$dataFile = __DIR__ . '/../../storage/clientes.json';
$usarMySQL = false;
$pdo = null;

// Tentar conectar ao MySQL
try {
    $dsn = "mysql:host={$config['host']};port={$config['port']};dbname={$config['database']};charset=utf8mb4";
    $pdo = new PDO($dsn, $config['username'], $config['password']);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Verificar se tabela existe
    $stmt = $pdo->query("SHOW TABLES LIKE 'clientes'");
    if ($stmt->rowCount() > 0) {
        $usarMySQL = true;
    }
} catch (PDOException $e) {
    $usarMySQL = false;
}

// Funções para JSON
function loadClientesJSON() {
    global $dataFile;
    
    try {
        if (!file_exists($dataFile)) {
            error_log("Arquivo JSON não existe: " . $dataFile);
            return [];
        }
        
        if (!is_readable($dataFile)) {
            throw new Exception("Arquivo JSON não é legível: " . $dataFile);
        }
        
        $content = file_get_contents($dataFile);
        if ($content === false) {
            throw new Exception("Erro ao ler arquivo JSON");
        }
        
        $data = json_decode($content, true);
        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new Exception("JSON inválido: " . json_last_error_msg());
        }
        
        error_log("JSON carregado com sucesso. Clientes: " . count($data ?? []));
        return $data ?? [];
        
    } catch (Exception $e) {
        error_log("Erro em loadClientesJSON: " . $e->getMessage());
        return [];
    }
}

function saveClientesJSON($clientes) {
    global $dataFile;
    
    try {
        $dir = dirname($dataFile);
        error_log("Diretório de destino: " . $dir);
        
        if (!is_dir($dir)) {
            error_log("Criando diretório: " . $dir);
            if (!mkdir($dir, 0777, true)) {
                throw new Exception("Não foi possível criar o diretório: " . $dir);
            }
        }
        
        if (!is_writable($dir)) {
            throw new Exception("Diretório não é gravável: " . $dir);
        }
        
        $jsonData = json_encode($clientes, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
        if ($jsonData === false) {
            throw new Exception("Erro ao codificar JSON: " . json_last_error_msg());
        }
        
        error_log("Tentando salvar arquivo: " . $dataFile);
        $result = file_put_contents($dataFile, $jsonData);
        
        if ($result === false) {
            throw new Exception("Erro ao salvar arquivo JSON");
        }
        
        error_log("Arquivo salvo com sucesso. Bytes escritos: " . $result);
        
    } catch (Exception $e) {
        error_log("Erro em saveClientesJSON: " . $e->getMessage());
        throw $e;
    }
}

// Funções para MySQL
function loadClientesMySQL($pdo) {
    $stmt = $pdo->query("SELECT * FROM clientes ORDER BY id DESC");
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function createClienteMySQL($pdo, $data) {
    $stmt = $pdo->prepare("INSERT INTO clientes (nome, cpf, telefone, ativo, foto, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())");
    $stmt->execute([
        $data['nome'],
        $data['cpf'],
        $data['telefone'],
        $data['ativo'] ? 1 : 0,
        $data['foto']
    ]);
    
    $id = $pdo->lastInsertId();
    $stmt = $pdo->prepare("SELECT * FROM clientes WHERE id = ?");
    $stmt->execute([$id]);
    return $stmt->fetch(PDO::FETCH_ASSOC);
}

function updateClienteMySQL($pdo, $id, $data) {
    $stmt = $pdo->prepare("UPDATE clientes SET nome = ?, cpf = ?, telefone = ?, ativo = ?, foto = ?, updated_at = NOW() WHERE id = ?");
    $stmt->execute([
        $data['nome'],
        $data['cpf'],
        $data['telefone'],
        $data['ativo'] ? 1 : 0,
        $data['foto'],
        $id
    ]);
    
    if ($stmt->rowCount() === 0) {
        return null;
    }
    
    $stmt = $pdo->prepare("SELECT * FROM clientes WHERE id = ?");
    $stmt->execute([$id]);
    return $stmt->fetch(PDO::FETCH_ASSOC);
}

$method = $_SERVER['REQUEST_METHOD'];
$uri = $_SERVER['REQUEST_URI'];

// Parse URI para extrair ID se necessário
$path = parse_url($uri, PHP_URL_PATH);
$pathParts = explode('/', trim($path, '/'));

try {
    switch ($method) {
        case 'GET':
            if ($usarMySQL) {
                $clientes = loadClientesMySQL($pdo);
            } else {
                $clientes = loadClientesJSON();
            }
            
            // Adicionar informação sobre fonte dos dados
            echo json_encode([
                'data' => $clientes,
                'source' => $usarMySQL ? 'mysql' : 'json',
                'total' => count($clientes)
            ]);
            break;
            
        case 'POST':
            try {
                error_log("POST Request iniciado");
                
                // Pegar dados da requisição
                $rawInput = file_get_contents('php://input');
                error_log("Raw input: " . $rawInput);
                
                $input = json_decode($rawInput, true);
                error_log("Input decodificado: " . json_encode($input));
                
                if (json_last_error() !== JSON_ERROR_NONE) {
                    throw new Exception("JSON inválido: " . json_last_error_msg());
                }
                
                if (!$input) {
                    throw new Exception("Dados não fornecidos");
                }
                
                error_log("Usando MySQL: " . ($usarMySQL ? 'true' : 'false'));
                
                if ($usarMySQL) {
                    $novoCliente = createClienteMySQL($pdo, $input);
                } else {
                    error_log("Carregando clientes do JSON...");
                    $clientes = loadClientesJSON();
                    error_log("Clientes carregados: " . count($clientes));
                    
                    $newId = count($clientes) > 0 ? max(array_column($clientes, 'id')) + 1 : 1;
                    error_log("Novo ID: " . $newId);
                    
                    $novoCliente = [
                        'id' => $newId,
                        'nome' => $input['nome'] ?? '',
                        'cpf' => $input['cpf'] ?? '',
                        'telefone' => $input['telefone'] ?? '',
                        'ativo' => $input['ativo'] ?? true,
                        'foto' => $input['foto'] ?? '',
                        'created_at' => date('Y-m-d H:i:s'),
                        'updated_at' => date('Y-m-d H:i:s')
                    ];
                    
                    error_log("Novo cliente criado: " . json_encode($novoCliente));
                    
                    $clientes[] = $novoCliente;
                    error_log("Salvando no JSON...");
                    saveClientesJSON($clientes);
                    error_log("JSON salvo com sucesso");
                }
                
                http_response_code(201);
                echo json_encode([
                    'success' => true,
                    'data' => $novoCliente,
                    'source' => $usarMySQL ? 'mysql' : 'json'
                ]);
                
            } catch (Exception $e) {
                error_log("Erro no POST: " . $e->getMessage());
                error_log("Stack trace: " . $e->getTraceAsString());
                
                http_response_code(500);
                echo json_encode([
                    'success' => false,
                    'error' => $e->getMessage(),
                    'debug' => [
                        'file' => $e->getFile(),
                        'line' => $e->getLine()
                    ]
                ]);
            }
            break;
            
        case 'PUT':
            $input = json_decode(file_get_contents('php://input'), true);
            $id = intval($pathParts[count($pathParts) - 1]);
            
            if ($usarMySQL) {
                $cliente = updateClienteMySQL($pdo, $id, $input);
                if (!$cliente) {
                    http_response_code(404);
                    echo json_encode(['error' => 'Cliente não encontrado']);
                    exit;
                }
            } else {
                $clientes = loadClientesJSON();
                $found = false;
                
                foreach ($clientes as &$cliente) {
                    if ($cliente['id'] == $id) {
                        $cliente['nome'] = $input['nome'] ?? $cliente['nome'];
                        $cliente['cpf'] = $input['cpf'] ?? $cliente['cpf'];
                        $cliente['telefone'] = $input['telefone'] ?? $cliente['telefone'];
                        $cliente['ativo'] = $input['ativo'] ?? $cliente['ativo'];
                        $cliente['foto'] = $input['foto'] ?? $cliente['foto'];
                        $cliente['updated_at'] = date('Y-m-d H:i:s');
                        $found = true;
                        break;
                    }
                }
                
                if (!$found) {
                    http_response_code(404);
                    echo json_encode(['error' => 'Cliente não encontrado']);
                    exit;
                }
                
                saveClientesJSON($clientes);
            }
            
            echo json_encode([
                'data' => $cliente,
                'source' => $usarMySQL ? 'mysql' : 'json'
            ]);
            break;
            
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Método não permitido']);
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>