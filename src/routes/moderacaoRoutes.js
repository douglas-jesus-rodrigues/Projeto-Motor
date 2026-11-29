// Ativa o modo estrito do JavaScript.
"use strict";

// Importa o Express para declarar as rotas de moderação.
const express = require("express");

// Cria o roteador que reúne os endpoints de denúncias.
const router = express.Router();

// Inicia a importação dos controladores que processam as denúncias.
const moderacaoController = require(
    // Informa o caminho do módulo de controladores de moderação.
    "../controllers/moderacaoController"
// Encerra a importação dos controladores.
);

// Inicia a importação do middleware de autorização administrativa.
const authAdmin = require(
    // Informa o caminho do middleware que valida o acesso de administradores.
    "../middlewares/authAdmin"
// Encerra a importação do middleware.
);

// Todas as rotas abaixo exigem administrador autenticado.
// Executa a verificação administrativa antes dos controladores de todas as rotas seguintes.
router.use(authAdmin);

// ==========================================
// LISTAR DENÚNCIAS
// GET /api/moderacao/denuncias
// ==========================================
// Registra um endpoint HTTP GET para consultar as denúncias.
router.get(
    // Define o caminho relativo ao endereço em que este roteador foi montado.
    "/denuncias",
    // Encaminha a consulta ao controlador de listagem, filtros e paginação.
    moderacaoController.listarDenuncias
// Encerra o registro da rota de listagem.
);

// ==========================================
// RESOLVER UMA DENÚNCIA
// POST /api/moderacao/denuncias/:id/resolver
// ==========================================
// Registra um endpoint HTTP POST para registrar uma decisão de moderação.
router.post(
    // Recebe o identificador da denúncia no parâmetro id da URL.
    "/denuncias/:id/resolver",
    // Encaminha a requisição ao controlador que valida e registra a decisão.
    moderacaoController.resolverDenuncia
// Encerra o registro da rota de resolução.
);

// ==========================================
// COMPATIBILIDADE COM O ENDPOINT ANTIGO
// POST /api/moderacao/:id/:acao
// ==========================================
// Registra o endpoint HTTP POST usado pelo formato anterior de moderação.
router.post(
    // Recebe o identificador e a ação como parâmetros da URL antiga.
    "/:id/:acao",
    // Encaminha a requisição ao adaptador que converte a operação para o fluxo atual.
    moderacaoController.gerenciarDenuncia
// Encerra o registro da rota de compatibilidade.
);

// Exporta o roteador para que o servidor registre os endpoints de moderação.
module.exports = router;
