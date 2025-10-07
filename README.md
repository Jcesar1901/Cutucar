# Prova Quality

# Cutucar — Parking Management (React + Laravel + PostgreSQL)

Sistema full-stack para gestão de estacionamento:
- *Sidebar* com: Painel, Vagas, Carros, Clientes, Tickets Ativos, Todos os Tickets, Cadastrar Usuário.
- *Clientes*: CRUD com foto (URL), ativo/inativo.
- *Carros*: CRUD, 1 cliente → N carros.
- *Vagas*: grid, 3 por linha, botão “Nova vaga” permite adcionar vagas selecionando o tipo.
- *Tickets Ativos*: criar, encerrar (cálculo automático), liberar vaga.
- *Todos os Tickets*: lista ativos + encerrados.
- *Dashboard*: métricas (clientes, carros, tickets, vagas).

## Stack
- *Frontend*: React (Vite) + Tailwind + Axios + React Router.
- *Backend*: Laravel (API REST).
- *DB*: PostgreSQL 16.

## Frontend

cd frontend
npm run dev

### Backend
```bash
cd backend
cp .env.example .env 
php artisan key:generate
php artisan migrate   
php artisan serve 0