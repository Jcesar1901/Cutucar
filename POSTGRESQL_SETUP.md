# 🐘 Guia de Instalação e Configuração PostgreSQL

## 📦 1. Instalação do PostgreSQL

### Windows:
1. Baixe o PostgreSQL do site oficial: https://www.postgresql.org/download/windows/
2. Execute o instalador
3. Durante a instalação:
   - Defina uma senha para o usuário `postgres`
   - Mantenha a porta padrão `5432`
   - Anote a senha, você vai precisar!

### Verificar se está rodando:
```bash
# No Command Prompt ou PowerShell
pg_ctl status
```

## 🗄️ 2. Criação do Banco de Dados

### Opção A: Via pgAdmin (Interface Gráfica)
1. Abra o pgAdmin (instalado junto com PostgreSQL)
2. Conecte ao servidor local
3. Clique com botão direito em "Databases"
4. Selecione "Create" > "Database..."
5. Nome: `prova_candidato`
6. Clique em "Save"

### Opção B: Via Terminal/CMD
```bash
# Conectar ao PostgreSQL
psql -U postgres -h localhost

# Criar o banco
CREATE DATABASE prova_candidato;

# Conectar ao banco criado
\c prova_candidato;
```

## 📝 3. Executar o Script SQL

### No pgAdmin:
1. Conecte ao banco `prova_candidato`
2. Clique em "Tools" > "Query Tool"
3. Cole todo o conteúdo do arquivo `database_postgresql.sql`
4. Clique em "Execute" (F5)

### No Terminal:
```bash
# Executar o arquivo SQL
psql -U postgres -h localhost -d prova_candidato -f database_postgresql.sql
```

## ⚙️ 4. Configuração do PHP

### Verificar extensão PDO PostgreSQL:
```php
<?php
if (extension_loaded('pdo_pgsql')) {
    echo "✅ PDO PostgreSQL disponível";
} else {
    echo "❌ PDO PostgreSQL NÃO disponível";
}
?>
```

### Se não tiver a extensão:
- **XAMPP**: Edite `php.ini` e descomente `extension=pdo_pgsql`
- **WampServer**: Ative via painel do Wamp
- **Servidor próprio**: Instale `php-pgsql`

## 🔧 5. Configuração da API

Edite o arquivo `clientes-postgresql.php` e ajuste as configurações:

```php
$host = 'localhost';
$port = '5432';
$dbname = 'prova_candidato';
$username = 'postgres'; // Seu usuário
$password = 'SUA_SENHA_AQUI'; // Sua senha
```

## 🧪 6. Testar Conexão

1. Acesse: `http://localhost:8000/teste-postgresql.php`
2. Verifique se todos os testes passam
3. Se houver erro, ajuste as configurações

## 🚀 7. Atualizar Frontend

O sistema já está configurado para usar PostgreSQL! Só precisa:

1. Atualizar as credenciais em `clientes-postgresql.php`
2. Alterar o frontend para usar a nova API:

```javascript
// No arquivo api.js, alterar:
config.url = '/clientes-postgresql.php';
```

## 📊 8. Comandos Úteis PostgreSQL

```sql
-- Ver todas as tabelas
\dt

-- Ver estrutura da tabela
\d clientes

-- Contar registros
SELECT COUNT(*) FROM clientes;

-- Ver todos os clientes
SELECT * FROM clientes ORDER BY id;

-- Backup do banco
pg_dump -U postgres -h localhost prova_candidato > backup.sql

-- Restaurar backup
psql -U postgres -h localhost -d prova_candidato < backup.sql
```

## 🔍 9. Solução de Problemas

### Erro: "could not connect to server"
- Verifique se PostgreSQL está rodando
- Confirme host e porta (padrão: localhost:5432)

### Erro: "authentication failed"
- Verifique usuário e senha
- Tente conectar pelo pgAdmin primeiro

### Erro: "database does not exist"
- Crie o banco `prova_candidato` primeiro
- Use pgAdmin ou comando CREATE DATABASE

### Erro: "extension pdo_pgsql not found"
- Instale/ative a extensão PHP pdo_pgsql
- Reinicie o servidor web após alterar php.ini

## 🎯 10. Próximos Passos

Após completar a instalação:

1. ✅ Instalar PostgreSQL
2. ✅ Criar banco `prova_candidato`
3. ✅ Executar script SQL
4. ✅ Configurar credenciais na API
5. ✅ Testar conexão
6. ✅ Atualizar frontend
7. ✅ Começar a usar!

---

**💡 Dica:** Mantenha sempre um backup dos seus dados!