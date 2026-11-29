// Ativa o modo estrito do JavaScript.
"use strict";

// Importa o pool de conexões MySQL com suporte a Promises.
const db = require("../config/db");

// Define a expressão SQL que representa o limite de idade das mensagens.
const DEZ_DIAS_EM_SQL =
    // Calcula dez dias antes do instante atual do servidor MySQL.
    "NOW() - INTERVAL 10 DAY";

// Declara o intervalo entre as execuções periódicas em milissegundos.
const INTERVALO_LIMPEZA =
    // Converte seis horas para milissegundos.
    1000 * 60 * 60 * 6; // 6 horas

// Declara o tempo de espera antes da primeira execução.
const ATRASO_INICIAL =
    // Converte quinze segundos para milissegundos.
    1000 * 15; // 15 segundos

// Define o nome da trava compartilhada no servidor MySQL.
const NOME_TRAVA =
    // Identifica a trava usada pelas instâncias que executam esta limpeza.
    "motorflex_limpeza_mensagens";

// Inicializa o indicador que evita execuções simultâneas neste processo.
let limpezaEmExecucao = false;
// Reserva a referência ao temporizador da primeira limpeza.
let temporizadorInicial = null;
// Reserva a referência ao temporizador periódico.
let temporizadorIntervalo = null;

// ==========================================
// LIMPAR MENSAGENS ANTIGAS
// ==========================================
// Define a rotina assíncrona que remove mensagens antigas e conversas vazias.
async function limparMensagensAntigas() {
    // Verifica se este processo já está executando a limpeza.
    if (limpezaEmExecucao) {
        // Encerra esta tentativa, executando o finally quando estiver dentro do try.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Marca a limpeza como ativa antes de iniciar as operações assíncronas.
    limpezaEmExecucao = true;

    // Reserva a referência da conexão usada para a trava e a transação.
    let conexao;
    // Inicializa o indicador de aquisição da trava MySQL.
    let possuiTrava = false;

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Armazena a conexão obtida do pool.
        conexao =
            // Aguarda uma conexão disponível para executar toda a rotina.
            await db.getConnection();

        /*
         * Impede que dois servidores executem
         * a limpeza ao mesmo tempo.
         */
        // Extrai as linhas que indicarão se a trava foi obtida.
        const [resultadoTrava] =
            // Executa a consulta na conexão reservada para esta rotina.
            await conexao.query(
                // Linha 1 do SQL. Inicia a consulta que informa se a trava foi obtida.
                // Linha 2 do SQL. Tenta obter a trava nomeada sem aguardar quando ela estiver ocupada.
                `SELECT
                    GET_LOCK(?, 0) AS obteve_trava`,
                // Fornece o nome da trava como parâmetro separado do SQL.
                [NOME_TRAVA]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Atualiza o indicador de aquisição da trava compartilhada.
        possuiTrava =
            // Converte o resultado da consulta de trava para número.
            Number(
                // Acessa a primeira linha do resultado da consulta.
                resultadoTrava[0]
                    // Lê o campo que informa a aquisição da trava quando a linha existe.
                    ?.obteve_trava
            // Considera a trava obtida somente quando o MySQL retorna um.
            ) === 1;

        // Evita executar a limpeza quando a trava compartilhada não foi obtida.
        if (!possuiTrava) {
            // Registra no console o andamento ou o resultado da rotina.
            console.log(
                // Fornece o texto literal usado no registro desta operação.
                "🧹 A limpeza das mensagens já está sendo executada por outro processo."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Encerra esta tentativa, executando o finally quando estiver dentro do try.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a transação que agrupa as exclusões de mensagens e conversas.
        await conexao.beginTransaction();

        /*
         * Remove todas as mensagens com mais
         * de 10 dias.
         *
         * As linhas relacionadas na tabela
         * mensagens_exclusoes serão apagadas
         * automaticamente pelo ON DELETE CASCADE.
         */
        // Guarda o resultado da exclusão para consultar a quantidade de mensagens removidas.
        const [mensagensRemovidas] =
            // Executa a consulta na conexão reservada para esta rotina.
            await conexao.query(
                // Linha 1 do SQL. Solicita a exclusão das mensagens que satisfazem o filtro seguinte.
                // Linha 2 do SQL. Seleciona mensagens criadas antes do limite de dez dias.
                `DELETE FROM mensagens_conversa
                 WHERE criado_em < ${DEZ_DIAS_EM_SQL}`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        /*
         * Remove conversas antigas que ficaram
         * completamente vazias.
         */
        // Guarda o resultado da exclusão para consultar a quantidade de conversas removidas.
        const [conversasRemovidas] =
            // Executa a consulta na conexão reservada para esta rotina.
            await conexao.query(
                // Linha 1 do SQL. Solicita a exclusão das conversas identificadas pelo apelido c.
                // Linha 2 do SQL. Separa visualmente os trechos da consulta.
                // Linha 3 do SQL. Define a tabela de conversas como origem da exclusão.
                // Linha 4 do SQL. Separa visualmente os trechos da consulta.
                // Linha 5 do SQL. Relaciona as conversas às mensagens que ainda existem.
                // Linha 6 do SQL. Associa cada mensagem ao identificador da conversa correspondente.
                // Linha 7 do SQL. Separa visualmente os trechos da consulta.
                // Linha 8 do SQL. Mantém apenas conversas sem mensagens relacionadas.
                // Linha 9 do SQL. Separa visualmente os trechos da consulta.
                // Linha 10 do SQL. Escolhe a última atividade ou a criação como data de referência.
                // Linha 11 do SQL. Prioriza a data do último envio como referência da conversa.
                // Linha 12 do SQL. Usa a data de criação quando não há último envio preenchido.
                // Linha 13 do SQL. Exige que a data de referência seja anterior ao limite de dez dias.
                `DELETE c

                 FROM mensagens c

                 LEFT JOIN mensagens_conversa mc
                   ON mc.conversa_id = c.id

                 WHERE mc.id IS NULL

                 AND COALESCE(
                        c.ultimo_envio,
                        c.criado_em
                 ) < ${DEZ_DIAS_EM_SQL}`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Confirma em conjunto as exclusões realizadas pela transação.
        await conexao.commit();

        // Registra no console o andamento ou o resultado da rotina.
        console.log(
            // Monta o texto do registro com os totais retornados pelas exclusões.
            `🧹 Limpeza do chat concluída: ` +
            // Monta o texto do registro com os totais retornados pelas exclusões.
            `${mensagensRemovidas.affectedRows} mensagem(ns) e ` +
            // Monta o texto do registro com os totais retornados pelas exclusões.
            `${conversasRemovidas.affectedRows} conversa(s) antiga(s) removida(s).`
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Trata a falha ocorrida na operação anterior.
    } catch (erro) {
        // Verifica a condição antes de executar o bloco seguinte.
        if (conexao) {
            // Inicia a operação cujas falhas serão tratadas no catch.
            try {
                // Desfaz as exclusões ainda não confirmadas quando ocorre uma falha.
                await conexao.rollback();
            // Trata a falha ocorrida na operação anterior.
            } catch (erroRollback) {
                // Registra no console os detalhes da falha.
                console.error(
                    // Fornece o texto literal usado no registro desta operação.
                    "❌ Erro ao desfazer a limpeza das mensagens:",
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
            // Fornece o texto literal usado no registro desta operação.
            "❌ Erro ao limpar mensagens antigas:",
            // Compõe a operação com a expressão erro.sqlMessage ||.
            erro.sqlMessage ||
            // Compõe a operação com a expressão erro.message ||.
            erro.message ||
            // Compõe a operação com a expressão erro.
            erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Executa a liberação de recursos após sucesso, retorno antecipado ou falha.
    } finally {
        // Verifica a condição antes de executar o bloco seguinte.
        if (
            // Compõe a operação com a expressão conexao &&.
            conexao &&
            // Compõe a operação com a expressão possuiTrava.
            possuiTrava
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Inicia a operação cujas falhas serão tratadas no catch.
            try {
                // Executa a consulta na conexão reservada para esta rotina.
                await conexao.query(
                    // Solicita a liberação da trava nomeada mantida por esta conexão.
                    "SELECT RELEASE_LOCK(?)",
                    // Fornece o nome da trava como parâmetro separado do SQL.
                    [NOME_TRAVA]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Trata a falha ocorrida na operação anterior.
            } catch (erroTrava) {
                // Registra no console os detalhes da falha.
                console.error(
                    // Fornece o texto literal usado no registro desta operação.
                    "⚠️ Não foi possível liberar a trava da limpeza:",
                    // Compõe a operação com a expressão erroTrava.message.
                    erroTrava.message
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (conexao) {
            // Devolve a conexão ao pool após as operações de limpeza e liberação da trava.
            conexao.release();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Permite uma nova execução local após a finalização desta tentativa.
        limpezaEmExecucao = false;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================
// INICIAR AGENDADOR
// ==========================================
// Configura a primeira execução e o intervalo periódico da limpeza.
function iniciarLimpezaMensagens() {
    // Verifica a condição antes de executar o bloco seguinte.
    if (
        // Verifica se a primeira execução já possui um temporizador ativo.
        temporizadorInicial ||
        // Usa a referência ao intervalo periódico para a operação em andamento.
        temporizadorIntervalo
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Encerra esta tentativa, executando o finally quando estiver dentro do try.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Registra no console o andamento ou o resultado da rotina.
    console.log(
        // Fornece o texto literal usado no registro desta operação.
        "⏳ Limpeza automática das mensagens configurada para cada 6 horas."
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    /*
     * Primeira limpeza:
     * acontece 15 segundos após o servidor iniciar.
     */
    // Armazena a referência do temporizador da primeira execução.
    temporizadorInicial =
        // Agenda a primeira execução após o atraso informado.
        setTimeout(
            // Define a função assíncrona executada pelo temporizador inicial.
            async () => {
                // Limpa a referência ao temporizador inicial que terminou ou foi cancelado.
                temporizadorInicial = null;

                // Aguarda o processamento da primeira limpeza agendada.
                await limparMensagensAntigas();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Fornece o atraso de quinze segundos ao temporizador inicial.
            ATRASO_INICIAL
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    /*
     * Próximas limpezas:
     * acontecem de 6 em 6 horas.
     */
    // Armazena a referência do temporizador de execuções periódicas.
    temporizadorIntervalo =
        // Agenda a repetição da rotina no intervalo indicado.
        setInterval(
            // Fornece a função de limpeza ao agendador ou ao objeto de exportação.
            limparMensagensAntigas,
            // Fornece o intervalo de seis horas ao agendador periódico.
            INTERVALO_LIMPEZA
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    /*
     * Permite que o Node encerre normalmente
     * mesmo com os temporizadores ativos.
     */
    // Permite que o processo encerre mesmo com a primeira execução ainda agendada.
    temporizadorInicial.unref?.();
    // Permite que o processo encerre mesmo com o intervalo periódico ativo.
    temporizadorIntervalo.unref?.();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================
// PARAR AGENDADOR
// ==========================================
// Cancela os temporizadores configurados para futuras execuções.
function pararLimpezaMensagens() {
    // Verifica a condição antes de executar o bloco seguinte.
    if (temporizadorInicial) {
        // Cancela o temporizador da primeira limpeza.
        clearTimeout(
            // Fornece a referência do temporizador inicial que será cancelado.
            temporizadorInicial
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Limpa a referência ao temporizador inicial que terminou ou foi cancelado.
        temporizadorInicial = null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar o bloco seguinte.
    if (temporizadorIntervalo) {
        // Interrompe o agendamento periódico de novas limpezas.
        clearInterval(
            // Usa a referência ao intervalo periódico para a operação em andamento.
            temporizadorIntervalo
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Limpa a referência ao intervalo após seu cancelamento.
        temporizadorIntervalo = null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Define as funções disponibilizadas para iniciar, parar ou executar a rotina.
module.exports = {
    // Exporta a função que configura os temporizadores da limpeza.
    iniciarLimpezaMensagens,
    // Exporta a função que cancela os próximos agendamentos.
    pararLimpezaMensagens,
    // Exporta a função que executa diretamente uma tentativa de limpeza.
    limparMensagensAntigas
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};