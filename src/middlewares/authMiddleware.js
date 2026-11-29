// Importa a biblioteca usada para verificar a assinatura e a validade dos tokens JWT.
const jwt = require("jsonwebtoken");

/**
 * Middleware de Autenticação para Utilizadores Logados no MotorFlex
 */
// Recebe a requisição, a resposta e a função que encaminha o processamento para a próxima etapa.
function authMiddleware(req, res, next) {
    // Inicializa a referência ao token que será procurado na requisição.
    let token = null;

    // 1. Tenta extrair o token do Header 'Authorization: Bearer <token>'
    // Lê o valor do cabeçalho de autenticação enviado pelo cliente.
    const authHeader = req.headers.authorization;
    // Confere se o cabeçalho existe e começa com o prefixo Bearer seguido de espaço.
    if (authHeader && authHeader.startsWith("Bearer ")) {
        // Divide o cabeçalho por espaços e usa o segundo trecho como token.
        token = authHeader.split(" ")[1];
    // Encerra o caminho de extração pelo cabeçalho.
    } 
    // 2. Fallback: Procura nos Cookies da requisição
    // Usa o cookie quando a condição do cabeçalho anterior não foi atendida.
    else if (req.cookies && req.cookies.token) {
        // Obtém o valor do cookie chamado token.
        token = req.cookies.token;
    // Encerra o caminho de leitura pelo cookie.
    }
    // 3. Fallback: Procura na Query String (útil para testes ou downloads)
    // Consulta o parâmetro da URL quando as condições anteriores não foram atendidas.
    else if (req.query && req.query.token) {
        // Obtém o token informado na query string da requisição.
        token = req.query.token;
    // Encerra o caminho de leitura pela URL.
    }

    // Se não houver token, rejeita com 401 Unauthorized
    if (!token) {
        // Encerra a requisição com HTTP 401 e uma resposta JSON de autenticação necessária.
        return res.status(401).json({
            // Indica que a autenticação falhou.
            sucesso: false,
            // Informa ao cliente que nenhum token preenchido foi encontrado.
            erro: "Acesso negado. Token de autenticação não fornecido."
        // Encerra a resposta de token ausente.
        });
    // Encerra a verificação de presença do token.
    }

    // Inicia a verificação do JWT com tratamento das falhas lançadas pela biblioteca.
    try {
        // Usa o segredo do ambiente ou a string padrão definida neste middleware.
        const segredo = process.env.JWT_SECRET || "motorflex_secret_key";
        // Verifica a assinatura e as condições temporais do token e obtém seu conteúdo.
        const decodificado = jwt.verify(token, segredo);

        // Padroniza a propriedade 'id' do utilizador em req.usuario
        req.usuario = {
            // Copia as propriedades do conteúdo verificado para o objeto da requisição.
            ...decodificado,
            // Seleciona o primeiro identificador preenchido entre os nomes de campo aceitos.
            id: decodificado.id || decodificado._id || decodificado.usuario_id
        // Encerra a montagem dos dados de usuário disponibilizados às próximas etapas.
        };

        // Encaminha a requisição autenticada para o próximo middleware ou controlador.
        return next();
    // Recebe as falhas ocorridas durante a verificação ou o processamento deste bloco.
    } catch (erro) {
        // Identifica especificamente o erro de expiração do JWT.
        if (erro.name === "TokenExpiredError") {
            // Encerra a requisição com HTTP 401 para indicar a expiração da sessão.
            return res.status(401).json({
                // Indica a falha de autenticação ao cliente.
                sucesso: false,
                // Orienta o usuário a entrar novamente na conta.
                erro: "Sessão expirada. Faça login novamente."
            // Encerra a resposta de token expirado.
            });
        // Encerra o tratamento específico de expiração.
        }
        
        // Encerra a requisição com HTTP 401 para as demais falhas capturadas.
        return res.status(401).json({
            // Indica que a autenticação não foi concluída.
            sucesso: false,
            // Informa a rejeição do token com uma mensagem geral.
            erro: "Token de acesso inválido ou malformatado."
        // Encerra a resposta de token rejeitado.
        });
    // Encerra o tratamento de falhas.
    }
// Encerra a função de autenticação.
}

// Exporta o middleware para uso nas rotas que exigem autenticação.
module.exports = authMiddleware;
