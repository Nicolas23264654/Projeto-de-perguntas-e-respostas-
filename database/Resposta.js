const Sequelize = require('sequelize');
const connection = require('./database');

const Resposta = connection.define('resposta', {
    corpo: {
        type: Sequelize.TEXT,
        allowNull: false
    },
    perguntaId: {
        type: Sequelize.INTEGER,
        allowNull: false
    }
});

// Cria a tabela no banco se não existir, sem apagar dados existentes
Resposta.sync({ force: false }).then(() => {});

module.exports = Resposta;
