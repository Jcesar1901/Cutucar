<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$dataFile = '../storage/clientes.json';
$method = $_SERVER['REQUEST_METHOD'];

// Função para ler dados do arquivo
function lerClientes($arquivo) {
    if (!file_exists($arquivo)) {
        return [];
    }
    $content = file_get_contents($arquivo);
    return $content ? json_decode($content, true) : [];
}

// Função para salvar dados no arquivo
function salvarClientes($arquivo, $dados) {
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

try {
    $clientes = lerClientes($dataFile);
    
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
            ],
            [
                'id' => 4,
                'nome' => 'Ana Costa',
                'cpf' => '321.654.987-00',
                'telefone' => '(11) 66666-4444',
                'ativo' => true,
                'foto' => 'https://via.placeholder.com/100x100?text=AC',
                'created_at' => date('Y-m-d H:i:s'),
                'updated_at' => date('Y-m-d H:i:s')
            ],
            [
                'id' => 5,
                'nome' => 'Carlos Ferreira',
                'cpf' => '789.123.456-00',
                'telefone' => '(11) 55555-5555',
                'ativo' => true,
                'foto' => 'https://via.placeholder.com/100x100?text=CF',
                'created_at' => date('Y-m-d H:i:s'),
                'updated_at' => date('Y-m-d H:i:s')
            ]
        ];
        salvarClientes($dataFile, $clientes);
    }
    
    switch ($method) {
        case 'GET':
            // Verificar se é uma busca por ID específico
            $pathInfo = $_SERVER['PATH_INFO'] ?? '';
            $segments = explode('/', trim($pathInfo, '/'));
            $clienteId = !empty($segments) ? (int)$segments[0] : null;
            
            if ($clienteId) {
                $cliente = array_filter($clientes, function($c) use ($clienteId) {
                    return $c['id'] == $clienteId;
                });
                
                if (empty($cliente)) {
                    http_response_code(404);
                    echo json_encode([
                        'success' => false,
                        'error' => 'Cliente não encontrado'
                    ]);
                    exit;
                }
                
                echo json_encode(array_values($cliente)[0]);
            } else {
                echo json_encode($clientes);
            }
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
            salvarClientes($dataFile, $clientes);
            
            http_response_code(201);
            echo json_encode([
                'success' => true,
                'data' => $novoCliente,
                'message' => 'Cliente criado com sucesso',
                'source' => 'json-file'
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
            
            salvarClientes($dataFile, $clientes);
            
            echo json_encode([
                'success' => true,
                'data' => $clientes[$clienteIndex],
                'message' => 'Cliente atualizado com sucesso',
                'source' => 'json-file'
            ]);
            break;
            
        case 'DELETE':
            $pathInfo = $_SERVER['PATH_INFO'] ?? '';
            $segments = explode('/', trim($pathInfo, '/'));
            $clienteId = !empty($segments) ? (int)$segments[0] : null;
            
            if (!$clienteId) {
                throw new Exception('ID do cliente não fornecido na URL');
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
            
            array_splice($clientes, $clienteIndex, 1);
            salvarClientes($dataFile, $clientes);
            
            echo json_encode([
                'success' => true,
                'message' => 'Cliente excluído com sucesso',
                'source' => 'json-file'
            ]);
            break;
            
        default:
            http_response_code(405);
            echo json_encode([
                'success' => false,
                'error' => 'Método não permitido'
            ]);
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage(),
        'debug_info' => [
            'method' => $method,
            'file' => $e->getFile(),
            'line' => $e->getLine()
        ]
    ]);
}
?>