# 🌵 Cactus

Site de venda de calçados onde as vendedoras cadastram seus produtos e os clientes podem buscar e conhecer os sapatos.


## Funcionalidades

- Login da vendedora com e-mail e senha
- Cadastro de sapatos com nome, preço, descrição, cores e foto
- Tela de busca para o cliente
- editar e apagar sapatos já publicados

## Tecnologias

- HTML, CSS e JavaScript
- Node.js e Express
- PostgreSQL
- Multer (envio de imagens)

## Como rodar

1. Instale as dependências:

```bash
npm install
```

2. Crie um arquivo `.env` com os dados do seu banco:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=seu_usuario
DB_PASSWORD=sua_senha
DB_NAME=nome_do_banco
```

3. Crie as tabelas no PostgreSQL (script em `[nome do arquivo .sql]`).

4. Inicie o servidor:

```bash
cd backend
node server.js
```

5. Abra no navegador: http://localhost:3000

> Abra sempre pelo `localhost`, e não clicando duas vezes no arquivo HTML, senão a página não consegue falar com o servidor.

## Estrutura de pastas

```
[colar estrutura da pasta]
```

## Prints

[adicionar prints da tela]

## Autora

Vitória gabriela