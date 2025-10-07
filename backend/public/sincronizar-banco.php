<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

// Configurações do banco de dados
$host = 'localhost';
$dbname = 'prova_candidato';
$username = 'root';
$password = '';

$dataFile = __DIR__ . '/../storage/clientes.json';

try {
    // Conectar ao MySQL
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Ler dados do JSON
    if (!file_exists($dataFile)) {
        echo json_encode([
            'success' => false,
            'error' => 'Arquivo JSON não encontrado'
        ]);
        exit;
    }
    
    $jsonContent = file_get_contents($dataFile);
    $clientes = json_decode($jsonContent, true);
    
    if (!$clientes) {
        echo json_encode([
            'success' => false,
            'error' => 'Erro ao decodificar JSON ou arquivo vazio'
        ]);
        exit;
    }
    
    // Verificar se a tabela clientes existe
    $tableCheck = $pdo->query("SHOW TABLES LIKE 'clientes'");
    if ($tableCheck->rowCount() === 0) {
        // Criar tabela se não existir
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
        echo "Tabela 'clientes' criada com sucesso!\n";
    }
    
    // Limpar tabela antes de inserir (opcional)
    $pdo->exec("DELETE FROM clientes");
    $pdo->exec("ALTER TABLE clientes AUTO_INCREMENT = 1");
    
    // Preparar statement para inserção
    $stmt = $pdo->prepare("
        INSERT INTO clientes (id, nome, cpf, telefone, ativo, foto, created_at, updated_at) 
        VALUES (:id, :nome, :cpf, :telefone, :ativo, :foto, :created_at, :updated_at)
    ");
    
    $inseridos = 0;
    $erros = [];
    
    // Inserir cada cliente
    foreach ($clientes as $cliente) {
        try {
            $stmt->execute([
                ':id' => $cliente['id'],
                ':nome' => $cliente['nome'],
                ':cpf' => $cliente['cpf'],
                ':telefone' => $cliente['telefone'],
                ':ativo' => $cliente['ativo'] ? 1 : 0,
                ':foto' => $cliente['foto'] ?? '',
                ':created_at' => $cliente['created_at'],
                ':updated_at' => $cliente['updated_at']
            ]);
            $inseridos++;
        } catch (Exception $e) {
            $erros[] = "Erro ao inserir cliente ID {$cliente['id']}: " . $e->getMessage();
        }
    }
    
    // Verificar dados inseridos
    $count = $pdo->query("SELECT COUNT(*) FROM clientes")->fetchColumn();
    
    echo json_encode([
        'success' => true,
        'message' => 'Sincronização concluída com sucesso!',
        'detalhes' => [
            'clientes_json' => count($clientes),
            'clientes_inseridos' => $inseridos,
            'clientes_no_banco' => $count,
            'erros' => $erros
        ]
    ]);
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'error' => 'Erro de banco de dados: ' . $e->getMessage(),
        'tipo' => 'database_error'
    ]);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => 'Erro geral: ' . $e->getMessage(),
        'tipo' => 'general_error'
    ]);
}
?>