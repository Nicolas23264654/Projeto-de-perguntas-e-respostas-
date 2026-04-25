require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const app = express();
const port = 3000;

const SENHA_ADMIN = process.env.SENHA_ADMIN;

// para que o body-parser possa interpretar os dados enviados pelo formulário
app.use(bodyParser.urlencoded({ extended: false }));
// para que o body-parser possa interpretar os dados enviados pelo formulário em formato JSON
app.use(bodyParser.json());
app.use(session({ secret: 'codeflow_secret', resave: false, saveUninitialized: false }));
app.set('view engine', 'ejs');
app.use(express.static('public'));

// importa a conexão com o banco de dados, que está definida no arquivo database.js
const connection = require('./database/database');
// importa o modelo Pergunta, que está definido no arquivo Pergunta.js
const Pergunta = require('./database/Pergunta');
// importa o modelo Resposta, que está definido no arquivo Resposta.js
const Resposta = require('./database/Resposta');

connection
    .authenticate()
    .then(() => {
        console.log('Conexão com o banco de dados estabelecida com sucesso!');
    })
    .catch((error) => {
        console.error('Não foi possível conectar ao banco de dados:', error);
    });

app.get('/', (req, res) => {
    // metodo responsavel por buscar todas as perguntas do banco de dados
    Pergunta.findAll({ raw: true }).then((perguntas) => {
        res.render('index', { perguntas: perguntas, admin: req.session.admin });
    });
});

app.get('/perguntar', (req, res) => {
    res.render('perguntar');
});

app.get('/pergunta/:id', (req, res) => {
    Pergunta.findOne({ where: { id: req.params.id }, raw: true }).then((pergunta) => {
        Resposta.findAll({ where: { perguntaId: req.params.id }, raw: true }).then((respostas) => {
            res.render('pergunta', { pergunta: pergunta, respostas: respostas });
        });
    });
});

// é nesta rota que os dados do formulário serão enviados, o método post é utilizado para enviar os dados para o servidor
app.post('/salvarpergunta', (req, res) => {
    var titulo = req.body.titulo; // para acessar o valor do campo "titulo" do formulário
    var descricao = req.body.descricao; // para acessar o valor do campo "descricao" do formulário
    Pergunta.create({
        titulo: titulo,
        descricao: descricao
    }).then(() => {
        res.redirect('/'); // redireciona para a página inicial após salvar a pergunta no banco de dados
    });
});

app.post('/salvarresposta', (req, res) => {
    var corpo = req.body.corpo;
    var perguntaId = req.body.perguntaId;
    Resposta.create({ corpo: corpo, perguntaId: perguntaId }).then(() => {
        res.redirect('/pergunta/' + perguntaId);
    });
});

// rota para excluir pergunta (apenas admin)
app.post('/deletarpergunta', (req, res) => {
    if (!req.session.admin) return res.redirect('/admin');
    var id = req.body.id;
    Resposta.destroy({ where: { perguntaId: id } }).then(() => {
        Pergunta.destroy({ where: { id: id } }).then(() => {
            res.redirect('/');
        });
    });
});

// rotas de admin
app.get('/admin', (req, res) => {
    res.render('admin', { erro: false });
});

app.post('/admin/login', (req, res) => {
    if (req.body.senha === SENHA_ADMIN) {
        req.session.admin = true;
        res.redirect('/');
    } else {
        res.render('admin', { erro: true });
    }
});

app.get('/admin/logout', (req, res) => {
    req.session.admin = false;
    res.redirect('/');
});

app.listen(port, () => {
    console.log(`Example app listening at http://localhost:${port}`);
});
