const express = require('express');
const path = require('path');
const multer = require('multer');
const conexao = require('./db');

const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
const BUCKET = 'sapatos';

const app = express();

app.use(express.json());

// Disponibilizar CSS, JavaScript e imagens
app.use(express.static(path.join(__dirname, '..')));

// Onde e com que nome salvar as imagens
const upload = multer({
    storage: multer.memoryStorage(),
    // aceita só imagens
    fileFilter: (req, file, cb) => cb(null, /\.(jpe?g|png|webp)$/i.test(file.originalname))
}); 

// Abrir index.html ao acessar localhost:3000
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'index.html'));
});

// Salvar sapato
app.post('/sapatos', upload.array('imagens', 5), async (req, res) => {
    const { nome, descricao, preco, categoria } = req.body;
    const cores = [].concat(req.body.cores || []); // sempre vira lista

    if (!req.files || req.files.length === 0) return res.sendStatus(400);

       const imagens = [];
    for (const file of req.files) {
        const nomeArquivo = Date.now() + '-' + Math.round(Math.random() * 1e9) + path.extname(file.originalname);
        const { error } = await supabase.storage.from(BUCKET).upload(nomeArquivo, file.buffer, { contentType: file.mimetype });
        if (error) {
            console.log('Erro ao enviar foto:', error.message);
            return res.sendStatus(500);
        }
        imagens.push(supabase.storage.from(BUCKET).getPublicUrl(nomeArquivo).data.publicUrl);
    }

    try {
        await conexao.query(
            'INSERT INTO calcados (nome, descricao, preco, imagem_url, cores, imagens, categoria) VALUES ($1, $2, $3, $4, $5, $6, $7)',
            [nome, descricao, preco, imagens[0], cores, imagens, categoria]
        );
        res.sendStatus(201);
    } catch (erro) {
        console.log('Erro ao salvar:', erro.message);
        res.sendStatus(500);
    }
});

// Listar sapatos
app.get('/sapatos', async (req, res) => {
    try {
        const resultado = await conexao.query(
            'SELECT id, nome, descricao, preco, imagem_url, cores, imagens, categoria FROM calcados ORDER BY id DESC'
        );
        res.json(resultado.rows);
    } catch (erro) {
        console.log('Erro ao listar:', erro.message);
        res.sendStatus(500);
    }
});

// Apagar sapato (parte da vendedora gerenciar)
app.delete('/sapatos/:id', async (req, res) => {
    const id = req.params.id;

    try {
        await conexao.query('DELETE FROM calcados WHERE id = $1', [id]);
        res.sendStatus(200);
    } catch (erro) {
        console.log('Erro ao apagar:', erro.message);
        res.sendStatus(500);
    }
});

// Salvar avaliação
app.post('/avaliacoes', async (req, res) => {
    const { estrelas, comentario, cliente_token } = req.body;

    // só aceita nota de 1 a 5 e exige o código do navegador
    if (!estrelas || estrelas < 1 || estrelas > 5) return res.sendStatus(400);
    if (!cliente_token) return res.sendStatus(400);

    try {
        await conexao.query(
            'INSERT INTO avaliacoes (nota, comentario, cliente_token) VALUES ($1, $2, $3)',
            [estrelas, comentario, cliente_token]
        );
        res.sendStatus(201);
    } catch (erro) {
        console.log('Erro ao salvar avaliação:', erro.message);
        res.sendStatus(500);
    }
});

// Listar avaliações (público). Nunca devolve o código de ninguém,
// só avisa com "minha" quais são de quem está pedindo.
app.get('/avaliacoes', async (req, res) => {
    const token = req.get('x-cliente-token') || '';

    try {
        const resultado = await conexao.query(
            'SELECT id, nota, comentario, COALESCE(cliente_token = $1, false) AS minha FROM avaliacoes ORDER BY id DESC',
            [token]
        );
        res.json(resultado.rows);
    } catch (erro) {
        console.log('Erro ao listar avaliações:', erro.message);
        res.sendStatus(500);
    }
});

// Apagar avaliação (só quem escreveu)
app.delete('/avaliacoes/:id', async (req, res) => {
    const token = req.get('x-cliente-token') || '';
    if (!token) return res.sendStatus(403);

    try {
        const resultado = await conexao.query(
            'DELETE FROM avaliacoes WHERE id = $1 AND cliente_token = $2',
            [req.params.id, token]
        );
        // rowCount 0 = não achou, ou o código não bate
        if (resultado.rowCount === 0) return res.sendStatus(403);
        res.sendStatus(200);
    } catch (erro) {
        console.log('Erro ao apagar avaliação:', erro.message);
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