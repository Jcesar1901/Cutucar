<?php
header('Content-Type: application/json');

$storageDir = __DIR__ . '/../storage';
$clientesFile = $storageDir . '/clientes.json';

$diagnostico = [
    'storage_dir' => $storageDir,
    'clientes_file' => $clientesFile,
    'testes' => []
];

// Teste 1: Verificar se diretório existe
$diagnostico['testes']['dir_exists'] = is_dir($storageDir);

// Teste 2: Verificar permissões do diretório
if (is_dir($storageDir)) {
    $diagnostico['testes']['dir_readable'] = is_readable($storageDir);
    $diagnostico['testes']['dir_writable'] = is_writable($storageDir);
    $diagnostico['testes']['dir_permissions'] = substr(sprintf('%o', fileperms($storageDir)), -4);
} else {
    // Tentar criar o diretório
    $diagnostico['testes']['criar_diretorio'] = mkdir($storageDir, 0777, true);
}

// Teste 3: Verificar arquivo JSON
if (file_exists($clientesFile)) {
    $diagnostico['testes']['file_exists'] = true;
    $diagnostico['testes']['file_readable'] = is_readable($clientesFile);
    $diagnostico['testes']['file_writable'] = is_writable($clientesFile);
    $diagnostico['testes']['file_size'] = filesize($clientesFile);
    $diagnostico['testes']['file_permissions'] = substr(sprintf('%o', fileperms($clientesFile)), -4);
} else {
    $diagnostico['testes']['file_exists'] = false;
}

// Teste 4: Tentar criar um arquivo de teste
$testFile = $storageDir . '/teste.txt';
try {
    $result = file_put_contents($testFile, 'teste');
    $diagnostico['testes']['escrever_teste'] = $result !== false;
    $diagnostico['testes']['bytes_escritos'] = $result;
    
    // Limpar arquivo de teste
    if (file_exists($testFile)) {
        unlink($testFile);
    }
} catch (Exception $e) {
    $diagnostico['testes']['escrever_teste'] = false;
    $diagnostico['testes']['erro_escrita'] = $e->getMessage();
}

// Teste 5: Tentar ler o arquivo JSON atual
if (file_exists($clientesFile)) {
    try {
        $content = file_get_contents($clientesFile);
        $json = json_decode($content, true);
        $diagnostico['testes']['ler_json'] = $json !== null;
        $diagnostico['testes']['total_clientes'] = count($json ?? []);
    } catch (Exception $e) {
        $diagnostico['testes']['ler_json'] = false;
        $diagnostico['testes']['erro_leitura'] = $e->getMessage();
    }
}

// Teste 6: Informações do sistema
$diagnostico['sistema'] = [
    'php_version' => phpversion(),
    'current_user' => get_current_user(),
    'working_dir' => getcwd(),
    'temp_dir' => sys_get_temp_dir()
];

echo json_encode($diagnostico, JSON_PRETTY_PRINT);
?>