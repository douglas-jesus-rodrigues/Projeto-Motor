// Ativa o modo estrito do JavaScript.
"use strict";

// Importa o Express para declarar as rotas administrativas.
const express = require("express");
// Importa a biblioteca usada para comparar a senha administrativa com o hash salvo.
const bcrypt = require("bcrypt");

// Cria o roteador que reúne os endpoints administrativos.
const router = express.Router();

// Importa o pool de conexões do banco.
const db = require("../config/db");
// Importa o middleware de autorização administrativa aplicado às rotas.
const authAdmin = require("../middlewares/authAdmin");

// Define INICIO_SERIE com o valor ou expressão indicada.
const INICIO_SERIE =
    // Fornece o texto literal usado nesta operação.
    "DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 5 MONTH), '%Y-%m-01')";

// Define a conversão numérica com zero como alternativa para resultados falsos ou inválidos.
const numero = (valor) => Number(valor) || 0;

// Evita ultrapassar o limite de conexões do Clever Cloud.
// Mesmo que Promise.all solicite várias consultas,
// elas serão executadas em sequência nessa rota.
// Inicializa a promessa que encadeia as consultas deste módulo.
let filaConsultas = Promise.resolve();

// Enfileira uma consulta para executá-la após a anterior, inclusive quando a anterior falha.
function consultar(sql, parametros = []) {
    // Define a operação assíncrona que executará a consulta e retornará suas linhas.
    const executar = async () => {
        // Executa a consulta SQL no pool de conexões.
        const [resultado] = await db.query(
            // Usa o valor de sql na expressão em andamento.
            sql,
            // Usa o valor de parametros na expressão em andamento.
            parametros
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Retorna a expressão indicada e encerra esta execução da função.
        return resultado;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };

    // Define consultaAtual com o valor ou expressão indicada.
    const consultaAtual = filaConsultas.then(
        // Usa o valor de executar na expressão em andamento.
        executar,
        // Usa o valor de executar na expressão em andamento.
        executar
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Atualiza a promessa da fila para permitir as próximas consultas após sucesso ou falha.
    filaConsultas = consultaAtual.then(
        // Define a função executada nesta operação.
        () => undefined,
        // Define a função executada nesta operação.
        () => undefined
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Retorna a expressão indicada e encerra esta execução da função.
    return consultaAtual;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Executa a consulta enfileirada e retorna a primeira linha ou um objeto vazio.
async function consultarUm(sql, parametros = []) {
    // Define linhas com o valor ou expressão indicada.
    const linhas = await consultar(
        // Usa o valor de sql na expressão em andamento.
        sql,
        // Usa o valor de parametros na expressão em andamento.
        parametros
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Retorna a expressão indicada e encerra esta execução da função.
    return linhas[0] || {};
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Executa uma consulta e retorna o valor padrão quando ela falha.
async function consultaOpcional(
    // Usa o valor de executor na expressão em andamento.
    executor,
    // Usa o valor de padrao na expressão em andamento.
    padrao
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Retorna a expressão indicada e encerra esta execução da função.
        return await executor();
    // Trata a falha da operação anterior e permite a alternativa definida neste bloco.
    } catch (erro) {
        // Registra a falha da consulta opcional no console.
        console.warn(
            // Fornece o texto literal usado nesta operação.
            "⚠️ Consulta opcional do painel:",
            // Compõe a operação com a expressão erro.sqlMessage || erro.message.
            erro.sqlMessage || erro.message
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Retorna a expressão indicada e encerra esta execução da função.
        return padrao;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Converte o tipo da conta para minúsculas e remove os espaços externos.
function normalizarTipo(valor) {
    // Retorna a expressão indicada e encerra esta execução da função.
    return String(valor || "")
        // Remove os espaços no início e no final do texto.
        .trim()
        // Continua a expressão com o método ou propriedade indicado.
        .toLowerCase();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Obtém o identificador administrativo das propriedades de requisição consultadas nesta função.
function idDoAdmin(req) {
    // Retorna a expressão indicada e encerra esta execução da função.
    return Number(
        // Compõe a operação com a expressão req.usuario?.id ||.
        req.usuario?.id ||
        // Compõe a operação com a expressão req.usuario?.usuario_id ||.
        req.usuario?.usuario_id ||
        // Compõe a operação com a expressão req.session?.usuario?.id.
        req.session?.usuario?.id
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// CONTAGEM DAS CONVERSAS
// Compatível com a tabela mensagens atual.
// ==========================================================

// Tenta as estruturas de banco previstas para contar os pares de participantes ou as conversas.
async function contarConversas() {
    // Define consultas com o valor ou expressão indicada.
    const consultas = [
        // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
        // Linha 2 do modelo. Seleciona os campos ou contagens indicados.
        // Linha 3 do modelo. Define a tabela ou subconsulta de origem dos dados.
        // Linha 4 do modelo. Seleciona os campos ou contagens indicados.
        // Linha 5 do modelo. Compõe o modelo com participante_menor_id,.
        // Linha 6 do modelo. Compõe o modelo com participante_maior_id.
        // Linha 7 do modelo. Define a tabela ou subconsulta de origem dos dados.
        // Linha 8 do modelo. Agrupa os registros pelos campos indicados para evitar duplicações ou calcular totais.
        // Linha 9 do modelo. Compõe o modelo com participante_menor_id,.
        // Linha 10 do modelo. Compõe o modelo com participante_maior_id.
        // Linha 11 do modelo. Compõe o modelo com ) AS pares.
        // Linha 12 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
        `
        SELECT COUNT(*) AS total
          FROM (
                SELECT
                    participante_menor_id,
                    participante_maior_id
                  FROM mensagens
                 GROUP BY
                    participante_menor_id,
                    participante_maior_id
          ) AS pares
        `,

        // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
        // Linha 2 do modelo. Seleciona os campos ou contagens indicados.
        // Linha 3 do modelo. Define a tabela ou subconsulta de origem dos dados.
        // Linha 4 do modelo. Seleciona os campos ou contagens indicados.
        // Linha 5 do modelo. Obtém o menor identificador para normalizar o par de participantes.
        // Linha 6 do modelo. Compõe o modelo com participante_1_id,.
        // Linha 7 do modelo. Compõe o modelo com participante_2_id.
        // Linha 8 do modelo. Compõe o modelo com ) AS menor,.
        // Linha 9 do modelo. Separa visualmente as partes da consulta.
        // Linha 10 do modelo. Obtém o maior identificador para normalizar o par de participantes.
        // Linha 11 do modelo. Compõe o modelo com participante_1_id,.
        // Linha 12 do modelo. Compõe o modelo com participante_2_id.
        // Linha 13 do modelo. Compõe o modelo com ) AS maior.
        // Linha 14 do modelo. Separa visualmente as partes da consulta.
        // Linha 15 do modelo. Define a tabela ou subconsulta de origem dos dados.
        // Linha 16 do modelo. Separa visualmente as partes da consulta.
        // Linha 17 do modelo. Agrupa os registros pelos campos indicados para evitar duplicações ou calcular totais.
        // Linha 18 do modelo. Compõe o modelo com menor,.
        // Linha 19 do modelo. Compõe o modelo com maior.
        // Linha 20 do modelo. Compõe o modelo com ) AS pares.
        // Linha 21 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
        `
        SELECT COUNT(*) AS total
          FROM (
                SELECT
                    LEAST(
                        participante_1_id,
                        participante_2_id
                    ) AS menor,

                    GREATEST(
                        participante_1_id,
                        participante_2_id
                    ) AS maior

                  FROM mensagens

                 GROUP BY
                    menor,
                    maior
          ) AS pares
        `,

        // Compõe a operação com a expressão `SELECT COUNT(*) AS total FROM conversas`,.
        `SELECT COUNT(*) AS total FROM conversas`,

        // Compõe a operação com a expressão `SELECT COUNT(*) AS total FROM conversa`.
        `SELECT COUNT(*) AS total FROM conversa`
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ];

    // Inicia a repetição sobre os itens ou intervalos indicados.
    for (const sql of consultas) {
        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Define linha com o valor ou expressão indicada.
            const linha = await consultarUm(sql);

            // Retorna a expressão indicada e encerra esta execução da função.
            return numero(linha.total);
        // Trata a falha da operação anterior e permite a alternativa definida neste bloco.
        } catch {
            // Tenta a próxima estrutura disponível.
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna a expressão indicada e encerra esta execução da função.
    return 0;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// ANÚNCIOS RECENTES
// ==========================================================

// Busca os cinco anúncios recentes e tenta uma alternativa sem fotos em caso de falha.
async function buscarAnunciosRecentes() {
    // Define consultas com o valor ou expressão indicada.
    const consultas = [
        // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
        // Linha 2 do modelo. Seleciona os campos ou contagens indicados.
        // Linha 3 do modelo. Compõe o modelo com v.id,.
        // Linha 4 do modelo. Compõe o modelo com v.preco,.
        // Linha 5 do modelo. Compõe o modelo com v.ano_fabricacao,.
        // Linha 6 do modelo. Compõe o modelo com v.ano_modelo,.
        // Linha 7 do modelo. Compõe o modelo com v.visualizacoes,.
        // Linha 8 do modelo. Compõe o modelo com v.criado_em,.
        // Linha 9 do modelo. Compõe o modelo com v.usuario_id,.
        // Linha 10 do modelo. Separa visualmente as partes da consulta.
        // Linha 11 do modelo. Compõe o modelo com m.nome AS marca,.
        // Linha 12 do modelo. Compõe o modelo com mo.nome AS modelo,.
        // Linha 13 do modelo. Separa visualmente as partes da consulta.
        // Linha 14 do modelo. Compõe o modelo com (.
        // Linha 15 do modelo. Seleciona os campos ou contagens indicados.
        // Linha 16 do modelo. Define a tabela ou subconsulta de origem dos dados.
        // Linha 17 do modelo. Inicia as condições que restringem os registros.
        // Linha 18 do modelo. Define os critérios de ordenação dos resultados.
        // Linha 19 do modelo. Compõe o modelo com f.principal DESC,.
        // Linha 20 do modelo. Compõe o modelo com f.id ASC.
        // Linha 21 do modelo. Limita a quantidade de registros retornados.
        // Linha 22 do modelo. Compõe o modelo com ) AS imagem,.
        // Linha 23 do modelo. Separa visualmente as partes da consulta.
        // Linha 24 do modelo. Combina as partes do nome com o separador indicado.
        // Linha 25 do modelo. Compõe o modelo com ' ',.
        // Linha 26 do modelo. Compõe o modelo com us.nome,.
        // Linha 27 do modelo. Compõe o modelo com us.sobrenome.
        // Linha 28 do modelo. Compõe o modelo com ) AS dono.
        // Linha 29 do modelo. Separa visualmente as partes da consulta.
        // Linha 30 do modelo. Define a tabela ou subconsulta de origem dos dados.
        // Linha 31 do modelo. Separa visualmente as partes da consulta.
        // Linha 32 do modelo. Acrescenta os dados relacionados quando existem, preservando o registro principal.
        // Linha 33 do modelo. Define a correspondência entre os registros das tabelas relacionadas.
        // Linha 34 do modelo. Separa visualmente as partes da consulta.
        // Linha 35 do modelo. Acrescenta os dados relacionados quando existem, preservando o registro principal.
        // Linha 36 do modelo. Define a correspondência entre os registros das tabelas relacionadas.
        // Linha 37 do modelo. Separa visualmente as partes da consulta.
        // Linha 38 do modelo. Acrescenta os dados relacionados quando existem, preservando o registro principal.
        // Linha 39 do modelo. Define a correspondência entre os registros das tabelas relacionadas.
        // Linha 40 do modelo. Separa visualmente as partes da consulta.
        // Linha 41 do modelo. Define os critérios de ordenação dos resultados.
        // Linha 42 do modelo. Limita a quantidade de registros retornados.
        // Linha 43 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
        `
        SELECT
            v.id,
            v.preco,
            v.ano_fabricacao,
            v.ano_modelo,
            v.visualizacoes,
            v.criado_em,
            v.usuario_id,

            m.nome AS marca,
            mo.nome AS modelo,

            (
                SELECT f.imagem
                  FROM fotos_veiculos f
                 WHERE f.veiculo_id = v.id
                 ORDER BY
                    f.principal DESC,
                    f.id ASC
                 LIMIT 1
            ) AS imagem,

            CONCAT_WS(
                ' ',
                us.nome,
                us.sobrenome
            ) AS dono

          FROM veiculos v

          LEFT JOIN marca m
            ON m.id = v.marca_id

          LEFT JOIN modelo mo
            ON mo.id = v.modelo_id

          LEFT JOIN usuarios us
            ON us.id = v.usuario_id

         ORDER BY v.id DESC
         LIMIT 5
        `,

        // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
        // Linha 2 do modelo. Seleciona os campos ou contagens indicados.
        // Linha 3 do modelo. Compõe o modelo com v.id,.
        // Linha 4 do modelo. Compõe o modelo com v.preco,.
        // Linha 5 do modelo. Compõe o modelo com v.ano_fabricacao,.
        // Linha 6 do modelo. Compõe o modelo com v.ano_modelo,.
        // Linha 7 do modelo. Compõe o modelo com v.visualizacoes,.
        // Linha 8 do modelo. Compõe o modelo com v.criado_em,.
        // Linha 9 do modelo. Compõe o modelo com v.usuario_id,.
        // Linha 10 do modelo. Separa visualmente as partes da consulta.
        // Linha 11 do modelo. Compõe o modelo com m.nome AS marca,.
        // Linha 12 do modelo. Compõe o modelo com mo.nome AS modelo,.
        // Linha 13 do modelo. Separa visualmente as partes da consulta.
        // Linha 14 do modelo. Compõe o modelo com NULL AS imagem,.
        // Linha 15 do modelo. Separa visualmente as partes da consulta.
        // Linha 16 do modelo. Combina as partes do nome com o separador indicado.
        // Linha 17 do modelo. Compõe o modelo com ' ',.
        // Linha 18 do modelo. Compõe o modelo com us.nome,.
        // Linha 19 do modelo. Compõe o modelo com us.sobrenome.
        // Linha 20 do modelo. Compõe o modelo com ) AS dono.
        // Linha 21 do modelo. Separa visualmente as partes da consulta.
        // Linha 22 do modelo. Define a tabela ou subconsulta de origem dos dados.
        // Linha 23 do modelo. Separa visualmente as partes da consulta.
        // Linha 24 do modelo. Acrescenta os dados relacionados quando existem, preservando o registro principal.
        // Linha 25 do modelo. Define a correspondência entre os registros das tabelas relacionadas.
        // Linha 26 do modelo. Separa visualmente as partes da consulta.
        // Linha 27 do modelo. Acrescenta os dados relacionados quando existem, preservando o registro principal.
        // Linha 28 do modelo. Define a correspondência entre os registros das tabelas relacionadas.
        // Linha 29 do modelo. Separa visualmente as partes da consulta.
        // Linha 30 do modelo. Acrescenta os dados relacionados quando existem, preservando o registro principal.
        // Linha 31 do modelo. Define a correspondência entre os registros das tabelas relacionadas.
        // Linha 32 do modelo. Separa visualmente as partes da consulta.
        // Linha 33 do modelo. Define os critérios de ordenação dos resultados.
        // Linha 34 do modelo. Limita a quantidade de registros retornados.
        // Linha 35 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
        `
        SELECT
            v.id,
            v.preco,
            v.ano_fabricacao,
            v.ano_modelo,
            v.visualizacoes,
            v.criado_em,
            v.usuario_id,

            m.nome AS marca,
            mo.nome AS modelo,

            NULL AS imagem,

            CONCAT_WS(
                ' ',
                us.nome,
                us.sobrenome
            ) AS dono

          FROM veiculos v

          LEFT JOIN marca m
            ON m.id = v.marca_id

          LEFT JOIN modelo mo
            ON mo.id = v.modelo_id

          LEFT JOIN usuarios us
            ON us.id = v.usuario_id

         ORDER BY v.id DESC
         LIMIT 5
        `
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ];

    // Inicia a repetição sobre os itens ou intervalos indicados.
    for (const sql of consultas) {
        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Retorna a expressão indicada e encerra esta execução da função.
            return await consultar(sql);
        // Trata a falha da operação anterior e permite a alternativa definida neste bloco.
        } catch {
            // A segunda consulta funciona sem fotos.
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna a expressão indicada e encerra esta execução da função.
    return [];
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// GET /api/admin/resumo
// ==========================================================

// Inicia a declaração de uma rota HTTP GET para consulta administrativa.
router.get(
    // Fornece o texto literal usado nesta operação.
    "/resumo",
    // Exige a aprovação do middleware administrativo antes de executar o controlador.
    authAdmin,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Compõe a operação com a expressão const [.
            const [
                // Usa o valor de usuarios na expressão em andamento.
                usuarios,
                // Usa o valor de anuncios na expressão em andamento.
                anuncios,
                // Usa o valor de empresasPendentes na expressão em andamento.
                empresasPendentes,
                // Usa o valor de denunciasPendentes na expressão em andamento.
                denunciasPendentes,
                // Usa o valor de totalConversas na expressão em andamento.
                totalConversas,
                // Usa o valor de serieUsuarios na expressão em andamento.
                serieUsuarios,
                // Usa o valor de serieAnuncios na expressão em andamento.
                serieAnuncios,
                // Usa o valor de usuariosRecentes na expressão em andamento.
                usuariosRecentes,
                // Usa o valor de anunciosRecentes na expressão em andamento.
                anunciosRecentes
            // Aguarda os resultados solicitados em conjunto, respeitando a fila usada pelas consultas.
            ] = await Promise.all([
                // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                // Linha 2 do modelo. Seleciona os campos ou contagens indicados.
                // Linha 3 do modelo. Conta os registros que satisfazem os filtros.
                // Linha 4 do modelo. Separa visualmente as partes da consulta.
                // Linha 5 do modelo. Usa o primeiro resultado que não seja null, permitindo totais com zero como alternativa.
                // Linha 6 do modelo. Soma os valores ou as condições verdadeiras dos registros selecionados.
                // Linha 7 do modelo. Compõe o modelo com 0.
                // Linha 8 do modelo. Compõe o modelo com ) AS individual,.
                // Linha 9 do modelo. Separa visualmente as partes da consulta.
                // Linha 10 do modelo. Usa o primeiro resultado que não seja null, permitindo totais com zero como alternativa.
                // Linha 11 do modelo. Soma os valores ou as condições verdadeiras dos registros selecionados.
                // Linha 12 do modelo. Compõe o modelo com 0.
                // Linha 13 do modelo. Compõe o modelo com ) AS empresa,.
                // Linha 14 do modelo. Separa visualmente as partes da consulta.
                // Linha 15 do modelo. Usa o primeiro resultado que não seja null, permitindo totais com zero como alternativa.
                // Linha 16 do modelo. Soma os valores ou as condições verdadeiras dos registros selecionados.
                // Linha 17 do modelo. Compõe o modelo com 0.
                // Linha 18 do modelo. Compõe o modelo com ) AS admin,.
                // Linha 19 do modelo. Separa visualmente as partes da consulta.
                // Linha 20 do modelo. Usa o primeiro resultado que não seja null, permitindo totais com zero como alternativa.
                // Linha 21 do modelo. Soma os valores ou as condições verdadeiras dos registros selecionados.
                // Linha 22 do modelo. Compõe o modelo com 0.
                // Linha 23 do modelo. Compõe o modelo com ) AS ativos,.
                // Linha 24 do modelo. Separa visualmente as partes da consulta.
                // Linha 25 do modelo. Usa o primeiro resultado que não seja null, permitindo totais com zero como alternativa.
                // Linha 26 do modelo. Soma os valores ou as condições verdadeiras dos registros selecionados.
                // Linha 27 do modelo. Compõe o modelo com 0.
                // Linha 28 do modelo. Compõe o modelo com ) AS bloqueados,.
                // Linha 29 do modelo. Separa visualmente as partes da consulta.
                // Linha 30 do modelo. Usa o primeiro resultado que não seja null, permitindo totais com zero como alternativa.
                // Linha 31 do modelo. Soma os valores ou as condições verdadeiras dos registros selecionados.
                // Linha 32 do modelo. Compõe o modelo com status IN (.
                // Linha 33 do modelo. Compõe o modelo com 'inativo',.
                // Linha 34 do modelo. Compõe o modelo com 'inactive_warning',.
                // Linha 35 do modelo. Compõe o modelo com 'inactive_expired'.
                // Linha 36 do modelo. Compõe o modelo com ).
                // Linha 37 do modelo. Compõe o modelo com ),.
                // Linha 38 do modelo. Compõe o modelo com 0.
                // Linha 39 do modelo. Compõe o modelo com ) AS inativos,.
                // Linha 40 do modelo. Separa visualmente as partes da consulta.
                // Linha 41 do modelo. Usa o primeiro resultado que não seja null, permitindo totais com zero como alternativa.
                // Linha 42 do modelo. Soma os valores ou as condições verdadeiras dos registros selecionados.
                // Linha 43 do modelo. Compõe o modelo com criado_em >=.
                // Linha 44 do modelo. Calcula a data anterior ao intervalo indicado.
                // Linha 45 do modelo. Compõe o modelo com NOW(),.
                // Linha 46 do modelo. Compõe o modelo com INTERVAL 30 DAY.
                // Linha 47 do modelo. Compõe o modelo com ).
                // Linha 48 do modelo. Compõe o modelo com ),.
                // Linha 49 do modelo. Compõe o modelo com 0.
                // Linha 50 do modelo. Compõe o modelo com ) AS novos_30d.
                // Linha 51 do modelo. Separa visualmente as partes da consulta.
                // Linha 52 do modelo. Define a tabela ou subconsulta de origem dos dados.
                // Linha 53 do modelo. Separa visualmente as partes da consulta.
                // Linha 54 do modelo. Inicia as condições que restringem os registros.
                // Linha 55 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                consultarUm(`
                    SELECT
                        COUNT(*) AS total,

                        COALESCE(
                            SUM(tipo = 'individual'),
                            0
                        ) AS individual,

                        COALESCE(
                            SUM(tipo = 'empresa'),
                            0
                        ) AS empresa,

                        COALESCE(
                            SUM(tipo = 'admin'),
                            0
                        ) AS admin,

                        COALESCE(
                            SUM(status = 'ativo'),
                            0
                        ) AS ativos,

                        COALESCE(
                            SUM(status = 'bloqueado'),
                            0
                        ) AS bloqueados,

                        COALESCE(
                            SUM(
                                status IN (
                                    'inativo',
                                    'inactive_warning',
                                    'inactive_expired'
                                )
                            ),
                            0
                        ) AS inativos,

                        COALESCE(
                            SUM(
                                criado_em >=
                                DATE_SUB(
                                    NOW(),
                                    INTERVAL 30 DAY
                                )
                            ),
                            0
                        ) AS novos_30d

                      FROM usuarios

                     WHERE deleted_at IS NULL
                `),

                // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                // Linha 2 do modelo. Seleciona os campos ou contagens indicados.
                // Linha 3 do modelo. Conta os registros que satisfazem os filtros.
                // Linha 4 do modelo. Separa visualmente as partes da consulta.
                // Linha 5 do modelo. Usa o primeiro resultado que não seja null, permitindo totais com zero como alternativa.
                // Linha 6 do modelo. Soma os valores ou as condições verdadeiras dos registros selecionados.
                // Linha 7 do modelo. Compõe o modelo com 0.
                // Linha 8 do modelo. Compõe o modelo com ) AS ativos,.
                // Linha 9 do modelo. Separa visualmente as partes da consulta.
                // Linha 10 do modelo. Usa o primeiro resultado que não seja null, permitindo totais com zero como alternativa.
                // Linha 11 do modelo. Soma os valores ou as condições verdadeiras dos registros selecionados.
                // Linha 12 do modelo. Compõe o modelo com 0.
                // Linha 13 do modelo. Compõe o modelo com ) AS visualizacoes,.
                // Linha 14 do modelo. Separa visualmente as partes da consulta.
                // Linha 15 do modelo. Usa o primeiro resultado que não seja null, permitindo totais com zero como alternativa.
                // Linha 16 do modelo. Soma os valores ou as condições verdadeiras dos registros selecionados.
                // Linha 17 do modelo. Compõe o modelo com criado_em >=.
                // Linha 18 do modelo. Calcula a data anterior ao intervalo indicado.
                // Linha 19 do modelo. Compõe o modelo com NOW(),.
                // Linha 20 do modelo. Compõe o modelo com INTERVAL 30 DAY.
                // Linha 21 do modelo. Compõe o modelo com ).
                // Linha 22 do modelo. Compõe o modelo com ),.
                // Linha 23 do modelo. Compõe o modelo com 0.
                // Linha 24 do modelo. Compõe o modelo com ) AS novos_30d,.
                // Linha 25 do modelo. Separa visualmente as partes da consulta.
                // Linha 26 do modelo. Usa o primeiro resultado que não seja null, permitindo totais com zero como alternativa.
                // Linha 27 do modelo. Soma os valores ou as condições verdadeiras dos registros selecionados.
                // Linha 28 do modelo. Verifica a ausência de um registro relacionado, como uma foto do anúncio.
                // Linha 29 do modelo. Seleciona os campos ou contagens indicados.
                // Linha 30 do modelo. Define a tabela ou subconsulta de origem dos dados.
                // Linha 31 do modelo. Inicia as condições que restringem os registros.
                // Linha 32 do modelo. Compõe o modelo com f.veiculo_id =.
                // Linha 33 do modelo. Compõe o modelo com veiculos.id.
                // Linha 34 do modelo. Compõe o modelo com ).
                // Linha 35 do modelo. Compõe o modelo com ),.
                // Linha 36 do modelo. Compõe o modelo com 0.
                // Linha 37 do modelo. Compõe o modelo com ) AS sem_foto.
                // Linha 38 do modelo. Separa visualmente as partes da consulta.
                // Linha 39 do modelo. Define a tabela ou subconsulta de origem dos dados.
                // Linha 40 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                consultarUm(`
                    SELECT
                        COUNT(*) AS total,

                        COALESCE(
                            SUM(status_anuncio_id = 1),
                            0
                        ) AS ativos,

                        COALESCE(
                            SUM(visualizacoes),
                            0
                        ) AS visualizacoes,

                        COALESCE(
                            SUM(
                                criado_em >=
                                DATE_SUB(
                                    NOW(),
                                    INTERVAL 30 DAY
                                )
                            ),
                            0
                        ) AS novos_30d,

                        COALESCE(
                            SUM(
                                NOT EXISTS (
                                    SELECT 1
                                      FROM fotos_veiculos f
                                     WHERE
                                        f.veiculo_id =
                                        veiculos.id
                                )
                            ),
                            0
                        ) AS sem_foto

                      FROM veiculos
                `),

                // Compõe a operação com a expressão consultaOpcional(.
                consultaOpcional(
                    // Define a função executada nesta operação.
                    async () => {
                        // Define linha com o valor ou expressão indicada.
                        const linha =
                            // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                            // Linha 2 do modelo. Seleciona os campos ou contagens indicados.
                            // Linha 3 do modelo. Conta os registros que satisfazem os filtros.
                            // Linha 4 do modelo. Define a tabela ou subconsulta de origem dos dados.
                            // Linha 5 do modelo. Inicia as condições que restringem os registros.
                            // Linha 6 do modelo. Compõe o modelo com status_verificacao =.
                            // Linha 7 do modelo. Compõe o modelo com 'pendente'.
                            // Linha 8 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                            await consultarUm(`
                                SELECT
                                    COUNT(*) AS total
                                  FROM empresas
                                 WHERE
                                    status_verificacao =
                                    'pendente'
                            `);

                        // Retorna a expressão indicada e encerra esta execução da função.
                        return numero(linha.total);
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    },
                    // Usa o valor de 0 na expressão em andamento.
                    0
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ),

                // Compõe a operação com a expressão consultaOpcional(.
                consultaOpcional(
                    // Define a função executada nesta operação.
                    async () => {
                        // Define linha com o valor ou expressão indicada.
                        const linha =
                            // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                            // Linha 2 do modelo. Seleciona os campos ou contagens indicados.
                            // Linha 3 do modelo. Conta os registros que satisfazem os filtros.
                            // Linha 4 do modelo. Define a tabela ou subconsulta de origem dos dados.
                            // Linha 5 do modelo. Inicia as condições que restringem os registros.
                            // Linha 6 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                            await consultarUm(`
                                SELECT
                                    COUNT(*) AS total
                                  FROM denuncias
                                 WHERE status = 'pendente'
                            `);

                        // Retorna a expressão indicada e encerra esta execução da função.
                        return numero(linha.total);
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    },
                    // Usa o valor de 0 na expressão em andamento.
                    0
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ),

                // Compõe a operação com a expressão contarConversas(),.
                contarConversas(),

                // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                // Linha 2 do modelo. Seleciona os campos ou contagens indicados.
                // Linha 3 do modelo. Formata a data para agrupar ou identificar o mês da série.
                // Linha 4 do modelo. Compõe o modelo com criado_em,.
                // Linha 5 do modelo. Compõe o modelo com '%Y-%m'.
                // Linha 6 do modelo. Compõe o modelo com ) AS mes,.
                // Linha 7 do modelo. Separa visualmente as partes da consulta.
                // Linha 8 do modelo. Conta os registros que satisfazem os filtros.
                // Linha 9 do modelo. Separa visualmente as partes da consulta.
                // Linha 10 do modelo. Define a tabela ou subconsulta de origem dos dados.
                // Linha 11 do modelo. Separa visualmente as partes da consulta.
                // Linha 12 do modelo. Inicia as condições que restringem os registros.
                // Linha 13 do modelo. Exige também a condição indicada nesta linha.
                // Linha 14 do modelo. Separa visualmente as partes da consulta.
                // Linha 15 do modelo. Agrupa os registros pelos campos indicados para evitar duplicações ou calcular totais.
                // Linha 16 do modelo. Formata a data para agrupar ou identificar o mês da série.
                // Linha 17 do modelo. Compõe o modelo com criado_em,.
                // Linha 18 do modelo. Compõe o modelo com '%Y-%m'.
                // Linha 19 do modelo. Compõe o modelo com ).
                // Linha 20 do modelo. Separa visualmente as partes da consulta.
                // Linha 21 do modelo. Define os critérios de ordenação dos resultados.
                // Linha 22 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                consultar(`
                    SELECT
                        DATE_FORMAT(
                            criado_em,
                            '%Y-%m'
                        ) AS mes,

                        COUNT(*) AS total

                      FROM usuarios

                     WHERE deleted_at IS NULL
                       AND criado_em >= ${INICIO_SERIE}

                     GROUP BY
                        DATE_FORMAT(
                            criado_em,
                            '%Y-%m'
                        )

                     ORDER BY mes
                `),

                // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                // Linha 2 do modelo. Seleciona os campos ou contagens indicados.
                // Linha 3 do modelo. Formata a data para agrupar ou identificar o mês da série.
                // Linha 4 do modelo. Compõe o modelo com criado_em,.
                // Linha 5 do modelo. Compõe o modelo com '%Y-%m'.
                // Linha 6 do modelo. Compõe o modelo com ) AS mes,.
                // Linha 7 do modelo. Separa visualmente as partes da consulta.
                // Linha 8 do modelo. Conta os registros que satisfazem os filtros.
                // Linha 9 do modelo. Separa visualmente as partes da consulta.
                // Linha 10 do modelo. Define a tabela ou subconsulta de origem dos dados.
                // Linha 11 do modelo. Separa visualmente as partes da consulta.
                // Linha 12 do modelo. Inicia as condições que restringem os registros.
                // Linha 13 do modelo. Separa visualmente as partes da consulta.
                // Linha 14 do modelo. Agrupa os registros pelos campos indicados para evitar duplicações ou calcular totais.
                // Linha 15 do modelo. Formata a data para agrupar ou identificar o mês da série.
                // Linha 16 do modelo. Compõe o modelo com criado_em,.
                // Linha 17 do modelo. Compõe o modelo com '%Y-%m'.
                // Linha 18 do modelo. Compõe o modelo com ).
                // Linha 19 do modelo. Separa visualmente as partes da consulta.
                // Linha 20 do modelo. Define os critérios de ordenação dos resultados.
                // Linha 21 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                consultar(`
                    SELECT
                        DATE_FORMAT(
                            criado_em,
                            '%Y-%m'
                        ) AS mes,

                        COUNT(*) AS total

                      FROM veiculos

                     WHERE criado_em >= ${INICIO_SERIE}

                     GROUP BY
                        DATE_FORMAT(
                            criado_em,
                            '%Y-%m'
                        )

                     ORDER BY mes
                `),

                // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                // Linha 2 do modelo. Seleciona os campos ou contagens indicados.
                // Linha 3 do modelo. Compõe o modelo com id,.
                // Linha 4 do modelo. Compõe o modelo com nome,.
                // Linha 5 do modelo. Compõe o modelo com sobrenome,.
                // Linha 6 do modelo. Compõe o modelo com email,.
                // Linha 7 do modelo. Compõe o modelo com tipo,.
                // Linha 8 do modelo. Compõe o modelo com status,.
                // Linha 9 do modelo. Compõe o modelo com foto_perfil,.
                // Linha 10 do modelo. Compõe o modelo com criado_em.
                // Linha 11 do modelo. Separa visualmente as partes da consulta.
                // Linha 12 do modelo. Define a tabela ou subconsulta de origem dos dados.
                // Linha 13 do modelo. Separa visualmente as partes da consulta.
                // Linha 14 do modelo. Inicia as condições que restringem os registros.
                // Linha 15 do modelo. Separa visualmente as partes da consulta.
                // Linha 16 do modelo. Define os critérios de ordenação dos resultados.
                // Linha 17 do modelo. Limita a quantidade de registros retornados.
                // Linha 18 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                consultar(`
                    SELECT
                        id,
                        nome,
                        sobrenome,
                        email,
                        tipo,
                        status,
                        foto_perfil,
                        criado_em

                      FROM usuarios

                     WHERE deleted_at IS NULL

                     ORDER BY id DESC
                     LIMIT 5
                `),

                // Compõe a operação com a expressão buscarAnunciosRecentes().
                buscarAnunciosRecentes()
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ]);

            // Define usuariosPorMes com o valor ou expressão indicada.
            const usuariosPorMes =
                // Converte os pares de mês e total em um objeto de consulta por mês.
                Object.fromEntries(
                    // Transforma os registros com a função indicada.
                    serieUsuarios.map(
                        // Define a função executada nesta operação.
                        (item) => [
                            // Compõe a operação com a expressão item.mes,.
                            item.mes,
                            // Compõe a operação com a expressão numero(item.total).
                            numero(item.total)
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        ]
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Define anunciosPorMes com o valor ou expressão indicada.
            const anunciosPorMes =
                // Converte os pares de mês e total em um objeto de consulta por mês.
                Object.fromEntries(
                    // Transforma os registros com a função indicada.
                    serieAnuncios.map(
                        // Define a função executada nesta operação.
                        (item) => [
                            // Compõe a operação com a expressão item.mes,.
                            item.mes,
                            // Compõe a operação com a expressão numero(item.total).
                            numero(item.total)
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        ]
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Define serie com o valor ou expressão indicada.
            const serie = [];

            // Inicia a repetição sobre os itens ou intervalos indicados.
            for (
                // Inicializa indice com o valor ou expressão indicada.
                let indice = 5;
                // Compõe a operação com a expressão indice >= 0;.
                indice >= 0;
                // Compõe a operação com a expressão indice -= 1.
                indice -= 1
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Define data com o valor ou expressão indicada.
                const data = new Date();

                // Ajusta a data para o primeiro dia do mês antes de alterar o mês.
                data.setDate(1);

                // Define o mês da posição atual na série histórica.
                data.setMonth(
                    // Compõe a operação com a expressão data.getMonth() - indice.
                    data.getMonth() - indice
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Define mes com o valor ou expressão indicada.
                const mes =
                    // Compõe a operação com a expressão `${data.getFullYear()}-` +.
                    `${data.getFullYear()}-` +
                    // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                    // Linha 2 do modelo. Compõe o modelo com data.getMonth() + 1.
                    // Linha 3 do modelo. Compõe o modelo com ).padStart(2, "0")}`;.
                    `${String(
                        data.getMonth() + 1
                    ).padStart(2, "0")}`;

                // Acrescenta o mês e suas contagens à série do gráfico.
                serie.push({
                    // Usa o valor de mes na expressão em andamento.
                    mes,
                    // Define a propriedade usuarios com o valor indicado.
                    usuarios:
                        // Compõe a operação com a expressão usuariosPorMes[mes] || 0,.
                        usuariosPorMes[mes] || 0,
                    // Define a propriedade anuncios com o valor indicado.
                    anuncios:
                        // Compõe a operação com a expressão anunciosPorMes[mes] || 0.
                        anunciosPorMes[mes] || 0
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Configura os cabeçalhos da resposta para controlar o cache.
            res.set(
                // Fornece o texto literal usado nesta operação.
                "Cache-Control",
                // Fornece o texto literal usado nesta operação.
                "no-store, no-cache, must-revalidate"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,

                // Define a propriedade gerado_em com o valor indicado.
                gerado_em:
                    // Compõe a operação com a expressão new Date().toISOString(),.
                    new Date().toISOString(),

                // Define a propriedade usuarios com o valor indicado.
                usuarios: {
                    // Define a propriedade total com o valor indicado.
                    total:
                        // Compõe a operação com a expressão numero(usuarios.total),.
                        numero(usuarios.total),

                    // Define a propriedade individual com o valor indicado.
                    individual:
                        // Compõe a operação com a expressão numero(usuarios.individual),.
                        numero(usuarios.individual),

                    // Define a propriedade empresa com o valor indicado.
                    empresa:
                        // Compõe a operação com a expressão numero(usuarios.empresa),.
                        numero(usuarios.empresa),

                    // Define a propriedade admin com o valor indicado.
                    admin:
                        // Compõe a operação com a expressão numero(usuarios.admin),.
                        numero(usuarios.admin),

                    // Define a propriedade ativos com o valor indicado.
                    ativos:
                        // Compõe a operação com a expressão numero(usuarios.ativos),.
                        numero(usuarios.ativos),

                    // Define a propriedade bloqueados com o valor indicado.
                    bloqueados:
                        // Compõe a operação com a expressão numero(usuarios.bloqueados),.
                        numero(usuarios.bloqueados),

                    // Define a propriedade inativos com o valor indicado.
                    inativos:
                        // Compõe a operação com a expressão numero(usuarios.inativos),.
                        numero(usuarios.inativos),

                    // Define a propriedade novos_30d com o valor indicado.
                    novos_30d:
                        // Compõe a operação com a expressão numero(usuarios.novos_30d).
                        numero(usuarios.novos_30d)
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                },

                // Define a propriedade anuncios com o valor indicado.
                anuncios: {
                    // Define a propriedade total com o valor indicado.
                    total:
                        // Compõe a operação com a expressão numero(anuncios.total),.
                        numero(anuncios.total),

                    // Define a propriedade ativos com o valor indicado.
                    ativos:
                        // Compõe a operação com a expressão numero(anuncios.ativos),.
                        numero(anuncios.ativos),

                    // Define a propriedade visualizacoes com o valor indicado.
                    visualizacoes:
                        // Compõe a operação com a expressão numero(.
                        numero(
                            // Compõe a operação com a expressão anuncios.visualizacoes.
                            anuncios.visualizacoes
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        ),

                    // Define a propriedade novos_30d com o valor indicado.
                    novos_30d:
                        // Compõe a operação com a expressão numero(anuncios.novos_30d),.
                        numero(anuncios.novos_30d),

                    // Define a propriedade sem_foto com o valor indicado.
                    sem_foto:
                        // Compõe a operação com a expressão numero(anuncios.sem_foto).
                        numero(anuncios.sem_foto)
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                },

                // Define a propriedade pendencias com o valor indicado.
                pendencias: {
                    // Define a propriedade empresas_pendentes com o valor indicado.
                    empresas_pendentes:
                        // Usa o valor de empresasPendentes na expressão em andamento.
                        empresasPendentes,

                    // Define a propriedade denuncias_pendentes com o valor indicado.
                    denuncias_pendentes:
                        // Usa o valor de denunciasPendentes na expressão em andamento.
                        denunciasPendentes
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                },

                // Define a propriedade conversas com o valor indicado.
                conversas: {
                    // Define a propriedade total com o valor indicado.
                    total: totalConversas
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                },

                // Usa o valor de serie na expressão em andamento.
                serie,

                // Define a propriedade recentes com o valor indicado.
                recentes: {
                    // Define a propriedade usuarios com o valor indicado.
                    usuarios: usuariosRecentes,
                    // Define a propriedade anuncios com o valor indicado.
                    anuncios: anunciosRecentes
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha da operação anterior e permite a alternativa definida neste bloco.
        } catch (erro) {
            // Registra os detalhes da falha da rota no console.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro em GET /api/admin/resumo:",
                // Compõe a operação com a expressão erro.sqlMessage || erro.
                erro.sqlMessage || erro
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Erro ao montar o resumo administrativo."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================================
// GET /api/admin/usuarios
// ==========================================================

// Inicia a declaração de uma rota HTTP GET para consulta administrativa.
router.get(
    // Fornece o texto literal usado nesta operação.
    "/usuarios",
    // Exige a aprovação do middleware administrativo antes de executar o controlador.
    authAdmin,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
            // Linha 2 do modelo. Seleciona os campos ou contagens indicados.
            // Linha 3 do modelo. Compõe o modelo com id,.
            // Linha 4 do modelo. Compõe o modelo com nome,.
            // Linha 5 do modelo. Compõe o modelo com sobrenome,.
            // Linha 6 do modelo. Compõe o modelo com email,.
            // Linha 7 do modelo. Compõe o modelo com cpf,.
            // Linha 8 do modelo. Compõe o modelo com tipo,.
            // Linha 9 do modelo. Compõe o modelo com status,.
            // Linha 10 do modelo. Compõe o modelo com foto_perfil,.
            // Linha 11 do modelo. Compõe o modelo com criado_em.
            // Linha 12 do modelo. Separa visualmente as partes da consulta.
            // Linha 13 do modelo. Define a tabela ou subconsulta de origem dos dados.
            // Linha 14 do modelo. Separa visualmente as partes da consulta.
            // Linha 15 do modelo. Inicia as condições que restringem os registros.
            // Linha 16 do modelo. Separa visualmente as partes da consulta.
            // Linha 17 do modelo. Define os critérios de ordenação dos resultados.
            // Linha 18 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
            const usuarios = await consultar(`
                SELECT
                    id,
                    nome,
                    sobrenome,
                    email,
                    cpf,
                    tipo,
                    status,
                    foto_perfil,
                    criado_em

                  FROM usuarios

                 WHERE deleted_at IS NULL

                 ORDER BY id DESC
            `);

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Usa o valor de usuarios na expressão em andamento.
                usuarios
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha da operação anterior e permite a alternativa definida neste bloco.
        } catch (erro) {
            // Registra os detalhes da falha da rota no console.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao listar usuários:",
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
                    "Erro ao buscar usuários."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================================
// PUT /api/admin/usuarios/:id/tipo
// ==========================================================

// Inicia a declaração da rota HTTP PUT para alterar o tipo de acesso.
router.put(
    // Fornece o texto literal usado nesta operação.
    "/usuarios/:id/tipo",
    // Exige a aprovação do middleware administrativo antes de executar o controlador.
    authAdmin,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define usuarioId com o valor ou expressão indicada.
        const usuarioId =
            // Compõe a operação com a expressão Number(req.params.id);.
            Number(req.params.id);

        // Define tipo com o valor ou expressão indicada.
        const tipo =
            // Compõe a operação com a expressão normalizarTipo(req.body?.tipo);.
            normalizarTipo(req.body?.tipo);

        // Define senhaAdmin com o valor ou expressão indicada.
        const senhaAdmin =
            // Compõe a operação com a expressão String(.
            String(
                // Compõe a operação com a expressão req.body?.senhaAdmin || "".
                req.body?.senhaAdmin || ""
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define adminId com o valor ou expressão indicada.
        const adminId = idDoAdmin(req);

        // Verifica a condição antes de executar o bloco seguinte.
        if (
            // Compõe a operação com a expressão !Number.isInteger(usuarioId) ||.
            !Number.isInteger(usuarioId) ||
            // Compõe a operação com a expressão usuarioId <= 0.
            usuarioId <= 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "ID de usuário inválido."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (
            // Compõe a operação com a expressão ![.
            ![
                // Fornece o texto literal usado nesta operação.
                "admin",
                // Fornece o texto literal usado nesta operação.
                "empresa",
                // Fornece o texto literal usado nesta operação.
                "individual"
            // Compõe a operação com a expressão ].includes(tipo).
            ].includes(tipo)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Tipo de acesso inválido."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (!senhaAdmin) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Informe sua senha de administrador."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (!adminId) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(401).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Sessão administrativa inválida."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (
            // Compõe a operação com a expressão usuarioId === adminId &&.
            usuarioId === adminId &&
            // Compõe a operação com a expressão tipo !== "admin".
            tipo !== "admin"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Você não pode remover seu próprio acesso administrativo."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Define admin com o valor ou expressão indicada.
            const admin =
                // Aguarda a conclusão da operação assíncrona indicada.
                await consultarUm(
                    // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                    // Linha 2 do modelo. Seleciona os campos ou contagens indicados.
                    // Linha 3 do modelo. Define a tabela ou subconsulta de origem dos dados.
                    // Linha 4 do modelo. Inicia as condições que restringem os registros.
                    // Linha 5 do modelo. Exige também a condição indicada nesta linha.
                    // Linha 6 do modelo. Limita a quantidade de registros retornados.
                    // Linha 7 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                    `
                    SELECT senha
                      FROM usuarios
                     WHERE id = ?
                       AND deleted_at IS NULL
                     LIMIT 1
                    `,
                    // Compõe a operação com a expressão [adminId].
                    [adminId]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Verifica a condição antes de executar o bloco seguinte.
            if (!admin.senha) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro:
                        // Fornece o texto literal usado nesta operação.
                        "Administrador não encontrado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define senhaCorreta com o valor ou expressão indicada.
            const senhaCorreta =
                // Compara a senha administrativa informada com o hash consultado no banco.
                await bcrypt.compare(
                    // Usa o valor de senhaAdmin na expressão em andamento.
                    senhaAdmin,
                    // Compõe a operação com a expressão admin.senha.
                    admin.senha
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Verifica a condição antes de executar o bloco seguinte.
            if (!senhaCorreta) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(401).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro:
                        // Fornece o texto literal usado nesta operação.
                        "Senha de administrador incorreta."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão const [resultado] =.
            const [resultado] =
                // Executa a consulta SQL no pool de conexões.
                await db.query(
                    // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                    // Linha 2 do modelo. Define a tabela cujos registros serão atualizados.
                    // Linha 3 do modelo. Define o novo valor do campo atualizado.
                    // Linha 4 do modelo. Inicia as condições que restringem os registros.
                    // Linha 5 do modelo. Exige também a condição indicada nesta linha.
                    // Linha 6 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                    `
                    UPDATE usuarios
                       SET tipo = ?
                     WHERE id = ?
                       AND deleted_at IS NULL
                    `,
                    // Compõe a operação com a expressão [tipo, usuarioId].
                    [tipo, usuarioId]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Verifica a condição antes de executar o bloco seguinte.
            if (!resultado.affectedRows) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro:
                        // Fornece o texto literal usado nesta operação.
                        "Usuário não encontrado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Tipo de acesso atualizado com sucesso."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha da operação anterior e permite a alternativa definida neste bloco.
        } catch (erro) {
            // Registra os detalhes da falha da rota no console.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao alterar tipo:",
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
                    "Erro interno ao atualizar o usuário."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================================
// DELETE /api/admin/usuarios/:id
// Exclusão lógica para não quebrar veículos e mensagens.
// ==========================================================

// Inicia a declaração da rota HTTP DELETE para marcar a exclusão da conta.
router.delete(
    // Fornece o texto literal usado nesta operação.
    "/usuarios/:id",
    // Exige a aprovação do middleware administrativo antes de executar o controlador.
    authAdmin,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define usuarioId com o valor ou expressão indicada.
        const usuarioId =
            // Compõe a operação com a expressão Number(req.params.id);.
            Number(req.params.id);

        // Define senhaAdmin com o valor ou expressão indicada.
        const senhaAdmin =
            // Compõe a operação com a expressão String(.
            String(
                // Compõe a operação com a expressão req.body?.senhaAdmin || "".
                req.body?.senhaAdmin || ""
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define adminId com o valor ou expressão indicada.
        const adminId = idDoAdmin(req);

        // Verifica a condição antes de executar o bloco seguinte.
        if (
            // Compõe a operação com a expressão !Number.isInteger(usuarioId) ||.
            !Number.isInteger(usuarioId) ||
            // Compõe a operação com a expressão usuarioId <= 0.
            usuarioId <= 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "ID de usuário inválido."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (!senhaAdmin) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Informe sua senha de administrador."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (!adminId) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(401).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Sessão administrativa inválida."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (usuarioId === adminId) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Você não pode excluir sua própria conta administrativa."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Define admin com o valor ou expressão indicada.
            const admin =
                // Aguarda a conclusão da operação assíncrona indicada.
                await consultarUm(
                    // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                    // Linha 2 do modelo. Seleciona os campos ou contagens indicados.
                    // Linha 3 do modelo. Define a tabela ou subconsulta de origem dos dados.
                    // Linha 4 do modelo. Inicia as condições que restringem os registros.
                    // Linha 5 do modelo. Exige também a condição indicada nesta linha.
                    // Linha 6 do modelo. Limita a quantidade de registros retornados.
                    // Linha 7 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                    `
                    SELECT senha
                      FROM usuarios
                     WHERE id = ?
                       AND deleted_at IS NULL
                     LIMIT 1
                    `,
                    // Compõe a operação com a expressão [adminId].
                    [adminId]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Verifica a condição antes de executar o bloco seguinte.
            if (!admin.senha) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro:
                        // Fornece o texto literal usado nesta operação.
                        "Administrador não encontrado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define senhaCorreta com o valor ou expressão indicada.
            const senhaCorreta =
                // Compara a senha administrativa informada com o hash consultado no banco.
                await bcrypt.compare(
                    // Usa o valor de senhaAdmin na expressão em andamento.
                    senhaAdmin,
                    // Compõe a operação com a expressão admin.senha.
                    admin.senha
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Verifica a condição antes de executar o bloco seguinte.
            if (!senhaCorreta) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(401).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro:
                        // Fornece o texto literal usado nesta operação.
                        "Senha de administrador incorreta."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão const [resultado] =.
            const [resultado] =
                // Executa a consulta SQL no pool de conexões.
                await db.query(
                    // Linha 1 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                    // Linha 2 do modelo. Define a tabela cujos registros serão atualizados.
                    // Linha 3 do modelo. Define o novo valor do campo atualizado.
                    // Linha 4 do modelo. Inicia as condições que restringem os registros.
                    // Linha 5 do modelo. Exige também a condição indicada nesta linha.
                    // Linha 6 do modelo. Abre ou fecha o modelo de texto usado nesta operação.
                    `
                    UPDATE usuarios
                       SET deleted_at = NOW()
                     WHERE id = ?
                       AND deleted_at IS NULL
                    `,
                    // Compõe a operação com a expressão [usuarioId].
                    [usuarioId]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Verifica a condição antes de executar o bloco seguinte.
            if (!resultado.affectedRows) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro:
                        // Fornece o texto literal usado nesta operação.
                        "Usuário não encontrado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Usuário removido com sucesso."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha da operação anterior e permite a alternativa definida neste bloco.
        } catch (erro) {
            // Registra os detalhes da falha da rota no console.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao remover usuário:",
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
                    "Erro interno ao remover o usuário."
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