<?php

// Router customizado para o servidor embutido do PHP
$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));

// Se for uma requisição para arquivos estáticos, serve diretamente
if ($uri !== '/' && file_exists(__DIR__ . '/public' . $uri)) {
    return false;  // Serve o arquivo diretamente
}

// Para todas as outras requisições, redireciona para o index.php do Laravel
$_SERVER['SCRIPT_NAME'] = '/index.php';
require_once __DIR__ . '/public/index.php';