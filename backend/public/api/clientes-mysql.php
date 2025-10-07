<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Configurações do banco de dados
$host = 'localhost';
$dbname = 'prova_candidato';
$username = 'root';
$password = '';

$method = $_SERVER['REQUEST_METHOD'];

try {
    // Conectar ao MySQL
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Verificar se tabela existe, senão criar
    $tableCheck = $pdo->query("SHOW TABLES LIKE 'clientes'");
    if ($tableCheck->rowCount() === 0) {
        $createTable = "
            CREATE TABLE `clientes` (
                `id` int(11) NOT NULL AUTO_INCREMENT,
                `nome` varchar(255) NOT NULL,
                `cpf` varchar(20) NOT NULL,
                `telefone` varchar(20) NOT NULL,
                `ativo` tinyint(1) NOT NULL DEFAULT 1,
                `foto` text,
                `created_at` timestamp NULL DEFAULT NULL,
                `updated_at` timestamp NULL DEFAULT NULL,
                PRIMARY KEY (`id`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ";
        $pdo->exec($createTable);
    }
    
    switch ($method) {
        case 'GET':
            $stmt = $pdo->query("SELECT * FROM clientes ORDER BY id ASC");
            $clientes = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            // Converter campo ativo para boolean
            foreach ($clientes as &$cliente) {
                $cliente['ativo'] = (bool)$cliente['ativo'];
            }
            
            echo json_encode([
                'success' => true,
                'data' => $clientes,
                'total' => count($clientes),
                'source' => 'mysql'
            ]);
            break;
            
        case 'POST':
            $rawInput = file_get_contents('php://input');
            $input = json_decode($rawInput, true);
            
            if (!$input) {
                throw new Exception('Dados não fornecidos ou JSON inválido');
            }
            
            $stmt = $pdo->prepare("
                INSERT INTO clientes (nome, cpf, telefone, ativo, foto, created_at, updated_at) 
                VALUES (:nome, :cpf, :telefone, :ativo, :foto, NOW(), NOW())
            ");
            
            $stmt->execute([
                ':nome' => $input['nome'] ?? '',
                ':cpf' => $input['cpf'] ?? '',
                ':telefone' => $input['telefone'] ?? '',
                ':ativo' => ($input['ativo'] ?? true) ? 1 : 0,
                ':foto' => $input['foto'] ?? ''
            ]);
            
            $novoId = $pdo->lastInsertId();
            
            // Buscar o cliente recém-criado
            $stmt = $pdo->prepare("SELECT * FROM clientes WHERE id = ?");
            $stmt->execute([$novoId]);
            $novoCliente = $stmt->fetch(PDO::FETCH_ASSOC);
            $novoCliente['ativo'] = (bool)$novoCliente['ativo'];
            
            http_response_code(201);
            echo json_encode([
                'success' => true,
                'data' => $novoCliente,
                'message' => 'Cliente criado com sucesso',
                'source' => 'mysql'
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
            
            // Verificar se cliente existe
            $stmt = $pdo->prepare("SELECT * FROM clientes WHERE id = ?");
            $stmt->execute([$clienteId]);
            $clienteExistente = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if (!$clienteExistente) {
                http_response_code(404);
                echo json_encode([
                    'success' => false,
                    'error' => 'Cliente não encontrado'
                ]);
                exit;
            }
            
            $stmt = $pdo->prepare("
                UPDATE clientes 
                SET nome = :nome, cpf = :cpf, telefone = :telefone, ativo = :ativo, foto = :foto, updated_at = NOW()
                WHERE id = :id
            ");
            
            $stmt->execute([
                ':id' => $clienteId,
                ':nome' => $input['nome'] ?? $clienteExistente['nome'],
                ':cpf' => $input['cpf'] ?? $clienteExistente['cpf'],
                ':telefone' => $input['telefone'] ?? $clienteExistente['telefone'],
                ':ativo' => isset($input['ativo']) ? ($input['ativo'] ? 1 : 0) : $clienteExistente['ativo'],
                ':foto' => $input['foto'] ?? $clienteExistente['foto']
            ]);
            
            // Buscar cliente atualizado
            $stmt = $pdo->prepare("SELECT * FROM clientes WHERE id = ?");
            $stmt->execute([$clienteId]);
            $clienteAtualizado = $stmt->fetch(PDO::FETCH_ASSOC);
            $clienteAtualizado['ativo'] = (bool)$clienteAtualizado['ativo'];
            
            echo json_encode([
                'success' => true,
                'data' => $clienteAtualizado,
                'message' => 'Cliente atualizado com sucesso',
                'source' => 'mysql'
            ]);
            break;
            
        case 'DELETE':
            $pathInfo = $_SERVER['PATH_INFO'] ?? '';
            $segments = explode('/', trim($pathInfo, '/'));
            $clienteId = !empty($segments) ? (int)$segments[0] : null;
            
            if (!$clienteId) {
                throw new Exception('ID do cliente não fornecido na URL');
            }
            
            $stmt = $pdo->prepare("DELETE FROM clientes WHERE id = ?");
            $result = $stmt->execute([$clienteId]);
            
            if ($stmt->rowCount() === 0) {
                http_response_code(404);
                echo json_encode([
                    'success' => false,
                    'error' => 'Cliente não encontrado'
                ]);
                exit;
            }
            
            echo json_encode([
                'success' => true,
                'message' => 'Cliente excluído com sucesso',
                'source' => 'mysql'
            ]);
            break;
            
        default:
            http_response_code(405);
            echo json_encode([
                'success' => false,
                'error' => 'Método não permitido'
            ]);
    }
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Erro de banco de dados: ' . $e->getMessage(),
        'debug_info' => [
            'method' => $method,
            'file' => $e->getFile(),
            'line' => $e->getLine()
        ]
    ]);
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