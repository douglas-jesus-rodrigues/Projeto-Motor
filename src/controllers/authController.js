// controllers/authController.js
// Importa a biblioteca que compara a senha recebida com o hash salvo no banco.
const bcrypt = require("bcrypt");
// Importa a biblioteca usada para assinar o token de autenticação JWT.
const jwt = require("jsonwebtoken");
// Importa o pool MySQL com suporte a Promises.
const db = require("../config/db");

// Define o controlador assíncrono que recebe a requisição de login e envia a resposta HTTP.
async function login(req, res) {
    // Lê o e-mail do corpo da requisição, remove espaços externos e converte para minúsculas.
    const email = String(req.body?.email || "").trim().toLowerCase();
    // Lê a senha como texto, preservando os espaços digitados.
    const senha = String(req.body?.senha || "");

    // Verifica se algum dos dois dados obrigatórios está vazio.
    if (!email || !senha) {
        // Encerra a requisição com HTTP 400 e informa os campos necessários.
        return res.status(400).json({ sucesso: false, mensagem: "Informe e-mail e senha." });
    // Encerra a validação de preenchimento.
    }

    // Confere se o ambiente fornece o segredo necessário para assinar o JWT.
    if (!process.env.JWT_SECRET) {
        // Registra a ausência da configuração no console do servidor.
        console.error("❌ JWT_SECRET não está definido no .env");
        // Responde com HTTP 500 e encerra a tentativa sem gerar um token.
        return res.status(500).json({ sucesso: false, mensagem: "Erro de configuração do servidor." });
    // Encerra a verificação do segredo de assinatura.
    }

    // Inicia o processamento do login com tratamento de falhas do banco e das bibliotecas.
    try {
        // 1. Busca o usuário (ignora contas apagadas)
        // Aguarda a consulta e extrai a lista de registros do resultado retornado pelo driver.
        const [rows] = await db.query(
            // Busca no máximo uma conta com o e-mail informado que não tenha exclusão registrada.
            "SELECT * FROM usuarios WHERE email = ? AND deleted_at IS NULL LIMIT 1",
            // Fornece o e-mail separadamente para preencher o parâmetro da consulta.
            [email]
        // Encerra a chamada da consulta de usuário.
        );
        // Seleciona a primeira conta encontrada ou recebe undefined quando não há resultado.
        const usuario = rows[0];

        // Verifica se nenhuma conta correspondeu ao e-mail consultado.
        if (!usuario) {
            // Responde com HTTP 401 e uma mensagem genérica de credenciais inválidas.
            return res.status(401).json({ sucesso: false, mensagem: "E-mail ou senha incorretos." });
        // Encerra a verificação de existência da conta.
        }

        // 2. Confere a senha
        // Aguarda a comparação entre a senha digitada e o hash armazenado para a conta.
        const senhaValida = await bcrypt.compare(senha, usuario.senha);
        // Detecta quando a senha recebida não corresponde ao hash salvo.
        if (!senhaValida) {
            // Encerra o login com HTTP 401 e a mesma mensagem usada para conta ausente.
            return res.status(401).json({ sucesso: false, mensagem: "E-mail ou senha incorretos." });
        // Encerra a validação da senha.
        }

        // 3. Conta bloqueada não entra (e NÃO pode ser reativada pelo login)
        // Confere se a conta autenticada está impedida de acessar o sistema.
        if (usuario.status === "bloqueado") {
            // Retorna HTTP 403 e orienta o contato com o suporte.
            return res.status(403).json({ sucesso: false, mensagem: "Conta bloqueada. Entre em contato com o suporte." });
        // Encerra a verificação de bloqueio.
        }

        // 4. Zera a régua de inatividade e registra o último acesso
        //    (só reativa se estava 'inativo'; qualquer outro status é mantido)
        // Aguarda a atualização do acesso antes de emitir a autenticação.
        await db.query(
            // Linha 1 do SQL. Inicia a atualização da tabela de usuários.
            // Linha 2 do SQL. Grava o horário atual do servidor MySQL como último login.
            // Linha 3 do SQL. Reinicia o indicador de aviso de inatividade.
            // Linha 4 do SQL. Limpa a data do aviso anterior.
            // Linha 5 do SQL. Reativa contas inativas e preserva os demais status.
            // Linha 6 do SQL. Restringe a atualização ao identificador informado no parâmetro.
            `UPDATE usuarios
                SET ultimo_login = NOW(),
                    aviso_inatividade_enviado = 'nenhum',
                    data_ultimo_aviso = NULL,
                    status = CASE WHEN status = 'inativo' THEN 'ativo' ELSE status END
              WHERE id = ?`,
            // Fornece o identificador da conta autenticada para o parâmetro da atualização.
            [usuario.id]
        // Encerra a consulta que registra o acesso.
        );

        // 5. Gera o JWT
        // Cria o token assinado que será enviado ao cliente após o login.
        const token = jwt.sign(
            // Define o identificador e o tipo de conta incluídos no conteúdo do JWT.
            { id: usuario.id, tipo: usuario.tipo },
            // Usa o segredo do ambiente para assinar o token.
            process.env.JWT_SECRET,
            // Define a validade do token como um dia.
            { expiresIn: "1d" }
        // Encerra a criação do JWT.
        );

        // 6. (Opcional) Se o app usa express-session, também grava a sessão
        // Verifica se o middleware de sessão disponibilizou um objeto nesta requisição.
        if (req.session) {
            // Salva os dados básicos da conta na sessão mantida pelo servidor.
            req.session.usuario = { id: usuario.id, tipo: usuario.tipo, cargo: usuario.cargo };
        // Encerra o preenchimento opcional da sessão.
        }

        // 7. Resposta: inclui `tipo` e `cargo`, que o front usa para decidir o painel
        // Encerra a requisição com HTTP 200 e o resultado de autenticação em JSON.
        return res.status(200).json({
            // Indica ao cliente que o login foi concluído.
            sucesso: true,
            // Fornece o aviso de sucesso para a interface.
            mensagem: "Login realizado com sucesso!",
            // Inclui o JWT que autenticará as próximas requisições.
            token,
            // Inicia o objeto com os dados da conta enviados ao cliente.
            usuario: {
                // Informa o identificador da conta autenticada.
                id: usuario.id,
                // Informa o nome cadastrado.
                nome: usuario.nome,
                // Informa o sobrenome cadastrado.
                sobrenome: usuario.sobrenome,
                // Informa o e-mail da conta.
                email: usuario.email,
                // Informa o tipo de conta usado pela aplicação.
                tipo: usuario.tipo,
                // Informa o cargo cadastrado, quando disponível.
                cargo: usuario.cargo,
                // Retorna a foto de perfil ou null quando não há foto preenchida.
                fotoUrl: usuario.foto_perfil || null
            // Encerra o objeto de dados do usuário.
            }
        // Encerra o JSON da resposta de sucesso.
        });

    // Recebe as falhas lançadas durante o processamento do login.
    } catch (erro) {
        // Registra os detalhes da falha no console do servidor.
        console.error("Erro no login:", erro);
        // Encerra a requisição com HTTP 500 e uma mensagem genérica de erro interno.
        return res.status(500).json({ sucesso: false, mensagem: "Erro interno no servidor." });
    // Encerra o tratamento de falhas.
    }
// Encerra o controlador de login.
}

// Exporta o controlador para que as rotas possam utilizá-lo.
module.exports = { login };
