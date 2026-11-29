"use strict";

// ==========================================================
// MOTORFLEX — SERVIDOR PRINCIPAL
// PARTE 1 DE 2
// ==========================================================


// ==========================================================
// 1. IMPORTAÇÃO DAS DEPENDÊNCIAS
// ==========================================================

// Framework responsável pelas rotas HTTP e pelos middlewares.
const express = require("express");

// Módulo nativo utilizado para criar o servidor HTTP.
const http = require("http");

// Monta caminhos de arquivos compatíveis com Windows e Linux.
const path = require("path");

// Configura o acesso entre origens diferentes no navegador.
const cors = require("cors");

// Interpreta os cookies recebidos e disponibiliza req.cookies.
const cookieParser = require("cookie-parser");

// Gerencia as sessões dos usuários.
const session = require("express-session");

// Integra o gerenciamento de sessões ao armazenamento MySQL.
const MySQLStore = require("express-mysql-session")(session);

// Classe responsável pela comunicação em tempo real.
const { Server } = require("socket.io");

// Carrega as variáveis do arquivo .env para process.env.
require("dotenv").config();


// ==========================================================
// 2. CRIAÇÃO DA APLICAÇÃO E DO SERVIDOR
// ==========================================================

// Cria a aplicação que receberá os middlewares e as rotas.
const app = express();

// Express e Socket.IO compartilham o mesmo servidor HTTP.
const httpServer = http.createServer(app);


// ==========================================================
// 3. CONFIGURAÇÃO DO AMBIENTE
// ==========================================================

// Utiliza a porta configurada no ambiente ou 4000 como alternativa.
const PORT = Number(process.env.PORT) || 4000;

// Define as interfaces nas quais o servidor receberá conexões.
const HOST = process.env.HOST || "0.0.0.0";

// Identifica se a aplicação está executando em produção.
const EM_PRODUCAO = process.env.NODE_ENV === "production";

// Define a URL pública e remove barras extras no final.
const APP_URL = String(
    process.env.APP_URL ||
    process.env.PROD ||
    `http://localhost:${PORT}`
).replace(/\/+$/, "");


// ==========================================================
// 4. ORIGENS PERMITIDAS
// ==========================================================

// Endereços utilizados quando CORS_ORIGINS não está configurada.
const origensPadrao = [
    `http://localhost:${PORT}`,
    "http://localhost:3000",
    APP_URL
];

/*
 * Monta a lista de origens:
 * - Separa os endereços por vírgula;
 * - Remove espaços e barras finais;
 * - Mantém endereços iniciados por HTTP ou HTTPS;
 * - Remove endereços duplicados com Set.
 */
const ORIGENS_PERMITIDAS = [
    ...new Set(
        String(
            process.env.CORS_ORIGINS ||
            origensPadrao.join(",")
        )
            .split(",")
            .map((origem) =>
                origem
                    .trim()
                    .replace(/\/+$/, "")
            )
            .filter((origem) =>
                /^https?:\/\//i.test(origem)
            )
    )
];


// ==========================================================
// 5. CONFIGURAÇÃO DO CORS
// ==========================================================

/*
 * Configuração compartilhada pelo Express e pelo Socket.IO.
 * CORS controla o acesso entre origens no navegador.
 * A autenticação depende das regras de cada rota.
 */
const configuracaoCors = {
    // Permite credenciais, como cookies, nas origens autorizadas.
    credentials: true,

    origin(origem, callback) {
        /*
         * Algumas ferramentas e requisições não enviam Origin.
         * A configuração atual permite essas requisições.
         */
        if (!origem) {
            return callback(null, true);
        }

        // Remove barras finais antes de comparar a origem.
        const origemNormalizada = origem.replace(/\/+$/, "");

        // Autoriza as origens presentes na lista.
        if (ORIGENS_PERMITIDAS.includes(origemNormalizada)) {
            return callback(null, true);
        }

        // Registra a origem que não foi autorizada.
        console.warn(
            `⚠️ Origem bloqueada pelo CORS: ${origem}`
        );

        // Encaminha um erro com o status de acesso negado.
        const erro = new Error(
            "Origem não autorizada pelo CORS."
        );

        erro.status = 403;

        return callback(erro);
    }
};


// ==========================================================
// 6. CONFIGURAÇÃO DO SOCKET.IO
// ==========================================================

// Associa a comunicação em tempo real ao servidor HTTP.
const io = new Server(httpServer, {
    cors: configuracaoCors,

    /*
     * WebSocket mantém uma conexão para troca de dados.
     * Polling é uma alternativa baseada em requisições HTTP.
     */
    transports: [
        "websocket",
        "polling"
    ],

    // Limita cada mensagem recebida a aproximadamente 1 MB.
    maxHttpBufferSize: 1e6
});

// Disponibiliza a instância para as rotas com req.app.get("io").
app.set("io", io);


// ==========================================================
// 7. INICIALIZAÇÃO DO CHAT PRIVADO
// ==========================================================

// Importa o módulo que registra os eventos do chat.
const iniciarChatPrivado = require(
    "./src/sockets/chatPrivado"
);

// Configura os eventos e as regras definidos nesse módulo.
iniciarChatPrivado(io);


// ==========================================================
// 8. MIDDLEWARES DO EXPRESS
// ==========================================================

if (EM_PRODUCAO) {
    /*
     * Confia no primeiro proxy à frente da aplicação.
     * Permite reconhecer informações encaminhadas pelo Render,
     * incluindo o protocolo utilizado na conexão.
     */
    app.set("trust proxy", 1);
}

// Remove o cabeçalho que identifica o Express.
app.disable("x-powered-by");

// Interpreta corpos JSON e disponibiliza os dados em req.body.
app.use(
    express.json({
        limit: "1mb"
    })
);

// Interpreta dados enviados por formulários URL-encoded.
app.use(
    express.urlencoded({
        extended: true,
        limit: "1mb"
    })
);

// Aplica a política de CORS às requisições do Express.
app.use(cors(configuracaoCors));

// Interpreta os cookies enviados pelo navegador.
app.use(cookieParser());


// ==========================================================
// 9. SEGREDO DAS SESSÕES
// ==========================================================

// Utilizado para assinar o identificador da sessão no cookie.
const SESSION_SECRET =
    process.env.SESSION_SECRET ||
    "motorflex_sessao_local";

// Registra um aviso se o segredo não foi definido em produção.
if (EM_PRODUCAO && !process.env.SESSION_SECRET) {
    console.warn(
        "⚠️ SESSION_SECRET não foi configurado no ambiente de produção."
    );
}


// ==========================================================
// 10. BANCO DE DADOS DAS SESSÕES
// ==========================================================

/*
 * Configura a conexão utilizada pelo armazenamento de sessões.
 * As variáveis DB_* têm prioridade sobre MYSQL_ADDON_*.
 */
const configuracaoBancoSessao = {
    host:
        process.env.DB_HOST ||
        process.env.MYSQL_ADDON_HOST ||
        "localhost",

    port:
        Number(
            process.env.DB_PORT ||
            process.env.MYSQL_ADDON_PORT
        ) || 3306,

    user:
        process.env.DB_USER ||
        process.env.MYSQL_ADDON_USER ||
        "root",

    password:
        process.env.DB_PASSWORD ||
        process.env.MYSQL_ADDON_PASSWORD ||
        "",

    database:
        process.env.DB_NAME ||
        process.env.MYSQL_ADDON_DB ||
        "motorflex",

    // Define o limite de conexões do pool das sessões.
    connectionLimit: Math.max(
        1,
        Number(
            process.env.SESSION_DB_CONNECTION_LIMIT || 1
        )
    ),

    /*
     * Cria a tabela de sessões se necessário.
     * O usuário do banco precisa ter permissão para criá-la.
     */
    createDatabaseTable: true,

    // Habilita a remoção automática de sessões vencidas.
    clearExpired: true,

    // Verifica as sessões vencidas a cada 15 minutos.
    checkExpirationInterval: 1000 * 60 * 15,

    // Define a duração padrão da sessão em 24 horas.
    expiration: 1000 * 60 * 60 * 24,

    // Define a tabela e as colunas usadas pelo armazenamento.
    schema: {
        tableName: "sessions",

        columnNames: {
            // Identificador único da sessão.
            session_id: "session_id",

            // Momento de expiração.
            expires: "expires",

            // Dados serializados da sessão.
            data: "data"
        }
    }
};


// ==========================================================
// 11. SSL DO BANCO DAS SESSÕES
// ==========================================================

// Ativa SSL quando DB_SSL contém o valor "true".
const usarSslBanco = String(
    process.env.DB_SSL || "false"
)
    .trim()
    .toLowerCase() === "true";

if (usarSslBanco) {
    configuracaoBancoSessao.ssl = {
        /*
         * Mantém a verificação do certificado por padrão.
         * O valor "false" desativa essa verificação.
         */
        rejectUnauthorized: String(
            process.env.DB_SSL_REJECT_UNAUTHORIZED || "true"
        )
            .trim()
            .toLowerCase() !== "false"
    };
}


// ==========================================================
// 12. ARMAZENAMENTO PERSISTENTE DAS SESSÕES
// ==========================================================

// Cria o armazenamento das sessões no MySQL.
const armazenamentoSessao = new MySQLStore(
    configuracaoBancoSessao
);

// Registra erros emitidos pelo armazenamento, quando suportado.
if (typeof armazenamentoSessao.on === "function") {
    armazenamentoSessao.on("error", (erro) => {
        console.error(
            "❌ Erro no armazenamento de sessões:",
            erro.message
        );
    });
}


// ==========================================================
// 13. MIDDLEWARE DAS SESSÕES
// ==========================================================

app.use(
    session({
        // Nome do cookie que identifica a sessão no navegador.
        name: "motorflex.sid",

        // Armazena os dados da sessão no MySQL.
        store: armazenamentoSessao,

        // Assina o identificador enviado no cookie.
        secret: SESSION_SECRET,

        // Evita regravar uma sessão apenas por ter sido acessada.
        resave: false,

        // Não salva sessões novas que ainda não receberam dados.
        saveUninitialized: false,

        // Renova o prazo do cookie nas respostas de sessões existentes.
        rolling: true,

        // Considera o proxy ao identificar conexões seguras em produção.
        proxy: EM_PRODUCAO,

        cookie: {
            // Impede a leitura do cookie pelo JavaScript da página.
            httpOnly: true,

            // Em produção, envia o cookie somente por HTTPS.
            secure: EM_PRODUCAO,

            // Define a política de envio em contextos entre sites.
            sameSite: EM_PRODUCAO ? "none" : "lax",

            // Prazo de validade do cookie: 24 horas.
            maxAge: 1000 * 60 * 60 * 24
        }
    })
);

// Informa que o armazenamento foi configurado.
// Esta mensagem não representa um teste de conexão com o banco.
console.log(
    "🗃️ Sessões persistentes configuradas no MySQL."
);

// ==========================================================
// FIM DA PARTE 1 DE 2
// A parte 2 começa nos uploads locais.
// ==========================================================

// ==========================================================
// MOTORFLEX — SERVIDOR PRINCIPAL
// PARTE 2 DE 2
// ==========================================================


// ==========================================================
// 14. UPLOADS LOCAIS ANTIGOS
// ==========================================================

// Monta o caminho da pasta que contém as imagens locais.
const pastaUploadsPublic = path.join(
    __dirname,
    "public",
    "uploads"
);

// Disponibiliza os arquivos pelo prefixo /uploads.
// Exemplo: public/uploads/foto.png pode ser acessado em /uploads/foto.png.
app.use(
    "/uploads",
    express.static(pastaUploadsPublic, {
        // Se o arquivo não existir, continua para o próximo middleware.
        fallthrough: true,

        // Define cache de um dia em produção e zero no desenvolvimento.
        maxAge: EM_PRODUCAO ? "1d" : 0
    })
);

console.log(
    "📁 Uploads públicos:",
    pastaUploadsPublic
);


// ==========================================================
// 15. SERVIÇO DE INATIVIDADE
// ==========================================================

try {
    /*
     * Carrega o módulo responsável pelas rotinas de inatividade.
     * As regras, os prazos e o agendamento ficam dentro dele.
     */
    require("./src/middlewares/cronInatividade");

    console.log(
        "⚙️ Agendador de inatividade LGPD ativado."
    );
} catch (erro) {
    // Registra a falha sem interromper a inicialização do servidor.
    console.error(
        "❌ Erro ao inicializar o agendador LGPD:",
        erro.message
    );
}


// ==========================================================
// 16. LIMPEZA AUTOMÁTICA DAS MENSAGENS
// ==========================================================

try {
    // Importa o serviço responsável pela remoção de mensagens antigas.
    const limpezaMensagens = require(
        "./src/services/limpezaMensagens"
    );

    // Inicia a rotina conforme os critérios definidos no serviço.
    limpezaMensagens.iniciarLimpezaMensagens();

    console.log(
        "✅ Limpeza automática do chat ativada."
    );
} catch (erro) {
    console.error(
        "❌ Erro ao iniciar a limpeza do chat:",
        erro.message
    );
}


// ==========================================================
// 17. ARQUIVOS PÚBLICOS
// ==========================================================

// Disponibiliza os arquivos da pasta public:
// páginas, estilos, scripts, imagens, vídeos e demais recursos.
app.use(
    express.static(
        path.join(__dirname, "public")
    )
);


// ==========================================================
// 18. PÁGINA INICIAL
// ==========================================================

/*
 * Envia a página de animação quando a requisição chega a esta rota.
 *
 * Como express.static foi registrado antes, um public/index.html
 * existente pode atender ao endereço "/" antes deste handler.
 */
app.get("/", (req, res) => {
    res.sendFile(
        path.join(
            __dirname,
            "public",
            "pages",
            "animacao.html"
        )
    );
});


// ==========================================================
// 19. IMPORTAÇÃO DOS MÓDULOS DE ROTAS
// ==========================================================

// Operações relacionadas às contas dos usuários.
const usuarioRoutes = require(
    "./src/routes/usuarioRoutes"
);

// Operações de consulta e gerenciamento dos veículos.
const veiculoRoutes = require(
    "./src/routes/veiculoRoutes"
);

// Operações administrativas da plataforma.
const adminRoutes = require(
    "./src/routes/adminRoutes"
);

// Operações de moderação e tratamento de denúncias.
const moderacaoRoutes = require(
    "./src/routes/moderacaoRoutes"
);

// Operações relacionadas aos dados de perfil.
const perfilRoutes = require(
    "./src/routes/perfilRoutes"
);

// Operações relacionadas às conversas e mensagens.
const mensagensRoutes = require(
    "./src/routes/mensagensRoutes"
);

// Consultas auxiliares utilizadas pela aplicação.
const auxiliaresRoutes = require(
    "./src/routes/auxiliaresRoutes"
);


// ==========================================================
// 20. REGISTRO DAS ROTAS DA API
// ==========================================================

/*
 * Associa cada prefixo ao módulo correspondente.
 *
 * Exemplo:
 * Uma rota "/login" dentro de usuarioRoutes fica disponível
 * pelo endereço "/api/usuarios/login".
 *
 * A autenticação e as permissões dependem dos middlewares
 * registrados dentro dos respectivos módulos.
 */
app.use("/api/usuarios", usuarioRoutes);

app.use("/api/veiculos", veiculoRoutes);

app.use("/api/admin", adminRoutes);

app.use("/api/moderacao", moderacaoRoutes);

app.use("/api/perfil", perfilRoutes);

app.use("/api/conversas", mensagensRoutes);

app.use("/api", auxiliaresRoutes);


// ==========================================================
// 21. ROTA DE TESTE
// ==========================================================

/*
 * Retorna informações básicas sobre a configuração do servidor.
 *
 * Os valores true indicam funcionalidades configuradas;
 * esta rota não testa a conexão com o banco nem a saúde
 * do chat ou de serviços externos.
 */
app.get("/teste", (req, res) => {
    return res.status(200).json({
        sucesso: true,

        mensagem:
            "Servidor MotorFlex funcionando!",

        socketIO: true,

        chatPrivado: true,

        sessaoPersistente: true,

        ambiente:
            process.env.NODE_ENV ||
            "development",

        porta: PORT,

        url: APP_URL
    });
});


// ==========================================================
// 22. TRATAMENTO DE ROTAS NÃO ENCONTRADAS
// ==========================================================

// É executado quando nenhum arquivo ou rota anterior respondeu.
app.use((req, res) => {
    return res.status(404).json({
        sucesso: false,
        mensagem: "Rota não encontrada."
    });
});


// ==========================================================
// 23. TRATAMENTO GERAL DE ERROS
// ==========================================================

/*
 * O Express identifica este middleware de erro
 * pela assinatura com quatro parâmetros.
 */
app.use((erro, req, res, next) => {
    // Registra a mensagem no terminal do servidor.
    console.error(
        "❌ Erro interno:",
        erro.message
    );

    /*
     * Se a resposta já começou a ser enviada, evita tentar
     * enviar outra e encaminha o erro ao próximo tratamento.
     */
    if (res.headersSent) {
        return next(erro);
    }

    // Resposta específica para bloqueios definidos pelo CORS.
    if (
        erro.message ===
        "Origem não autorizada pelo CORS."
    ) {
        return res.status(403).json({
            sucesso: false,
            mensagem: "Origem não autorizada."
        });
    }

    /*
     * Usa o status informado pelo erro ou 500 como padrão.
     * Em produção, não expõe a mensagem interna ao cliente.
     */
    return res.status(erro.status || 500).json({
        sucesso: false,

        mensagem: EM_PRODUCAO
            ? "Erro interno do servidor."
            : (
                erro.message ||
                "Erro interno do servidor."
            )
    });
});


// ==========================================================
// 24. INICIALIZAÇÃO DO SERVIDOR
// ==========================================================

/*
 * Inicia o servidor na porta e na interface configuradas.
 * Express e Socket.IO passam a atender pelo mesmo servidor.
 */
httpServer.listen(PORT, HOST, () => {
    console.log(
        `🚀 MotorFlex rodando em ${APP_URL}`
    );

    console.log(
        "💬 Socket.IO privado preparado."
    );

    console.log(
        `🌐 Origens permitidas: ${ORIGENS_PERMITIDAS.join(", ")}`
    );
});


// ==========================================================
// 25. EXPORTAÇÃO DAS INSTÂNCIAS
// ==========================================================

/*
 * Permite importar a aplicação, o servidor e o Socket.IO
 * em outros módulos ou testes.
 *
 * Como listen foi executado acima, importar este arquivo
 * também inicia o servidor e os serviços configurados.
 */
module.exports = {
    app,
    httpServer,
    io
};

// ==========================================================
// FIM DA PARTE 2 DE 2 — ARQUIVO ENCERRADO
// ==========================================================