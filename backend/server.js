const express = require('express');
const path = require('path');
const multer = require('multer');
const conexao = require('./db');

const app = express();

app.use(express.json());

// Disponibilizar CSS, JavaScript e imagens
app.use(express.static(path.join(__dirname, '..')));

// Onde e com que nome salvar as imagens
const upload = multer({
    storage: multer.diskStorage({
        destination: path.join(__dirname, '..', 'uploads'),
        // número aleatório evita que duas fotos fiquem com o mesmo nome
        filename: (req, file, cb) => cb(null, Date.now() + '-' + Math.round(Math.random() * 1e9) + path.extname(file.originalname))
    }),
    // aceita só imagens
    fileFilter: (req, file, cb) => cb(null, /\.(jpe?g|png|webp)$/i.test(file.originalname))
});

// Abrir buscar.html ao acessar localhost:3000
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'buscar.html'));
});

// Salvar sapato
app.post('/sapatos', upload.array('imagens', 5), async (req, res) => {
    const { nome, descricao, preco } = req.body;
    const cores = [].concat(req.body.cores || []); // sempre vira lista

    if (!req.files || req.files.length === 0) return res.sendStatus(400);

    const imagens = req.files.map(file => 'uploads/' + file.filename);

    try {
                await conexao.query(
            'INSERT INTO calcados (nome, descricao, preco, imagem_url, cores, imagens) VALUES ($1, $2, $3, $4, $5, $6)',
            [nome, descricao, preco, imagens[0], cores, imagens]
        );
        res.sendStatus(201);
    } catch (erro) {
        console.log('Erro ao salvar:', erro.message);
        res.sendStatus(500);
    }
});

//devolve a lista de sapatos pra editar ou apagar(parte da vendedora gerenciar)
app.get('/sapatos', async (req, res) => {
    try {
        const resultado = await conexao.query(
            'SELECT id, nome, descricao, preco, imagem_url, cores, imagens FROM calcados ORDER BY id DESC'
        );
        res.json(resultado.rows);
    } catch (erro) {
        console.log('Erro ao listar:', erro.message);
        res.sendStatus(500);
    }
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