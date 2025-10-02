# Prova Quality

Bem-vindo! Para realizar a prova, siga os passos abaixo para configurar o ambiente e começar a codar.

## Requisitos de pacotes na máquina

1. PHP 8.4
2. nodeJS 22
3. Docker é opcional mas ganhará bônus de 10% caso coloque um compose.yml que suba o projeto

## Passos para Realizar a Prova

1. **Clone o Repositório**

2. **Navegue até a Pasta do Frontend e Instale as Dependências**

```bash
cd frontend
npm install
npm run dev
```

2.1 **Navegue até a Pasta do backend e Instale as Dependências**

```bash
cd backend
composer install
npm install && npm run build
composer run dev
```

3. Comece a Codar

## Requisitos da Prova

- Candidatos que utilizarem TypeScript terão um bônus de 10% na nota final
- Ao acessar o sistema o usuário deve cair na tela de login (caso não esteja logado) e somente com o login feito permitir adentrar o sistema
- É preciso utilizar o React em versão 18 ou superior, a preferência é utilizar o vite mas frameworks como nextjs também são permitidos
- O backend pode ser feito utilizando outra linguagem mas a preferencia é utilizar o framework Laravel do php e será aplicado bônus de 10% na nota final
- Para o banco fica ao critério do participante escolher mas deve ser um banco SQL, em caso de banco diferente de MySQL ou PostgreSQL, fornecer instruções de deploy para que a prova seja avaliada. A Preferência é PostgreSQL
- Os itens nas imagens abaixo devem ser atendidos.
- O layout é apenas uma sugestão e pode ser alterado para melhorar a UI e UX do sistema.
- Edite o Readme do documento descrevendo o que conseguiu implementar e o que não conseguiu (dizer o motivo, exemplo seria "Faltou tempo"). Detalhar também bibliotecas instaladas a parte e o motivo (Exemplo: Zod para validação do form pois tenho familiaridade)
- Seja criativo e adicione funcionalidades conforme achar necessário.
- A performance da aplicação também será avaliada então esteja atento a isso.
- As alterações realizadas na prova devem ser commitadas diretamente na master/main do repositório, e não deve estar zipado. O uso de small commits é uma preferência
- Organize os arquivos do projeto de maneira adequada e tenha boas praticas.

## Projeto

![1](images/1.jpeg)

![2](images/2.jpeg)

![5](images/5.jpeg)

![3](images/3.jpeg)

![4](images/4.jpeg)

![dash](images/dash.jpeg)
