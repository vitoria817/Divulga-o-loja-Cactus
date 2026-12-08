const express = require('express');
const path = require('path');
const conexao = require('./db');

const app = express();

app.use(express.json());

// Disponibilizar CSS, JavaScript e imagens
app.use(express.static(path.join(__dirname, '..')));

// Abrir buscar.html ao acessar localhost:3000
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'buscar.html'));
});

// Testar conexão com o banco
conexao.connect()
    .then(cliente => {
        console.log('Banco conectado com sucesso!');
        cliente.release();
    })
    .catch(erro => {
        console.log('Erro ao conectar com o banco:', erro.message);
    });

// Iniciar servidor
app.listen(3000, () => {
    console.log('Servidor Cactus iniciado!');
    console.log('Acesse: http://localhost:3000');
});