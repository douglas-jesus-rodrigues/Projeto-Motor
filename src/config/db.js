// Importa o driver MySQL usado para criar o pool de conexões.
const mysql = require("mysql2");

// Carrega as variáveis do arquivo .env para process.env conforme as opções padrão do dotenv.
require("dotenv").config();

// ==========================================
// AMBIENTE
// ==========================================
// Define o indicador que controla o detalhamento das falhas registradas no console.
const EM_PRODUCAO =
    // Considera produção quando NODE_ENV corresponde exatamente a production.
    process.env.NODE_ENV === "production";

// Suporta os nomes utilizados localmente e
// também as variáveis fornecidas pelo Railway.
// Escolhe o endereço do servidor MySQL por ordem de prioridade.
const DB_HOST =
    // Tenta primeiro a variável usada pela configuração local.
    process.env.DB_HOST ||
    // Usa o nome de variável alternativo fornecido pelo Railway.
    process.env.MYSQLHOST ||
    // Usa o próprio computador quando os valores anteriores estão ausentes ou vazios.
    "localhost";

// Converte a porta configurada para um número.
const DB_PORT = Number(
    // Tenta a variável de porta da configuração local.
    process.env.DB_PORT ||
    // Usa a variável alternativa de porta do Railway.
    process.env.MYSQLPORT ||
    // Adota a porta padrão do MySQL como última alternativa.
    3306
// Encerra a conversão numérica da porta.
);

// Escolhe o usuário utilizado para autenticar a conexão.
const DB_USER =
    // Tenta o usuário informado pela configuração local.
    process.env.DB_USER ||
    // Usa o usuário informado na variável alternativa do Railway.
    process.env.MYSQLUSER ||
    // Usa root quando os valores anteriores estão ausentes ou vazios.
    "root";

// Escolhe a senha da conexão a partir das variáveis aceitas.
const DB_PASSWORD =
    // Tenta a senha informada pela configuração local.
    process.env.DB_PASSWORD ||
    // Usa a senha informada pela variável alternativa do Railway.
    process.env.MYSQLPASSWORD ||
    // Usa uma string vazia quando nenhuma senha preenchida foi encontrada.
    "";

// Escolhe o banco de dados que será acessado pelo pool.
const DB_NAME =
    // Tenta o nome de banco informado na configuração local.
    process.env.DB_NAME ||
    // Usa o nome de banco informado pela variável alternativa do Railway.
    process.env.MYSQLDATABASE ||
    // Adota motorflex quando os valores anteriores estão ausentes ou vazios.
    "motorflex";

// ==========================================
// VALIDAÇÃO DA PORTA
// ==========================================
// Inicia a verificação do formato e da faixa permitida para a porta.
if (
    // Rejeita valores que não sejam números inteiros, incluindo NaN.
    !Number.isInteger(DB_PORT) ||
    // Rejeita portas iguais ou inferiores a zero.
    DB_PORT <= 0 ||
    // Rejeita valores acima do limite de uma porta TCP.
    DB_PORT > 65535
// Executa o bloco quando alguma das condições de porta inválida for atendida.
) {
    // Interrompe o carregamento do módulo com um erro de configuração.
    throw new Error(
        // Define a mensagem apresentada para a porta inválida.
        "DB_PORT possui um valor inválido."
    // Encerra a criação e o lançamento do erro.
    );
// Encerra a validação da porta.
}

// ==========================================
// CONFIGURAÇÃO DE SSL
// ==========================================

// Alguns bancos externos exigem SSL.
// No MySQL local, normalmente deve permanecer false.
// Define se o pool deve receber opções de conexão SSL.
const usarSSL =
    // Lê DB_SSL como texto e usa false como valor padrão.
    String(process.env.DB_SSL || "false")
        // Ativa SSL apenas quando o texto em minúsculas for true.
        .toLowerCase() === "true";

// Define se a conexão SSL deve rejeitar certificados não autorizados.
const rejeitarCertificadoInvalido =
    // Converte a opção de verificação de certificado para texto.
    String(
        // Acessa as variáveis de ambiente do processo.
        process.env
            // Lê a configuração explícita de verificação do certificado.
            .DB_SSL_REJECT_UNAUTHORIZED ||
        // Mantém a verificação habilitada por padrão.
        "true"
    // Desabilita a rejeição apenas quando o texto em minúsculas for false.
    ).toLowerCase() !== "false";

// ==========================================
// POOL DE CONEXÕES
// ==========================================
// Reúne as opções usadas para criar e reutilizar conexões MySQL.
const configuracaoPool = {
    // Informa o endereço do servidor MySQL.
    host: DB_HOST,
    // Informa a porta validada anteriormente.
    port: DB_PORT,
    // Informa o usuário usado na autenticação.
    user: DB_USER,
    // Informa a senha usada na autenticação.
    password: DB_PASSWORD,
    // Seleciona o banco de dados padrão das conexões.
    database: DB_NAME,

    // Coloca as solicitações em espera quando todas as conexões do pool estão ocupadas.
    waitForConnections: true,
    // Escolhe o maior valor entre um e o limite configurado.
    connectionLimit: Math.max(
    // Define um como o limite mínimo para valores numéricos válidos.
    1,
    // Converte o limite configurado para número.
    Number(
        // Lê o limite de conexões ou usa um quando a variável está ausente ou vazia.
        process.env.DB_CONNECTION_LIMIT || 1
    // Encerra a conversão do limite de conexões.
    )
// Encerra o cálculo do limite usado no pool.
),

    // Usa o conjunto de caracteres utf8mb4, que suporta caracteres como emojis.
    charset: "utf8mb4",
    // Configura a conversão de datas do driver para o fuso UTC.
    timezone: "Z",

    // Habilita o mecanismo TCP keep-alive nas conexões.
    enableKeepAlive: true,
    // Configura como zero o atraso inicial solicitado para o keep-alive.
    keepAliveInitialDelay: 0
// Encerra o objeto de configuração do pool.
};

// Acrescenta as opções de SSL quando esse recurso está habilitado no ambiente.
if (usarSSL) {
    // Define o objeto de opções TLS usado pelo driver.
    configuracaoPool.ssl = {
        // Indica se o certificado apresentado pelo servidor precisa ser autorizado.
        rejectUnauthorized:
            // Usa a preferência de verificação calculada anteriormente.
            rejeitarCertificadoInvalido
    // Encerra as opções de SSL.
    };
// Encerra a configuração condicional de SSL.
}

// Declara o pool que gerencia a reutilização das conexões.
const pool =
    // Cria o pool com as opções configuradas, estabelecendo conexões conforme a demanda.
    mysql.createPool(configuracaoPool);

// Converte o pool para suporte a Promises.
const db = pool.promise();

// ==========================================
// TESTE INICIAL DA CONEXÃO
// ==========================================
// Obtém uma conexão e executa uma consulta simples para conferir o acesso ao banco.
async function testarConexao() {
    // Guarda a conexão para poder devolvê-la ao pool na finalização.
    let conexao;

    // Inicia o teste com tratamento de possíveis falhas.
    try {
        // Armazena a conexão obtida do pool.
        conexao =
            // Aguarda uma conexão disponível ou a criação de uma nova conexão.
            await db.getConnection();

        // Executa uma consulta que dispensa o acesso a tabelas da aplicação.
        await conexao.query(
            // Solicita ao MySQL o valor constante um.
            "SELECT 1"
        // Encerra a chamada da consulta de teste.
        );

        // Registra que a conexão e a consulta de teste funcionaram.
        console.log(
            // Define a mensagem de sucesso do teste.
            "✅ Banco de dados conectado com sucesso!"
        // Encerra o registro de sucesso.
        );

        // Registra qual banco foi selecionado na configuração.
        console.log(
            // Insere o nome configurado do banco na mensagem.
            `🗄️ Banco: ${DB_NAME}`
        // Encerra o registro do nome do banco.
        );

        // Registra o estado configurado para SSL.
        console.log(
            // As linhas seguintes montam o texto com ativado ou desativado conforme usarSSL.
            `🔐 SSL: ${
                usarSSL
                    ? "ativado"
                    : "desativado"
            }`
        // Encerra o registro do estado de SSL.
        );
    // Recebe falhas na obtenção da conexão ou na consulta de teste.
    } catch (erro) {
        // Em produção evita apresentar endereço,
        // usuário ou outros detalhes da conexão.
        // Escolhe o nível de detalhe registrado conforme o ambiente.
        const detalhe = EM_PRODUCAO
            // Em produção, prioriza o código do erro retornado pelo driver.
            ? erro.code ||
              // Usa um código genérico quando o erro não possui código próprio.
              "DB_CONNECTION_ERROR"
            // Fora de produção, registra a mensagem completa do erro.
            : erro.message;

        // Registra a falha do teste com o nível de detalhe selecionado.
        console.error(
            // Define a descrição da operação que falhou.
            "❌ Erro ao conectar no banco:",
            // Acrescenta o código ou a mensagem do erro.
            detalhe
        // Encerra o registro da falha.
        );
    // Executa a devolução da conexão após sucesso ou falha.
    } finally {
        // Confere se uma conexão chegou a ser obtida.
        if (conexao) {
            // Devolve a conexão ao pool para que outras operações possam reutilizá-la.
            conexao.release();
        // Encerra a verificação da conexão disponível.
        }
    // Encerra a finalização do teste.
    }
// Encerra a função de teste da conexão.
}

// Inicia o teste assíncrono ao carregar este módulo.
testarConexao();

// Exporta a interface de Promises do pool para os demais módulos da aplicação.
module.exports = db;
