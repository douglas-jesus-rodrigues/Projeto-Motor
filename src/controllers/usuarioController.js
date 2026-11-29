// Importa a biblioteca usada para gerar e comparar hashes de senha.
const bcrypt = require("bcryptjs");
// Importa o gerador criptográfico usado nos tokens de verificação.
const crypto = require("crypto");
// Importa o pool de conexões com o banco de dados.
const db = require("../config/db");
// Importa as exportações do módulo local de configuração de e-mail.
const resend = require("../config/email");

// ==========================================
// CADASTRAR USUÁRIO
// ==========================================
// Exporta o cadastro que valida os dados e grava a conta e a empresa em uma transação.
exports.cadastrarUsuario = async (req, res) => {
    // Inicializa conn com o valor ou expressão indicada.
    let conn;

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Compõe a operação com a expressão let {.
        let {
            // Usa o valor de nome na expressão em andamento.
            nome,
            // Usa o valor de sobrenome na expressão em andamento.
            sobrenome,
            // Usa o valor de email na expressão em andamento.
            email,
            // Usa o valor de telefone na expressão em andamento.
            telefone,
            // Usa o valor de cpf na expressão em andamento.
            cpf,
            // Usa o valor de tipo na expressão em andamento.
            tipo,
            // Usa o valor de senha na expressão em andamento.
            senha,

            // CAMPOS DA EMPRESA
            // Usa o valor de cnpj na expressão em andamento.
            cnpj,
            // Usa o valor de nome_empresa na expressão em andamento.
            nome_empresa,
            // Usa o valor de razao_social na expressão em andamento.
            razao_social,
            // Usa o valor de inscricao_estadual na expressão em andamento.
            inscricao_estadual,
            // Usa o valor de site na expressão em andamento.
            site
        // Compõe a operação com a expressão } = req.body;.
        } = req.body;

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!nome || !sobrenome || !email || !telefone || !cpf || !tipo || !senha) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem: "Preencha todos os campos obrigatórios."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Remove espaços externos do valor antes de continuar o processamento.
        nome = nome.trim();
        // Remove espaços externos do valor antes de continuar o processamento.
        sobrenome = sobrenome.trim();
        // Remove espaços externos do valor antes de continuar o processamento.
        email = email.trim().toLowerCase();
        // Substitui os caracteres correspondentes ao padrão indicado.
        telefone = telefone.replace(/\D/g, "");
        // Substitui os caracteres correspondentes ao padrão indicado.
        cpf = cpf.replace(/\D/g, "");

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!validarEmail(email)) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem: "Digite um e-mail válido."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (telefone.length < 10 || telefone.length > 11) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem: "Digite um telefone válido."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (cpf.length !== 11) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem: "CPF inválido."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (tipo !== "individual" && tipo !== "empresa") {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem: "Tipo de conta inválido."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (tipo === "empresa") {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!cnpj || !nome_empresa) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(400).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade mensagem com o valor indicado.
                    mensagem: "Empresa precisa informar CNPJ e nome da empresa."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Substitui os caracteres correspondentes ao padrão indicado.
            cnpj = cnpj.replace(/\D/g, "");

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (cnpj.length !== 14) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(400).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade mensagem com o valor indicado.
                    mensagem: "CNPJ inválido."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Reserva uma conexão do pool para executar as operações de cadastro.
        conn = await db.getConnection();
        // Inicia a transação que reúne o cadastro da conta e os dados empresariais.
        await conn.beginTransaction();

        // Executa uma consulta na conexão reservada para a transação.
        const [emailExiste] = await conn.query(
            // Fornece o texto literal usado nesta operação.
            "SELECT id FROM usuarios WHERE email = ?",
            // Compõe a operação com a expressão [email].
            [email]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (emailExiste.length > 0) {
            // Desfaz as alterações ainda não confirmadas na transação.
            await conn.rollback();

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem: "Este e-mail já está cadastrado."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Executa uma consulta na conexão reservada para a transação.
        const [cpfExiste] = await conn.query(
            // Fornece o texto literal usado nesta operação.
            "SELECT id FROM usuarios WHERE cpf = ?",
            // Compõe a operação com a expressão [cpf].
            [cpf]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (cpfExiste.length > 0) {
            // Desfaz as alterações ainda não confirmadas na transação.
            await conn.rollback();

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem: "CPF já cadastrado."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (tipo === "empresa") {
            // Executa uma consulta na conexão reservada para a transação.
            const [cnpjExiste] = await conn.query(
                // Fornece o texto literal usado nesta operação.
                "SELECT id FROM empresas WHERE cnpj = ?",
                // Compõe a operação com a expressão [cnpj].
                [cnpj]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (cnpjExiste.length > 0) {
                // Desfaz as alterações ainda não confirmadas na transação.
                await conn.rollback();

                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(400).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade mensagem com o valor indicado.
                    mensagem: "CNPJ já cadastrado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Gera o hash da senha com fator de custo dez antes de gravá-la no banco.
        const senhaCriptografada = await bcrypt.hash(senha, 10);
        // Gera 32 bytes aleatórios e os representa em hexadecimal para o token de confirmação.
        const tokenVerificacao = crypto.randomBytes(32).toString("hex");

        // Executa uma consulta na conexão reservada para a transação.
        const [resultadoUsuario] = await conn.query(
            // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
            // Linha 2 do modelo. Define a tabela que receberá o novo registro.
            // Linha 3 do modelo. Compõe o modelo com (.
            // Linha 4 do modelo. Compõe o modelo com nome,.
            // Linha 5 do modelo. Compõe o modelo com sobrenome,.
            // Linha 6 do modelo. Compõe o modelo com email,.
            // Linha 7 do modelo. Compõe o modelo com telefone,.
            // Linha 8 do modelo. Compõe o modelo com cpf,.
            // Linha 9 do modelo. Compõe o modelo com tipo,.
            // Linha 10 do modelo. Compõe o modelo com senha,.
            // Linha 11 do modelo. Compõe o modelo com email_verificado,.
            // Linha 12 do modelo. Compõe o modelo com token_verificacao.
            // Linha 13 do modelo. Compõe o modelo com ).
            // Linha 14 do modelo. Reserva as posições preenchidas pelos parâmetros fornecidos separadamente.
            // Linha 15 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
            `
            INSERT INTO usuarios
            (
                nome,
                sobrenome,
                email,
                telefone,
                cpf,
                tipo,
                senha,
                email_verificado,
                token_verificacao
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `,
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            [
                // Usa o valor de nome na expressão em andamento.
                nome,
                // Usa o valor de sobrenome na expressão em andamento.
                sobrenome,
                // Usa o valor de email na expressão em andamento.
                email,
                // Usa o valor de telefone na expressão em andamento.
                telefone,
                // Usa o valor de cpf na expressão em andamento.
                cpf,
                // Usa o valor de tipo na expressão em andamento.
                tipo,
                // Usa o valor de senhaCriptografada na expressão em andamento.
                senhaCriptografada,
                // Usa o valor de false na expressão em andamento.
                false,
                // Usa o valor de tokenVerificacao na expressão em andamento.
                tokenVerificacao
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define usuarioId com o valor ou expressão indicada.
        const usuarioId = resultadoUsuario.insertId;

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (tipo === "empresa") {
            // Executa uma consulta na conexão reservada para a transação.
            await conn.query(
                // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                // Linha 2 do modelo. Define a tabela que receberá o novo registro.
                // Linha 3 do modelo. Compõe o modelo com (.
                // Linha 4 do modelo. Compõe o modelo com usuario_id,.
                // Linha 5 do modelo. Compõe o modelo com cnpj,.
                // Linha 6 do modelo. Compõe o modelo com nome_empresa,.
                // Linha 7 do modelo. Compõe o modelo com razao_social,.
                // Linha 8 do modelo. Compõe o modelo com inscricao_estadual,.
                // Linha 9 do modelo. Compõe o modelo com site.
                // Linha 10 do modelo. Compõe o modelo com ).
                // Linha 11 do modelo. Reserva as posições preenchidas pelos parâmetros fornecidos separadamente.
                // Linha 12 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                `
                INSERT INTO empresas
                (
                    usuario_id,
                    cnpj,
                    nome_empresa,
                    razao_social,
                    inscricao_estadual,
                    site
                )
                VALUES (?, ?, ?, ?, ?, ?)
                `,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Usa o valor de usuarioId na expressão em andamento.
                    usuarioId,
                    // Usa o valor de cnpj na expressão em andamento.
                    cnpj,
                    // Remove espaços externos do valor antes de continuar o processamento.
                    nome_empresa.trim(),
                    // Remove espaços externos do valor antes de continuar o processamento.
                    razao_social ? razao_social.trim() : null,
                    // Remove espaços externos do valor antes de continuar o processamento.
                    inscricao_estadual ? inscricao_estadual.trim() : null,
                    // Remove espaços externos do valor antes de continuar o processamento.
                    site ? site.trim() : null
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Confirma as alterações realizadas na transação de cadastro.
        await conn.commit();

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Aguarda o envio das instruções de confirmação para o endereço cadastrado.
            await enviarEmailConfirmacao(email, nome, tokenVerificacao);
        // Trata a falha ocorrida durante a operação anterior.
        } catch (erroEmail) {
            // Registra no console os detalhes da falha.
            console.error("Usuário cadastrado, mas e-mail não enviado:", erroEmail.message);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(201).json({
            // Define a propriedade sucesso com o valor indicado.
            sucesso: true,
            // Define a propriedade mensagem com o valor indicado.
            mensagem: "Cadastro realizado! Verifique seu e-mail."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

    // Trata a falha ocorrida durante a operação anterior.
    } catch (erro) {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (conn) await conn.rollback();

        // Registra no console os detalhes da falha.
        console.error("Erro no cadastro:", erro);

        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(500).json({
            // Define a propriedade sucesso com o valor indicado.
            sucesso: false,
            // Define a propriedade mensagem com o valor indicado.
            mensagem: "Erro interno no servidor."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

    // Executa a finalização após sucesso, falha ou retorno antecipado.
    } finally {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (conn) conn.release();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// ==========================================
// LOGIN
// ==========================================
// Exporta o login que confere a conta, a confirmação de e-mail e a senha.
exports.loginUsuario = async (req, res) => {
    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Compõe a operação com a expressão let { email, senha } = req.body;.
        let { email, senha } = req.body;

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!email || !senha) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem: "Informe e-mail e senha."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Remove espaços externos do valor antes de continuar o processamento.
        email = email.trim().toLowerCase();

        // Executa a consulta no pool de conexões do banco.
        const [usuarios] = await db.query(
            // Fornece o texto literal usado nesta operação.
            "SELECT * FROM usuarios WHERE email = ?",
            // Compõe a operação com a expressão [email].
            [email]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (usuarios.length === 0) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem: "E-mail ou senha inválidos."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define usuario com o valor ou expressão indicada.
        const usuario = usuarios[0];

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!usuario.email_verificado) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(403).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem: "Confirme seu e-mail antes de fazer login."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (usuario.status !== "ativo") {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(403).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem: "Usuário inativo ou bloqueado."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compara a senha recebida com o hash salvo para a conta.
        const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!senhaCorreta) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem: "E-mail ou senha inválidos."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // ATUALIZA ÚLTIMO LOGIN
        // Executa a consulta no pool de conexões do banco.
        await db.query(
            // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
            // Linha 2 do modelo. Define a tabela cujos registros serão atualizados.
            // Linha 3 do modelo. Define os novos valores dos campos atualizados.
            // Linha 4 do modelo. Restringe os registros conforme as condições indicadas.
            // Linha 5 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
            `
            UPDATE usuarios
            SET ultimo_login = NOW()
            WHERE id = ?
            `,
            // Compõe a operação com a expressão [usuario.id].
            [usuario.id]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicializa empresa com o valor ou expressão indicada.
        let empresa = null;

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (usuario.tipo === "empresa") {
            // Executa a consulta no pool de conexões do banco.
            const [empresas] = await db.query(
                // Fornece o texto literal usado nesta operação.
                "SELECT * FROM empresas WHERE usuario_id = ?",
                // Compõe a operação com a expressão [usuario.id].
                [usuario.id]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão empresa = empresas[0] || null;.
            empresa = empresas[0] || null;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(200).json({
            // Define a propriedade sucesso com o valor indicado.
            sucesso: true,
            // Define a propriedade mensagem com o valor indicado.
            mensagem: "Login realizado!",
            // Define a propriedade usuario com o valor indicado.
            usuario: {
                // Define a propriedade id com o valor indicado.
                id: usuario.id,
                // Define a propriedade nome com o valor indicado.
                nome: usuario.nome,
                // Define a propriedade sobrenome com o valor indicado.
                sobrenome: usuario.sobrenome,
                // Define a propriedade email com o valor indicado.
                email: usuario.email,
                // Define a propriedade telefone com o valor indicado.
                telefone: usuario.telefone,
                // Define a propriedade cpf com o valor indicado.
                cpf: usuario.cpf,
                // Define a propriedade tipo com o valor indicado.
                tipo: usuario.tipo,
                // CORRIGIDO: Pega independentemente de como o campo se chama no banco (foto_url, foto_perfil ou foto)
                // Define a propriedade fotoUrl com o valor indicado.
                fotoUrl: usuario.foto_url || usuario.foto_perfil || usuario.foto || null,
                // Usa o valor de empresa na expressão em andamento.
                empresa
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

    // Trata a falha ocorrida durante a operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error("Erro no login:", erro);

        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(500).json({
            // Define a propriedade sucesso com o valor indicado.
            sucesso: false,
            // Define a propriedade mensagem com o valor indicado.
            mensagem: "Erro interno no servidor."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// ==========================================
// VERIFICAR EMAIL
// ==========================================
// Exporta o processamento do token de confirmação do e-mail.
exports.verificarEmail = async (req, res) => {
    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Compõe a operação com a expressão const { token } = req.params;.
        const { token } = req.params;

        // Executa a consulta no pool de conexões do banco.
        const [usuarios] = await db.query(
            // Fornece o texto literal usado nesta operação.
            "SELECT * FROM usuarios WHERE token_verificacao = ?",
            // Compõe a operação com a expressão [token].
            [token]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (usuarios.length === 0) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).send("Token inválido.");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define usuario com o valor ou expressão indicada.
        const usuario = usuarios[0];

        // Executa a consulta no pool de conexões do banco.
        await db.query(
            // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
            // Linha 2 do modelo. Define a tabela cujos registros serão atualizados.
            // Linha 3 do modelo. Define os novos valores dos campos atualizados.
            // Linha 4 do modelo. Compõe o modelo com token_verificacao = NULL.
            // Linha 5 do modelo. Restringe os registros conforme as condições indicadas.
            // Linha 6 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
            `
            UPDATE usuarios
            SET email_verificado = true,
                token_verificacao = NULL
            WHERE id = ?
            `,
            // Compõe a operação com a expressão [usuario.id].
            [usuario.id]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Aguarda o envio do aviso de confirmação de cadastro.
        await enviarEmailCadastroSucesso(usuario.email, usuario.nome);

        // Retorna o resultado indicado e encerra esta execução da função.
        return res.redirect("/pages/confirmar-email.html");

    // Trata a falha ocorrida durante a operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error("Erro ao verificar e-mail:", erro);
        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(500).send("Erro interno.");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// ==========================================
// PAINEL ADMINISTRATIVO (NOVAS FUNÇÕES)
// ==========================================

// Exporta a consulta da lista de usuários.
exports.listarUsuarios = async (req, res) => {
    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Executa a consulta no pool de conexões do banco.
        const [usuarios] = await db.query("SELECT id, nome, email, tipo, status FROM usuarios");
        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(200).json(usuarios);
    // Trata a falha ocorrida durante a operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error("Erro ao listar usuários:", erro);
        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(500).json({ sucesso: false, mensagem: "Erro ao buscar usuários." });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// Exporta a consulta dos totais exibidos no painel administrativo.
exports.obterEstatisticasAdmin = async (req, res) => {
    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Executa a consulta no pool de conexões do banco.
        const [usuarios] = await db.query("SELECT COUNT(*) AS total FROM usuarios");
        // Executa a consulta no pool de conexões do banco.
        const [empresas] = await db.query("SELECT COUNT(*) AS total FROM empresas");
        // Executa a consulta no pool de conexões do banco.
        const [veiculos] = await db.query("SELECT COUNT(*) AS total FROM veiculos");
        
        // Trata a falha ocorrida durante a operação anterior.
        const [vendidos] = await db.query("SELECT COUNT(*) AS total FROM veiculos WHERE status = 'vendido'").catch(() => [[{ total: 0 }]]);

        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(200).json({
            // Define a propriedade totalUsuarios com o valor indicado.
            totalUsuarios: usuarios[0].total,
            // Define a propriedade totalEmpresas com o valor indicado.
            totalEmpresas: empresas[0].total,
            // Define a propriedade totalVeiculos com o valor indicado.
            totalVeiculos: veiculos[0].total,
            // Define a propriedade totalVendidos com o valor indicado.
            totalVendidos: vendidos[0].total || 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Trata a falha ocorrida durante a operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error("Erro ao buscar estatísticas:", erro);
        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(500).json({ sucesso: false, mensagem: "Erro ao buscar estatísticas." });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// Exporta o controlador que solicita a exclusão de uma conta.
exports.deletarUsuario = async (req, res) => {
    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Compõe a operação com a expressão const { id } = req.params;.
        const { id } = req.params;
        // Executa a consulta no pool de conexões do banco.
        await db.query("DELETE FROM usuarios WHERE id = ?", [id]);
        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(200).json({ sucesso: true, mensagem: "Usuário excluído com sucesso!" });
    // Trata a falha ocorrida durante a operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error("Erro ao excluir usuário:", erro);
        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(500).json({ sucesso: false, mensagem: "Erro ao excluir usuário." });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// ==========================================
// FUNÇÕES AUXILIARES DE E-MAIL
// ==========================================
// Define a validação do formato de e-mail e das terminações de domínio aceitas.
function validarEmail(email) {
    // Define regex com o valor ou expressão indicada.
    const regex = /^[^\s@]+@[^\s@]+\.(com|com\.br|net|org|edu|gov|br)$/i;
    // Retorna o resultado indicado e encerra esta execução da função.
    return regex.test(email);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Define o envio do e-mail com o link de confirmação da conta.
async function enviarEmailConfirmacao(email, nome, token) {
    // Define link com o valor ou expressão indicada.
    const link = `${process.env.PROD}/api/usuarios/verificar-email/${token}`;

    // Solicita o envio do e-mail pelo objeto importado como resend.
    await resend.emails.send({
        // Define a propriedade from com o valor indicado.
        from: "onboarding@resend.dev",
        // Define a propriedade to com o valor indicado.
        to: email,
        // Define a propriedade subject com o valor indicado.
        subject: "Confirme seu cadastro - MotorFlex",
        // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
        // Linha 2 do modelo. Compõe a estrutura ou o conteúdo HTML do e-mail neste elemento.
        // Linha 3 do modelo. Compõe a estrutura ou o conteúdo HTML do e-mail neste elemento.
        // Linha 4 do modelo. Compõe a estrutura ou o conteúdo HTML do e-mail neste elemento.
        // Linha 5 do modelo. Compõe a estrutura ou o conteúdo HTML do e-mail neste elemento.
        // Linha 6 do modelo. Separa visualmente os trechos do modelo.
        // Linha 7 do modelo. Compõe a estrutura ou o conteúdo HTML do e-mail neste elemento.
        // Linha 8 do modelo. Define os estilos visuais do botão de confirmação.
        // Linha 9 do modelo. Compõe o modelo com Confirmar cadastro.
        // Linha 10 do modelo. Fecha o elemento HTML indicado neste trecho.
        // Linha 11 do modelo. Fecha o elemento HTML indicado neste trecho.
        // Linha 12 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
        html: `
            <div style="font-family: Arial; background:#111; color:white; padding:25px; border-radius:10px;">
                <h1 style="color:#e50914;">MotorFlex</h1>
                <h2>Olá, ${nome}</h2>
                <p>Clique no botão abaixo para confirmar sua conta.</p>

                <a href="${link}"
                   style="display:inline-block; background:#e50914; color:white; padding:12px 20px; border-radius:8px; text-decoration:none; font-weight:bold;">
                     Confirmar cadastro
                </a>
            </div>
        `
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Define o envio do aviso de cadastro confirmado.
async function enviarEmailCadastroSucesso(email, nome) {
    // Solicita o envio do e-mail pelo objeto importado como resend.
    await resend.emails.send({
        // Define a propriedade from com o valor indicado.
        from: "onboarding@resend.dev",
        // Define a propriedade to com o valor indicado.
        to: email,
        // Define a propriedade subject com o valor indicado.
        subject: "Cadastro confirmado - MotorFlex",
        // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
        // Linha 2 do modelo. Compõe a estrutura ou o conteúdo HTML do e-mail neste elemento.
        // Linha 3 do modelo. Compõe a estrutura ou o conteúdo HTML do e-mail neste elemento.
        // Linha 4 do modelo. Compõe a estrutura ou o conteúdo HTML do e-mail neste elemento.
        // Linha 5 do modelo. Compõe a estrutura ou o conteúdo HTML do e-mail neste elemento.
        // Linha 6 do modelo. Fecha o elemento HTML indicado neste trecho.
        // Linha 7 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
        html: `
            <div style="font-family: Arial; background:#111; color:white; padding:25px; border-radius:10px;">
                <h1 style="color:#e50914;">MotorFlex</h1>
                <h2>Cadastro confirmado!</h2>
                <p>Olá, ${nome}. Sua conta foi confirmada com sucesso.</p>
            </div>
        `
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Exporta a consulta dos cadastros mensais do ano atual.
exports.obterCadastrosPorMes = async (req, res) => {
    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
        // Linha 2 do modelo. Seleciona os campos ou resultados indicados na consulta.
        // Linha 3 do modelo. Define a tabela de origem dos registros.
        // Linha 4 do modelo. Restringe os registros conforme as condições indicadas.
        // Linha 5 do modelo. Agrupa os cadastros pelo mês para calcular as contagens.
        // Linha 6 do modelo. Ordena os resultados conforme o campo indicado.
        // Linha 7 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
        const [resultado] = await db.query(`
            SELECT MONTH(criado_em) AS mes, COUNT(*) AS total 
            FROM usuarios 
            WHERE YEAR(criado_em) = YEAR(CURDATE()) 
            GROUP BY MONTH(criado_em)
            ORDER BY mes ASC
        `);

        // Define mesesContagem com o valor ou expressão indicada.
        const mesesContagem = Array(12).fill(0);

        // Executa a função indicada para cada registro retornado.
        resultado.forEach(row => {
            // Define indiceMes com o valor ou expressão indicada.
            const indiceMes = row.mes - 1;
            // Compõe a operação com a expressão mesesContagem[indiceMes] = row.total;.
            mesesContagem[indiceMes] = row.total;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(200).json(mesesContagem);
    // Trata a falha ocorrida durante a operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error("Erro ao buscar cadastros por mês:", erro);
        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(500).json({ sucesso: false, mensagem: "Erro ao buscar dados do gráfico." });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};