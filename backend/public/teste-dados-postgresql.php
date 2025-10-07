<?php
$host = 'localhost';
$port = '5432';
$dbname = 'cutucar';
$username = 'postgres';
$password = '1234';

try {
    $pdo = new PDO("pgsql:host=$host;port=$port;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    echo "Conectado ao PostgreSQL com sucesso!\n";
    
    // Verificar se existem dados na tabela clientes
    $stmt = $pdo->query('SELECT COUNT(*) as total FROM clientes');
    $result = $stmt->fetch(PDO::FETCH_ASSOC);
    echo "Total de clientes na tabela: " . $result['total'] . "\n";
    
    if ($result['total'] > 0) {
        // Mostrar alguns clientes
        echo "Clientes existentes:\n";
        $stmt = $pdo->query('SELECT * FROM clientes ORDER BY id');
        $clientes = $stmt->fetchAll(PDO::FETCH_ASSOC);
        foreach ($clientes as $cliente) {
            echo "ID: {$cliente['id']}, Nome: {$cliente['nome']}, CPF: {$cliente['cpf']}, Ativo: " . ($cliente['ativo'] ? 'Sim' : 'Não') . "\n";
        }
    } else {
        echo "Tabela está vazia, vamos inserir alguns dados de teste...\n";
        
        // Inserir dados de teste
        $stmt = $pdo->prepare('INSERT INTO clientes (nome, cpf, telefone, ativo, foto) VALUES (?, ?, ?, ?, ?)');
        
        $clientes_teste = [
            ['João Silva', '123.456.789-00', '(11) 99999-1111', true, 'https://via.placeholder.com/100x100?text=JS'],
            ['Maria Santos', '987.654.321-00', '(11) 88888-2222', true, 'https://via.placeholder.com/100x100?text=MS'],
            ['Pedro Oliveira', '456.789.123-00', '(11) 77777-3333', false, 'https://via.placeholder.com/100x100?text=PO'],
            ['Ana Costa', '321.654.987-00', '(11) 66666-4444', true, 'https://via.placeholder.com/100x100?text=AC'],
            ['Carlos Ferreira', '789.123.456-00', '(11) 55555-5555', true, 'https://via.placeholder.com/100x100?text=CF']
        ];
        
        foreach ($clientes_teste as $cliente) {
            $stmt->execute($cliente);
        }
        
        echo "Dados de teste inseridos com sucesso!\n";
        
        // Verificar novamente
        $stmt = $pdo->query('SELECT COUNT(*) as total FROM clientes');
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        echo "Novo total de clientes: " . $result['total'] . "\n";
        
        // Mostrar os dados inseridos
        echo "Clientes inseridos:\n";
        $stmt = $pdo->query('SELECT * FROM clientes ORDER BY id');
        $clientes = $stmt->fetchAll(PDO::FETCH_ASSOC);
        foreach ($clientes as $cliente) {
            echo "ID: {$cliente['id']}, Nome: {$cliente['nome']}, CPF: {$cliente['cpf']}, Ativo: " . ($cliente['ativo'] ? 'Sim' : 'Não') . "\n";
        }
    }
    
} catch (PDOException $e) {
    echo "Erro: " . $e->getMessage() . "\n";
}
?>