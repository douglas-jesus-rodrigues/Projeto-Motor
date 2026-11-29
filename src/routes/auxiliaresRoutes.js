// Importa o Express para declarar os endpoints de consulta.
const express = require("express");
// Cria o roteador que reúne as rotas auxiliares da aplicação.
const router = express.Router();

// Correção: Aponta para o caminho real da conexão no seu projeto (src/config/db.js)
const db = require("../config/db"); 

// ==========================================
// ROTA: Buscar tipos de combustível
// ==========================================
// Registra uma rota GET que consulta os combustíveis disponíveis no banco.
router.get("/combustiveis", async (req, res) => {
    // Inicia a consulta com tratamento de possíveis falhas.
    try {
        // Aguarda a seleção de id e nome dos combustíveis e extrai as linhas retornadas pelo driver.
        const [combustiveis] = await db.query("SELECT id, nome FROM tipo_combustivel");
        // Envia a lista diretamente como JSON na resposta HTTP.
        res.json(combustiveis);
    // Recebe os erros lançados durante a consulta ou o envio da resposta.
    } catch (error) {
        // Registra os detalhes da falha no console do servidor.
        console.error("Erro ao buscar combustíveis:", error);
        // Responde com HTTP 500 para informar uma falha interna.
        res.status(500).json({ 
            // Indica ao cliente que a operação falhou.
            sucesso: false, 
            // Define a mensagem de falha no carregamento das opções.
            mensagem: "Erro ao buscar opções de combustível." 
        // Encerra a resposta JSON de erro.
        });
    // Encerra o tratamento de falhas desta rota.
    }
// Encerra a função e o registro do endpoint de combustíveis.
});

// ==========================================
// ROTA: Buscar tipos de transmissão (câmbio)
// ==========================================
// Registra uma rota GET que consulta os tipos de transmissão disponíveis no banco.
router.get("/cambios", async (req, res) => {
    // Inicia a consulta com tratamento de possíveis falhas.
    try {
        // Aguarda a seleção de id e nome dos câmbios e extrai as linhas retornadas pelo driver.
        const [cambios] = await db.query("SELECT id, nome FROM tipo_transmissao");
        // Envia a lista de câmbios diretamente como JSON.
        res.json(cambios);
    // Recebe os erros lançados durante a consulta ou o envio da resposta.
    } catch (error) {
        // Registra os detalhes da falha no console do servidor.
        console.error("Erro ao buscar câmbios:", error);
        // Responde com HTTP 500 para informar uma falha interna.
        res.status(500).json({ 
            // Indica ao cliente que a operação falhou.
            sucesso: false, 
            // Define a mensagem de falha no carregamento dos câmbios.
            mensagem: "Erro ao buscar opções de câmbio." 
        // Encerra a resposta JSON de erro.
        });
    // Encerra o tratamento de falhas desta rota.
    }
// Encerra a função e o registro do endpoint de câmbios.
});

// Exporta o roteador para que o servidor registre as rotas auxiliares.
module.exports = router;
