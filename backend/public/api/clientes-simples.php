<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$dataFile = __DIR__ . '/../../storage/clientes.json';
$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            // Carregar clientes
            if (file_exists($dataFile)) {
                $content = file_get_contents($dataFile);
                $clientes = json_decode($content, true) ?? [];
            } else {
                $clientes = [];
            }
            
            echo json_encode([
                'success' => true,
                'data' => $clientes,
                'total' => count($clientes),
                'source' => 'json'
            ]);
            break;
            
        case 'POST':
            // Receber dados
            $rawInput = file_get_contents('php://input');
            $input = json_decode($rawInput, true);
            
            if (!$input) {
                throw new Exception('Dados não fornecidos ou JSON inválido');
            }
            
            // Carregar dados existentes
            if (file_exists($dataFile)) {
                $content = file_get_contents($dataFile);
                $clientes = json_decode($content, true) ?? [];
            } else {
                $clientes = [];
            }
            
            // Calcular novo ID
            $newId = 1;
            if (!empty($clientes)) {
                $ids = array_column($clientes, 'id');
                $newId = max($ids) + 1;
            }
            
            // Criar novo cliente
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
            
            // Adicionar à lista
            $clientes[] = $novoCliente;
            
            // Garantir que o diretório existe
            $dir = dirname($dataFile);
            if (!is_dir($dir)) {
                mkdir($dir, 0777, true);
            }
            
            // Salvar arquivo
            $jsonData = json_encode($clientes, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
            $result = file_put_contents($dataFile, $jsonData);
            
            if ($result === false) {
                throw new Exception('Erro ao salvar arquivo');
            }
            
            http_response_code(201);
            echo json_encode([
                'success' => true,
                'data' => $novoCliente,
                'message' => 'Cliente criado com sucesso',
                'source' => 'json'
            ]);
            break;
            
        case 'PUT':
            // Extrair ID da URL (esperando formato /clientes-simples.php/ID)
            $pathInfo = $_SERVER['PATH_INFO'] ?? '';
            $segments = explode('/', trim($pathInfo, '/'));
            $clienteId = !empty($segments) ? (int)$segments[0] : null;
            
            if (!$clienteId) {
                throw new Exception('ID do cliente não fornecido na URL');
            }
            
            // Receber dados
            $rawInput = file_get_contents('php://input');
            $input = json_decode($rawInput, true);
            
            if (!$input) {
                throw new Exception('Dados não fornecidos ou JSON inválido');
            }
            
            // Carregar dados existentes
            if (!file_exists($dataFile)) {
                throw new Exception('Arquivo de dados não encontrado');
            }
            
            $content = file_get_contents($dataFile);
            $clientes = json_decode($content, true) ?? [];
            
            // Encontrar cliente para atualizar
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
            
            // Atualizar cliente mantendo dados originais
            $clienteAtualizado = [
                'id' => $clienteId,
                'nome' => $input['nome'] ?? $clientes[$clienteIndex]['nome'],
                'cpf' => $input['cpf'] ?? $clientes[$clienteIndex]['cpf'],
                'telefone' => $input['telefone'] ?? $clientes[$clienteIndex]['telefone'],
                'ativo' => isset($input['ativo']) ? $input['ativo'] : $clientes[$clienteIndex]['ativo'],
                'foto' => $input['foto'] ?? $clientes[$clienteIndex]['foto'],
                'created_at' => $clientes[$clienteIndex]['created_at'],
                'updated_at' => date('Y-m-d H:i:s')
            ];
            
            // Substituir cliente na lista
            $clientes[$clienteIndex] = $clienteAtualizado;
            
            // Salvar arquivo
            $jsonData = json_encode($clientes, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
            $result = file_put_contents($dataFile, $jsonData);
            
            if ($result === false) {
                throw new Exception('Erro ao salvar arquivo');
            }
            
            echo json_encode([
                'success' => true,
                'data' => $clienteAtualizado,
                'message' => 'Cliente atualizado com sucesso',
                'source' => 'json'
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
            'line' => $e->getLine(),
            'data_file' => $dataFile,
            'file_exists' => file_exists($dataFile),
            'dir_writable' => is_writable(dirname($dataFile))
        ]
    ]);
}
?>