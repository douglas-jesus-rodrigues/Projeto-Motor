// Ativa o modo estrito do JavaScript.
"use strict";

// Define db com o valor ou expressão indicada.
const db = require("../config/db");

// Define MOTIVOS_PERMITIDOS com o valor ou expressão indicada.
const MOTIVOS_PERMITIDOS = new Set([
    // Fornece o texto literal usado nesta operação.
    "fraude",
    // Fornece o texto literal usado nesta operação.
    "conteudo_inadequado",
    // Fornece o texto literal usado nesta operação.
    "informacao_falsa",
    // Fornece o texto literal usado nesta operação.
    "duplicado",
    // Fornece o texto literal usado nesta operação.
    "outro"
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
]);

// Interpreta o valor como inteiro decimal e usa o padrão quando o resultado não é positivo.
function inteiroPositivo(
    // Usa o valor de valor na expressão em andamento.
    valor,
    // Compõe a operação com a expressão padrao = null.
    padrao = null
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define numero com o valor ou expressão indicada.
    const numero =
        // Compõe a operação com a expressão Number.parseInt(valor, 10);.
        Number.parseInt(valor, 10);

    // Retorna o resultado indicado e encerra esta execução da função.
    return (
        // Compõe a operação com a expressão Number.isInteger(numero) &&.
        Number.isInteger(numero) &&
        // Compõe a operação com a expressão numero > 0.
        numero > 0
            // Seleciona este resultado quando a condição é verdadeira.
            ? numero
            // Seleciona o resultado alternativo da condição.
            : padrao
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Converte o valor para texto, remove espaços externos e limita seu comprimento.
function limitarTexto(
    // Usa o valor de valor na expressão em andamento.
    valor,
    // Usa o valor de tamanho na expressão em andamento.
    tamanho
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Retorna o resultado indicado e encerra esta execução da função.
    return String(valor ?? "")
        // Remove os espaços no início e no final do texto.
        .trim()
        // Limita o texto ao comprimento máximo informado.
        .slice(0, tamanho);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Obtém o primeiro endereço encaminhado ou o endereço da conexão e limita seu tamanho.
function ipDaRequisicao(req) {
    // Define encaminhado com o valor ou expressão indicada.
    const encaminhado =
        // Compõe a operação com a expressão req.headers["x-forwarded-for"];.
        req.headers["x-forwarded-for"];

    // Define ip com o valor ou expressão indicada.
    const ip = Array.isArray(encaminhado)
        // Seleciona este resultado quando a condição é verdadeira.
        ? encaminhado[0]
        // Seleciona o resultado alternativo da condição.
        : String(
            // Compõe a operação com a expressão encaminhado ||.
            encaminhado ||
            // Compõe a operação com a expressão req.ip ||.
            req.ip ||
            // Compõe a operação com a expressão req.socket?.remoteAddress ||.
            req.socket?.remoteAddress ||
            // Fornece o texto literal usado nesta operação.
            ""
        // Compõe a operação com a expressão ).split(",")[0];.
        ).split(",")[0];

    // Retorna o resultado indicado e encerra esta execução da função.
    return (
        // Compõe a operação com a expressão limitarTexto(ip, 45) ||.
        limitarTexto(ip, 45) ||
        // Usa o valor de null na expressão em andamento.
        null
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Consulta em paralelo as denúncias pendentes e os totais registrados na auditoria.
async function obterResumo() {
    // Compõe a operação com a expressão const [.
    const [
        // Compõe a operação com a expressão [pendentes],.
        [pendentes],
        // Compõe a operação com a expressão [auditoria].
        [auditoria]
    // Aguarda em conjunto as consultas independentes listadas a seguir.
    ] = await Promise.all([
        // Executa uma consulta no pool de conexões do banco.
        db.query(
            // Linha 1 do SQL. Abre ou fecha o texto SQL usado na consulta.
            // Linha 2 do SQL. Conta os registros correspondentes ao filtro.
            // Linha 3 do SQL. Define a tabela de origem dos registros.
            // Linha 4 do SQL. Inicia as condições que restringem os registros.
            // Linha 5 do SQL. Abre ou fecha o texto SQL usado na consulta.
            `
            SELECT COUNT(*) AS total
            FROM denuncias
            WHERE status = 'pendente'
            `
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ),

        // Executa uma consulta no pool de conexões do banco.
        db.query(
            // Linha 1 do SQL. Abre ou fecha o texto SQL usado na consulta.
            // Linha 2 do SQL. Inicia a seleção dos campos ou resultados da consulta.
            // Linha 3 do SQL. Conta as linhas em que a condição somada é verdadeira.
            // Linha 4 do SQL. Compõe a consulta SQL com acao = 'moderacao_manter'.
            // Linha 5 do SQL. Compõe a consulta SQL com ) AS mantidos,.
            // Linha 6 do SQL. Separa os trechos da consulta para facilitar sua leitura.
            // Linha 7 do SQL. Conta as linhas em que a condição somada é verdadeira.
            // Linha 8 do SQL. Compõe a consulta SQL com acao = 'moderacao_restringir'.
            // Linha 9 do SQL. Compõe a consulta SQL com ) AS restringidos,.
            // Linha 10 do SQL. Separa os trechos da consulta para facilitar sua leitura.
            // Linha 11 do SQL. Conta as linhas em que a condição somada é verdadeira.
            // Linha 12 do SQL. Verifica se o registro foi criado na data atual do servidor MySQL.
            // Linha 13 do SQL. Compõe a consulta SQL com ) AS resolvidas_hoje.
            // Linha 14 do SQL. Separa os trechos da consulta para facilitar sua leitura.
            // Linha 15 do SQL. Define a tabela de origem dos registros.
            // Linha 16 do SQL. Separa os trechos da consulta para facilitar sua leitura.
            // Linha 17 do SQL. Inicia as condições que restringem os registros.
            // Linha 18 do SQL. Compõe a consulta SQL com 'moderacao_manter',.
            // Linha 19 do SQL. Compõe a consulta SQL com 'moderacao_restringir'.
            // Linha 20 do SQL. Delimita o agrupamento de campos, valores ou condições SQL.
            // Linha 21 do SQL. Abre ou fecha o texto SQL usado na consulta.
            `
            SELECT
                SUM(
                    acao = 'moderacao_manter'
                ) AS mantidos,

                SUM(
                    acao = 'moderacao_restringir'
                ) AS restringidos,

                SUM(
                    DATE(criado_em) = CURDATE()
                ) AS resolvidas_hoje

            FROM audit_log

            WHERE acao IN (
                'moderacao_manter',
                'moderacao_restringir'
            )
            `
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ]);

    // Retorna o resultado indicado e encerra esta execução da função.
    return {
        // Define a propriedade pendentes com o valor indicado.
        pendentes:
            // Compõe a operação com a expressão Number(.
            Number(
                // Compõe a operação com a expressão pendentes[0]?.total.
                pendentes[0]?.total
            // Compõe a operação com a expressão ) || 0,.
            ) || 0,

        // Define a propriedade resolvidas_hoje com o valor indicado.
        resolvidas_hoje:
            // Compõe a operação com a expressão Number(.
            Number(
                // Compõe a operação com a expressão auditoria[0].
                auditoria[0]
                    // Seleciona este resultado quando a condição é verdadeira.
                    ?.resolvidas_hoje
            // Compõe a operação com a expressão ) || 0,.
            ) || 0,

        // Define a propriedade mantidos com o valor indicado.
        mantidos:
            // Compõe a operação com a expressão Number(.
            Number(
                // Compõe a operação com a expressão auditoria[0].
                auditoria[0]
                    // Seleciona este resultado quando a condição é verdadeira.
                    ?.mantidos
            // Compõe a operação com a expressão ) || 0,.
            ) || 0,

        // Define a propriedade restringidos com o valor indicado.
        restringidos:
            // Compõe a operação com a expressão Number(.
            Number(
                // Compõe a operação com a expressão auditoria[0].
                auditoria[0]
                    // Seleciona este resultado quando a condição é verdadeira.
                    ?.restringidos
            // Compõe a operação com a expressão ) || 0.
            ) || 0
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================
// LISTAR DENÚNCIAS
// GET /api/moderacao/denuncias
// ==========================================
// Exporta o controlador que lista as denúncias pendentes com filtros e paginação.
exports.listarDenuncias =
// Define a função assíncrona que processa a requisição e envia a resposta.
async (req, res) => {
    // Define pagina com o valor ou expressão indicada.
    const pagina =
        // Compõe a operação com a expressão inteiroPositivo(.
        inteiroPositivo(
            // Compõe a operação com a expressão req.query.pagina,.
            req.query.pagina,
            // Usa o valor de 1 na expressão em andamento.
            1
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Define limite com o valor ou expressão indicada.
    const limite = Math.min(
        // Compõe a operação com a expressão inteiroPositivo(.
        inteiroPositivo(
            // Compõe a operação com a expressão req.query.limite,.
            req.query.limite,
            // Usa o valor de 9 na expressão em andamento.
            9
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ),
        // Usa o valor de 30 na expressão em andamento.
        30
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Define offset com o valor ou expressão indicada.
    const offset =
        // Compõe a operação com a expressão (pagina - 1) * limite;.
        (pagina - 1) * limite;

    // Define busca com o valor ou expressão indicada.
    const busca =
        // Compõe a operação com a expressão limitarTexto(.
        limitarTexto(
            // Compõe a operação com a expressão req.query.busca,.
            req.query.busca,
            // Usa o valor de 100 na expressão em andamento.
            100
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Define motivoRecebido com o valor ou expressão indicada.
    const motivoRecebido =
        // Compõe a operação com a expressão limitarTexto(.
        limitarTexto(
            // Compõe a operação com a expressão req.query.motivo,.
            req.query.motivo,
            // Usa o valor de 50 na expressão em andamento.
            50
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Define motivo com o valor ou expressão indicada.
    const motivo =
        // Compõe a operação com a expressão MOTIVOS_PERMITIDOS.has(.
        MOTIVOS_PERMITIDOS.has(
            // Usa o valor de motivoRecebido na expressão em andamento.
            motivoRecebido
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
            // Seleciona este resultado quando a condição é verdadeira.
            ? motivoRecebido
            // Seleciona o resultado alternativo da condição.
            : "";

    // Define direcao com o valor ou expressão indicada.
    const direcao =
        // Compõe a operação com a expressão req.query.ordem ===.
        req.query.ordem ===
        // Fornece o texto literal usado nesta operação.
        "mais_recentes"
            // Seleciona este resultado quando a condição é verdadeira.
            ? "DESC"
            // Seleciona o resultado alternativo da condição.
            : "ASC";

    // Define filtros com o valor ou expressão indicada.
    const filtros = [
        // Fornece o texto literal usado nesta operação.
        "d.status = 'pendente'"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ];

    // Define parametros com o valor ou expressão indicada.
    const parametros = [];

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (motivo) {
        // Acrescenta uma condição à lista de filtros da consulta.
        filtros.push(
            // Fornece o texto literal usado nesta operação.
            "d.motivo = ?"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Acrescenta os valores usados nos parâmetros da consulta SQL.
        parametros.push(motivo);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (busca) {
        // Acrescenta uma condição à lista de filtros da consulta.
        filtros.push(
            // Linha 1 do SQL. Abre ou fecha o texto SQL usado na consulta.
            // Linha 2 do SQL. Delimita o agrupamento de campos, valores ou condições SQL.
            // Linha 3 do SQL. Converte o identificador em texto para a busca parcial.
            // Linha 4 do SQL. Acrescenta uma alternativa de correspondência à busca.
            // Linha 5 do SQL. Acrescenta uma alternativa de correspondência à busca.
            // Linha 6 do SQL. Acrescenta uma alternativa de correspondência à busca.
            // Linha 7 do SQL. Acrescenta uma alternativa de correspondência à busca.
            // Linha 8 do SQL. Compõe a consulta SQL com ' ',.
            // Linha 9 do SQL. Compõe a consulta SQL com m.nome,.
            // Linha 10 do SQL. Compõe a consulta SQL com mo.nome,.
            // Linha 11 do SQL. Compõe a consulta SQL com v.versao.
            // Linha 12 do SQL. Compara o campo com o padrão fornecido separadamente nos parâmetros.
            // Linha 13 do SQL. Delimita o agrupamento de campos, valores ou condições SQL.
            // Linha 14 do SQL. Abre ou fecha o texto SQL usado na consulta.
            `
            (
                CAST(d.id AS CHAR) LIKE ?
                OR CAST(v.id AS CHAR) LIKE ?
                OR m.nome LIKE ?
                OR mo.nome LIKE ?
                OR CONCAT_WS(
                    ' ',
                    m.nome,
                    mo.nome,
                    v.versao
                ) LIKE ?
            )
            `
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define termo com o valor ou expressão indicada.
        const termo =
            // Compõe a operação com a expressão `%${busca}%`;.
            `%${busca}%`;

        // Acrescenta os valores usados nos parâmetros da consulta SQL.
        parametros.push(
            // Usa o valor de termo na expressão em andamento.
            termo,
            // Usa o valor de termo na expressão em andamento.
            termo,
            // Usa o valor de termo na expressão em andamento.
            termo,
            // Usa o valor de termo na expressão em andamento.
            termo,
            // Usa o valor de termo na expressão em andamento.
            termo
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define where com o valor ou expressão indicada.
    const where =
        // Compõe a operação com a expressão filtros.join(" AND ");.
        filtros.join(" AND ");

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Compõe a operação com a expressão const [.
        const [
            // Compõe a operação com a expressão [contagem],.
            [contagem],
            // Compõe a operação com a expressão [denuncias],.
            [denuncias],
            // Usa o valor de resumo na expressão em andamento.
            resumo
        // Aguarda em conjunto as consultas independentes listadas a seguir.
        ] = await Promise.all([
            // Executa uma consulta no pool de conexões do banco.
            db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL usado na consulta.
                // Linha 2 do SQL. Inicia a seleção dos campos ou resultados da consulta.
                // Linha 3 do SQL. Compõe a consulta SQL com COUNT(*) AS total.
                // Linha 4 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 5 do SQL. Define a tabela de origem dos registros.
                // Linha 6 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 7 do SQL. Relaciona somente registros com um veículo correspondente.
                // Linha 8 do SQL. Define a correspondência entre as tabelas relacionadas.
                // Linha 9 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 10 do SQL. Acrescenta os dados relacionados quando existem, preservando o registro principal.
                // Linha 11 do SQL. Define a correspondência entre as tabelas relacionadas.
                // Linha 12 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 13 do SQL. Acrescenta os dados relacionados quando existem, preservando o registro principal.
                // Linha 14 do SQL. Define a correspondência entre as tabelas relacionadas.
                // Linha 15 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 16 do SQL. Inicia as condições que restringem os registros.
                // Linha 17 do SQL. Abre ou fecha o texto SQL usado na consulta.
                `
                SELECT
                    COUNT(*) AS total

                FROM denuncias d

                INNER JOIN veiculos v
                    ON v.id = d.veiculo_id

                LEFT JOIN marca m
                    ON m.id = v.marca_id

                LEFT JOIN modelo mo
                    ON mo.id = v.modelo_id

                WHERE ${where}
                `,
                // Usa o valor de parametros na expressão em andamento.
                parametros
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ),

            // Executa uma consulta no pool de conexões do banco.
            db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL usado na consulta.
                // Linha 2 do SQL. Inicia a seleção dos campos ou resultados da consulta.
                // Linha 3 do SQL. Compõe a consulta SQL com d.id AS denuncia_id,.
                // Linha 4 do SQL. Compõe a consulta SQL com d.veiculo_id,.
                // Linha 5 do SQL. Compõe a consulta SQL com d.motivo,.
                // Linha 6 do SQL. Compõe a consulta SQL com d.descricao,.
                // Linha 7 do SQL. Compõe a consulta SQL com d.status,.
                // Linha 8 do SQL. Compõe a consulta SQL com d.criado_em,.
                // Linha 9 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 10 do SQL. Compõe a consulta SQL com v.ano_fabricacao,.
                // Linha 11 do SQL. Compõe a consulta SQL com v.ano_modelo,.
                // Linha 12 do SQL. Compõe a consulta SQL com v.preco,.
                // Linha 13 do SQL. Compõe a consulta SQL com v.versao,.
                // Linha 14 do SQL. Compõe a consulta SQL com v.status_anuncio_id,.
                // Linha 15 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 16 do SQL. Compõe a consulta SQL com m.nome AS marca_nome,.
                // Linha 17 do SQL. Compõe a consulta SQL com mo.nome AS modelo_nome,.
                // Linha 18 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 19 do SQL. Delimita o agrupamento de campos, valores ou condições SQL.
                // Linha 20 do SQL. Inicia a seleção dos campos ou resultados da consulta.
                // Linha 21 do SQL. Compõe a consulta SQL com fv.imagem.
                // Linha 22 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 23 do SQL. Define a tabela de origem dos registros.
                // Linha 24 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 25 do SQL. Inicia as condições que restringem os registros.
                // Linha 26 do SQL. Compõe a consulta SQL com fv.veiculo_id = v.id.
                // Linha 27 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 28 do SQL. Inicia os critérios de ordenação dos resultados.
                // Linha 29 do SQL. Aplica a prioridade e a direção de ordenação deste campo.
                // Linha 30 do SQL. Aplica a prioridade e a direção de ordenação deste campo.
                // Linha 31 do SQL. Aplica a prioridade e a direção de ordenação deste campo.
                // Linha 32 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 33 do SQL. Limita os registros retornados e aplica o deslocamento quando informado.
                // Linha 34 do SQL. Compõe a consulta SQL com ) AS imagem.
                // Linha 35 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 36 do SQL. Define a tabela de origem dos registros.
                // Linha 37 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 38 do SQL. Relaciona somente registros com um veículo correspondente.
                // Linha 39 do SQL. Define a correspondência entre as tabelas relacionadas.
                // Linha 40 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 41 do SQL. Acrescenta os dados relacionados quando existem, preservando o registro principal.
                // Linha 42 do SQL. Define a correspondência entre as tabelas relacionadas.
                // Linha 43 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 44 do SQL. Acrescenta os dados relacionados quando existem, preservando o registro principal.
                // Linha 45 do SQL. Define a correspondência entre as tabelas relacionadas.
                // Linha 46 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 47 do SQL. Inicia as condições que restringem os registros.
                // Linha 48 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 49 do SQL. Inicia os critérios de ordenação dos resultados.
                // Linha 50 do SQL. Aplica a prioridade e a direção de ordenação deste campo.
                // Linha 51 do SQL. Aplica a prioridade e a direção de ordenação deste campo.
                // Linha 52 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 53 do SQL. Limita os registros retornados e aplica o deslocamento quando informado.
                // Linha 54 do SQL. Abre ou fecha o texto SQL usado na consulta.
                `
                SELECT
                    d.id AS denuncia_id,
                    d.veiculo_id,
                    d.motivo,
                    d.descricao,
                    d.status,
                    d.criado_em,

                    v.ano_fabricacao,
                    v.ano_modelo,
                    v.preco,
                    v.versao,
                    v.status_anuncio_id,

                    m.nome AS marca_nome,
                    mo.nome AS modelo_nome,

                    (
                        SELECT
                            fv.imagem

                        FROM fotos_veiculos fv

                        WHERE
                            fv.veiculo_id = v.id

                        ORDER BY
                            fv.principal DESC,
                            fv.ordem ASC,
                            fv.id ASC

                        LIMIT 1
                    ) AS imagem

                FROM denuncias d

                INNER JOIN veiculos v
                    ON v.id = d.veiculo_id

                LEFT JOIN marca m
                    ON m.id = v.marca_id

                LEFT JOIN modelo mo
                    ON mo.id = v.modelo_id

                WHERE ${where}

                ORDER BY
                    d.criado_em ${direcao},
                    d.id ${direcao}

                LIMIT ? OFFSET ?
                `,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Continua a expressão com o método ou propriedade indicado.
                    ...parametros,
                    // Usa o valor de limite na expressão em andamento.
                    limite,
                    // Usa o valor de offset na expressão em andamento.
                    offset
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ),

            // Compõe a operação com a expressão obterResumo().
            obterResumo()
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ]);

        // Define total com o valor ou expressão indicada.
        const total =
            // Compõe a operação com a expressão Number(.
            Number(
                // Compõe a operação com a expressão contagem[0]?.total.
                contagem[0]?.total
            // Compõe a operação com a expressão ) || 0;.
            ) || 0;

        // Define totalPaginas com o valor ou expressão indicada.
        const totalPaginas =
            // Compõe a operação com a expressão Math.max(.
            Math.max(
                // Usa o valor de 1 na expressão em andamento.
                1,
                // Compõe a operação com a expressão Math.ceil(.
                Math.ceil(
                    // Compõe a operação com a expressão total / limite.
                    total / limite
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Retorna o resultado indicado e encerra esta execução da função.
        return res
            // Define o código HTTP que será enviado ao cliente.
            .status(200)
            // Envia os dados da resposta em formato JSON.
            .json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Usa o valor de denuncias na expressão em andamento.
                denuncias,
                // Usa o valor de pagina na expressão em andamento.
                pagina,
                // Usa o valor de limite na expressão em andamento.
                limite,
                // Usa o valor de total na expressão em andamento.
                total,
                // Usa o valor de totalPaginas na expressão em andamento.
                totalPaginas,
                // Usa o valor de resumo na expressão em andamento.
                resumo
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
    // Trata a falha ocorrida durante a operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error(
            // Fornece o texto literal usado nesta operação.
            "❌ Erro ao listar denúncias:",
            // Compõe a operação com a expressão erro.sqlMessage ||.
            erro.sqlMessage ||
            // Compõe a operação com a expressão erro.message ||.
            erro.message ||
            // Usa o valor de erro na expressão em andamento.
            erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Retorna o resultado indicado e encerra esta execução da função.
        return res
            // Define o código HTTP que será enviado ao cliente.
            .status(500)
            // Envia os dados da resposta em formato JSON.
            .json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Não foi possível carregar as denúncias."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// ==========================================
// RESOLVER DENÚNCIA
// POST /api/moderacao/denuncias/:id/resolver
// ==========================================
// Exporta o controlador que registra a decisão de moderação em uma transação.
exports.resolverDenuncia =
// Define a função assíncrona que processa a requisição e envia a resposta.
async (req, res) => {
    // Define denunciaId com o valor ou expressão indicada.
    const denunciaId =
        // Compõe a operação com a expressão inteiroPositivo(.
        inteiroPositivo(
            // Compõe a operação com a expressão req.params.id.
            req.params.id
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Define acao com o valor ou expressão indicada.
    const acao =
        // Compõe a operação com a expressão limitarTexto(.
        limitarTexto(
            // Compõe a operação com a expressão req.body?.acao,.
            req.body?.acao,
            // Usa o valor de 20 na expressão em andamento.
            20
        // Compõe a operação com a expressão ).toLowerCase();.
        ).toLowerCase();

    // Define justificativa com o valor ou expressão indicada.
    const justificativa =
        // Compõe a operação com a expressão limitarTexto(.
        limitarTexto(
            // Compõe a operação com a expressão req.body?.justificativa,.
            req.body?.justificativa,
            // Usa o valor de 500 na expressão em andamento.
            500
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!denunciaId) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return res
            // Define o código HTTP que será enviado ao cliente.
            .status(400)
            // Envia os dados da resposta em formato JSON.
            .json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "ID da denúncia inválido."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão ![.
        ![
            // Fornece o texto literal usado nesta operação.
            "manter",
            // Fornece o texto literal usado nesta operação.
            "restringir"
        // Compõe a operação com a expressão ].includes(acao).
        ].includes(acao)
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return res
            // Define o código HTTP que será enviado ao cliente.
            .status(400)
            // Envia os dados da resposta em formato JSON.
            .json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Ação de moderação inválida."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão justificativa.length < 10.
        justificativa.length < 10
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return res
            // Define o código HTTP que será enviado ao cliente.
            .status(400)
            // Envia os dados da resposta em formato JSON.
            .json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "A justificativa deve possuir pelo menos 10 caracteres."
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
            // Reserva uma conexão do pool para executar todas as etapas da transação.
            await db.getConnection();

        // Aguarda a conclusão da operação assíncrona indicada.
        await conexao
            // Inicia a transação que agrupa as alterações da decisão.
            .beginTransaction();

        // Compõe a operação com a expressão const [registros] =.
        const [registros] =
            // Executa a consulta na conexão reservada para esta transação.
            await conexao.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL usado na consulta.
                // Linha 2 do SQL. Inicia a seleção dos campos ou resultados da consulta.
                // Linha 3 do SQL. Compõe a consulta SQL com d.id,.
                // Linha 4 do SQL. Compõe a consulta SQL com d.veiculo_id,.
                // Linha 5 do SQL. Compõe a consulta SQL com d.motivo,.
                // Linha 6 do SQL. Compõe a consulta SQL com d.status,.
                // Linha 7 do SQL. Compõe a consulta SQL com v.status_anuncio_id.
                // Linha 8 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 9 do SQL. Define a tabela de origem dos registros.
                // Linha 10 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 11 do SQL. Relaciona somente registros com um veículo correspondente.
                // Linha 12 do SQL. Define a correspondência entre as tabelas relacionadas.
                // Linha 13 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 14 do SQL. Inicia as condições que restringem os registros.
                // Linha 15 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 16 do SQL. Limita os registros retornados e aplica o deslocamento quando informado.
                // Linha 17 do SQL. Bloqueia os registros selecionados para atualização até o fim da transação.
                // Linha 18 do SQL. Abre ou fecha o texto SQL usado na consulta.
                `
                SELECT
                    d.id,
                    d.veiculo_id,
                    d.motivo,
                    d.status,
                    v.status_anuncio_id

                FROM denuncias d

                INNER JOIN veiculos v
                    ON v.id = d.veiculo_id

                WHERE d.id = ?

                LIMIT 1
                FOR UPDATE
                `,
                // Compõe a operação com a expressão [denunciaId].
                [denunciaId]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define denuncia com o valor ou expressão indicada.
        const denuncia =
            // Compõe a operação com a expressão registros[0];.
            registros[0];

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!denuncia) {
            // Desfaz as alterações ainda não confirmadas desta transação.
            await conexao.rollback();

            // Retorna o resultado indicado e encerra esta execução da função.
            return res
                // Define o código HTTP que será enviado ao cliente.
                .status(404)
                // Envia os dados da resposta em formato JSON.
                .json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade mensagem com o valor indicado.
                    mensagem:
                        // Fornece o texto literal usado nesta operação.
                        "Denúncia não encontrada."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão denuncia.status !==.
            denuncia.status !==
            // Fornece o texto literal usado nesta operação.
            "pendente"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Desfaz as alterações ainda não confirmadas desta transação.
            await conexao.rollback();

            // Retorna o resultado indicado e encerra esta execução da função.
            return res
                // Define o código HTTP que será enviado ao cliente.
                .status(409)
                // Envia os dados da resposta em formato JSON.
                .json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade mensagem com o valor indicado.
                    mensagem:
                        // Fornece o texto literal usado nesta operação.
                        "Esta denúncia já foi analisada."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define statusFinal com o valor ou expressão indicada.
        const statusFinal =
            // Compõe a operação com a expressão acao === "manter".
            acao === "manter"
                // Seleciona este resultado quando a condição é verdadeira.
                ? "recusada"
                // Seleciona o resultado alternativo da condição.
                : "resolvida";

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão acao === "restringir".
            acao === "restringir"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Executa a consulta na conexão reservada para esta transação.
            await conexao.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL usado na consulta.
                // Linha 2 do SQL. Inicia a inclusão dos campos indicados na tabela.
                // Linha 3 do SQL. Compõe a consulta SQL com id,.
                // Linha 4 do SQL. Compõe a consulta SQL com nome,.
                // Linha 5 do SQL. Compõe a consulta SQL com descricao.
                // Linha 6 do SQL. Delimita o agrupamento de campos, valores ou condições SQL.
                // Linha 7 do SQL. Inicia os valores do registro que será inserido.
                // Linha 8 do SQL. Compõe a consulta SQL com 2,.
                // Linha 9 do SQL. Compõe a consulta SQL com 'Restrito',.
                // Linha 10 do SQL. Compõe a consulta SQL com 'Anúncio restringido pela moderação'.
                // Linha 11 do SQL. Delimita o agrupamento de campos, valores ou condições SQL.
                // Linha 12 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 13 do SQL. Define a correspondência entre as tabelas relacionadas.
                // Linha 14 do SQL. Compõe a consulta SQL com nome = VALUES(nome),.
                // Linha 15 do SQL. Compõe a consulta SQL com descricao = VALUES(descricao).
                // Linha 16 do SQL. Abre ou fecha o texto SQL usado na consulta.
                `
                INSERT INTO status_anuncio (
                    id,
                    nome,
                    descricao
                )
                VALUES (
                    2,
                    'Restrito',
                    'Anúncio restringido pela moderação'
                )

                ON DUPLICATE KEY UPDATE
                    nome = VALUES(nome),
                    descricao = VALUES(descricao)
                `
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Executa a consulta na conexão reservada para esta transação.
            await conexao.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL usado na consulta.
                // Linha 2 do SQL. Define a tabela cujos registros serão atualizados.
                // Linha 3 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 4 do SQL. Inicia as atribuições que alteram os campos do registro.
                // Linha 5 do SQL. Compõe a consulta SQL com status_anuncio_id = 2,.
                // Linha 6 do SQL. Compõe a consulta SQL com atualizado_em = NOW().
                // Linha 7 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 8 do SQL. Inicia as condições que restringem os registros.
                // Linha 9 do SQL. Abre ou fecha o texto SQL usado na consulta.
                `
                UPDATE veiculos

                SET
                    status_anuncio_id = 2,
                    atualizado_em = NOW()

                WHERE id = ?
                `,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Compõe a operação com a expressão denuncia.veiculo_id.
                    denuncia.veiculo_id
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Executa a consulta na conexão reservada para esta transação.
        await conexao.query(
            // Linha 1 do SQL. Abre ou fecha o texto SQL usado na consulta.
            // Linha 2 do SQL. Define a tabela cujos registros serão atualizados.
            // Linha 3 do SQL. Separa os trechos da consulta para facilitar sua leitura.
            // Linha 4 do SQL. Inicia as atribuições que alteram os campos do registro.
            // Linha 5 do SQL. Separa os trechos da consulta para facilitar sua leitura.
            // Linha 6 do SQL. Inicia as condições que restringem os registros.
            // Linha 7 do SQL. Abre ou fecha o texto SQL usado na consulta.
            `
            UPDATE denuncias

            SET status = ?

            WHERE id = ?
            `,
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            [
                // Usa o valor de statusFinal na expressão em andamento.
                statusFinal,
                // Usa o valor de denunciaId na expressão em andamento.
                denunciaId
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Executa a consulta na conexão reservada para esta transação.
        await conexao.query(
            // Linha 1 do SQL. Abre ou fecha o texto SQL usado na consulta.
            // Linha 2 do SQL. Inicia a inclusão dos campos indicados na tabela.
            // Linha 3 do SQL. Compõe a consulta SQL com usuario_id,.
            // Linha 4 do SQL. Compõe a consulta SQL com acao,.
            // Linha 5 do SQL. Compõe a consulta SQL com tabela_afetada,.
            // Linha 6 do SQL. Compõe a consulta SQL com registro_id,.
            // Linha 7 do SQL. Compõe a consulta SQL com dados_antigos,.
            // Linha 8 do SQL. Compõe a consulta SQL com dados_novos,.
            // Linha 9 do SQL. Compõe a consulta SQL com ip_origem.
            // Linha 10 do SQL. Delimita o agrupamento de campos, valores ou condições SQL.
            // Linha 11 do SQL. Inicia os valores do registro que será inserido.
            // Linha 12 do SQL. Reserva uma posição para o valor fornecido separadamente à consulta.
            // Linha 13 do SQL. Reserva uma posição para o valor fornecido separadamente à consulta.
            // Linha 14 do SQL. Compõe a consulta SQL com 'denuncias',.
            // Linha 15 do SQL. Reserva uma posição para o valor fornecido separadamente à consulta.
            // Linha 16 do SQL. Reserva uma posição para o valor fornecido separadamente à consulta.
            // Linha 17 do SQL. Reserva uma posição para o valor fornecido separadamente à consulta.
            // Linha 18 do SQL. Reserva uma posição para o valor fornecido separadamente à consulta.
            // Linha 19 do SQL. Delimita o agrupamento de campos, valores ou condições SQL.
            // Linha 20 do SQL. Abre ou fecha o texto SQL usado na consulta.
            `
            INSERT INTO audit_log (
                usuario_id,
                acao,
                tabela_afetada,
                registro_id,
                dados_antigos,
                dados_novos,
                ip_origem
            )
            VALUES (
                ?,
                ?,
                'denuncias',
                ?,
                ?,
                ?,
                ?
            )
            `,
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            [
                // Compõe a operação com a expressão req.admin?.id || null,.
                req.admin?.id || null,

                // Compõe a operação com a expressão `moderacao_${acao}`,.
                `moderacao_${acao}`,

                // Usa o valor de denunciaId na expressão em andamento.
                denunciaId,

                // Converte os dados de auditoria em texto JSON para armazenamento.
                JSON.stringify({
                    // Define a propriedade status com o valor indicado.
                    status:
                        // Compõe a operação com a expressão denuncia.status,.
                        denuncia.status,

                    // Define a propriedade status_anuncio_id com o valor indicado.
                    status_anuncio_id:
                        // Usa o valor de denuncia na expressão em andamento.
                        denuncia
                            // Continua a expressão com o método ou propriedade indicado.
                            .status_anuncio_id
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }),

                // Converte os dados de auditoria em texto JSON para armazenamento.
                JSON.stringify({
                    // Define a propriedade status com o valor indicado.
                    status:
                        // Usa o valor de statusFinal na expressão em andamento.
                        statusFinal,

                    // Define a propriedade status_anuncio_id com o valor indicado.
                    status_anuncio_id:
                        // Compõe a operação com a expressão acao ===.
                        acao ===
                        // Fornece o texto literal usado nesta operação.
                        "restringir"
                            // Seleciona este resultado quando a condição é verdadeira.
                            ? 2
                            // Seleciona o resultado alternativo da condição.
                            : denuncia
                                // Continua a expressão com o método ou propriedade indicado.
                                .status_anuncio_id,

                    // Define a propriedade veiculo_id com o valor indicado.
                    veiculo_id:
                        // Compõe a operação com a expressão denuncia.veiculo_id,.
                        denuncia.veiculo_id,

                    // Define a propriedade motivo com o valor indicado.
                    motivo:
                        // Compõe a operação com a expressão denuncia.motivo,.
                        denuncia.motivo,

                    // Usa o valor de justificativa na expressão em andamento.
                    justificativa
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }),

                // Compõe a operação com a expressão ipDaRequisicao(req).
                ipDaRequisicao(req)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Confirma em conjunto as alterações da denúncia, do anúncio e da auditoria.
        await conexao.commit();

        // Retorna o resultado indicado e encerra esta execução da função.
        return res
            // Define o código HTTP que será enviado ao cliente.
            .status(200)
            // Envia os dados da resposta em formato JSON.
            .json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,

                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Compõe a operação com a expressão acao === "restringir".
                    acao === "restringir"
                        // Seleciona este resultado quando a condição é verdadeira.
                        ? (
                            // Fornece o texto literal usado nesta operação.
                            "Anúncio restringido com sucesso."
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        )
                        // Seleciona o resultado alternativo da condição.
                        : (
                            // Fornece o texto literal usado nesta operação.
                            "Denúncia encerrada e anúncio mantido."
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        ),

                // Define a propriedade denuncia com o valor indicado.
                denuncia: {
                    // Define a propriedade id com o valor indicado.
                    id:
                        // Usa o valor de denunciaId na expressão em andamento.
                        denunciaId,

                    // Define a propriedade veiculo_id com o valor indicado.
                    veiculo_id:
                        // Usa o valor de denuncia na expressão em andamento.
                        denuncia
                            // Continua a expressão com o método ou propriedade indicado.
                            .veiculo_id,

                    // Define a propriedade status com o valor indicado.
                    status:
                        // Usa o valor de statusFinal na expressão em andamento.
                        statusFinal
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
    // Trata a falha ocorrida durante a operação anterior.
    } catch (erro) {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (conexao) {
            // Inicia a operação cujas falhas serão tratadas no catch.
            try {
                // Desfaz as alterações ainda não confirmadas desta transação.
                await conexao.rollback();
            // Trata a falha ocorrida durante a operação anterior.
            } catch (erroRollback) {
                // Registra no console os detalhes da falha.
                console.error(
                    // Fornece o texto literal usado nesta operação.
                    "❌ Erro no rollback da moderação:",
                    // Compõe a operação com a expressão erroRollback.message.
                    erroRollback.message
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Registra no console os detalhes da falha.
        console.error(
            // Fornece o texto literal usado nesta operação.
            "❌ Erro ao resolver denúncia:",
            // Compõe a operação com a expressão erro.sqlMessage ||.
            erro.sqlMessage ||
            // Compõe a operação com a expressão erro.message ||.
            erro.message ||
            // Usa o valor de erro na expressão em andamento.
            erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Retorna o resultado indicado e encerra esta execução da função.
        return res
            // Define o código HTTP que será enviado ao cliente.
            .status(500)
            // Envia os dados da resposta em formato JSON.
            .json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Não foi possível registrar a decisão."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
    // Executa a finalização após sucesso ou falha.
    } finally {
        // Devolve a conexão reservada ao pool mesmo após uma falha.
        conexao?.release();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// ==========================================
// COMPATIBILIDADE COM A ROTA ANTIGA
// POST /api/moderacao/:id/:acao
// ==========================================
// Exporta o adaptador da rota antiga para o fluxo atual de decisão.
exports.gerenciarDenuncia =
// Define a função assíncrona que processa a requisição e envia a resposta.
async (req, res) => {
    // Define veiculoId com o valor ou expressão indicada.
    const veiculoId =
        // Compõe a operação com a expressão inteiroPositivo(.
        inteiroPositivo(
            // Compõe a operação com a expressão req.params.id.
            req.params.id
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Define acaoAntiga com o valor ou expressão indicada.
    const acaoAntiga =
        // Compõe a operação com a expressão limitarTexto(.
        limitarTexto(
            // Compõe a operação com a expressão req.params.acao,.
            req.params.acao,
            // Usa o valor de 20 na expressão em andamento.
            20
        // Compõe a operação com a expressão ).toLowerCase();.
        ).toLowerCase();

    // Define acoesPermitidas com o valor ou expressão indicada.
    const acoesPermitidas = [
        // Fornece o texto literal usado nesta operação.
        "manter",
        // Fornece o texto literal usado nesta operação.
        "remover",
        // Fornece o texto literal usado nesta operação.
        "restringir"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ];

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão !veiculoId ||.
        !veiculoId ||
        // Compõe a operação com a expressão !acoesPermitidas.includes(.
        !acoesPermitidas.includes(
            // Usa o valor de acaoAntiga na expressão em andamento.
            acaoAntiga
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return res
            // Define o código HTTP que será enviado ao cliente.
            .status(400)
            // Envia os dados da resposta em formato JSON.
            .json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Parâmetros de moderação inválidos."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Compõe a operação com a expressão const [registros] =.
        const [registros] =
            // Executa uma consulta no pool de conexões do banco.
            await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL usado na consulta.
                // Linha 2 do SQL. Inicia a seleção dos campos ou resultados da consulta.
                // Linha 3 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 4 do SQL. Define a tabela de origem dos registros.
                // Linha 5 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 6 do SQL. Inicia as condições que restringem os registros.
                // Linha 7 do SQL. Compõe a consulta SQL com veiculo_id = ?.
                // Linha 8 do SQL. Exige também a condição indicada neste trecho.
                // Linha 9 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 10 do SQL. Inicia os critérios de ordenação dos resultados.
                // Linha 11 do SQL. Aplica a prioridade e a direção de ordenação deste campo.
                // Linha 12 do SQL. Aplica a prioridade e a direção de ordenação deste campo.
                // Linha 13 do SQL. Separa os trechos da consulta para facilitar sua leitura.
                // Linha 14 do SQL. Limita os registros retornados e aplica o deslocamento quando informado.
                // Linha 15 do SQL. Abre ou fecha o texto SQL usado na consulta.
                `
                SELECT id

                FROM denuncias

                WHERE
                    veiculo_id = ?
                    AND status = 'pendente'

                ORDER BY
                    criado_em ASC,
                    id ASC

                LIMIT 1
                `,
                // Compõe a operação com a expressão [veiculoId].
                [veiculoId]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!registros.length) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return res
                // Define o código HTTP que será enviado ao cliente.
                .status(404)
                // Envia os dados da resposta em formato JSON.
                .json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade mensagem com o valor indicado.
                    mensagem:
                        // Fornece o texto literal usado nesta operação.
                        "Nenhuma denúncia pendente encontrada para este veículo."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão req.params.id =.
        req.params.id =
            // Compõe a operação com a expressão String(registros[0].id);.
            String(registros[0].id);

        // Compõe a operação com a expressão req.body = {.
        req.body = {
            // Continua a expressão com o método ou propriedade indicado.
            ...(req.body || {}),

            // Define a propriedade acao com o valor indicado.
            acao:
                // Compõe a operação com a expressão acaoAntiga ===.
                acaoAntiga ===
                // Fornece o texto literal usado nesta operação.
                "manter"
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? "manter"
                    // Seleciona o resultado alternativo da condição.
                    : "restringir",

            // Define a propriedade justificativa com o valor indicado.
            justificativa:
                // Compõe a operação com a expressão limitarTexto(.
                limitarTexto(
                    // Compõe a operação com a expressão req.body.
                    req.body
                        // Seleciona este resultado quando a condição é verdadeira.
                        ?.justificativa,
                    // Usa o valor de 500 na expressão em andamento.
                    500
                // Compõe a operação com a expressão ) ||.
                ) ||
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                (
                    // Fornece o texto literal usado nesta operação.
                    "Decisão registrada pelo endpoint " +
                    // Fornece o texto literal usado nesta operação.
                    "administrativo anterior."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Retorna o resultado indicado e encerra esta execução da função.
        return exports
            // Continua a expressão com o método ou propriedade indicado.
            .resolverDenuncia(
                // Usa o valor de req na expressão em andamento.
                req,
                // Usa o valor de res na expressão em andamento.
                res
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
    // Trata a falha ocorrida durante a operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error(
            // Fornece o texto literal usado nesta operação.
            "❌ Erro no endpoint antigo de moderação:",
            // Compõe a operação com a expressão erro.sqlMessage ||.
            erro.sqlMessage ||
            // Compõe a operação com a expressão erro.message ||.
            erro.message ||
            // Usa o valor de erro na expressão em andamento.
            erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Retorna o resultado indicado e encerra esta execução da função.
        return res
            // Define o código HTTP que será enviado ao cliente.
            .status(500)
            // Envia os dados da resposta em formato JSON.
            .json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Não foi possível processar a moderação."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};