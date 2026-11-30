// Ativa o modo estrito do JavaScript.
"use strict";

// Define express com o valor ou expressão indicada.
const express = require("express");
// Define router com o valor ou expressão indicada.
const router = express.Router();

// Define db com o valor ou expressão indicada.
const db = require("../config/db");
// Define authUser com o valor ou expressão indicada.
const authUser = require("../middlewares/authMiddleware");
// Compõe a operação com a expressão const { salaDoUsuario } = require("../sockets/chatPrivado");.
const { salaDoUsuario } = require("../sockets/chatPrivado");

// Define LIMITE_MENSAGEM com o valor ou expressão indicada.
const LIMITE_MENSAGEM = 2000;
// Define LIMITE_BUSCA com o valor ou expressão indicada.
const LIMITE_BUSCA = 20;

// ==========================================================
// FUNÇÕES AUXILIARES
// ==========================================================

// Converte o valor em número e aceita somente inteiros positivos.
function inteiroPositivo(valor) {
    // Define numero com o valor ou expressão indicada.
    const numero = Number(valor);

    // Retorna o resultado indicado e encerra esta execução da função.
    return Number.isInteger(numero) && numero > 0
        // Seleciona este resultado quando a condição é verdadeira.
        ? numero
        // Seleciona o resultado alternativo da condição.
        : null;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Converte a mensagem para texto e remove espaços externos.
function prepararTexto(valor) {
    // Retorna o resultado indicado e encerra esta execução da função.
    return String(valor || "").trim();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Remove caracteres especiais de busca SQL, normaliza os espaços e limita o termo a oitenta caracteres.
function prepararTermoBusca(valor) {
    // Retorna o resultado indicado e encerra esta execução da função.
    return String(valor || "")
        // Substitui os caracteres correspondentes ao padrão informado.
        .replace(/[%_\\]/g, "")
        // Substitui os caracteres correspondentes ao padrão informado.
        .replace(/\s+/g, " ")
        // Remove os espaços no início e no final do texto.
        .trim()
        // Limita o texto ao intervalo de caracteres indicado.
        .slice(0, 80);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Limita a prévia da mensagem a 255 caracteres.
function resumoMensagem(texto) {
    // Retorna o resultado indicado e encerra esta execução da função.
    return String(texto || "").slice(0, 255);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Emite o evento nas salas privadas dos identificadores válidos e sem repetição.
function emitirParaUsuarios(
    // Usa o valor de req na expressão em andamento.
    req,
    // Usa o valor de usuariosIds na expressão em andamento.
    usuariosIds,
    // Usa o valor de evento na expressão em andamento.
    evento,
    // Usa o valor de dados na expressão em andamento.
    dados
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define io com o valor ou expressão indicada.
    const io = req.app.get("io");

    // Testa a condição antes de executar a ação ou o bloco indicado.
    if (!io) return;

    // Define ids com o valor ou expressão indicada.
    const ids = [
        // Continua a expressão com o método ou propriedade indicado.
        ...new Set(
            // Usa o valor de usuariosIds na expressão em andamento.
            usuariosIds
                // Transforma os itens usando a função indicada.
                .map(Number)
                // Mantém os itens que atendem à condição indicada.
                .filter(
                    // Define a função executada nesta operação.
                    (id) =>
                        // Compõe a operação com a expressão Number.isInteger(id) &&.
                        Number.isInteger(id) &&
                        // Compõe a operação com a expressão id > 0.
                        id > 0
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ];

    // Executa a função indicada para cada item da coleção.
    ids.forEach((usuarioId) => {
        // Usa o valor de io na expressão em andamento.
        io
            // Seleciona a sala privada que receberá o evento.
            .to(salaDoUsuario(usuarioId))
            // Envia o evento com os dados informados para a sala selecionada.
            .emit(evento, dados);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Serializa a escolha da conversa usando a mesma conta, qualquer que seja a direção do contato.
// A transação mantém o bloqueio até concluir a busca e a eventual criação.
async function bloquearInicioEntreContas(conexao, usuario1Id, usuario2Id) {
    await conexao.query(
        "SELECT id FROM usuarios WHERE id = ? FOR UPDATE",
        [Math.min(usuario1Id, usuario2Id)]
    );
}

// Procura uma conversa entre as duas contas, priorizando a conversa direta e aplicando o bloqueio solicitado.
async function buscarConversaEntre(
    // Usa o valor de executor na expressão em andamento.
    executor,
    // Usa o valor de usuario1Id na expressão em andamento.
    usuario1Id,
    // Usa o valor de usuario2Id na expressão em andamento.
    usuario2Id,
    // Compõe a operação com a expressão bloquear = false.
    bloquear = false
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define bloqueio com o valor ou expressão indicada.
    const bloqueio = bloquear
        // Seleciona este resultado quando a condição é verdadeira.
        ? "FOR UPDATE"
        // Seleciona o resultado alternativo da condição.
        : "";

    // Compõe a operação com a expressão const [conversas] = await executor.query(.
    const [conversas] = await executor.query(
        // Linha 1 do SQL. Inicia a consulta dos campos indicados.
        // Linha 2 do SQL. Compõe a consulta SQL com id,.
        // Linha 3 do SQL. Compõe a consulta SQL com participante_1_id,.
        // Linha 4 do SQL. Compõe a consulta SQL com participante_2_id,.
        // Linha 5 do SQL. Compõe a consulta SQL com veiculo_id,.
        // Linha 6 do SQL. Compõe a consulta SQL com veiculo_chave,.
        // Linha 7 do SQL. Compõe a consulta SQL com status,.
        // Linha 8 do SQL. Compõe a consulta SQL com criado_em,.
        // Linha 9 do SQL. Compõe a consulta SQL com ultimo_envio.
        // Linha 10 do SQL. Separa visualmente os trechos da consulta.
        // Linha 11 do SQL. Define a tabela ou subconsulta de origem dos dados.
        // Linha 12 do SQL. Separa visualmente os trechos da consulta.
        // Linha 13 do SQL. Inicia as condições que restringem os registros.
        // Linha 14 do SQL. Seleciona o menor identificador para padronizar o par de participantes.
        // Linha 15 do SQL. Separa visualmente os trechos da consulta.
        // Linha 16 do SQL. Exige também a condição indicada neste trecho.
        // Linha 17 do SQL. Seleciona o maior identificador para padronizar o par de participantes.
        // Linha 18 do SQL. Separa visualmente os trechos da consulta.
        // Linha 19 do SQL. Inicia os critérios de ordenação dos resultados.
        // Linha 20 do SQL. Inicia a escolha condicional de um valor na consulta.
        // Linha 21 do SQL. Define a condição e o resultado deste ramo da expressão SQL.
        // Linha 22 do SQL. Compõe a consulta SQL com THEN 0.
        // Linha 23 do SQL. Define o valor alternativo da expressão condicional SQL.
        // Linha 24 do SQL. Encerra a expressão condicional SQL.
        // Linha 25 do SQL. Separa visualmente os trechos da consulta.
        // Linha 26 do SQL. Escolhe o primeiro valor que não seja null entre as alternativas.
        // Linha 27 do SQL. Compõe a consulta SQL com ultimo_envio,.
        // Linha 28 do SQL. Compõe a consulta SQL com criado_em.
        // Linha 29 do SQL. Compõe a consulta SQL com ) DESC,.
        // Linha 30 do SQL. Separa visualmente os trechos da consulta.
        // Linha 31 do SQL. Compõe a consulta SQL com id DESC.
        // Linha 32 do SQL. Separa visualmente os trechos da consulta.
        // Linha 33 do SQL. Limita a quantidade de registros retornados.
        // Linha 34 do SQL. Separa visualmente os trechos da consulta.
        // Linha 35 do SQL. Compõe a consulta SQL com ${bloqueio}`,.
        `SELECT
            id,
            participante_1_id,
            participante_2_id,
            veiculo_id,
            veiculo_chave,
            status,
            criado_em,
            ultimo_envio

         FROM mensagens

         WHERE participante_menor_id =
               LEAST(?, ?)

           AND participante_maior_id =
               GREATEST(?, ?)

         ORDER BY
            CASE
                WHEN veiculo_chave = 0
                    THEN 0
                ELSE 1
            END ASC,

            COALESCE(
                ultimo_envio,
                criado_em
            ) DESC,

            id DESC

         LIMIT 1

         ${bloqueio}`,
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        [
            // Usa o valor de usuario1Id na expressão em andamento.
            usuario1Id,
            // Usa o valor de usuario2Id na expressão em andamento.
            usuario2Id,
            // Usa o valor de usuario1Id na expressão em andamento.
            usuario1Id,
            // Usa o valor de usuario2Id na expressão em andamento.
            usuario2Id
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ]
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Retorna o resultado indicado e encerra esta execução da função.
    return conversas[0] || null;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Atualiza a visibilidade das conversas para a conta indicada.
async function mostrarConversasDoUsuario(
    // Usa o valor de executor na expressão em andamento.
    executor,
    // Usa o valor de meuId na expressão em andamento.
    meuId,
    // Usa o valor de outroUsuarioId na expressão em andamento.
    outroUsuarioId
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Aguarda a conclusão da operação assíncrona indicada.
    await executor.query(
        // Linha 1 do SQL. Inicia a atualização dos registros indicados.
        // Linha 2 do SQL. Separa visualmente os trechos da consulta.
        // Linha 3 do SQL. Inicia as atribuições dos valores atualizados.
        // Linha 4 do SQL. Separa visualmente os trechos da consulta.
        // Linha 5 do SQL. Inicia as condições que restringem os registros.
        // Linha 6 do SQL. Seleciona o menor identificador para padronizar o par de participantes.
        // Linha 7 do SQL. Separa visualmente os trechos da consulta.
        // Linha 8 do SQL. Exige também a condição indicada neste trecho.
        // Linha 9 do SQL. Seleciona o maior identificador para padronizar o par de participantes.
        // Linha 10 do SQL. Separa visualmente os trechos da consulta.
        // Linha 11 do SQL. Exige também a condição indicada neste trecho.
        `UPDATE mensagens

         SET excluido_para_usuario_id = NULL

         WHERE participante_menor_id =
               LEAST(?, ?)

           AND participante_maior_id =
               GREATEST(?, ?)

           AND excluido_para_usuario_id = ?`,
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        [
            // Usa o valor de meuId na expressão em andamento.
            meuId,
            // Usa o valor de outroUsuarioId na expressão em andamento.
            outroUsuarioId,
            // Usa o valor de meuId na expressão em andamento.
            meuId,
            // Usa o valor de outroUsuarioId na expressão em andamento.
            outroUsuarioId,
            // Usa o valor de meuId na expressão em andamento.
            meuId
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ]
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Atualiza a visibilidade das conversas entre os participantes indicados.
async function mostrarConversasParaTodos(
    // Usa o valor de executor na expressão em andamento.
    executor,
    // Usa o valor de usuario1Id na expressão em andamento.
    usuario1Id,
    // Usa o valor de usuario2Id na expressão em andamento.
    usuario2Id
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Aguarda a conclusão da operação assíncrona indicada.
    await executor.query(
        // Linha 1 do SQL. Inicia a atualização dos registros indicados.
        // Linha 2 do SQL. Separa visualmente os trechos da consulta.
        // Linha 3 do SQL. Inicia as atribuições dos valores atualizados.
        // Linha 4 do SQL. Separa visualmente os trechos da consulta.
        // Linha 5 do SQL. Inicia as condições que restringem os registros.
        // Linha 6 do SQL. Seleciona o menor identificador para padronizar o par de participantes.
        // Linha 7 do SQL. Separa visualmente os trechos da consulta.
        // Linha 8 do SQL. Exige também a condição indicada neste trecho.
        // Linha 9 do SQL. Seleciona o maior identificador para padronizar o par de participantes.
        `UPDATE mensagens

         SET excluido_para_usuario_id = NULL

         WHERE participante_menor_id =
               LEAST(?, ?)

           AND participante_maior_id =
               GREATEST(?, ?)`,
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        [
            // Usa o valor de usuario1Id na expressão em andamento.
            usuario1Id,
            // Usa o valor de usuario2Id na expressão em andamento.
            usuario2Id,
            // Usa o valor de usuario1Id na expressão em andamento.
            usuario1Id,
            // Usa o valor de usuario2Id na expressão em andamento.
            usuario2Id
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ]
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// LISTAR CONVERSAS
// GET /api/conversas
// ==========================================================

// Registra uma rota HTTP GET para consultar os dados indicados.
router.get("/", authUser, async (req, res) => {
    // Define meuId com o valor ou expressão indicada.
    const meuId = Number(req.usuario.id);

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Executa a consulta no pool de conexões do banco.
        const [conversas] = await db.query(
            // Linha 1 do SQL. Inicia a consulta dos campos indicados.
            // Linha 2 do SQL. Compõe a consulta SQL com c.id,.
            // Linha 3 do SQL. Compõe a consulta SQL com c.veiculo_id,.
            // Linha 4 do SQL. Compõe a consulta SQL com c.status,.
            // Linha 5 do SQL. Compõe a consulta SQL com c.criado_em,.
            // Linha 6 do SQL. Separa visualmente os trechos da consulta.
            // Linha 7 do SQL. Compõe a consulta SQL com ultima.texto AS ultima_mensagem,.
            // Linha 8 do SQL. Compõe a consulta SQL com ultima.criado_em AS ultimo_envio,.
            // Linha 9 do SQL. Compõe a consulta SQL com ultima.remetente_id AS ultimo_remetente_id,.
            // Linha 10 do SQL. Separa visualmente os trechos da consulta.
            // Linha 11 do SQL. Compõe a consulta SQL com IF(.
            // Linha 12 do SQL. Compõe a consulta SQL com c.participante_1_id = ?,.
            // Linha 13 do SQL. Compõe a consulta SQL com c.participante_2_id,.
            // Linha 14 do SQL. Compõe a consulta SQL com c.participante_1_id.
            // Linha 15 do SQL. Compõe a consulta SQL com ) AS outro_usuario_id,.
            // Linha 16 do SQL. Separa visualmente os trechos da consulta.
            // Linha 17 do SQL. Inicia a escolha condicional de um valor na consulta.
            // Linha 18 do SQL. Define a condição e o resultado deste ramo da expressão SQL.
            // Linha 19 do SQL. Compõe a consulta SQL com THEN COALESCE(.
            // Linha 20 do SQL. Compõe a consulta SQL com NULLIF(emp.nome_empresa, ''),.
            // Linha 21 do SQL. Compõe a consulta SQL com CONCAT_WS(.
            // Linha 22 do SQL. Compõe a consulta SQL com ' ',.
            // Linha 23 do SQL. Compõe a consulta SQL com u.nome,.
            // Linha 24 do SQL. Compõe a consulta SQL com u.sobrenome.
            // Linha 25 do SQL. Compõe a consulta SQL com ).
            // Linha 26 do SQL. Compõe a consulta SQL com ).
            // Linha 27 do SQL. Separa visualmente os trechos da consulta.
            // Linha 28 do SQL. Define o valor alternativo da expressão condicional SQL.
            // Linha 29 do SQL. Compõe a consulta SQL com ' ',.
            // Linha 30 do SQL. Compõe a consulta SQL com u.nome,.
            // Linha 31 do SQL. Compõe a consulta SQL com u.sobrenome.
            // Linha 32 do SQL. Compõe a consulta SQL com ).
            // Linha 33 do SQL. Encerra a expressão condicional SQL.
            // Linha 34 do SQL. Separa visualmente os trechos da consulta.
            // Linha 35 do SQL. Compõe a consulta SQL com u.tipo AS outro_usuario_tipo,.
            // Linha 36 do SQL. Compõe a consulta SQL com u.foto_perfil,.
            // Linha 37 do SQL. Compõe a consulta SQL com u.foto_perfil AS outro_usuario_foto,.
            // Linha 38 do SQL. Separa visualmente os trechos da consulta.
            // Linha 39 do SQL. Compõe a consulta SQL com v.preco AS veiculo_preco,.
            // Linha 40 do SQL. Compõe a consulta SQL com mar.nome AS veiculo_marca,.
            // Linha 41 do SQL. Compõe a consulta SQL com mo.nome AS veiculo_modelo.
            // Linha 42 do SQL. Separa visualmente os trechos da consulta.
            // Linha 43 do SQL. Define a tabela ou subconsulta de origem dos dados.
            // Linha 44 do SQL. Separa visualmente os trechos da consulta.
            // Linha 45 do SQL. Compõe a consulta SQL com JOIN usuarios u.
            // Linha 46 do SQL. Define a correspondência entre os registros relacionados.
            // Linha 47 do SQL. Compõe a consulta SQL com c.participante_1_id = ?,.
            // Linha 48 do SQL. Compõe a consulta SQL com c.participante_2_id,.
            // Linha 49 do SQL. Compõe a consulta SQL com c.participante_1_id.
            // Linha 50 do SQL. Compõe a consulta SQL com ).
            // Linha 51 do SQL. Separa visualmente os trechos da consulta.
            // Linha 52 do SQL. Acrescenta dados relacionados quando existem, preservando o registro principal.
            // Linha 53 do SQL. Define a correspondência entre os registros relacionados.
            // Linha 54 do SQL. Separa visualmente os trechos da consulta.
            // Linha 55 do SQL. Acrescenta dados relacionados quando existem, preservando o registro principal.
            // Linha 56 do SQL. Define a correspondência entre os registros relacionados.
            // Linha 57 do SQL. Seleciona os campos ou resultados indicados.
            // Linha 58 do SQL. Separa visualmente os trechos da consulta.
            // Linha 59 do SQL. Define a tabela ou subconsulta de origem dos dados.
            // Linha 60 do SQL. Separa visualmente os trechos da consulta.
            // Linha 61 do SQL. Acrescenta dados relacionados quando existem, preservando o registro principal.
            // Linha 62 do SQL. Define a correspondência entre os registros relacionados.
            // Linha 63 do SQL. Exige também a condição indicada neste trecho.
            // Linha 64 do SQL. Separa visualmente os trechos da consulta.
            // Linha 65 do SQL. Inicia as condições que restringem os registros.
            // Linha 66 do SQL. Exige também a condição indicada neste trecho.
            // Linha 67 do SQL. Exige também a condição indicada neste trecho.
            // Linha 68 do SQL. Exige também a condição indicada neste trecho.
            // Linha 69 do SQL. Compõe a consulta SQL com NOW() - INTERVAL 10 DAY.
            // Linha 70 do SQL. Separa visualmente os trechos da consulta.
            // Linha 71 do SQL. Inicia os critérios de ordenação dos resultados.
            // Linha 72 do SQL. Compõe a consulta SQL com mc.criado_em DESC,.
            // Linha 73 do SQL. Compõe a consulta SQL com mc.id DESC.
            // Linha 74 do SQL. Separa visualmente os trechos da consulta.
            // Linha 75 do SQL. Limita a quantidade de registros retornados.
            // Linha 76 do SQL. Compõe a consulta SQL com ).
            // Linha 77 do SQL. Separa visualmente os trechos da consulta.
            // Linha 78 do SQL. Acrescenta dados relacionados quando existem, preservando o registro principal.
            // Linha 79 do SQL. Define a correspondência entre os registros relacionados.
            // Linha 80 do SQL. Separa visualmente os trechos da consulta.
            // Linha 81 do SQL. Acrescenta dados relacionados quando existem, preservando o registro principal.
            // Linha 82 do SQL. Define a correspondência entre os registros relacionados.
            // Linha 83 do SQL. Separa visualmente os trechos da consulta.
            // Linha 84 do SQL. Acrescenta dados relacionados quando existem, preservando o registro principal.
            // Linha 85 do SQL. Define a correspondência entre os registros relacionados.
            // Linha 86 do SQL. Separa visualmente os trechos da consulta.
            // Linha 87 do SQL. Inicia as condições que restringem os registros.
            // Linha 88 do SQL. Compõe a consulta SQL com c.participante_1_id = ?.
            // Linha 89 do SQL. Acrescenta uma alternativa à condição de seleção.
            // Linha 90 do SQL. Compõe a consulta SQL com ).
            // Linha 91 do SQL. Separa visualmente os trechos da consulta.
            // Linha 92 do SQL. Exige também a condição indicada neste trecho.
            // Linha 93 do SQL. Separa visualmente os trechos da consulta.
            // Linha 94 do SQL. Exige também a condição indicada neste trecho.
            // Linha 95 do SQL. Compõe a consulta SQL com c.excluido_para_usuario_id IS NULL.
            // Linha 96 do SQL. Acrescenta uma alternativa à condição de seleção.
            // Linha 97 do SQL. Compõe a consulta SQL com ).
            // Linha 98 do SQL. Separa visualmente os trechos da consulta.
            // Linha 99 do SQL. Exige também a condição indicada neste trecho.
            // Linha 100 do SQL. Exige também a condição indicada neste trecho.
            // Linha 101 do SQL. Separa visualmente os trechos da consulta.
            // Linha 102 do SQL. Inicia os critérios de ordenação dos resultados.
            // Linha 103 do SQL. Escolhe o primeiro valor que não seja null entre as alternativas.
            // Linha 104 do SQL. Compõe a consulta SQL com ultima.criado_em,.
            // Linha 105 do SQL. Compõe a consulta SQL com c.ultimo_envio,.
            // Linha 106 do SQL. Compõe a consulta SQL com c.criado_em.
            // Linha 107 do SQL. Compõe a consulta SQL com ) DESC,.
            // Linha 108 do SQL. Separa visualmente os trechos da consulta.
            // Linha 109 do SQL. Compõe a consulta SQL com c.id DESC`,.
            `SELECT
                c.id,
                c.veiculo_id,
                c.status,
                c.criado_em,

                ultima.texto AS ultima_mensagem,
                ultima.criado_em AS ultimo_envio,
                ultima.remetente_id AS ultimo_remetente_id,

                IF(
                    c.participante_1_id = ?,
                    c.participante_2_id,
                    c.participante_1_id
                ) AS outro_usuario_id,

                CASE
                    WHEN u.tipo = 'empresa'
                    THEN COALESCE(
                        NULLIF(emp.nome_empresa, ''),
                        CONCAT_WS(
                            ' ',
                            u.nome,
                            u.sobrenome
                        )
                    )

                    ELSE CONCAT_WS(
                        ' ',
                        u.nome,
                        u.sobrenome
                    )
                END AS outro_usuario_nome,

                u.tipo AS outro_usuario_tipo,
                u.foto_perfil,
                u.foto_perfil AS outro_usuario_foto,

                v.preco AS veiculo_preco,
                mar.nome AS veiculo_marca,
                mo.nome AS veiculo_modelo

             FROM mensagens c

             JOIN usuarios u
               ON u.id = IF(
                    c.participante_1_id = ?,
                    c.participante_2_id,
                    c.participante_1_id
               )

             LEFT JOIN empresas emp
               ON emp.usuario_id = u.id

             LEFT JOIN mensagens_conversa ultima
               ON ultima.id = (
                    SELECT mc.id

                    FROM mensagens_conversa mc

                    LEFT JOIN mensagens_exclusoes me
                      ON me.mensagem_id = mc.id
                     AND me.usuario_id = ?

                    WHERE mc.conversa_id = c.id
                      AND mc.excluida_para_todos = 0
                      AND me.mensagem_id IS NULL
                      AND mc.criado_em >=
                          NOW() - INTERVAL 10 DAY

                    ORDER BY
                        mc.criado_em DESC,
                        mc.id DESC

                    LIMIT 1
               )

             LEFT JOIN veiculos v
               ON v.id = c.veiculo_id

             LEFT JOIN marca mar
               ON mar.id = v.marca_id

             LEFT JOIN modelo mo
               ON mo.id = v.modelo_id

             WHERE (
                    c.participante_1_id = ?
                    OR c.participante_2_id = ?
             )

             AND c.status <> 'bloqueada'

             AND (
                    c.excluido_para_usuario_id IS NULL
                    OR c.excluido_para_usuario_id <> ?
             )

             AND u.tipo <> 'admin'
             AND COALESCE(u.cargo, '') <> 'admin'

             ORDER BY
                COALESCE(
                    ultima.criado_em,
                    c.ultimo_envio,
                    c.criado_em
                ) DESC,

                c.id DESC`,
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            [
                // Usa o valor de meuId na expressão em andamento.
                meuId,
                // Usa o valor de meuId na expressão em andamento.
                meuId,
                // Usa o valor de meuId na expressão em andamento.
                meuId,
                // Usa o valor de meuId na expressão em andamento.
                meuId,
                // Usa o valor de meuId na expressão em andamento.
                meuId,
                // Usa o valor de meuId na expressão em andamento.
                meuId
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(200).json({
            // Define a propriedade sucesso com o valor indicado.
            sucesso: true,
            // Usa o valor de conversas na expressão em andamento.
            conversas
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Trata a falha ocorrida na operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error(
            // Fornece o texto literal usado nesta operação.
            "❌ Erro ao buscar conversas:",
            // Compõe a operação com a expressão erro.sqlMessage || erro.
            erro.sqlMessage || erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(500).json({
            // Define a propriedade sucesso com o valor indicado.
            sucesso: false,
            // Define a propriedade erro com o valor indicado.
            erro: "Erro ao buscar conversas."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
});

// ==========================================================
// PESQUISAR CONTAS
// GET /api/conversas/usuarios/buscar
// ==========================================================

// Registra uma rota HTTP GET para consultar os dados indicados.
router.get(
    // Fornece o texto literal usado nesta operação.
    "/usuarios/buscar",
    // Exige a verificação do middleware de autenticação antes do controlador.
    authUser,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define meuId com o valor ou expressão indicada.
        const meuId = Number(req.usuario.id);

        // Define termo com o valor ou expressão indicada.
        const termo = prepararTermoBusca(
            // Compõe a operação com a expressão req.query.termo ||.
            req.query.termo ||
            // Compõe a operação com a expressão req.query.q.
            req.query.q
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Testa a condição antes de executar a ação ou o bloco indicado.
        if (termo.length < 2) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Digite pelo menos dois caracteres."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define termoLike com o valor ou expressão indicada.
        const termoLike = `%${termo}%`;
        // Define termoInicial com o valor ou expressão indicada.
        const termoInicial = `${termo}%`;

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Executa a consulta no pool de conexões do banco.
            const [usuarios] = await db.query(
                // Linha 1 do SQL. Inicia a consulta dos campos indicados.
                // Linha 2 do SQL. Compõe a consulta SQL com u.id,.
                // Linha 3 do SQL. Separa visualmente os trechos da consulta.
                // Linha 4 do SQL. Inicia a escolha condicional de um valor na consulta.
                // Linha 5 do SQL. Define a condição e o resultado deste ramo da expressão SQL.
                // Linha 6 do SQL. Compõe a consulta SQL com THEN COALESCE(.
                // Linha 7 do SQL. Compõe a consulta SQL com NULLIF(.
                // Linha 8 do SQL. Compõe a consulta SQL com emp.nome_empresa,.
                // Linha 9 do SQL. Compõe a consulta SQL com ''.
                // Linha 10 do SQL. Compõe a consulta SQL com ),.
                // Linha 11 do SQL. Separa visualmente os trechos da consulta.
                // Linha 12 do SQL. Compõe a consulta SQL com CONCAT_WS(.
                // Linha 13 do SQL. Compõe a consulta SQL com ' ',.
                // Linha 14 do SQL. Compõe a consulta SQL com u.nome,.
                // Linha 15 do SQL. Compõe a consulta SQL com u.sobrenome.
                // Linha 16 do SQL. Compõe a consulta SQL com ).
                // Linha 17 do SQL. Compõe a consulta SQL com ).
                // Linha 18 do SQL. Separa visualmente os trechos da consulta.
                // Linha 19 do SQL. Define o valor alternativo da expressão condicional SQL.
                // Linha 20 do SQL. Compõe a consulta SQL com ' ',.
                // Linha 21 do SQL. Compõe a consulta SQL com u.nome,.
                // Linha 22 do SQL. Compõe a consulta SQL com u.sobrenome.
                // Linha 23 do SQL. Compõe a consulta SQL com ).
                // Linha 24 do SQL. Encerra a expressão condicional SQL.
                // Linha 25 do SQL. Separa visualmente os trechos da consulta.
                // Linha 26 do SQL. Compõe a consulta SQL com CONCAT_WS(.
                // Linha 27 do SQL. Compõe a consulta SQL com ' ',.
                // Linha 28 do SQL. Compõe a consulta SQL com u.nome,.
                // Linha 29 do SQL. Compõe a consulta SQL com u.sobrenome.
                // Linha 30 do SQL. Compõe a consulta SQL com ) AS nome_usuario,.
                // Linha 31 do SQL. Separa visualmente os trechos da consulta.
                // Linha 32 do SQL. Compõe a consulta SQL com emp.nome_empresa,.
                // Linha 33 do SQL. Compõe a consulta SQL com u.tipo,.
                // Linha 34 do SQL. Compõe a consulta SQL com u.foto_perfil.
                // Linha 35 do SQL. Separa visualmente os trechos da consulta.
                // Linha 36 do SQL. Define a tabela ou subconsulta de origem dos dados.
                // Linha 37 do SQL. Separa visualmente os trechos da consulta.
                // Linha 38 do SQL. Acrescenta dados relacionados quando existem, preservando o registro principal.
                // Linha 39 do SQL. Define a correspondência entre os registros relacionados.
                // Linha 40 do SQL. Separa visualmente os trechos da consulta.
                // Linha 41 do SQL. Inicia as condições que restringem os registros.
                // Linha 42 do SQL. Exige também a condição indicada neste trecho.
                // Linha 43 do SQL. Exige também a condição indicada neste trecho.
                // Linha 44 do SQL. Exige também a condição indicada neste trecho.
                // Linha 45 do SQL. Exige também a condição indicada neste trecho.
                // Linha 46 do SQL. Separa visualmente os trechos da consulta.
                // Linha 47 do SQL. Exige também a condição indicada neste trecho.
                // Linha 48 do SQL. Compõe a consulta SQL com u.nome LIKE ?.
                // Linha 49 do SQL. Acrescenta uma alternativa à condição de seleção.
                // Linha 50 do SQL. Separa visualmente os trechos da consulta.
                // Linha 51 do SQL. Acrescenta uma alternativa à condição de seleção.
                // Linha 52 do SQL. Compõe a consulta SQL com ' ',.
                // Linha 53 do SQL. Compõe a consulta SQL com u.nome,.
                // Linha 54 do SQL. Compõe a consulta SQL com u.sobrenome.
                // Linha 55 do SQL. Compõe a consulta SQL com ) LIKE ?.
                // Linha 56 do SQL. Separa visualmente os trechos da consulta.
                // Linha 57 do SQL. Acrescenta uma alternativa à condição de seleção.
                // Linha 58 do SQL. Compõe a consulta SQL com ).
                // Linha 59 do SQL. Separa visualmente os trechos da consulta.
                // Linha 60 do SQL. Inicia os critérios de ordenação dos resultados.
                // Linha 61 do SQL. Inicia a escolha condicional de um valor na consulta.
                // Linha 62 do SQL. Define a condição e o resultado deste ramo da expressão SQL.
                // Linha 63 do SQL. Compõe a consulta SQL com THEN 0.
                // Linha 64 do SQL. Separa visualmente os trechos da consulta.
                // Linha 65 do SQL. Define a condição e o resultado deste ramo da expressão SQL.
                // Linha 66 do SQL. Compõe a consulta SQL com THEN 1.
                // Linha 67 do SQL. Separa visualmente os trechos da consulta.
                // Linha 68 do SQL. Define a condição e o resultado deste ramo da expressão SQL.
                // Linha 69 do SQL. Compõe a consulta SQL com THEN 2.
                // Linha 70 do SQL. Separa visualmente os trechos da consulta.
                // Linha 71 do SQL. Define o valor alternativo da expressão condicional SQL.
                // Linha 72 do SQL. Encerra a expressão condicional SQL.
                // Linha 73 do SQL. Separa visualmente os trechos da consulta.
                // Linha 74 do SQL. Inicia a escolha condicional de um valor na consulta.
                // Linha 75 do SQL. Define a condição e o resultado deste ramo da expressão SQL.
                // Linha 76 do SQL. Compõe a consulta SQL com THEN COALESCE(.
                // Linha 77 do SQL. Compõe a consulta SQL com NULLIF(.
                // Linha 78 do SQL. Compõe a consulta SQL com emp.nome_empresa,.
                // Linha 79 do SQL. Compõe a consulta SQL com ''.
                // Linha 80 do SQL. Compõe a consulta SQL com ),.
                // Linha 81 do SQL. Separa visualmente os trechos da consulta.
                // Linha 82 do SQL. Compõe a consulta SQL com CONCAT_WS(.
                // Linha 83 do SQL. Compõe a consulta SQL com ' ',.
                // Linha 84 do SQL. Compõe a consulta SQL com u.nome,.
                // Linha 85 do SQL. Compõe a consulta SQL com u.sobrenome.
                // Linha 86 do SQL. Compõe a consulta SQL com ).
                // Linha 87 do SQL. Compõe a consulta SQL com ).
                // Linha 88 do SQL. Separa visualmente os trechos da consulta.
                // Linha 89 do SQL. Define o valor alternativo da expressão condicional SQL.
                // Linha 90 do SQL. Compõe a consulta SQL com ' ',.
                // Linha 91 do SQL. Compõe a consulta SQL com u.nome,.
                // Linha 92 do SQL. Compõe a consulta SQL com u.sobrenome.
                // Linha 93 do SQL. Compõe a consulta SQL com ).
                // Linha 94 do SQL. Encerra a expressão condicional SQL.
                // Linha 95 do SQL. Separa visualmente os trechos da consulta.
                // Linha 96 do SQL. Limita a quantidade de registros retornados.
                `SELECT
                    u.id,

                    CASE
                        WHEN u.tipo = 'empresa'
                        THEN COALESCE(
                            NULLIF(
                                emp.nome_empresa,
                                ''
                            ),

                            CONCAT_WS(
                                ' ',
                                u.nome,
                                u.sobrenome
                            )
                        )

                        ELSE CONCAT_WS(
                            ' ',
                            u.nome,
                            u.sobrenome
                        )
                    END AS nome,

                    CONCAT_WS(
                        ' ',
                        u.nome,
                        u.sobrenome
                    ) AS nome_usuario,

                    emp.nome_empresa,
                    u.tipo,
                    u.foto_perfil

                 FROM usuarios u

                 LEFT JOIN empresas emp
                   ON emp.usuario_id = u.id

                 WHERE u.id <> ?
                   AND u.deleted_at IS NULL
                   AND u.status = 'ativo'
                   AND u.tipo <> 'admin'
                   AND COALESCE(u.cargo, '') <> 'admin'

                   AND (
                        u.nome LIKE ?
                        OR u.sobrenome LIKE ?

                        OR CONCAT_WS(
                            ' ',
                            u.nome,
                            u.sobrenome
                        ) LIKE ?

                        OR emp.nome_empresa LIKE ?
                   )

                 ORDER BY
                    CASE
                        WHEN u.nome LIKE ?
                            THEN 0

                        WHEN u.sobrenome LIKE ?
                            THEN 1

                        WHEN emp.nome_empresa LIKE ?
                            THEN 2

                        ELSE 3
                    END,

                    CASE
                        WHEN u.tipo = 'empresa'
                        THEN COALESCE(
                            NULLIF(
                                emp.nome_empresa,
                                ''
                            ),

                            CONCAT_WS(
                                ' ',
                                u.nome,
                                u.sobrenome
                            )
                        )

                        ELSE CONCAT_WS(
                            ' ',
                            u.nome,
                            u.sobrenome
                        )
                    END ASC

                 LIMIT ${LIMITE_BUSCA}`,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Usa o valor de meuId na expressão em andamento.
                    meuId,
                    // Usa o valor de termoLike na expressão em andamento.
                    termoLike,
                    // Usa o valor de termoLike na expressão em andamento.
                    termoLike,
                    // Usa o valor de termoLike na expressão em andamento.
                    termoLike,
                    // Usa o valor de termoLike na expressão em andamento.
                    termoLike,
                    // Usa o valor de termoInicial na expressão em andamento.
                    termoInicial,
                    // Usa o valor de termoInicial na expressão em andamento.
                    termoInicial,
                    // Usa o valor de termoInicial na expressão em andamento.
                    termoInicial
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Define a propriedade total com o valor indicado.
                total:
                    // Compõe a operação com a expressão usuarios.length,.
                    usuarios.length,
                // Usa o valor de usuarios na expressão em andamento.
                usuarios
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida na operação anterior.
        } catch (erro) {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao pesquisar contas:",
                // Compõe a operação com a expressão erro.sqlMessage || erro.
                erro.sqlMessage || erro
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Erro ao pesquisar contas."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================================
// REMOVER PESSOA DA BARRA
// DELETE /api/conversas/usuario/:usuarioId
// ==========================================================

// Registra uma rota HTTP DELETE para processar a remoção indicada.
router.delete(
    // Fornece o texto literal usado nesta operação.
    "/usuario/:usuarioId",
    // Exige a verificação do middleware de autenticação antes do controlador.
    authUser,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define meuId com o valor ou expressão indicada.
        const meuId = Number(req.usuario.id);

        // Define outroUsuarioId com o valor ou expressão indicada.
        const outroUsuarioId =
            // Compõe a operação com a expressão inteiroPositivo(.
            inteiroPositivo(
                // Compõe a operação com a expressão req.params.usuarioId.
                req.params.usuarioId
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Testa a condição antes de executar a ação ou o bloco indicado.
        if (!outroUsuarioId) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Conta selecionada inválida."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Testa a condição antes de executar a ação ou o bloco indicado.
        if (outroUsuarioId === meuId) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Você não pode remover a própria conta."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Executa a consulta no pool de conexões do banco.
            const [resultado] = await db.query(
                // Linha 1 do SQL. Inicia a atualização dos registros indicados.
                // Linha 2 do SQL. Separa visualmente os trechos da consulta.
                // Linha 3 do SQL. Inicia as atribuições dos valores atualizados.
                // Linha 4 do SQL. Separa visualmente os trechos da consulta.
                // Linha 5 do SQL. Inicia as condições que restringem os registros.
                // Linha 6 do SQL. Seleciona o menor identificador para padronizar o par de participantes.
                // Linha 7 do SQL. Separa visualmente os trechos da consulta.
                // Linha 8 do SQL. Exige também a condição indicada neste trecho.
                // Linha 9 do SQL. Seleciona o maior identificador para padronizar o par de participantes.
                `UPDATE mensagens

                 SET excluido_para_usuario_id = ?

                 WHERE participante_menor_id =
                       LEAST(?, ?)

                   AND participante_maior_id =
                       GREATEST(?, ?)`,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Usa o valor de meuId na expressão em andamento.
                    meuId,
                    // Usa o valor de meuId na expressão em andamento.
                    meuId,
                    // Usa o valor de outroUsuarioId na expressão em andamento.
                    outroUsuarioId,
                    // Usa o valor de meuId na expressão em andamento.
                    meuId,
                    // Usa o valor de outroUsuarioId na expressão em andamento.
                    outroUsuarioId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Testa a condição antes de executar a ação ou o bloco indicado.
            if (
                // Compõe a operação com a expressão resultado.affectedRows === 0.
                resultado.affectedRows === 0
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro:
                        // Fornece o texto literal usado nesta operação.
                        "Nenhuma conversa foi encontrada."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão emitirParaUsuarios(.
            emitirParaUsuarios(
                // Usa o valor de req na expressão em andamento.
                req,
                // Compõe a operação com a expressão [meuId],.
                [meuId],
                // Fornece o texto literal usado nesta operação.
                "privado:conversa_atualizada",
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {
                    // Define a propriedade removida_da_lista com o valor indicado.
                    removida_da_lista: true,
                    // Define a propriedade usuario_id com o valor indicado.
                    usuario_id:
                        // Usa o valor de outroUsuarioId na expressão em andamento.
                        outroUsuarioId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Define a propriedade usuario_id com o valor indicado.
                usuario_id:
                    // Usa o valor de outroUsuarioId na expressão em andamento.
                    outroUsuarioId,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Conversa removida da sua lista."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida na operação anterior.
        } catch (erro) {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao remover conversa:",
                // Compõe a operação com a expressão erro.sqlMessage || erro.
                erro.sqlMessage || erro
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Erro ao remover a conversa."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================================
// INICIAR CONVERSA DIRETA
// POST /api/conversas/iniciar-direta
// ==========================================================

// Registra uma rota HTTP POST para processar a operação indicada.
router.post(
    // Fornece o texto literal usado nesta operação.
    "/iniciar-direta",
    // Exige a verificação do middleware de autenticação antes do controlador.
    authUser,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define meuId com o valor ou expressão indicada.
        const meuId = Number(req.usuario.id);

        // Define destinatarioId com o valor ou expressão indicada.
        const destinatarioId =
            // Compõe a operação com a expressão inteiroPositivo(.
            inteiroPositivo(
                // Compõe a operação com a expressão req.body.destinatario_id.
                req.body.destinatario_id
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Testa a condição antes de executar a ação ou o bloco indicado.
        if (!destinatarioId) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Conta destinatária inválida."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Testa a condição antes de executar a ação ou o bloco indicado.
        if (destinatarioId === meuId) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Você não pode conversar com a própria conta."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicializa conexao com o valor ou expressão indicada.
        let conexao;

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Compõe a operação com a expressão conexao =.
            conexao =
                // Reserva uma conexão do pool para executar as etapas da transação.
                await db.getConnection();

            // Inicia a transação que agrupa as alterações desta operação.
            await conexao.beginTransaction();

            await bloquearInicioEntreContas(conexao, meuId, destinatarioId);

            // Compõe a operação com a expressão const [destinatarios] =.
            const [destinatarios] =
                // Executa a consulta na conexão reservada para a operação.
                await conexao.query(
                    // Linha 1 do SQL. Inicia a consulta dos campos indicados.
                    // Linha 2 do SQL. Compõe a consulta SQL com u.id,.
                    // Linha 3 do SQL. Compõe a consulta SQL com u.nome,.
                    // Linha 4 do SQL. Compõe a consulta SQL com u.sobrenome,.
                    // Linha 5 do SQL. Compõe a consulta SQL com u.tipo,.
                    // Linha 6 do SQL. Compõe a consulta SQL com u.cargo,.
                    // Linha 7 do SQL. Compõe a consulta SQL com u.foto_perfil,.
                    // Linha 8 do SQL. Compõe a consulta SQL com emp.nome_empresa.
                    // Linha 9 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 10 do SQL. Define a tabela ou subconsulta de origem dos dados.
                    // Linha 11 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 12 do SQL. Acrescenta dados relacionados quando existem, preservando o registro principal.
                    // Linha 13 do SQL. Define a correspondência entre os registros relacionados.
                    // Linha 14 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 15 do SQL. Inicia as condições que restringem os registros.
                    // Linha 16 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 17 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 18 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 19 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 20 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 21 do SQL. Limita a quantidade de registros retornados.
                    // Linha 22 do SQL. Mantém os registros selecionados bloqueados para atualização até o fim da transação.
                    `SELECT
                        u.id,
                        u.nome,
                        u.sobrenome,
                        u.tipo,
                        u.cargo,
                        u.foto_perfil,
                        emp.nome_empresa

                     FROM usuarios u

                     LEFT JOIN empresas emp
                       ON emp.usuario_id = u.id

                     WHERE u.id = ?
                       AND u.deleted_at IS NULL
                       AND u.status = 'ativo'
                       AND u.tipo <> 'admin'
                       AND COALESCE(u.cargo, '') <> 'admin'

                     LIMIT 1
                     FOR UPDATE`,
                    // Compõe a operação com a expressão [destinatarioId].
                    [destinatarioId]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Testa a condição antes de executar a ação ou o bloco indicado.
            if (
                // Compõe a operação com a expressão destinatarios.length === 0.
                destinatarios.length === 0
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Desfaz as alterações ainda não confirmadas da transação.
                await conexao.rollback();

                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro:
                        // Fornece o texto literal usado nesta operação.
                        "Conta não encontrada ou indisponível."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define destinatario com o valor ou expressão indicada.
            const destinatario =
                // Compõe a operação com a expressão destinatarios[0];.
                destinatarios[0];

            // Inicializa conversa com o valor ou expressão indicada.
            let conversa =
                // Aguarda a conclusão da operação assíncrona indicada.
                await buscarConversaEntre(
                    // Usa o valor de conexao na expressão em andamento.
                    conexao,
                    // Usa o valor de meuId na expressão em andamento.
                    meuId,
                    // Usa o valor de destinatarioId na expressão em andamento.
                    destinatarioId,
                    // Usa o valor de true na expressão em andamento.
                    true
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Inicializa conversaId com o valor ou expressão indicada.
            let conversaId;
            // Inicializa conversaCriada com o valor ou expressão indicada.
            let conversaCriada = false;

            // Testa a condição antes de executar a ação ou o bloco indicado.
            if (conversa) {
                // Compõe a operação com a expressão conversaId =.
                conversaId =
                    // Compõe a operação com a expressão Number(conversa.id);.
                    Number(conversa.id);

                // Aguarda a conclusão da operação assíncrona indicada.
                await mostrarConversasDoUsuario(
                    // Usa o valor de conexao na expressão em andamento.
                    conexao,
                    // Usa o valor de meuId na expressão em andamento.
                    meuId,
                    // Usa o valor de destinatarioId na expressão em andamento.
                    destinatarioId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Executa a consulta na conexão reservada para a operação.
                await conexao.query(
                    // Linha 1 do SQL. Inicia a atualização dos registros indicados.
                    // Linha 2 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 3 do SQL. Inicia as atribuições dos valores atualizados.
                    // Linha 4 do SQL. Compõe a consulta SQL com excluido_para_todos = 0.
                    // Linha 5 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 6 do SQL. Inicia as condições que restringem os registros.
                    `UPDATE mensagens

                     SET status = 'aberta',
                         excluido_para_todos = 0

                     WHERE id = ?`,
                    // Compõe a operação com a expressão [conversaId].
                    [conversaId]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Executa o caminho alternativo da condição anterior.
            } else {
                // Define menorId com o valor ou expressão indicada.
                const menorId = Math.min(
                    // Usa o valor de meuId na expressão em andamento.
                    meuId,
                    // Usa o valor de destinatarioId na expressão em andamento.
                    destinatarioId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Define maiorId com o valor ou expressão indicada.
                const maiorId = Math.max(
                    // Usa o valor de meuId na expressão em andamento.
                    meuId,
                    // Usa o valor de destinatarioId na expressão em andamento.
                    destinatarioId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Compõe a operação com a expressão const [novaConversa] =.
                const [novaConversa] =
                    // Executa a consulta na conexão reservada para a operação.
                    await conexao.query(
                        // Linha 1 do SQL. Inicia a inclusão de um registro, ignorando duplicações quando IGNORE está presente.
                        // Linha 2 do SQL. Compõe a consulta SQL com participante_1_id,.
                        // Linha 3 do SQL. Compõe a consulta SQL com participante_2_id,.
                        // Linha 4 do SQL. Compõe a consulta SQL com veiculo_id,.
                        // Linha 5 do SQL. Compõe a consulta SQL com participante_menor_id,.
                        // Linha 6 do SQL. Compõe a consulta SQL com participante_maior_id,.
                        // Linha 7 do SQL. Compõe a consulta SQL com veiculo_chave,.
                        // Linha 8 do SQL. Compõe a consulta SQL com ultima_mensagem,.
                        // Linha 9 do SQL. Compõe a consulta SQL com total_mensagens,.
                        // Linha 10 do SQL. Compõe a consulta SQL com status,.
                        // Linha 11 do SQL. Compõe a consulta SQL com criado_em,.
                        // Linha 12 do SQL. Compõe a consulta SQL com ultimo_envio,.
                        // Linha 13 do SQL. Compõe a consulta SQL com excluido_para_todos,.
                        // Linha 14 do SQL. Compõe a consulta SQL com excluido_para_usuario_id.
                        // Linha 15 do SQL. Compõe a consulta SQL com ).
                        // Linha 16 do SQL. Inicia os valores do registro que será inserido.
                        // Linha 17 do SQL. Reserva uma posição para o valor fornecido separadamente na lista de parâmetros.
                        // Linha 18 do SQL. Reserva uma posição para o valor fornecido separadamente na lista de parâmetros.
                        // Linha 19 do SQL. Compõe a consulta SQL com NULL,.
                        // Linha 20 do SQL. Reserva uma posição para o valor fornecido separadamente na lista de parâmetros.
                        // Linha 21 do SQL. Reserva uma posição para o valor fornecido separadamente na lista de parâmetros.
                        // Linha 22 do SQL. Compõe a consulta SQL com 0,.
                        // Linha 23 do SQL. Compõe a consulta SQL com NULL,.
                        // Linha 24 do SQL. Compõe a consulta SQL com 0,.
                        // Linha 25 do SQL. Compõe a consulta SQL com 'aberta',.
                        // Linha 26 do SQL. Compõe a consulta SQL com NOW(),.
                        // Linha 27 do SQL. Compõe a consulta SQL com NULL,.
                        // Linha 28 do SQL. Compõe a consulta SQL com 0,.
                        // Linha 29 do SQL. Compõe a consulta SQL com NULL.
                        // Linha 30 do SQL. Compõe a consulta SQL com )`,.
                        `INSERT INTO mensagens (
                            participante_1_id,
                            participante_2_id,
                            veiculo_id,
                            participante_menor_id,
                            participante_maior_id,
                            veiculo_chave,
                            ultima_mensagem,
                            total_mensagens,
                            status,
                            criado_em,
                            ultimo_envio,
                            excluido_para_todos,
                            excluido_para_usuario_id
                         )
                         VALUES (
                            ?,
                            ?,
                            NULL,
                            ?,
                            ?,
                            0,
                            NULL,
                            0,
                            'aberta',
                            NOW(),
                            NULL,
                            0,
                            NULL
                         )`,
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        [
                            // Usa o valor de meuId na expressão em andamento.
                            meuId,
                            // Usa o valor de destinatarioId na expressão em andamento.
                            destinatarioId,
                            // Usa o valor de menorId na expressão em andamento.
                            menorId,
                            // Usa o valor de maiorId na expressão em andamento.
                            maiorId
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        ]
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Compõe a operação com a expressão conversaId =.
                conversaId =
                    // Compõe a operação com a expressão Number(.
                    Number(
                        // Compõe a operação com a expressão novaConversa.insertId.
                        novaConversa.insertId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Compõe a operação com a expressão conversaCriada = true;.
                conversaCriada = true;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Confirma em conjunto as alterações da transação.
            await conexao.commit();

            // Define nome com o valor ou expressão indicada.
            const nome =
                // Compõe a operação com a expressão destinatario.tipo === "empresa".
                destinatario.tipo === "empresa"
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? (
                        // Compõe a operação com a expressão destinatario.nome_empresa ||.
                        destinatario.nome_empresa ||
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        [
                            // Compõe a operação com a expressão destinatario.nome,.
                            destinatario.nome,
                            // Compõe a operação com a expressão destinatario.sobrenome.
                            destinatario.sobrenome
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        ]
                            // Mantém os itens que atendem à condição indicada.
                            .filter(Boolean)
                            // Continua a expressão com o método ou propriedade indicado.
                            .join(" ")
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                    // Seleciona o resultado alternativo da condição.
                    : [
                        // Compõe a operação com a expressão destinatario.nome,.
                        destinatario.nome,
                        // Compõe a operação com a expressão destinatario.sobrenome.
                        destinatario.sobrenome
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ]
                        // Mantém os itens que atendem à condição indicada.
                        .filter(Boolean)
                        // Continua a expressão com o método ou propriedade indicado.
                        .join(" ");

            // Compõe a operação com a expressão emitirParaUsuarios(.
            emitirParaUsuarios(
                // Usa o valor de req na expressão em andamento.
                req,
                // Compõe a operação com a expressão [meuId],.
                [meuId],
                // Fornece o texto literal usado nesta operação.
                "privado:conversa_atualizada",
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {
                    // Define a propriedade conversa_id com o valor indicado.
                    conversa_id:
                        // Usa o valor de conversaId na expressão em andamento.
                        conversaId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Retorna o resultado indicado e encerra esta execução da função.
            return res
                // Continua a expressão com o método ou propriedade indicado.
                .status(
                    // Compõe a operação com a expressão conversaCriada ? 201 : 200.
                    conversaCriada ? 201 : 200
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
                // Continua a expressão com o método ou propriedade indicado.
                .json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: true,
                    // Define a propriedade conversa_id com o valor indicado.
                    conversa_id:
                        // Usa o valor de conversaId na expressão em andamento.
                        conversaId,
                    // Define a propriedade conversa_criada com o valor indicado.
                    conversa_criada:
                        // Usa o valor de conversaCriada na expressão em andamento.
                        conversaCriada,

                    // Define a propriedade destinatario com o valor indicado.
                    destinatario: {
                        // Define a propriedade id com o valor indicado.
                        id:
                            // Usa o valor de destinatarioId na expressão em andamento.
                            destinatarioId,
                        // Define a propriedade nome com o valor indicado.
                        nome:
                            // Compõe a operação com a expressão nome || "Usuário",.
                            nome || "Usuário",
                        // Define a propriedade tipo com o valor indicado.
                        tipo:
                            // Compõe a operação com a expressão destinatario.tipo,.
                            destinatario.tipo,
                        // Define a propriedade foto_perfil com o valor indicado.
                        foto_perfil:
                            // Compõe a operação com a expressão destinatario.foto_perfil.
                            destinatario.foto_perfil
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    },

                    // Define a propriedade mensagem com o valor indicado.
                    mensagem:
                        // Usa o valor de conversaCriada na expressão em andamento.
                        conversaCriada
                            // Seleciona este resultado quando a condição é verdadeira.
                            ? "Conversa iniciada."
                            // Seleciona o resultado alternativo da condição.
                            : "Conversa existente aberta."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
        // Trata a falha ocorrida na operação anterior.
        } catch (erro) {
            // Testa a condição antes de executar a ação ou o bloco indicado.
            if (conexao) {
                // Inicia a operação cujas falhas serão tratadas no catch.
                try {
                    // Desfaz as alterações ainda não confirmadas da transação.
                    await conexao.rollback();
                // Trata a falha ocorrida na operação anterior.
                } catch {}
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao iniciar conversa:",
                // Compõe a operação com a expressão erro.sqlMessage || erro.
                erro.sqlMessage || erro
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Erro ao iniciar a conversa."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Executa a finalização após sucesso, falha ou retorno antecipado.
        } finally {
            // Devolve a conexão ao pool após o processamento.
            conexao?.release();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================================
// CARREGAR MENSAGENS
// GET /api/conversas/:id/mensagens
// ==========================================================

// Registra uma rota HTTP GET para consultar os dados indicados.
router.get(
    // Fornece o texto literal usado nesta operação.
    "/:id/mensagens",
    // Exige a verificação do middleware de autenticação antes do controlador.
    authUser,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define conversaId com o valor ou expressão indicada.
        const conversaId =
            // Compõe a operação com a expressão inteiroPositivo(.
            inteiroPositivo(
                // Compõe a operação com a expressão req.params.id.
                req.params.id
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define meuId com o valor ou expressão indicada.
        const meuId =
            // Compõe a operação com a expressão Number(req.usuario.id);.
            Number(req.usuario.id);

        // Testa a condição antes de executar a ação ou o bloco indicado.
        if (!conversaId) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "ID da conversa inválido."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Compõe a operação com a expressão const [participacao] =.
            const [participacao] =
                // Executa a consulta no pool de conexões do banco.
                await db.query(
                    // Linha 1 do SQL. Inicia a consulta dos campos indicados.
                    // Linha 2 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 3 do SQL. Define a tabela ou subconsulta de origem dos dados.
                    // Linha 4 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 5 do SQL. Inicia as condições que restringem os registros.
                    // Linha 6 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 7 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 8 do SQL. Compõe a consulta SQL com participante_1_id = ?.
                    // Linha 9 do SQL. Acrescenta uma alternativa à condição de seleção.
                    // Linha 10 do SQL. Compõe a consulta SQL com ).
                    // Linha 11 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 12 do SQL. Limita a quantidade de registros retornados.
                    `SELECT id

                     FROM mensagens

                     WHERE id = ?

                       AND (
                            participante_1_id = ?
                            OR participante_2_id = ?
                       )

                     LIMIT 1`,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    [
                        // Usa o valor de conversaId na expressão em andamento.
                        conversaId,
                        // Usa o valor de meuId na expressão em andamento.
                        meuId,
                        // Usa o valor de meuId na expressão em andamento.
                        meuId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Testa a condição antes de executar a ação ou o bloco indicado.
            if (
                // Compõe a operação com a expressão participacao.length === 0.
                participacao.length === 0
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro:
                        // Fornece o texto literal usado nesta operação.
                        "Conversa não encontrada ou sem permissão."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão const [mensagens] =.
            const [mensagens] =
                // Executa a consulta no pool de conexões do banco.
                await db.query(
                    // Linha 1 do SQL. Inicia a consulta dos campos indicados.
                    // Linha 2 do SQL. Compõe a consulta SQL com mc.id,.
                    // Linha 3 do SQL. Compõe a consulta SQL com mc.conversa_id,.
                    // Linha 4 do SQL. Compõe a consulta SQL com mc.texto,.
                    // Linha 5 do SQL. Compõe a consulta SQL com mc.criado_em,.
                    // Linha 6 do SQL. Compõe a consulta SQL com mc.lida_em,.
                    // Linha 7 do SQL. Compõe a consulta SQL com mc.remetente_id,.
                    // Linha 8 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 9 do SQL. Compõe a consulta SQL com (.
                    // Linha 10 do SQL. Compõe a consulta SQL com mc.remetente_id = ?.
                    // Linha 11 do SQL. Compõe a consulta SQL com ) AS enviada_por_mim.
                    // Linha 12 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 13 do SQL. Define a tabela ou subconsulta de origem dos dados.
                    // Linha 14 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 15 do SQL. Acrescenta dados relacionados quando existem, preservando o registro principal.
                    // Linha 16 do SQL. Define a correspondência entre os registros relacionados.
                    // Linha 17 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 18 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 19 do SQL. Inicia as condições que restringem os registros.
                    // Linha 20 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 21 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 22 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 23 do SQL. Compõe a consulta SQL com NOW() - INTERVAL 10 DAY.
                    // Linha 24 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 25 do SQL. Inicia os critérios de ordenação dos resultados.
                    // Linha 26 do SQL. Compõe a consulta SQL com mc.criado_em ASC,.
                    // Linha 27 do SQL. Compõe a consulta SQL com mc.id ASC`,.
                    `SELECT
                        mc.id,
                        mc.conversa_id,
                        mc.texto,
                        mc.criado_em,
                        mc.lida_em,
                        mc.remetente_id,

                        (
                            mc.remetente_id = ?
                        ) AS enviada_por_mim

                     FROM mensagens_conversa mc

                     LEFT JOIN mensagens_exclusoes me
                       ON me.mensagem_id = mc.id
                      AND me.usuario_id = ?

                     WHERE mc.conversa_id = ?
                       AND mc.excluida_para_todos = 0
                       AND me.mensagem_id IS NULL
                       AND mc.criado_em >=
                           NOW() - INTERVAL 10 DAY

                     ORDER BY
                        mc.criado_em ASC,
                        mc.id ASC`,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    [
                        // Usa o valor de meuId na expressão em andamento.
                        meuId,
                        // Usa o valor de meuId na expressão em andamento.
                        meuId,
                        // Usa o valor de conversaId na expressão em andamento.
                        conversaId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Usa o valor de mensagens na expressão em andamento.
                mensagens
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida na operação anterior.
        } catch (erro) {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao carregar mensagens:",
                // Compõe a operação com a expressão erro.sqlMessage || erro.
                erro.sqlMessage || erro
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Erro ao carregar mensagens."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================================
// RESUMO DE NÃO LIDAS
// GET /api/conversas/nao-lidas/resumo
// ==========================================================

// Registra uma rota HTTP GET para consultar os dados indicados.
router.get(
    // Fornece o texto literal usado nesta operação.
    "/nao-lidas/resumo",
    // Exige a verificação do middleware de autenticação antes do controlador.
    authUser,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define meuId com o valor ou expressão indicada.
        const meuId =
            // Compõe a operação com a expressão Number(req.usuario.id);.
            Number(req.usuario.id);

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Compõe a operação com a expressão const [resultados] =.
            const [resultados] =
                // Executa a consulta no pool de conexões do banco.
                await db.query(
                    // Linha 1 do SQL. Inicia a consulta dos campos indicados.
                    // Linha 2 do SQL. Compõe a consulta SQL com c.id AS conversa_id,.
                    // Linha 3 do SQL. Compõe a consulta SQL com COUNT(mc.id) AS total_nao_lidas.
                    // Linha 4 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 5 do SQL. Define a tabela ou subconsulta de origem dos dados.
                    // Linha 6 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 7 do SQL. Compõe a consulta SQL com JOIN mensagens_conversa mc.
                    // Linha 8 do SQL. Define a correspondência entre os registros relacionados.
                    // Linha 9 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 10 do SQL. Acrescenta dados relacionados quando existem, preservando o registro principal.
                    // Linha 11 do SQL. Define a correspondência entre os registros relacionados.
                    // Linha 12 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 13 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 14 do SQL. Inicia as condições que restringem os registros.
                    // Linha 15 do SQL. Compõe a consulta SQL com c.participante_1_id = ?.
                    // Linha 16 do SQL. Acrescenta uma alternativa à condição de seleção.
                    // Linha 17 do SQL. Compõe a consulta SQL com ).
                    // Linha 18 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 19 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 20 do SQL. Compõe a consulta SQL com c.excluido_para_usuario_id IS NULL.
                    // Linha 21 do SQL. Acrescenta uma alternativa à condição de seleção.
                    // Linha 22 do SQL. Compõe a consulta SQL com ).
                    // Linha 23 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 24 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 25 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 26 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 27 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 28 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 29 do SQL. Compõe a consulta SQL com NOW() - INTERVAL 10 DAY.
                    // Linha 30 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 31 do SQL. Agrupa os registros pelos campos indicados.
                    // Linha 32 do SQL. Inicia os critérios de ordenação dos resultados.
                    `SELECT
                        c.id AS conversa_id,
                        COUNT(mc.id) AS total_nao_lidas

                     FROM mensagens c

                     JOIN mensagens_conversa mc
                       ON mc.conversa_id = c.id

                     LEFT JOIN mensagens_exclusoes me
                       ON me.mensagem_id = mc.id
                      AND me.usuario_id = ?

                     WHERE (
                            c.participante_1_id = ?
                            OR c.participante_2_id = ?
                     )

                     AND (
                            c.excluido_para_usuario_id IS NULL
                            OR c.excluido_para_usuario_id <> ?
                     )

                     AND mc.remetente_id <> ?
                     AND mc.lida_em IS NULL
                     AND mc.excluida_para_todos = 0
                     AND me.mensagem_id IS NULL
                     AND mc.criado_em >=
                         NOW() - INTERVAL 10 DAY

                     GROUP BY c.id
                     ORDER BY c.id DESC`,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    [
                        // Usa o valor de meuId na expressão em andamento.
                        meuId,
                        // Usa o valor de meuId na expressão em andamento.
                        meuId,
                        // Usa o valor de meuId na expressão em andamento.
                        meuId,
                        // Usa o valor de meuId na expressão em andamento.
                        meuId,
                        // Usa o valor de meuId na expressão em andamento.
                        meuId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Define conversas com o valor ou expressão indicada.
            const conversas =
                // Transforma os itens usando a função indicada.
                resultados.map(
                    // Define a função executada nesta operação.
                    (item) => ({
                        // Define a propriedade conversa_id com o valor indicado.
                        conversa_id:
                            // Compõe a operação com a expressão Number(.
                            Number(
                                // Compõe a operação com a expressão item.conversa_id.
                                item.conversa_id
                            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                            ),

                        // Define a propriedade total_nao_lidas com o valor indicado.
                        total_nao_lidas:
                            // Compõe a operação com a expressão Number(.
                            Number(
                                // Compõe a operação com a expressão item.total_nao_lidas.
                                item.total_nao_lidas
                            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                            )
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    })
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Define totalGeral com o valor ou expressão indicada.
            const totalGeral =
                // Compõe a operação com a expressão conversas.reduce(.
                conversas.reduce(
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    (
                        // Usa o valor de total na expressão em andamento.
                        total,
                        // Usa o valor de conversa na expressão em andamento.
                        conversa
                    // Define a função executada nesta operação.
                    ) =>
                        // Compõe a operação com a expressão total +.
                        total +
                        // Compõe a operação com a expressão conversa.total_nao_lidas,.
                        conversa.total_nao_lidas,
                    // Usa o valor de 0 na expressão em andamento.
                    0
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Define a propriedade total_nao_lidas com o valor indicado.
                total_nao_lidas:
                    // Usa o valor de totalGeral na expressão em andamento.
                    totalGeral,
                // Usa o valor de conversas na expressão em andamento.
                conversas
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida na operação anterior.
        } catch (erro) {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao contar mensagens:",
                // Compõe a operação com a expressão erro.sqlMessage || erro.
                erro.sqlMessage || erro
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Erro ao contar mensagens não lidas."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================================
// MARCAR COMO LIDAS
// POST /api/conversas/:id/ler
// ==========================================================

// Registra uma rota HTTP POST para processar a operação indicada.
router.post(
    // Fornece o texto literal usado nesta operação.
    "/:id/ler",
    // Exige a verificação do middleware de autenticação antes do controlador.
    authUser,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define conversaId com o valor ou expressão indicada.
        const conversaId =
            // Compõe a operação com a expressão inteiroPositivo(.
            inteiroPositivo(
                // Compõe a operação com a expressão req.params.id.
                req.params.id
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define meuId com o valor ou expressão indicada.
        const meuId =
            // Compõe a operação com a expressão Number(req.usuario.id);.
            Number(req.usuario.id);

        // Testa a condição antes de executar a ação ou o bloco indicado.
        if (!conversaId) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "ID da conversa inválido."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Compõe a operação com a expressão const [participantes] =.
            const [participantes] =
                // Executa a consulta no pool de conexões do banco.
                await db.query(
                    // Linha 1 do SQL. Inicia a consulta dos campos indicados.
                    // Linha 2 do SQL. Compõe a consulta SQL com participante_1_id,.
                    // Linha 3 do SQL. Compõe a consulta SQL com participante_2_id.
                    // Linha 4 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 5 do SQL. Define a tabela ou subconsulta de origem dos dados.
                    // Linha 6 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 7 do SQL. Inicia as condições que restringem os registros.
                    // Linha 8 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 9 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 10 do SQL. Compõe a consulta SQL com participante_1_id = ?.
                    // Linha 11 do SQL. Acrescenta uma alternativa à condição de seleção.
                    // Linha 12 do SQL. Compõe a consulta SQL com ).
                    // Linha 13 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 14 do SQL. Limita a quantidade de registros retornados.
                    `SELECT
                        participante_1_id,
                        participante_2_id

                     FROM mensagens

                     WHERE id = ?

                       AND (
                            participante_1_id = ?
                            OR participante_2_id = ?
                       )

                     LIMIT 1`,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    [
                        // Usa o valor de conversaId na expressão em andamento.
                        conversaId,
                        // Usa o valor de meuId na expressão em andamento.
                        meuId,
                        // Usa o valor de meuId na expressão em andamento.
                        meuId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Testa a condição antes de executar a ação ou o bloco indicado.
            if (
                // Compõe a operação com a expressão participantes.length === 0.
                participantes.length === 0
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro:
                        // Fornece o texto literal usado nesta operação.
                        "Conversa não encontrada."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão const [resultado] =.
            const [resultado] =
                // Executa a consulta no pool de conexões do banco.
                await db.query(
                    // Linha 1 do SQL. Inicia a atualização dos registros indicados.
                    // Linha 2 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 3 do SQL. Inicia as atribuições dos valores atualizados.
                    // Linha 4 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 5 do SQL. Inicia as condições que restringem os registros.
                    // Linha 6 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 7 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 8 do SQL. Exige também a condição indicada neste trecho.
                    `UPDATE mensagens_conversa

                     SET lida_em = NOW()

                     WHERE conversa_id = ?
                       AND remetente_id <> ?
                       AND lida_em IS NULL
                       AND excluida_para_todos = 0`,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    [
                        // Usa o valor de conversaId na expressão em andamento.
                        conversaId,
                        // Usa o valor de meuId na expressão em andamento.
                        meuId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Testa a condição antes de executar a ação ou o bloco indicado.
            if (
                // Compõe a operação com a expressão resultado.affectedRows > 0.
                resultado.affectedRows > 0
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Compõe a operação com a expressão emitirParaUsuarios(.
                emitirParaUsuarios(
                    // Usa o valor de req na expressão em andamento.
                    req,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    [
                        // Compõe a operação com a expressão participantes[0].
                        participantes[0]
                            // Continua a expressão com o método ou propriedade indicado.
                            .participante_1_id,

                        // Compõe a operação com a expressão participantes[0].
                        participantes[0]
                            // Continua a expressão com o método ou propriedade indicado.
                            .participante_2_id
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ],
                    // Fornece o texto literal usado nesta operação.
                    "privado:mensagens_lidas",
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    {
                        // Define a propriedade conversa_id com o valor indicado.
                        conversa_id:
                            // Usa o valor de conversaId na expressão em andamento.
                            conversaId,
                        // Define a propriedade usuario_id com o valor indicado.
                        usuario_id:
                            // Usa o valor de meuId na expressão em andamento.
                            meuId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Define a propriedade mensagens_marcadas com o valor indicado.
                mensagens_marcadas:
                    // Compõe a operação com a expressão Number(.
                    Number(
                        // Compõe a operação com a expressão resultado.affectedRows.
                        resultado.affectedRows
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida na operação anterior.
        } catch (erro) {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao marcar como lidas:",
                // Compõe a operação com a expressão erro.sqlMessage || erro.
                erro.sqlMessage || erro
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Erro ao marcar mensagens como lidas."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================================
// INICIAR CONVERSA SOBRE VEÍCULO
// POST /api/conversas/iniciar
// ==========================================================

// Registra uma rota HTTP POST para processar a operação indicada.
router.post(
    // Fornece o texto literal usado nesta operação.
    "/iniciar",
    // Exige a verificação do middleware de autenticação antes do controlador.
    authUser,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define meuId com o valor ou expressão indicada.
        const meuId =
            // Compõe a operação com a expressão Number(req.usuario.id);.
            Number(req.usuario.id);

        // Define veiculoId com o valor ou expressão indicada.
        const veiculoId =
            // Compõe a operação com a expressão inteiroPositivo(.
            inteiroPositivo(
                // Compõe a operação com a expressão req.body.veiculo_id.
                req.body.veiculo_id
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define texto com o valor ou expressão indicada.
        const texto =
            // Compõe a operação com a expressão prepararTexto(.
            prepararTexto(
                // Compõe a operação com a expressão req.body.texto.
                req.body.texto
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Testa a condição antes de executar a ação ou o bloco indicado.
        if (!veiculoId || !texto) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Veículo ou mensagem inválida."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Testa a condição antes de executar a ação ou o bloco indicado.
        if (
            // Compõe a operação com a expressão texto.length >.
            texto.length >
            // Usa o valor de LIMITE_MENSAGEM na expressão em andamento.
            LIMITE_MENSAGEM
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Compõe a operação com a expressão `A mensagem pode ter no máximo ${LIMITE_MENSAGEM} caracteres.`.
                    `A mensagem pode ter no máximo ${LIMITE_MENSAGEM} caracteres.`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicializa conexao com o valor ou expressão indicada.
        let conexao;

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Compõe a operação com a expressão conexao =.
            conexao =
                // Reserva uma conexão do pool para executar as etapas da transação.
                await db.getConnection();

            // Inicia a transação que agrupa as alterações desta operação.
            await conexao.beginTransaction();

            // Compõe a operação com a expressão const [veiculos] =.
            const [veiculos] =
                // Executa a consulta na conexão reservada para a operação.
                await conexao.query(
                    // Linha 1 do SQL. Inicia a consulta dos campos indicados.
                    // Linha 2 do SQL. Compõe a consulta SQL com id,.
                    // Linha 3 do SQL. Compõe a consulta SQL com usuario_id.
                    // Linha 4 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 5 do SQL. Define a tabela ou subconsulta de origem dos dados.
                    // Linha 6 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 7 do SQL. Inicia as condições que restringem os registros.
                    // Linha 8 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 9 do SQL. Limita a quantidade de registros retornados.
                    // Linha 10 do SQL. Mantém os registros selecionados bloqueados para atualização até o fim da transação.
                    `SELECT
                        id,
                        usuario_id

                     FROM veiculos

                     WHERE id = ?

                     LIMIT 1
                     FOR UPDATE`,
                    // Compõe a operação com a expressão [veiculoId].
                    [veiculoId]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Testa a condição antes de executar a ação ou o bloco indicado.
            if (
                // Compõe a operação com a expressão veiculos.length === 0.
                veiculos.length === 0
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Desfaz as alterações ainda não confirmadas da transação.
                await conexao.rollback();

                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro:
                        // Fornece o texto literal usado nesta operação.
                        "Veículo não encontrado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define anuncianteId com o valor ou expressão indicada.
            const anuncianteId =
                // Compõe a operação com a expressão Number(.
                Number(
                    // Compõe a operação com a expressão veiculos[0].usuario_id.
                    veiculos[0].usuario_id
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Testa a condição antes de executar a ação ou o bloco indicado.
            if (anuncianteId === meuId) {
                // Desfaz as alterações ainda não confirmadas da transação.
                await conexao.rollback();

                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(400).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro:
                        // Fornece o texto literal usado nesta operação.
                        "Você não pode enviar mensagem para o próprio anúncio."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            await bloquearInicioEntreContas(conexao, meuId, anuncianteId);

            // Inicializa conversa com o valor ou expressão indicada.
            let conversa =
                // Aguarda a conclusão da operação assíncrona indicada.
                await buscarConversaEntre(
                    // Usa o valor de conexao na expressão em andamento.
                    conexao,
                    // Usa o valor de meuId na expressão em andamento.
                    meuId,
                    // Usa o valor de anuncianteId na expressão em andamento.
                    anuncianteId,
                    // Usa o valor de true na expressão em andamento.
                    true
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Inicializa conversaId com o valor ou expressão indicada.
            let conversaId;
            // Inicializa conversaCriada com o valor ou expressão indicada.
            let conversaCriada = false;

            // Testa a condição antes de executar a ação ou o bloco indicado.
            if (conversa) {
                // Compõe a operação com a expressão conversaId =.
                conversaId =
                    // Compõe a operação com a expressão Number(conversa.id);.
                    Number(conversa.id);
            // Executa o caminho alternativo da condição anterior.
            } else {
                // Define menorId com o valor ou expressão indicada.
                const menorId =
                    // Compõe a operação com a expressão Math.min(.
                    Math.min(
                        // Usa o valor de meuId na expressão em andamento.
                        meuId,
                        // Usa o valor de anuncianteId na expressão em andamento.
                        anuncianteId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Define maiorId com o valor ou expressão indicada.
                const maiorId =
                    // Compõe a operação com a expressão Math.max(.
                    Math.max(
                        // Usa o valor de meuId na expressão em andamento.
                        meuId,
                        // Usa o valor de anuncianteId na expressão em andamento.
                        anuncianteId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Compõe a operação com a expressão const [novaConversa] =.
                const [novaConversa] =
                    // Executa a consulta na conexão reservada para a operação.
                    await conexao.query(
                        // Linha 1 do SQL. Inicia a inclusão de um registro, ignorando duplicações quando IGNORE está presente.
                        // Linha 2 do SQL. Compõe a consulta SQL com participante_1_id,.
                        // Linha 3 do SQL. Compõe a consulta SQL com participante_2_id,.
                        // Linha 4 do SQL. Compõe a consulta SQL com veiculo_id,.
                        // Linha 5 do SQL. Compõe a consulta SQL com participante_menor_id,.
                        // Linha 6 do SQL. Compõe a consulta SQL com participante_maior_id,.
                        // Linha 7 do SQL. Compõe a consulta SQL com veiculo_chave,.
                        // Linha 8 do SQL. Compõe a consulta SQL com total_mensagens,.
                        // Linha 9 do SQL. Compõe a consulta SQL com status,.
                        // Linha 10 do SQL. Compõe a consulta SQL com criado_em.
                        // Linha 11 do SQL. Compõe a consulta SQL com ).
                        // Linha 12 do SQL. Inicia os valores do registro que será inserido.
                        // Linha 13 do SQL. Reserva uma posição para o valor fornecido separadamente na lista de parâmetros.
                        // Linha 14 do SQL. Reserva uma posição para o valor fornecido separadamente na lista de parâmetros.
                        // Linha 15 do SQL. Reserva uma posição para o valor fornecido separadamente na lista de parâmetros.
                        // Linha 16 do SQL. Reserva uma posição para o valor fornecido separadamente na lista de parâmetros.
                        // Linha 17 do SQL. Reserva uma posição para o valor fornecido separadamente na lista de parâmetros.
                        // Linha 18 do SQL. Reserva uma posição para o valor fornecido separadamente na lista de parâmetros.
                        // Linha 19 do SQL. Compõe a consulta SQL com 0,.
                        // Linha 20 do SQL. Compõe a consulta SQL com 'aberta',.
                        // Linha 21 do SQL. Compõe a consulta SQL com NOW().
                        // Linha 22 do SQL. Compõe a consulta SQL com )`,.
                        `INSERT INTO mensagens (
                            participante_1_id,
                            participante_2_id,
                            veiculo_id,
                            participante_menor_id,
                            participante_maior_id,
                            veiculo_chave,
                            total_mensagens,
                            status,
                            criado_em
                         )
                         VALUES (
                            ?,
                            ?,
                            ?,
                            ?,
                            ?,
                            ?,
                            0,
                            'aberta',
                            NOW()
                         )`,
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        [
                            // Usa o valor de meuId na expressão em andamento.
                            meuId,
                            // Usa o valor de anuncianteId na expressão em andamento.
                            anuncianteId,
                            // Usa o valor de veiculoId na expressão em andamento.
                            veiculoId,
                            // Usa o valor de menorId na expressão em andamento.
                            menorId,
                            // Usa o valor de maiorId na expressão em andamento.
                            maiorId,
                            // Usa o valor de veiculoId na expressão em andamento.
                            veiculoId
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        ]
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Compõe a operação com a expressão conversaId =.
                conversaId =
                    // Compõe a operação com a expressão Number(.
                    Number(
                        // Compõe a operação com a expressão novaConversa.insertId.
                        novaConversa.insertId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Compõe a operação com a expressão conversaCriada = true;.
                conversaCriada = true;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão const [novaMensagem] =.
            const [novaMensagem] =
                // Executa a consulta na conexão reservada para a operação.
                await conexao.query(
                    // Linha 1 do SQL. Inicia a inclusão de um registro, ignorando duplicações quando IGNORE está presente.
                    // Linha 2 do SQL. Compõe a consulta SQL com conversa_id,.
                    // Linha 3 do SQL. Compõe a consulta SQL com remetente_id,.
                    // Linha 4 do SQL. Compõe a consulta SQL com texto,.
                    // Linha 5 do SQL. Compõe a consulta SQL com criado_em.
                    // Linha 6 do SQL. Compõe a consulta SQL com ).
                    // Linha 7 do SQL. Inicia os valores do registro que será inserido.
                    // Linha 8 do SQL. Reserva uma posição para o valor fornecido separadamente na lista de parâmetros.
                    // Linha 9 do SQL. Reserva uma posição para o valor fornecido separadamente na lista de parâmetros.
                    // Linha 10 do SQL. Reserva uma posição para o valor fornecido separadamente na lista de parâmetros.
                    // Linha 11 do SQL. Compõe a consulta SQL com NOW().
                    // Linha 12 do SQL. Compõe a consulta SQL com )`,.
                    `INSERT INTO mensagens_conversa (
                        conversa_id,
                        remetente_id,
                        texto,
                        criado_em
                     )
                     VALUES (
                        ?,
                        ?,
                        ?,
                        NOW()
                     )`,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    [
                        // Usa o valor de conversaId na expressão em andamento.
                        conversaId,
                        // Usa o valor de meuId na expressão em andamento.
                        meuId,
                        // Usa o valor de texto na expressão em andamento.
                        texto
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Compõe a operação com a expressão const [criadas] =.
            const [criadas] =
                // Executa a consulta na conexão reservada para a operação.
                await conexao.query(
                    // Linha 1 do SQL. Inicia a consulta dos campos indicados.
                    // Linha 2 do SQL. Compõe a consulta SQL com id,.
                    // Linha 3 do SQL. Compõe a consulta SQL com conversa_id,.
                    // Linha 4 do SQL. Compõe a consulta SQL com remetente_id,.
                    // Linha 5 do SQL. Compõe a consulta SQL com texto,.
                    // Linha 6 do SQL. Compõe a consulta SQL com criado_em,.
                    // Linha 7 do SQL. Compõe a consulta SQL com lida_em.
                    // Linha 8 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 9 do SQL. Define a tabela ou subconsulta de origem dos dados.
                    // Linha 10 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 11 do SQL. Inicia as condições que restringem os registros.
                    // Linha 12 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 13 do SQL. Limita a quantidade de registros retornados.
                    `SELECT
                        id,
                        conversa_id,
                        remetente_id,
                        texto,
                        criado_em,
                        lida_em

                     FROM mensagens_conversa

                     WHERE id = ?

                     LIMIT 1`,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    [
                        // Compõe a operação com a expressão novaMensagem.insertId.
                        novaMensagem.insertId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Executa a consulta na conexão reservada para a operação.
            await conexao.query(
                // Linha 1 do SQL. Inicia a atualização dos registros indicados.
                // Linha 2 do SQL. Separa visualmente os trechos da consulta.
                // Linha 3 do SQL. Inicia as atribuições dos valores atualizados.
                // Linha 4 do SQL. Compõe a consulta SQL com total_mensagens =.
                // Linha 5 do SQL. Compõe a consulta SQL com total_mensagens + 1,.
                // Linha 6 do SQL. Compõe a consulta SQL com status = 'aberta',.
                // Linha 7 do SQL. Compõe a consulta SQL com ultimo_envio = NOW(),.
                // Linha 8 do SQL. Compõe a consulta SQL com excluido_para_todos = 0.
                // Linha 9 do SQL. Separa visualmente os trechos da consulta.
                // Linha 10 do SQL. Inicia as condições que restringem os registros.
                `UPDATE mensagens

                 SET ultima_mensagem = ?,
                     total_mensagens =
                        total_mensagens + 1,
                     status = 'aberta',
                     ultimo_envio = NOW(),
                     excluido_para_todos = 0

                 WHERE id = ?`,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Compõe a operação com a expressão resumoMensagem(texto),.
                    resumoMensagem(texto),
                    // Usa o valor de conversaId na expressão em andamento.
                    conversaId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Aguarda a conclusão da operação assíncrona indicada.
            await mostrarConversasParaTodos(
                // Usa o valor de conexao na expressão em andamento.
                conexao,
                // Usa o valor de meuId na expressão em andamento.
                meuId,
                // Usa o valor de anuncianteId na expressão em andamento.
                anuncianteId
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Confirma em conjunto as alterações da transação.
            await conexao.commit();

            // Compõe a operação com a expressão emitirParaUsuarios(.
            emitirParaUsuarios(
                // Usa o valor de req na expressão em andamento.
                req,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Usa o valor de meuId na expressão em andamento.
                    meuId,
                    // Usa o valor de anuncianteId na expressão em andamento.
                    anuncianteId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ],
                // Fornece o texto literal usado nesta operação.
                "privado:mensagem",
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {
                    // Define a propriedade conversa_id com o valor indicado.
                    conversa_id:
                        // Usa o valor de conversaId na expressão em andamento.
                        conversaId,
                    // Define a propriedade mensagem com o valor indicado.
                    mensagem:
                        // Compõe a operação com a expressão criadas[0].
                        criadas[0]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Retorna o resultado indicado e encerra esta execução da função.
            return res
                // Continua a expressão com o método ou propriedade indicado.
                .status(
                    // Compõe a operação com a expressão conversaCriada ? 201 : 200.
                    conversaCriada ? 201 : 200
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
                // Continua a expressão com o método ou propriedade indicado.
                .json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: true,
                    // Define a propriedade conversa_id com o valor indicado.
                    conversa_id:
                        // Usa o valor de conversaId na expressão em andamento.
                        conversaId,
                    // Define a propriedade conversa_criada com o valor indicado.
                    conversa_criada:
                        // Usa o valor de conversaCriada na expressão em andamento.
                        conversaCriada,
                    // Define a propriedade mensagem_id com o valor indicado.
                    mensagem_id:
                        // Compõe a operação com a expressão Number(.
                        Number(
                            // Compõe a operação com a expressão novaMensagem.insertId.
                            novaMensagem.insertId
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        ),
                    // Define a propriedade destinatario_id com o valor indicado.
                    destinatario_id:
                        // Usa o valor de anuncianteId na expressão em andamento.
                        anuncianteId,
                    // Define a propriedade mensagem_enviada com o valor indicado.
                    mensagem_enviada:
                        // Usa o valor de true na expressão em andamento.
                        true
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
        // Trata a falha ocorrida na operação anterior.
        } catch (erro) {
            // Testa a condição antes de executar a ação ou o bloco indicado.
            if (conexao) {
                // Inicia a operação cujas falhas serão tratadas no catch.
                try {
                    // Desfaz as alterações ainda não confirmadas da transação.
                    await conexao.rollback();
                // Trata a falha ocorrida na operação anterior.
                } catch {}
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao enviar ao anunciante:",
                // Compõe a operação com a expressão erro.sqlMessage || erro.
                erro.sqlMessage || erro
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Erro ao enviar mensagem ao anunciante."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Executa a finalização após sucesso, falha ou retorno antecipado.
        } finally {
            // Devolve a conexão ao pool após o processamento.
            conexao?.release();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================================
// ENVIAR MENSAGEM
// POST /api/conversas/:id/mensagem
// ==========================================================

// Registra uma rota HTTP POST para processar a operação indicada.
router.post(
    // Fornece o texto literal usado nesta operação.
    "/:id/mensagem",
    // Exige a verificação do middleware de autenticação antes do controlador.
    authUser,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define conversaId com o valor ou expressão indicada.
        const conversaId =
            // Compõe a operação com a expressão inteiroPositivo(.
            inteiroPositivo(
                // Compõe a operação com a expressão req.params.id.
                req.params.id
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define meuId com o valor ou expressão indicada.
        const meuId =
            // Compõe a operação com a expressão Number(req.usuario.id);.
            Number(req.usuario.id);

        // Define texto com o valor ou expressão indicada.
        const texto =
            // Compõe a operação com a expressão prepararTexto(.
            prepararTexto(
                // Compõe a operação com a expressão req.body.texto.
                req.body.texto
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Testa a condição antes de executar a ação ou o bloco indicado.
        if (!conversaId || !texto) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Conversa ou mensagem inválida."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Testa a condição antes de executar a ação ou o bloco indicado.
        if (
            // Compõe a operação com a expressão texto.length >.
            texto.length >
            // Usa o valor de LIMITE_MENSAGEM na expressão em andamento.
            LIMITE_MENSAGEM
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Compõe a operação com a expressão `A mensagem pode ter no máximo ${LIMITE_MENSAGEM} caracteres.`.
                    `A mensagem pode ter no máximo ${LIMITE_MENSAGEM} caracteres.`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicializa conexao com o valor ou expressão indicada.
        let conexao;

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Compõe a operação com a expressão conexao =.
            conexao =
                // Reserva uma conexão do pool para executar as etapas da transação.
                await db.getConnection();

            // Inicia a transação que agrupa as alterações desta operação.
            await conexao.beginTransaction();

            // Compõe a operação com a expressão const [conversas] =.
            const [conversas] =
                // Executa a consulta na conexão reservada para a operação.
                await conexao.query(
                    // Linha 1 do SQL. Inicia a consulta dos campos indicados.
                    // Linha 2 do SQL. Compõe a consulta SQL com id,.
                    // Linha 3 do SQL. Compõe a consulta SQL com status,.
                    // Linha 4 do SQL. Compõe a consulta SQL com participante_1_id,.
                    // Linha 5 do SQL. Compõe a consulta SQL com participante_2_id.
                    // Linha 6 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 7 do SQL. Define a tabela ou subconsulta de origem dos dados.
                    // Linha 8 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 9 do SQL. Inicia as condições que restringem os registros.
                    // Linha 10 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 11 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 12 do SQL. Compõe a consulta SQL com participante_1_id = ?.
                    // Linha 13 do SQL. Acrescenta uma alternativa à condição de seleção.
                    // Linha 14 do SQL. Compõe a consulta SQL com ).
                    // Linha 15 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 16 do SQL. Limita a quantidade de registros retornados.
                    // Linha 17 do SQL. Mantém os registros selecionados bloqueados para atualização até o fim da transação.
                    `SELECT
                        id,
                        status,
                        participante_1_id,
                        participante_2_id

                     FROM mensagens

                     WHERE id = ?

                       AND (
                            participante_1_id = ?
                            OR participante_2_id = ?
                       )

                     LIMIT 1
                     FOR UPDATE`,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    [
                        // Usa o valor de conversaId na expressão em andamento.
                        conversaId,
                        // Usa o valor de meuId na expressão em andamento.
                        meuId,
                        // Usa o valor de meuId na expressão em andamento.
                        meuId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Testa a condição antes de executar a ação ou o bloco indicado.
            if (
                // Compõe a operação com a expressão conversas.length === 0.
                conversas.length === 0
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Desfaz as alterações ainda não confirmadas da transação.
                await conexao.rollback();

                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro:
                        // Fornece o texto literal usado nesta operação.
                        "Conversa não encontrada."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define conversa com o valor ou expressão indicada.
            const conversa =
                // Compõe a operação com a expressão conversas[0];.
                conversas[0];

            // Testa a condição antes de executar a ação ou o bloco indicado.
            if (
                // Compõe a operação com a expressão conversa.status ===.
                conversa.status ===
                // Fornece o texto literal usado nesta operação.
                "bloqueada"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Desfaz as alterações ainda não confirmadas da transação.
                await conexao.rollback();

                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(403).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro:
                        // Fornece o texto literal usado nesta operação.
                        "Esta conversa está bloqueada."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define participante1Id com o valor ou expressão indicada.
            const participante1Id =
                // Compõe a operação com a expressão Number(.
                Number(
                    // Compõe a operação com a expressão conversa.participante_1_id.
                    conversa.participante_1_id
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Define participante2Id com o valor ou expressão indicada.
            const participante2Id =
                // Compõe a operação com a expressão Number(.
                Number(
                    // Compõe a operação com a expressão conversa.participante_2_id.
                    conversa.participante_2_id
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Define outroUsuarioId com o valor ou expressão indicada.
            const outroUsuarioId =
                // Compõe a operação com a expressão participante1Id === meuId.
                participante1Id === meuId
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? participante2Id
                    // Seleciona o resultado alternativo da condição.
                    : participante1Id;

            // Compõe a operação com a expressão const [novaMensagem] =.
            const [novaMensagem] =
                // Executa a consulta na conexão reservada para a operação.
                await conexao.query(
                    // Linha 1 do SQL. Inicia a inclusão de um registro, ignorando duplicações quando IGNORE está presente.
                    // Linha 2 do SQL. Compõe a consulta SQL com conversa_id,.
                    // Linha 3 do SQL. Compõe a consulta SQL com remetente_id,.
                    // Linha 4 do SQL. Compõe a consulta SQL com texto,.
                    // Linha 5 do SQL. Compõe a consulta SQL com criado_em.
                    // Linha 6 do SQL. Compõe a consulta SQL com ).
                    // Linha 7 do SQL. Inicia os valores do registro que será inserido.
                    // Linha 8 do SQL. Reserva uma posição para o valor fornecido separadamente na lista de parâmetros.
                    // Linha 9 do SQL. Reserva uma posição para o valor fornecido separadamente na lista de parâmetros.
                    // Linha 10 do SQL. Reserva uma posição para o valor fornecido separadamente na lista de parâmetros.
                    // Linha 11 do SQL. Compõe a consulta SQL com NOW().
                    // Linha 12 do SQL. Compõe a consulta SQL com )`,.
                    `INSERT INTO mensagens_conversa (
                        conversa_id,
                        remetente_id,
                        texto,
                        criado_em
                     )
                     VALUES (
                        ?,
                        ?,
                        ?,
                        NOW()
                     )`,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    [
                        // Usa o valor de conversaId na expressão em andamento.
                        conversaId,
                        // Usa o valor de meuId na expressão em andamento.
                        meuId,
                        // Usa o valor de texto na expressão em andamento.
                        texto
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Compõe a operação com a expressão const [criadas] =.
            const [criadas] =
                // Executa a consulta na conexão reservada para a operação.
                await conexao.query(
                    // Linha 1 do SQL. Inicia a consulta dos campos indicados.
                    // Linha 2 do SQL. Compõe a consulta SQL com id,.
                    // Linha 3 do SQL. Compõe a consulta SQL com conversa_id,.
                    // Linha 4 do SQL. Compõe a consulta SQL com remetente_id,.
                    // Linha 5 do SQL. Compõe a consulta SQL com texto,.
                    // Linha 6 do SQL. Compõe a consulta SQL com criado_em,.
                    // Linha 7 do SQL. Compõe a consulta SQL com lida_em.
                    // Linha 8 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 9 do SQL. Define a tabela ou subconsulta de origem dos dados.
                    // Linha 10 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 11 do SQL. Inicia as condições que restringem os registros.
                    // Linha 12 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 13 do SQL. Limita a quantidade de registros retornados.
                    `SELECT
                        id,
                        conversa_id,
                        remetente_id,
                        texto,
                        criado_em,
                        lida_em

                     FROM mensagens_conversa

                     WHERE id = ?

                     LIMIT 1`,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    [
                        // Compõe a operação com a expressão novaMensagem.insertId.
                        novaMensagem.insertId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Executa a consulta na conexão reservada para a operação.
            await conexao.query(
                // Linha 1 do SQL. Inicia a atualização dos registros indicados.
                // Linha 2 do SQL. Separa visualmente os trechos da consulta.
                // Linha 3 do SQL. Inicia as atribuições dos valores atualizados.
                // Linha 4 do SQL. Compõe a consulta SQL com total_mensagens =.
                // Linha 5 do SQL. Compõe a consulta SQL com total_mensagens + 1,.
                // Linha 6 do SQL. Compõe a consulta SQL com status = 'aberta',.
                // Linha 7 do SQL. Compõe a consulta SQL com ultimo_envio = NOW(),.
                // Linha 8 do SQL. Compõe a consulta SQL com excluido_para_todos = 0.
                // Linha 9 do SQL. Separa visualmente os trechos da consulta.
                // Linha 10 do SQL. Inicia as condições que restringem os registros.
                `UPDATE mensagens

                 SET ultima_mensagem = ?,
                     total_mensagens =
                        total_mensagens + 1,
                     status = 'aberta',
                     ultimo_envio = NOW(),
                     excluido_para_todos = 0

                 WHERE id = ?`,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Compõe a operação com a expressão resumoMensagem(texto),.
                    resumoMensagem(texto),
                    // Usa o valor de conversaId na expressão em andamento.
                    conversaId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Aguarda a conclusão da operação assíncrona indicada.
            await mostrarConversasParaTodos(
                // Usa o valor de conexao na expressão em andamento.
                conexao,
                // Usa o valor de meuId na expressão em andamento.
                meuId,
                // Usa o valor de outroUsuarioId na expressão em andamento.
                outroUsuarioId
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Confirma em conjunto as alterações da transação.
            await conexao.commit();

            // Compõe a operação com a expressão emitirParaUsuarios(.
            emitirParaUsuarios(
                // Usa o valor de req na expressão em andamento.
                req,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Usa o valor de participante1Id na expressão em andamento.
                    participante1Id,
                    // Usa o valor de participante2Id na expressão em andamento.
                    participante2Id
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ],
                // Fornece o texto literal usado nesta operação.
                "privado:mensagem",
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {
                    // Define a propriedade conversa_id com o valor indicado.
                    conversa_id:
                        // Usa o valor de conversaId na expressão em andamento.
                        conversaId,
                    // Define a propriedade mensagem com o valor indicado.
                    mensagem:
                        // Compõe a operação com a expressão criadas[0].
                        criadas[0]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(201).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Mensagem enviada com sucesso!",

                // Define a propriedade dados com o valor indicado.
                dados: {
                    // Continua a expressão com o método ou propriedade indicado.
                    ...criadas[0],
                    // Define a propriedade enviada_por_mim com o valor indicado.
                    enviada_por_mim:
                        // Usa o valor de true na expressão em andamento.
                        true
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida na operação anterior.
        } catch (erro) {
            // Testa a condição antes de executar a ação ou o bloco indicado.
            if (conexao) {
                // Inicia a operação cujas falhas serão tratadas no catch.
                try {
                    // Desfaz as alterações ainda não confirmadas da transação.
                    await conexao.rollback();
                // Trata a falha ocorrida na operação anterior.
                } catch {}
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao enviar mensagem:",
                // Compõe a operação com a expressão erro.sqlMessage || erro.
                erro.sqlMessage || erro
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Erro interno ao enviar mensagem."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Executa a finalização após sucesso, falha ou retorno antecipado.
        } finally {
            // Devolve a conexão ao pool após o processamento.
            conexao?.release();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================================
// APAGAR MENSAGEM
// DELETE /api/conversas/mensagem/:id
// ==========================================================

// Registra uma rota HTTP DELETE para processar a remoção indicada.
router.delete(
    // Fornece o texto literal usado nesta operação.
    "/mensagem/:id",
    // Exige a verificação do middleware de autenticação antes do controlador.
    authUser,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define mensagemId com o valor ou expressão indicada.
        const mensagemId =
            // Compõe a operação com a expressão inteiroPositivo(.
            inteiroPositivo(
                // Compõe a operação com a expressão req.params.id.
                req.params.id
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define meuId com o valor ou expressão indicada.
        const meuId =
            // Compõe a operação com a expressão Number(req.usuario.id);.
            Number(req.usuario.id);

        // Define tipo com o valor ou expressão indicada.
        const tipo =
            // Compõe a operação com a expressão req.body.tipo === "para_todos".
            req.body.tipo === "para_todos"
                // Seleciona este resultado quando a condição é verdadeira.
                ? "para_todos"
                // Seleciona o resultado alternativo da condição.
                : "para_mim";

        // Testa a condição antes de executar a ação ou o bloco indicado.
        if (!mensagemId) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "ID da mensagem inválido."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicializa conexao com o valor ou expressão indicada.
        let conexao;

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Compõe a operação com a expressão conexao =.
            conexao =
                // Reserva uma conexão do pool para executar as etapas da transação.
                await db.getConnection();

            // Inicia a transação que agrupa as alterações desta operação.
            await conexao.beginTransaction();

            // Compõe a operação com a expressão const [mensagens] =.
            const [mensagens] =
                // Executa a consulta na conexão reservada para a operação.
                await conexao.query(
                    // Linha 1 do SQL. Inicia a consulta dos campos indicados.
                    // Linha 2 do SQL. Compõe a consulta SQL com mc.id,.
                    // Linha 3 do SQL. Compõe a consulta SQL com mc.conversa_id,.
                    // Linha 4 do SQL. Compõe a consulta SQL com mc.remetente_id,.
                    // Linha 5 do SQL. Compõe a consulta SQL com c.participante_1_id,.
                    // Linha 6 do SQL. Compõe a consulta SQL com c.participante_2_id.
                    // Linha 7 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 8 do SQL. Define a tabela ou subconsulta de origem dos dados.
                    // Linha 9 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 10 do SQL. Compõe a consulta SQL com JOIN mensagens c.
                    // Linha 11 do SQL. Define a correspondência entre os registros relacionados.
                    // Linha 12 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 13 do SQL. Inicia as condições que restringem os registros.
                    // Linha 14 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 15 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 16 do SQL. Compõe a consulta SQL com c.participante_1_id = ?.
                    // Linha 17 do SQL. Acrescenta uma alternativa à condição de seleção.
                    // Linha 18 do SQL. Compõe a consulta SQL com ).
                    // Linha 19 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 20 do SQL. Limita a quantidade de registros retornados.
                    // Linha 21 do SQL. Mantém os registros selecionados bloqueados para atualização até o fim da transação.
                    `SELECT
                        mc.id,
                        mc.conversa_id,
                        mc.remetente_id,
                        c.participante_1_id,
                        c.participante_2_id

                     FROM mensagens_conversa mc

                     JOIN mensagens c
                       ON c.id = mc.conversa_id

                     WHERE mc.id = ?

                       AND (
                            c.participante_1_id = ?
                            OR c.participante_2_id = ?
                       )

                     LIMIT 1
                     FOR UPDATE`,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    [
                        // Usa o valor de mensagemId na expressão em andamento.
                        mensagemId,
                        // Usa o valor de meuId na expressão em andamento.
                        meuId,
                        // Usa o valor de meuId na expressão em andamento.
                        meuId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Testa a condição antes de executar a ação ou o bloco indicado.
            if (
                // Compõe a operação com a expressão mensagens.length === 0.
                mensagens.length === 0
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Desfaz as alterações ainda não confirmadas da transação.
                await conexao.rollback();

                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro:
                        // Fornece o texto literal usado nesta operação.
                        "Mensagem não encontrada."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define mensagem com o valor ou expressão indicada.
            const mensagem =
                // Compõe a operação com a expressão mensagens[0];.
                mensagens[0];

            // Testa a condição antes de executar a ação ou o bloco indicado.
            if (tipo === "para_todos") {
                // Testa a condição antes de executar a ação ou o bloco indicado.
                if (
                    // Compõe a operação com a expressão Number(.
                    Number(
                        // Compõe a operação com a expressão mensagem.remetente_id.
                        mensagem.remetente_id
                    // Compõe a operação com a expressão ) !== meuId.
                    ) !== meuId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Desfaz as alterações ainda não confirmadas da transação.
                    await conexao.rollback();

                    // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                    return res.status(403).json({
                        // Define a propriedade sucesso com o valor indicado.
                        sucesso: false,
                        // Define a propriedade erro com o valor indicado.
                        erro:
                            // Fornece o texto literal usado nesta operação.
                            "Somente quem enviou pode apagar para todos."
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    });
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Executa a consulta na conexão reservada para a operação.
                await conexao.query(
                    // Linha 1 do SQL. Inicia a atualização dos registros indicados.
                    // Linha 2 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 3 do SQL. Inicia as atribuições dos valores atualizados.
                    // Linha 4 do SQL. Compõe a consulta SQL com excluida_para_todos_em = NOW().
                    // Linha 5 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 6 do SQL. Inicia as condições que restringem os registros.
                    `UPDATE mensagens_conversa

                     SET excluida_para_todos = 1,
                         excluida_para_todos_em = NOW()

                     WHERE id = ?`,
                    // Compõe a operação com a expressão [mensagemId].
                    [mensagemId]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Compõe a operação com a expressão const [ultimas] =.
                const [ultimas] =
                    // Executa a consulta na conexão reservada para a operação.
                    await conexao.query(
                        // Linha 1 do SQL. Inicia a consulta dos campos indicados.
                        // Linha 2 do SQL. Compõe a consulta SQL com texto,.
                        // Linha 3 do SQL. Compõe a consulta SQL com criado_em.
                        // Linha 4 do SQL. Separa visualmente os trechos da consulta.
                        // Linha 5 do SQL. Define a tabela ou subconsulta de origem dos dados.
                        // Linha 6 do SQL. Separa visualmente os trechos da consulta.
                        // Linha 7 do SQL. Inicia as condições que restringem os registros.
                        // Linha 8 do SQL. Exige também a condição indicada neste trecho.
                        // Linha 9 do SQL. Separa visualmente os trechos da consulta.
                        // Linha 10 do SQL. Inicia os critérios de ordenação dos resultados.
                        // Linha 11 do SQL. Compõe a consulta SQL com criado_em DESC,.
                        // Linha 12 do SQL. Compõe a consulta SQL com id DESC.
                        // Linha 13 do SQL. Separa visualmente os trechos da consulta.
                        // Linha 14 do SQL. Limita a quantidade de registros retornados.
                        `SELECT
                            texto,
                            criado_em

                         FROM mensagens_conversa

                         WHERE conversa_id = ?
                           AND excluida_para_todos = 0

                         ORDER BY
                            criado_em DESC,
                            id DESC

                         LIMIT 1`,
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        [
                            // Compõe a operação com a expressão mensagem.conversa_id.
                            mensagem.conversa_id
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        ]
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Define ultima com o valor ou expressão indicada.
                const ultima =
                    // Compõe a operação com a expressão ultimas[0] || null;.
                    ultimas[0] || null;

                // Executa a consulta na conexão reservada para a operação.
                await conexao.query(
                    // Linha 1 do SQL. Inicia a atualização dos registros indicados.
                    // Linha 2 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 3 do SQL. Inicia as atribuições dos valores atualizados.
                    // Linha 4 do SQL. Compõe a consulta SQL com ultimo_envio = ?,.
                    // Linha 5 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 6 do SQL. Compõe a consulta SQL com total_mensagens = (.
                    // Linha 7 do SQL. Seleciona os campos ou resultados indicados.
                    // Linha 8 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 9 do SQL. Define a tabela ou subconsulta de origem dos dados.
                    // Linha 10 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 11 do SQL. Inicia as condições que restringem os registros.
                    // Linha 12 do SQL. Exige também a condição indicada neste trecho.
                    // Linha 13 do SQL. Compõe a consulta SQL com ).
                    // Linha 14 do SQL. Separa visualmente os trechos da consulta.
                    // Linha 15 do SQL. Inicia as condições que restringem os registros.
                    `UPDATE mensagens

                     SET ultima_mensagem = ?,
                         ultimo_envio = ?,

                         total_mensagens = (
                            SELECT COUNT(*)

                            FROM mensagens_conversa

                            WHERE conversa_id = ?
                              AND excluida_para_todos = 0
                         )

                     WHERE id = ?`,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    [
                        // Usa o valor de ultima na expressão em andamento.
                        ultima
                            // Seleciona este resultado quando a condição é verdadeira.
                            ? resumoMensagem(
                                // Compõe a operação com a expressão ultima.texto.
                                ultima.texto
                            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                            )
                            // Seleciona o resultado alternativo da condição.
                            : null,

                        // Usa o valor de ultima na expressão em andamento.
                        ultima
                            // Seleciona este resultado quando a condição é verdadeira.
                            ? ultima.criado_em
                            // Seleciona o resultado alternativo da condição.
                            : null,

                        // Compõe a operação com a expressão mensagem.conversa_id,.
                        mensagem.conversa_id,
                        // Compõe a operação com a expressão mensagem.conversa_id.
                        mensagem.conversa_id
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Executa o caminho alternativo da condição anterior.
            } else {
                // Executa a consulta na conexão reservada para a operação.
                await conexao.query(
                    // Linha 1 do SQL. Inicia a inclusão de um registro, ignorando duplicações quando IGNORE está presente.
                    // Linha 2 do SQL. Compõe a consulta SQL com mensagem_id,.
                    // Linha 3 do SQL. Compõe a consulta SQL com usuario_id,.
                    // Linha 4 do SQL. Compõe a consulta SQL com excluida_em.
                    // Linha 5 do SQL. Compõe a consulta SQL com ).
                    // Linha 6 do SQL. Inicia os valores do registro que será inserido.
                    // Linha 7 do SQL. Reserva uma posição para o valor fornecido separadamente na lista de parâmetros.
                    // Linha 8 do SQL. Reserva uma posição para o valor fornecido separadamente na lista de parâmetros.
                    // Linha 9 do SQL. Compõe a consulta SQL com NOW().
                    // Linha 10 do SQL. Compõe a consulta SQL com )`,.
                    `INSERT IGNORE INTO mensagens_exclusoes (
                        mensagem_id,
                        usuario_id,
                        excluida_em
                     )
                     VALUES (
                        ?,
                        ?,
                        NOW()
                     )`,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    [
                        // Usa o valor de mensagemId na expressão em andamento.
                        mensagemId,
                        // Usa o valor de meuId na expressão em andamento.
                        meuId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Confirma em conjunto as alterações da transação.
            await conexao.commit();

            // Define participantes com o valor ou expressão indicada.
            const participantes = [
                // Compõe a operação com a expressão Number(.
                Number(
                    // Compõe a operação com a expressão mensagem.participante_1_id.
                    mensagem.participante_1_id
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ),

                // Compõe a operação com a expressão Number(.
                Number(
                    // Compõe a operação com a expressão mensagem.participante_2_id.
                    mensagem.participante_2_id
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ];

            // Compõe a operação com a expressão emitirParaUsuarios(.
            emitirParaUsuarios(
                // Usa o valor de req na expressão em andamento.
                req,

                // Compõe a operação com a expressão tipo === "para_todos".
                tipo === "para_todos"
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? participantes
                    // Seleciona o resultado alternativo da condição.
                    : [meuId],

                // Fornece o texto literal usado nesta operação.
                "privado:mensagem_excluida",

                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {
                    // Define a propriedade conversa_id com o valor indicado.
                    conversa_id:
                        // Compõe a operação com a expressão Number(.
                        Number(
                            // Compõe a operação com a expressão mensagem.conversa_id.
                            mensagem.conversa_id
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        ),

                    // Define a propriedade mensagem_id com o valor indicado.
                    mensagem_id:
                        // Usa o valor de mensagemId na expressão em andamento.
                        mensagemId,

                    // Usa o valor de tipo na expressão em andamento.
                    tipo,
                    // Define a propriedade usuario_id com o valor indicado.
                    usuario_id:
                        // Usa o valor de meuId na expressão em andamento.
                        meuId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,

                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Compõe a operação com a expressão tipo === "para_todos".
                    tipo === "para_todos"
                        // Seleciona este resultado quando a condição é verdadeira.
                        ? "Mensagem removida para todos."
                        // Seleciona o resultado alternativo da condição.
                        : "Mensagem removida para você."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida na operação anterior.
        } catch (erro) {
            // Testa a condição antes de executar a ação ou o bloco indicado.
            if (conexao) {
                // Inicia a operação cujas falhas serão tratadas no catch.
                try {
                    // Desfaz as alterações ainda não confirmadas da transação.
                    await conexao.rollback();
                // Trata a falha ocorrida na operação anterior.
                } catch {}
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao apagar mensagem:",
                // Compõe a operação com a expressão erro.sqlMessage || erro.
                erro.sqlMessage || erro
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Erro ao apagar a mensagem."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Executa a finalização após sucesso, falha ou retorno antecipado.
        } finally {
            // Devolve a conexão ao pool após o processamento.
            conexao?.release();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// Exporta o roteador para registrá-lo no servidor Express.
module.exports = router;