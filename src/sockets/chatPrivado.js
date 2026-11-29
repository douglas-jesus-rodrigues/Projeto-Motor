// Ativa o modo estrito do JavaScript.
"use strict";

// Importa a biblioteca que verifica a assinatura e a validade dos tokens JWT.
const jwt = require("jsonwebtoken");

// ==========================================
// EXTRAIR TOKEN DA CONEXÃO
// ==========================================
// Procura o token nos dados de autenticação e no cabeçalho da conexão.
function extrairToken(socket) {
    // Declara o token informado nos dados de autenticação do handshake.
    const tokenAuth =
        // Lê o campo token quando o objeto auth está disponível.
        socket.handshake.auth?.token;

    // Inicia a verificação da condição definida nas linhas seguintes.
    if (
        // Exige que o token informado em auth seja um texto.
        typeof tokenAuth === "string" &&
        // Exige que o texto do token tenha conteúdo após remover espaços externos.
        tokenAuth.trim()
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Inicia o retorno do token normalizado dos dados de autenticação.
        return tokenAuth
            // Remove espaços no início e no final do token.
            .trim()
            // Remove do início do token o prefixo reconhecido pelo padrão seguinte.
            .replace(
                // Reconhece Bearer seguido de espaços no início, ignorando diferenças de caixa.
                /^Bearer\s+/i,
                // Substitui o prefixo encontrado por texto vazio.
                ""
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Declara o cabeçalho que poderá fornecer uma alternativa ao token de auth.
    const cabecalho =
        // Acessa os cabeçalhos enviados no início da conexão.
        socket.handshake.headers
            // Lê o cabeçalho Authorization quando os cabeçalhos estão disponíveis.
            ?.authorization;

    // Inicia a verificação da condição definida nas linhas seguintes.
    if (
        // Exige que o cabeçalho de autenticação seja textual.
        typeof cabecalho === "string" &&
        // Confere se o cabeçalho começa com o prefixo Bearer seguido de espaço.
        cabecalho.startsWith("Bearer ")
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Inicia o retorno do token extraído do cabeçalho.
        return cabecalho
            // Remove os sete caracteres iniciais correspondentes ao prefixo Bearer e seu espaço.
            .slice(7)
            // Remove os espaços externos e conclui o token extraído.
            .trim();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Informa que nenhum token utilizável foi encontrado.
    return null;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================
// OBTER ID DO TOKEN
// ==========================================
// Define a extração e a validação do identificador presente no token verificado.
function obterUsuarioId(
    // Recebe o conteúdo retornado pela verificação do JWT.
    decodificado
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Converte para número o primeiro identificador preenchido entre as alternativas seguintes.
    const id = Number(
        // Prioriza o campo id do conteúdo do token.
        decodificado?.id ||
        // Usa o campo _id como alternativa quando id não está preenchido.
        decodificado?._id ||
        // Usa usuario_id como última alternativa de identificador.
        decodificado?.usuario_id
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Inicia a expressão que retorna o identificador válido ou null.
    return (
        // Confere se o identificador convertido é um inteiro.
        Number.isInteger(id) &&
        // Exige também que o identificador seja positivo.
        id > 0
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    )
        // Retorna o identificador quando as condições foram atendidas.
        ? id
        // Retorna null quando a validação do identificador falha.
        : null;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================
// NOME DA SALA DO USUÁRIO
// ==========================================
// Define a função que monta o nome da sala privada da conta.
function salaDoUsuario(
    // Usa o identificador da conta na chamada ou na definição em andamento.
    usuarioId
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Combina o prefixo usuario com o identificador convertido para número.
    return `usuario:${Number(usuarioId)}`;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================
// INICIAR SOCKET PRIVADO
// ==========================================
// Configura a autenticação e o processamento das conexões privadas no Socket.IO.
function iniciarChatPrivado(io) {
    // Verifica se uma instância do Socket.IO foi fornecida.
    if (!io) {
        // Lança um erro para interromper a configuração sem a instância necessária.
        throw new Error(
            // Fornece o texto da mensagem usada nesta operação.
            "Instância do Socket.IO não fornecida."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ======================================
    // AUTENTICAÇÃO DA CONEXÃO
    // ======================================
    // Registra o middleware que verifica cada nova conexão antes de aceitá-la.
    io.use((socket, next) => {
        // Declara o token extraído do início da conexão.
        const token =
            // Procura o token nos dados e cabeçalhos do socket.
            extrairToken(socket);

        // Detecta a ausência de um token preenchido.
        if (!token) {
            // Cria um erro que será enviado ao tratamento da conexão.
            const erro = new Error(
                // Fornece o texto da mensagem usada nesta operação.
                "Token de autenticação não fornecido."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Acrescenta dados estruturados para o cliente identificar o motivo da recusa.
            erro.data = {
                // Identifica a ausência de token no erro enviado ao cliente.
                codigo: "TOKEN_AUSENTE"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            };

            // Recusa a conexão encaminhando o erro ao Socket.IO.
            return next(erro);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a verificação com tratamento das falhas lançadas pela biblioteca JWT.
        try {
            // Declara o segredo que será usado na verificação da assinatura.
            const segredo =
                // Prioriza o segredo configurado no ambiente.
                process.env.JWT_SECRET ||
                // Usa o segredo padrão deste módulo quando a variável de ambiente está vazia ou ausente.
                "motorflex_secret_key";

            // Declara o conteúdo obtido após verificar o token.
            const decodificado =
                // Verifica a assinatura e as condições temporais do JWT.
                jwt.verify(
                    // Fornece o token recebido na conexão para a verificação.
                    token,
                    // Fornece o segredo usado para verificar a assinatura.
                    segredo
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Declara o identificador validado da conta.
            const usuarioId =
                // Extrai e valida o identificador do conteúdo verificado do token.
                obterUsuarioId(
                    // Recebe o conteúdo retornado pela verificação do JWT.
                    decodificado
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Recusa a conexão quando o token não fornece um identificador inteiro positivo.
            if (!usuarioId) {
                // Cria um erro que será enviado ao tratamento da conexão.
                const erro = new Error(
                    // Fornece o texto da mensagem usada nesta operação.
                    "Token sem usuário válido."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Acrescenta dados estruturados para o cliente identificar o motivo da recusa.
                erro.data = {
                    // Define o código estruturado do erro de conexão.
                    codigo:
                        // Identifica o token que não contém um usuário válido.
                        "USUARIO_INVALIDO"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                };

                // Recusa a conexão encaminhando o erro ao Socket.IO.
                return next(erro);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            /*
             * O usuário do socket vem somente
             * do token validado.
             */
            // Disponibiliza os dados verificados no socket para o processamento da conexão.
            socket.usuario = {
                // Copia as propriedades do conteúdo do JWT verificado.
                ...decodificado,
                // Padroniza o campo id com o identificador numérico validado.
                id: usuarioId
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            };

            // Autoriza a conexão e encaminha o processamento à próxima etapa.
            return next();
        // Recebe falhas na verificação do token ou no processamento deste bloco.
        } catch (erroJwt) {
            // Define a mensagem conforme o motivo da rejeição do token.
            const mensagem =
                // Compara o nome do erro retornado pela biblioteca JWT.
                erroJwt.name ===
                // Identifica especificamente o erro de token expirado.
                "TokenExpiredError"
                    // Orienta um novo login quando o token está expirado.
                    ? "Sessão expirada. Faça login novamente."
                    // Usa a mensagem geral para as demais falhas de autenticação.
                    : "Token de autenticação inválido.";

            // Declara o erro que será devolvido ao Socket.IO.
            const erro =
                // Cria o erro com a mensagem escolhida para esta falha.
                new Error(mensagem);

            // Acrescenta dados estruturados para o cliente identificar o motivo da recusa.
            erro.data = {
                // Define o código estruturado do erro de conexão.
                codigo:
                    // Compara o nome do erro retornado pela biblioteca JWT.
                    erroJwt.name ===
                    // Identifica especificamente o erro de token expirado.
                    "TokenExpiredError"
                        // Define o código específico para a expiração do token.
                        ? "TOKEN_EXPIRADO"
                        // Define o código geral para as demais falhas de token.
                        : "TOKEN_INVALIDO"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            };

            // Recusa a conexão encaminhando o erro ao Socket.IO.
            return next(erro);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // ======================================
    // CONEXÃO AUTENTICADA
    // ======================================
    // Registra o tratamento de um evento da instância Socket.IO.
    io.on(
        // Seleciona o evento disparado quando a conexão passa pelos middlewares.
        "connection",
        // Recebe o socket autenticado que acabou de se conectar.
        (socket) => {
            // Declara o identificador validado da conta.
            const usuarioId =
                // Converte o identificador da conta para número.
                Number(
                    // Lê o identificador padronizado pelo middleware de autenticação.
                    socket.usuario.id
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Declara a sala privada em que a conexão será incluída.
            const sala =
                // Calcula o nome da sala privada usando o identificador da conta.
                salaDoUsuario(
                    // Usa o identificador da conta na chamada ou na definição em andamento.
                    usuarioId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            /*
             * O cliente não escolhe sua sala.
             * Ela é criada usando o ID do token.
             */
            // Inclui esta conexão na sala privada calculada pelo servidor.
            socket.join(sala);

            // Envia um evento diretamente para esta conexão.
            socket.emit(
                // Define o evento que confirma ao cliente a conexão privada autenticada.
                "privado:conectado",
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {
                    // Indica que a configuração da conexão privada foi concluída.
                    sucesso: true,
                    // Informa o identificador da conta reconhecida nesta conexão.
                    usuario_id:
                        // Usa o identificador da conta na chamada ou na definição em andamento.
                        usuarioId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra no console que o tratamento das conexões privadas foi configurado.
    console.log(
        // Fornece o texto da mensagem usada nesta operação.
        "🔒 Socket.IO privado autenticado e preparado."
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Define a função principal exportada pelo módulo.
module.exports =
    // Exporta a função que configura o chat privado.
    iniciarChatPrivado;

// Acrescenta à exportação o utilitário que calcula o nome da sala.
module.exports.salaDoUsuario =
    // Exporta a função de nomeação usada para emitir eventos às salas das contas.
    salaDoUsuario;