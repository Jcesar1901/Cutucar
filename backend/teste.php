<?php

// Teste simples para verificar se o PHP está funcionando
echo "Backend PHP está funcionando!\n";
echo "Data: " . date('Y-m-d H:i:s') . "\n";

// Incluir o Laravel Bootstrap
require_once __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';

echo "Laravel carregado com sucesso!\n";