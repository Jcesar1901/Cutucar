@echo off
echo Inserindo dados no PostgreSQL...

set PGPASSWORD=1234

echo Criando tabela se nao existir...
psql -h localhost -p 5432 -U postgres -d cutucar -c "CREATE TABLE IF NOT EXISTS clientes (id SERIAL PRIMARY KEY, nome VARCHAR(255) NOT NULL, cpf VARCHAR(20) NOT NULL, telefone VARCHAR(20) NOT NULL, ativo BOOLEAN NOT NULL DEFAULT true, foto TEXT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);"

echo Verificando se ja existem dados...
for /f %%i in ('psql -h localhost -p 5432 -U postgres -d cutucar -t -c "SELECT COUNT(*) FROM clientes;"') do set COUNT=%%i

if %COUNT% EQU 0 (
    echo Inserindo dados de teste...
    psql -h localhost -p 5432 -U postgres -d cutucar -c "INSERT INTO clientes (nome, cpf, telefone, ativo, foto) VALUES ('João Silva', '123.456.789-00', '(11) 99999-1111', true, 'https://via.placeholder.com/100x100?text=JS'), ('Maria Santos', '987.654.321-00', '(11) 88888-2222', true, 'https://via.placeholder.com/100x100?text=MS'), ('Pedro Oliveira', '456.789.123-00', '(11) 77777-3333', false, 'https://via.placeholder.com/100x100?text=PO'), ('Ana Costa', '321.654.987-00', '(11) 66666-4444', true, 'https://via.placeholder.com/100x100?text=AC'), ('Carlos Ferreira', '789.123.456-00', '(11) 55555-5555', true, 'https://via.placeholder.com/100x100?text=CF');"
    echo Dados inseridos com sucesso!
) else (
    echo Dados ja existem na tabela (%COUNT% registros)
)

echo Listando dados atuais...
psql -h localhost -p 5432 -U postgres -d cutucar -c "SELECT id, nome, cpf, ativo FROM clientes ORDER BY id;"

pause