-- ====================================
-- SCRIPT COMPLETO PARA POSTGRESQL
-- Sistema de Gestão de Clientes
-- ====================================

-- Criar o banco de dados (execute separadamente se necessário)
-- CREATE DATABASE prova_candidato;

-- Conectar ao banco criado antes de executar o resto
-- \c prova_candidato;

-- Remover tabela se existir (para recriar limpa)
DROP TABLE IF EXISTS clientes CASCADE;

-- Criar tabela de clientes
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

-- Criar índices para melhor performance
CREATE INDEX idx_clientes_cpf ON clientes(cpf);
CREATE INDEX idx_clientes_nome ON clientes(nome);
CREATE INDEX idx_clientes_ativo ON clientes(ativo);

-- Função para atualizar automaticamente updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para atualizar automaticamente updated_at
CREATE TRIGGER update_clientes_updated_at 
    BEFORE UPDATE ON clientes 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Inserir dados de exemplo
INSERT INTO clientes (nome, cpf, telefone, ativo, foto, created_at, updated_at) VALUES
('João Silva Santos', '123.456.789-01', '(11) 99999-1234', true, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face', '2025-10-06 08:00:00', '2025-10-06 08:00:00'),
('Maria Oliveira Costa', '987.654.321-01', '(11) 98888-5678', true, 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face', '2025-10-06 08:05:00', '2025-10-06 08:05:00'),
('Pedro Henrique Lima', '456.789.123-01', '(11) 97777-9012', false, 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face', '2025-10-06 08:10:00', '2025-10-06 08:15:00'),
('Ana Carolina Ferreira', '321.654.987-01', '(11) 96666-3456', true, 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face', '2025-10-06 08:20:00', '2025-10-06 08:20:00'),
('Carlos Eduardo Rocha', '789.123.456-01', '(11) 95555-7890', true, '', '2025-10-06 08:25:00', '2025-10-06 08:25:00'),
('Julio Cesar Arruda Campos', '073.281.831-10', '(67) 99283-2500', true, '', '2025-10-06 08:52:48', '2025-10-06 08:52:48');

-- Verificar se os dados foram inseridos
SELECT * FROM clientes ORDER BY id;

-- Comandos úteis para administração:

-- Ver estrutura da tabela
-- \d clientes

-- Contar registros
-- SELECT COUNT(*) FROM clientes;

-- Ver clientes ativos
-- SELECT * FROM clientes WHERE ativo = true;

-- Ver clientes inativos  
-- SELECT * FROM clientes WHERE ativo = false;

-- Buscar por nome (case insensitive)
-- SELECT * FROM clientes WHERE LOWER(nome) LIKE LOWER('%joão%');

-- ====================================
-- COMANDOS PARA BACKUP E RESTORE
-- ====================================

-- Para fazer backup:
-- pg_dump -h localhost -U postgres -d prova_candidato > backup_clientes.sql

-- Para restaurar backup:
-- psql -h localhost -U postgres -d prova_candidato < backup_clientes.sql

-- ====================================
-- INFORMAÇÕES DE CONEXÃO
-- ====================================

-- Host: localhost
-- Porta: 5432 (padrão PostgreSQL)
-- Database: prova_candidato
-- Username: postgres (ou seu usuário)
-- Password: (sua senha)

-- String de conexão PHP PDO:
-- $dsn = "pgsql:host=localhost;port=5432;dbname=prova_candidato";
-- $pdo = new PDO($dsn, $username, $password);