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

$method = $_SERVER['REQUEST_METHOD'];

try {
    // Conectar ao PostgreSQL
    $dsn = "pgsql:host=$host;port=$port;dbname=$dbname";
    $pdo = new PDO($dsn, $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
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
            
            CREATE OR REPLACE FUNCTION update_updated_at_column()
            RETURNS TRIGGER AS \$\$
            BEGIN
                NEW.updated_at = CURRENT_TIMESTAMP;
                RETURN NEW;
            END;
            \$\$ language 'plpgsql';
            
            CREATE TRIGGER update_clientes_updated_at 
                BEFORE UPDATE ON clientes 
                FOR EACH ROW 
                EXECUTE FUNCTION update_updated_at_column();
        ";
        $pdo->exec($createTable);
    }
    
    switch ($method) {
        case 'GET':
            $stmt = $pdo->query("SELECT * FROM clientes ORDER BY id ASC");
            $clientes = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            // PostgreSQL retorna boolean como string 't'/'f', converter para boolean real
            foreach ($clientes as &$cliente) {
                $cliente['ativo'] = ($cliente['ativo'] === 't' || $cliente['ativo'] === true);
                $cliente['id'] = (int)$cliente['id'];
            }
            
            echo json_encode([
                'success' => true,
                'data' => $clientes,
                'total' => count($clientes),
                'source' => 'postgresql'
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
                VALUES (:nome, :cpf, :telefone, :ativo, :foto, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
                RETURNING id
            ");
            
            $stmt->execute([
                ':nome' => $input['nome'] ?? '',
                ':cpf' => $input['cpf'] ?? '',
                ':telefone' => $input['telefone'] ?? '',
                ':ativo' => ($input['ativo'] ?? true) ? 'true' : 'false',
                ':foto' => $input['foto'] ?? ''
            ]);
            
            $novoId = $stmt->fetchColumn();
            
            // Buscar o cliente recém-criado
            $stmt = $pdo->prepare("SELECT * FROM clientes WHERE id = ?");
            $stmt->execute([$novoId]);
            $novoCliente = $stmt->fetch(PDO::FETCH_ASSOC);
            
            // Converter tipos
            $novoCliente['ativo'] = ($novoCliente['ativo'] === 't' || $novoCliente['ativo'] === true);
            $novoCliente['id'] = (int)$novoCliente['id'];
            
            http_response_code(201);
            echo json_encode([
                'success' => true,
                'data' => $novoCliente,
                'message' => 'Cliente criado com sucesso',
                'source' => 'postgresql'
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
                SET nome = :nome, cpf = :cpf, telefone = :telefone, ativo = :ativo, foto = :foto
                WHERE id = :id
            ");
            
            $stmt->execute([
                ':id' => $clienteId,
                ':nome' => $input['nome'] ?? $clienteExistente['nome'],
                ':cpf' => $input['cpf'] ?? $clienteExistente['cpf'],
                ':telefone' => $input['telefone'] ?? $clienteExistente['telefone'],
                ':ativo' => isset($input['ativo']) ? ($input['ativo'] ? 'true' : 'false') : $clienteExistente['ativo'],
                ':foto' => $input['foto'] ?? $clienteExistente['foto']
            ]);
            
            // Buscar cliente atualizado
            $stmt = $pdo->prepare("SELECT * FROM clientes WHERE id = ?");
            $stmt->execute([$clienteId]);
            $clienteAtualizado = $stmt->fetch(PDO::FETCH_ASSOC);
            
            // Converter tipos
            $clienteAtualizado['ativo'] = ($clienteAtualizado['ativo'] === 't' || $clienteAtualizado['ativo'] === true);
            $clienteAtualizado['id'] = (int)$clienteAtualizado['id'];
            
            echo json_encode([
                'success' => true,
                'data' => $clienteAtualizado,
                'message' => 'Cliente atualizado com sucesso',
                'source' => 'postgresql'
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
                'source' => 'postgresql'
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
            'line' => $e->getLine(),
            'dsn' => "pgsql:host=$host;port=$port;dbname=$dbname"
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