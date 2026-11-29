// src/middlewares/authAdmin.js
// Libera a rota apenas para administradores.
//
// - Identifica o usuário por: sessão (express-session), req.usuarioLogado
//   OU token JWT enviado em "Authorization: Bearer <token>".
// - Confere o usuário no BANCO a cada chamada: se ele foi bloqueado, apagado ou
//   rebaixado depois do login, perde o acesso na hora.
// - Aceita admin pelo `tipo` OU pelo `cargo` ('admin' / 'super_admin').
// Importa a biblioteca responsável pela verificação dos tokens JWT.
const jwt = require("jsonwebtoken");
// Importa o pool de conexões para consultar as permissões atuais da conta.
const db = require("../config/db");

// Define os valores aceitos como papel administrativo em tipo ou cargo.
const PAPEIS_ADMIN = ["admin", "super_admin"];

// Obtém a identificação da conta pela sessão, por um middleware anterior ou pelo JWT.
function lerSessao(req) {
    // 1) Sessão do servidor
    // Prioriza os dados de usuário disponíveis na sessão do servidor.
    if (req.session && req.session.usuario) return req.session.usuario;
    // Usa a identificação preenchida por outro middleware quando disponível.
    if (req.usuarioLogado) return req.usuarioLogado;

    // 2) Token JWT no header Authorization
    // Lê o cabeçalho de autenticação ou usa texto vazio quando ele está ausente.
    const cabecalho = req.headers.authorization || "";
    // Extrai o token após o prefixo Bearer e remove os espaços externos.
    const token = cabecalho.startsWith("Bearer ") ? cabecalho.slice(7).trim() : null;
    // Encerra a leitura sem identificação quando não encontra um token preenchido.
    if (!token) return null;

    // Confere a presença do segredo necessário para verificar a assinatura do token.
    if (!process.env.JWT_SECRET) {
        // Registra no console a configuração ausente.
        console.error("❌ JWT_SECRET não está definido no .env");
        // Retorna ausência de identificação quando a verificação não pode ser realizada.
        return null;
    // Encerra a verificação da configuração do JWT.
    }

    // Inicia a verificação do token com tratamento de possíveis falhas.
    try {
        // Verifica a assinatura e as condições temporais do JWT e retorna seu conteúdo.
        return jwt.verify(token, process.env.JWT_SECRET); // { id, tipo, iat, exp }
    // Recebe erros de token inválido, expirado ou de verificação.
    } catch (e) {
        // Registra o motivo da rejeição do token no console.
        console.warn("[authAdmin] JWT rejeitado:", e.message);
        // Retorna ausência de identificação quando o token é rejeitado.
        return null; // token inválido ou expirado
    // Encerra o tratamento de falhas da verificação.
    }
// Encerra a função que obtém a identificação da conta.
}

// Exporta o middleware assíncrono que decide se a requisição pode acessar a rota administrativa.
module.exports = async (req, res, next) => {
    // Obtém os dados de identificação seguindo a prioridade definida em lerSessao.
    const sessao = lerSessao(req);

    // Detecta quando nenhuma identificação utilizável foi encontrada.
    if (!sessao) {
        // Registra o contexto da recusa no console para auxiliar a investigação.
        console.warn(
            // Informa a URL da requisição que será recusada com HTTP 401.
            "[authAdmin] 401 em", req.originalUrl,
            // Registra apenas se existe um usuário na sessão do servidor.
            "| sessão:", req.session && req.session.usuario ? "sim" : "não",
            // Registra apenas a presença do cabeçalho de autenticação.
            "| Authorization:", req.headers.authorization ? "sim" : "não"
        // Encerra o registro do contexto da recusa.
        );
        // Responde com HTTP 401 e encerra esta execução do middleware.
        return res.status(401).json({
            // Indica a falha de autenticação ao cliente.
            sucesso: false,
            // Orienta o usuário a entrar novamente na conta.
            mensagem: "Sessão expirada. Faça login novamente."
        // Encerra a resposta JSON de autenticação necessária.
        });
    // Encerra a verificação de presença da identificação.
    }

    // Inicia a consulta de permissões com tratamento de falhas do banco.
    try {
        // Usa inicialmente os dados obtidos da sessão ou do token.
        let atual = sessao;

        // Consulta o banco quando os dados de identificação possuem um id preenchido.
        if (sessao.id) {
            // Executa a consulta e extrai a lista de contas encontradas.
            const [linhas] = await db.query(
                // Busca a conta pelo id e ignora registros com exclusão marcada.
                "SELECT id, tipo, cargo, status FROM usuarios WHERE id = ? AND deleted_at IS NULL LIMIT 1",
                // Fornece o identificador separadamente para o parâmetro da consulta.
                [sessao.id]
            // Encerra a consulta da conta atual.
            );

            // Detecta quando a conta não existe ou está marcada como excluída.
            if (!linhas.length) {
                // Retorna HTTP 401 e encerra a requisição sem executar a rota.
                return res.status(401).json({
                    // Indica que a conta não pôde ser autenticada.
                    sucesso: false,
                    // Informa a ausência da conta e solicita um novo login.
                    mensagem: "Conta não encontrada. Faça login novamente."
                // Encerra o JSON de conta ausente.
                });
            // Encerra a verificação do resultado da consulta.
            }

            // Substitui os dados iniciais pelos campos atuais retornados pelo banco.
            atual = linhas[0];

            // Confere se o status atual da conta é bloqueado.
            if (atual.status === "bloqueado") {
                // Retorna HTTP 403 e encerra o acesso da conta bloqueada.
                return res.status(403).json({
                    // Indica ao cliente que o acesso foi recusado.
                    sucesso: false,
                    // Informa o motivo da recusa.
                    mensagem: "Conta bloqueada."
                // Encerra a resposta JSON de bloqueio.
                });
            // Encerra a verificação de bloqueio.
            }
        // Encerra o caminho de consulta da conta pelo identificador.
        }

        // Aceita o papel administrativo quando ele está presente no tipo ou no cargo atual.
        const ehAdmin = PAPEIS_ADMIN.includes(atual.tipo) || PAPEIS_ADMIN.includes(atual.cargo);

        // Recusa a requisição quando nenhum dos campos contém um papel permitido.
        if (!ehAdmin) {
            // Retorna HTTP 403 para indicar falta de permissão administrativa.
            return res.status(403).json({
                // Indica a falha de autorização ao cliente.
                sucesso: false,
                // Define a mensagem de acesso restrito a administradores.
                mensagem: "Acesso negado. Apenas administradores autorizados."
            // Encerra a resposta JSON de acesso negado.
            });
        // Encerra a verificação do papel administrativo.
        }

        // Disponibiliza os dados usados na autorização para os próximos middlewares e controladores.
        req.admin = atual; // disponível para as rotas (ex.: logs de auditoria)
        // Encaminha a requisição para a próxima etapa da rota.
        next();

    // Recebe as falhas lançadas durante a consulta e a validação das permissões.
    } catch (erro) {
        // Registra a descrição SQL, a mensagem ou o próprio erro conforme o que estiver disponível.
        console.error("❌ Erro em authAdmin:", erro.sqlMessage || erro.message || erro);
        // Retorna HTTP 500 e encerra a requisição quando a validação falha internamente.
        return res.status(500).json({
            // Indica ao cliente que a operação falhou.
            sucesso: false,
            // Define uma mensagem geral sobre a falha na validação das permissões.
            mensagem: "Erro ao validar permissões de administrador."
        // Encerra a resposta JSON de erro interno.
        });
    // Encerra o tratamento de falhas do middleware.
    }
// Encerra a função exportada como middleware administrativo.
};
