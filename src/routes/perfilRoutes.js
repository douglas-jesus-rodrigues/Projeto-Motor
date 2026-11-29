// Importa o Express para registrar o endpoint de consulta do perfil.
const express = require("express");

// Cria o roteador que será registrado no servidor.
const router = express.Router();

// Importa o pool MySQL usado nas consultas do perfil.
const db = require("../config/db");

// Inicia a importação do middleware de autenticação.
const authUser = require(
    // Informa o caminho do middleware que verifica o token e preenche req.usuario.
    "../middlewares/authMiddleware"
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================
// GET /api/perfil/meu-perfil
// ==========================================
//
// Retorna somente o perfil do usuário
// identificado pelo JWT.
//
// O ID não é mais recebido pela URL.
// ==========================================
// Inicia o registro da rota HTTP GET de consulta do perfil.
router.get(
    // Define o caminho relativo do endpoint dentro do roteador de perfil.
    "/meu-perfil",
    // Executa a autenticação antes de processar a consulta do perfil.
    authUser,
    // Define o controlador assíncrono que recebe a requisição e envia os dados do perfil.
    async (req, res) => {
        // Converte o identificador autenticado para número.
        const usuarioId = Number(
            // Obtém o identificador preenchido pelo middleware de autenticação.
            req.usuario?.id
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicia a verificação da condição que controla o bloco seguinte.
        if (
            // Verifica se o identificador não é um número inteiro.
            !Number.isInteger(
                // Usa o valor de usuarioId na expressão em andamento.
                usuarioId
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) ||
            // Considera inválido um identificador igual ou inferior a zero.
            usuarioId <= 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Inicia o envio da resposta e encerra o controlador ao concluir a chamada.
            return res
                // Define HTTP 401 para informar a ausência de identificação válida.
                .status(401)
                // Inicia o objeto enviado ao cliente como JSON.
                .json({
                    // Indica ao cliente que a operação falhou.
                    sucesso: false,

                    // Define a mensagem explicativa enviada ao cliente.
                    mensagem:
                        // Fornece o texto literal usado na mensagem desta operação.
                        "Usuário não autenticado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas pelo catch correspondente.
        try {
            // Seleciona somente os campos
            // que podem ser enviados ao usuário.
            // Declara a lista de contas extraída do resultado da consulta.
            const [usuarios] =
                // Executa a consulta e aguarda os dados retornados pelo MySQL.
                await db.query(
                    // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                    // Linha 2 do SQL. Inicia a seleção explícita dos campos que serão retornados.
                    // Linha 3 do SQL. Seleciona o campo id para compor os dados retornados.
                    // Linha 4 do SQL. Seleciona o campo nome para compor os dados retornados.
                    // Linha 5 do SQL. Seleciona o campo sobrenome para compor os dados retornados.
                    // Linha 6 do SQL. Seleciona o campo email para compor os dados retornados.
                    // Linha 7 do SQL. Seleciona o campo telefone para compor os dados retornados.
                    // Linha 8 do SQL. Seleciona o campo cpf para compor os dados retornados.
                    // Linha 9 do SQL. Seleciona o campo tipo para compor os dados retornados.
                    // Linha 10 do SQL. Seleciona o campo foto_perfil para compor os dados retornados.
                    // Linha 11 do SQL. Seleciona o campo status para compor os dados retornados.
                    // Linha 12 do SQL. Seleciona o campo email_verificado para compor os dados retornados.
                    // Linha 13 do SQL. Seleciona o campo ultimo_login para compor os dados retornados.
                    // Linha 14 do SQL. Seleciona o campo criado_em para compor os dados retornados.
                    // Linha 15 do SQL. Seleciona o campo atualizado_em para compor os dados retornados.
                    // Linha 16 do SQL. Seleciona o campo cargo para compor os dados retornados.
                    // Linha 17 do SQL. Define a tabela de origem dos dados consultados.
                    // Linha 18 do SQL. Restringe a consulta ao usuário identificado pelo parâmetro.
                    // Linha 19 do SQL. Exclui do resultado as contas marcadas como apagadas.
                    // Linha 20 do SQL. Limita o resultado a um registro.
                    // Linha 21 do SQL. Abre ou fecha o texto SQL passado à consulta.
                    `
                        SELECT
                            id,
                            nome,
                            sobrenome,
                            email,
                            telefone,
                            cpf,
                            tipo,
                            foto_perfil,
                            status,
                            email_verificado,
                            ultimo_login,
                            criado_em,
                            atualizado_em,
                            cargo
                        FROM usuarios
                        WHERE id = ?
                          AND deleted_at IS NULL
                        LIMIT 1
                    `,
                    // Fornece o identificador autenticado separadamente ao parâmetro SQL.
                    [usuarioId]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Declara o objeto de perfil que será complementado com os dados relacionados.
            const usuario =
                // Seleciona a primeira conta encontrada pela consulta.
                usuarios[0];

            // Verifica se a consulta não encontrou a conta autenticada.
            if (!usuario) {
                // Inicia o envio da resposta e encerra o controlador ao concluir a chamada.
                return res
                    // Define HTTP 404 para informar que a conta não foi encontrada.
                    .status(404)
                    // Inicia o objeto enviado ao cliente como JSON.
                    .json({
                        // Indica ao cliente que a operação falhou.
                        sucesso: false,

                        // Define a mensagem explicativa enviada ao cliente.
                        mensagem:
                            // Fornece o texto literal usado na mensagem desta operação.
                            "Usuário não encontrado."
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compatibilidade com partes do frontend
            // que utilizam o nome fotoUrl.
            // Cria o campo alternativo de foto usado por partes da interface.
            usuario.fotoUrl =
                // Prioriza a foto de perfil armazenada no registro da conta.
                usuario.foto_perfil ||
                // Usa null quando o valor anterior está ausente ou vazio.
                null;

            // Valor padrão.
            // Define a ausência de endereço como valor padrão do perfil.
            usuario.endereco = null;

            // ==================================
            // DADOS DA EMPRESA
            // ==================================
            // Inicia a verificação da condição que controla o bloco seguinte.
            if (
                // Converte o tipo da conta para texto antes da comparação.
                String(
                    // Obtém o tipo cadastrado para a conta consultada.
                    usuario.tipo
                // Converte o tipo para minúsculas e o compara com o texto seguinte.
                ).toLowerCase() ===
                // Define empresa como o tipo que deve receber os dados empresariais.
                "empresa"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Inicia a operação cujas falhas serão tratadas pelo catch correspondente.
                try {
                    // Declara a lista de empresas extraída do resultado da consulta.
                    const [empresas] =
                        // Executa a consulta e aguarda os dados retornados pelo MySQL.
                        await db.query(
                            // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                            // Linha 2 do SQL. Inicia a seleção explícita dos campos que serão retornados.
                            // Linha 3 do SQL. Seleciona o campo cnpj para compor os dados retornados.
                            // Linha 4 do SQL. Seleciona o campo nome_empresa para compor os dados retornados.
                            // Linha 5 do SQL. Seleciona o campo razao_social para compor os dados retornados.
                            // Linha 6 do SQL. Seleciona o campo inscricao_estadual para compor os dados retornados.
                            // Linha 7 do SQL. Seleciona o campo site para compor os dados retornados.
                            // Linha 8 do SQL. Seleciona o campo status_verificacao para compor os dados retornados.
                            // Linha 9 do SQL. Seleciona o campo motivo_recusa para compor os dados retornados.
                            // Linha 10 do SQL. Define a tabela de origem dos dados consultados.
                            // Linha 11 do SQL. Restringe a consulta ao usuário identificado pelo parâmetro.
                            // Linha 12 do SQL. Limita o resultado a um registro.
                            // Linha 13 do SQL. Abre ou fecha o texto SQL passado à consulta.
                            `
                                SELECT
                                    cnpj,
                                    nome_empresa,
                                    razao_social,
                                    inscricao_estadual,
                                    site,
                                    status_verificacao,
                                    motivo_recusa
                                FROM empresas
                                WHERE usuario_id = ?
                                LIMIT 1
                            `,
                            // Fornece o identificador autenticado separadamente ao parâmetro SQL.
                            [usuarioId]
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );

                    // Confere se uma empresa relacionada à conta foi encontrada.
                    if (empresas[0]) {
                        // Acrescenta os campos empresariais ao objeto de perfil.
                        Object.assign(
                            // Usa o valor de usuario na expressão em andamento.
                            usuario,
                            // Fornece os dados da primeira empresa encontrada para a mesclagem.
                            empresas[0]
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Trata a falha dos dados empresariais permitindo continuar a consulta do perfil.
                } catch (erroEmpresa) {
                    // Registra no console a falha e os detalhes disponíveis.
                    console.error(
                        // Fornece o texto literal usado na mensagem desta operação.
                        "[perfil] Erro ao carregar empresa:",
                        // Compõe a operação com a expressão erroEmpresa.code ||.
                        erroEmpresa.code ||
                        // Compõe a operação com a expressão erroEmpresa.message.
                        erroEmpresa.message
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // ==================================
            // ENDEREÇO
            // ==================================
            // Inicia a operação cujas falhas serão tratadas pelo catch correspondente.
            try {
                // Declara a lista de endereços extraída do resultado da consulta.
                const [enderecos] =
                    // Executa a consulta e aguarda os dados retornados pelo MySQL.
                    await db.query(
                        // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                        // Linha 2 do SQL. Inicia a seleção explícita dos campos que serão retornados.
                        // Linha 3 do SQL. Seleciona o campo cep para compor os dados retornados.
                        // Linha 4 do SQL. Seleciona o campo estado para compor os dados retornados.
                        // Linha 5 do SQL. Seleciona o campo cidade para compor os dados retornados.
                        // Linha 6 do SQL. Seleciona o campo bairro para compor os dados retornados.
                        // Linha 7 do SQL. Seleciona o campo rua para compor os dados retornados.
                        // Linha 8 do SQL. Seleciona o campo numero para compor os dados retornados.
                        // Linha 9 do SQL. Seleciona o campo complemento para compor os dados retornados.
                        // Linha 10 do SQL. Define a tabela de origem dos dados consultados.
                        // Linha 11 do SQL. Restringe a consulta ao usuário identificado pelo parâmetro.
                        // Linha 12 do SQL. Prioriza o endereço de maior identificador, considerado o mais recente nesta consulta.
                        // Linha 13 do SQL. Limita o resultado a um registro.
                        // Linha 14 do SQL. Abre ou fecha o texto SQL passado à consulta.
                        `
                            SELECT
                                cep,
                                estado,
                                cidade,
                                bairro,
                                rua,
                                numero,
                                complemento
                            FROM enderecos
                            WHERE usuario_id = ?
                            ORDER BY id DESC
                            LIMIT 1
                        `,
                        // Fornece o identificador autenticado separadamente ao parâmetro SQL.
                        [usuarioId]
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Confere se a consulta encontrou um endereço para a conta.
                if (enderecos[0]) {
                    // Monta o objeto com os campos do endereço mais recente.
                    usuario.endereco = {
                        // Define o campo cep do endereço com o valor indicado.
                        cep:
                            // Acessa o primeiro endereço retornado pela consulta ordenada.
                            enderecos[0]
                                // Acessa o campo ou método indicado na expressão em andamento.
                                .cep ||
                            // Compõe a operação com a expressão null,.
                            null,

                        // Define o campo estado do endereço com o valor indicado.
                        estado:
                            // Acessa o primeiro endereço retornado pela consulta ordenada.
                            enderecos[0]
                                // Acessa o campo ou método indicado na expressão em andamento.
                                .estado ||
                            // Compõe a operação com a expressão null,.
                            null,

                        // Define o campo cidade do endereço com o valor indicado.
                        cidade:
                            // Acessa o primeiro endereço retornado pela consulta ordenada.
                            enderecos[0]
                                // Acessa o campo ou método indicado na expressão em andamento.
                                .cidade ||
                            // Compõe a operação com a expressão null,.
                            null,

                        // Define o campo bairro do endereço com o valor indicado.
                        bairro:
                            // Acessa o primeiro endereço retornado pela consulta ordenada.
                            enderecos[0]
                                // Acessa o campo ou método indicado na expressão em andamento.
                                .bairro ||
                            // Compõe a operação com a expressão null,.
                            null,

                        // Define o campo rua do endereço com o valor indicado.
                        rua:
                            // Acessa o primeiro endereço retornado pela consulta ordenada.
                            enderecos[0]
                                // Acessa o campo ou método indicado na expressão em andamento.
                                .rua ||
                            // Compõe a operação com a expressão null,.
                            null,

                        // Define o campo numero do endereço com o valor indicado.
                        numero:
                            // Acessa o primeiro endereço retornado pela consulta ordenada.
                            enderecos[0]
                                // Acessa o campo ou método indicado na expressão em andamento.
                                .numero ||
                            // Compõe a operação com a expressão null,.
                            null,

                        // Define o campo complemento do endereço com o valor indicado.
                        complemento:
                            // Acessa o primeiro endereço retornado pela consulta ordenada.
                            enderecos[0]
                                // Acessa o campo ou método indicado na expressão em andamento.
                                .complemento ||
                            // Compõe a operação com a expressão null.
                            null
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    };
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Trata a falha do endereço mantendo a ausência de endereço como alternativa.
            } catch (erroEndereco) {
                // Registra no console a falha e os detalhes disponíveis.
                console.error(
                    // Fornece o texto literal usado na mensagem desta operação.
                    "[perfil] Erro ao carregar endereço:",
                    // Compõe a operação com a expressão erroEndereco.code ||.
                    erroEndereco.code ||
                    // Compõe a operação com a expressão erroEndereco.message.
                    erroEndereco.message
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Define a ausência de endereço como valor padrão do perfil.
                usuario.endereco = null;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Inicia o envio da resposta e encerra o controlador ao concluir a chamada.
            return res
                // Define HTTP 200 para a consulta concluída com sucesso.
                .status(200)
                // Inicia o objeto enviado ao cliente como JSON.
                .json({
                    // Indica ao cliente que o perfil foi carregado.
                    sucesso: true,
                    // Usa o valor de usuario na expressão em andamento.
                    usuario
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
        // Trata a falha geral no carregamento do perfil.
        } catch (erro) {
            // Registra no console a falha e os detalhes disponíveis.
            console.error(
                // Fornece o texto literal usado na mensagem desta operação.
                "[perfil] Erro ao carregar perfil:",
                // Compõe a operação com a expressão erro.code ||.
                erro.code ||
                // Compõe a operação com a expressão erro.message.
                erro.message
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Inicia o envio da resposta e encerra o controlador ao concluir a chamada.
            return res
                // Define HTTP 500 para uma falha interna no carregamento.
                .status(500)
                // Inicia o objeto enviado ao cliente como JSON.
                .json({
                    // Indica ao cliente que a operação falhou.
                    sucesso: false,

                    // Define a mensagem explicativa enviada ao cliente.
                    mensagem:
                        // Fornece o texto literal usado na mensagem desta operação.
                        "Erro ao buscar os dados do perfil."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// Exporta o roteador para registrá-lo na aplicação Express.
module.exports = router;