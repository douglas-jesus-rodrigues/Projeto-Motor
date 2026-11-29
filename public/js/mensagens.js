// Ativa o modo estrito do JavaScript.
"use strict";

// Define API_URL com o valor ou expressão indicada.
const API_URL = "/api/conversas";
// Define LOGIN_URL com o valor ou expressão indicada.
const LOGIN_URL = "/pages/login.html";
// Define MAX_CARACTERES_MENSAGEM com o valor ou expressão indicada.
const MAX_CARACTERES_MENSAGEM = 2000;
// Define TEMPO_ESPERA_BUSCA com o valor ou expressão indicada.
const TEMPO_ESPERA_BUSCA = 350;

// Define EMOJIS com o valor ou expressão indicada.
const EMOJIS = [
    // Fornece o texto literal usado nesta operação.
    "👍", "👋", "🚗", "🤝", "💰", "🔑",
    // Fornece o texto literal usado nesta operação.
    "😃", "🤔", "✅", "🙏", "📲", "⚡"
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
];

// Define RESPOSTAS_RAPIDAS com o valor ou expressão indicada.
const RESPOSTAS_RAPIDAS = [
    // Fornece o texto literal usado nesta operação.
    "Olá! O veículo ainda está disponível?",
    // Fornece o texto literal usado nesta operação.
    "Aceita troca?",
    // Fornece o texto literal usado nesta operação.
    "Qual o menor valor à vista?",
    // Fornece o texto literal usado nesta operação.
    "Podemos agendar uma visita/test drive?",
    // Fornece o texto literal usado nesta operação.
    "Onde o veículo está localizado?"
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
];

// Inicializa conversaAtivaId com o valor ou expressão indicada.
let conversaAtivaId = null;
// Inicializa meuUsuarioId com o valor ou expressão indicada.
let meuUsuarioId = null;
// Inicializa listaConversas com o valor ou expressão indicada.
let listaConversas = [];
// Inicializa socketPrivado com o valor ou expressão indicada.
let socketPrivado = null;
// Inicializa filtroAtual com o valor ou expressão indicada.
let filtroAtual = "todas";
// Inicializa termoBusca com o valor ou expressão indicada.
let termoBusca = "";
// Inicializa mensagemSelecionadaId com o valor ou expressão indicada.
let mensagemSelecionadaId = null;
// Inicializa novasMensagensAbaixoCount com o valor ou expressão indicada.
let novasMensagensAbaixoCount = 0;
// Inicializa assinaturaMensagens com o valor ou expressão indicada.
let assinaturaMensagens = "";
// Inicializa mapaNaoLidas com o valor ou expressão indicada.
let mapaNaoLidas = new Map();
// Inicializa totalNaoLidasGeral com o valor ou expressão indicada.
let totalNaoLidasGeral = 0;
// Inicializa temporizadorBuscaUsuarios com o valor ou expressão indicada.
let temporizadorBuscaUsuarios = null;
// Inicializa controleBuscaUsuarios com o valor ou expressão indicada.
let controleBuscaUsuarios = null;
// Inicializa iniciandoConversaDireta com o valor ou expressão indicada.
let iniciandoConversaDireta = false;
// Inicializa temporizadorAjusteBaloes com o valor ou expressão indicada.
let temporizadorAjusteBaloes = null;
// Inicializa mapaConversaCanonica com o valor ou expressão indicada.
let mapaConversaCanonica = new Map();
// Inicializa pessoaSelecionadaParaRemover com o valor ou expressão indicada.
let pessoaSelecionadaParaRemover = null;

// Define $ com o valor ou expressão indicada.
const $ = (id) => document.getElementById(id);

// Lê e interpreta os dados da conta salvos no navegador.
function obterSessao() {
    // Define bruto com o valor ou expressão indicada.
    const bruto =
        // Lê o valor da chave indicada no armazenamento.
        localStorage.getItem("usuario") ||
        // Lê o valor da chave indicada no armazenamento.
        localStorage.getItem("usuario_logado") ||
        // Lê o valor da chave indicada no armazenamento.
        sessionStorage.getItem("usuario") ||
        // Lê o valor da chave indicada no armazenamento.
        sessionStorage.getItem("usuario_logado");

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Retorna o resultado indicado e encerra esta execução da função.
        return bruto ? JSON.parse(bruto) : null;
    // Trata a falha da operação anterior.
    } catch {
        // Retorna o resultado indicado e encerra esta execução da função.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Obtém o token nos armazenamentos local ou de sessão.
function obterToken() {
    // Retorna o resultado indicado e encerra esta execução da função.
    return (
        // Lê o valor da chave indicada no armazenamento.
        localStorage.getItem("token") ||
        // Lê o valor da chave indicada no armazenamento.
        sessionStorage.getItem("token")
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Remove os tokens e abre a tela de login.
function limparSessaoEIrParaLogin() {
    // Remove a chave indicada do armazenamento.
    localStorage.removeItem("token");
    // Remove a chave indicada do armazenamento.
    sessionStorage.removeItem("token");
    // Abre o destino substituindo a entrada atual no histórico.
    window.location.replace(LOGIN_URL);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Configura o botão de retorno conforme o histórico e o tipo de conta.
function configurarNavegacao(sessao) {
    // Define botao com o valor ou expressão indicada.
    const botao = $("btnVoltar");
    // Define texto com o valor ou expressão indicada.
    const texto = $("btnVoltarTexto");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!botao) return;

    // Registra a função que responderá ao evento indicado.
    botao.addEventListener("click", (evento) => {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão document.referrer &&.
            document.referrer &&
            // Compõe a operação com a expressão document.referrer.includes(window.location.host).
            document.referrer.includes(window.location.host)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Impede a ação padrão do navegador para este evento.
            evento.preventDefault();
            // Compõe a operação com a expressão window.history.back();.
            window.history.back();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Define tipo com o valor ou expressão indicada.
    const tipo = String(
        // Compõe a operação com a expressão sessao?.tipo || "individual".
        sessao?.tipo || "individual"
    // Compõe a operação com a expressão ).toLowerCase();.
    ).toLowerCase();

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão ["admin", "super_admin"].includes(tipo) ||.
        ["admin", "super_admin"].includes(tipo) ||
        // Compõe a operação com a expressão sessao?.cargo === "admin".
        sessao?.cargo === "admin"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Compõe a operação com a expressão botao.href = "/pages/painel-admin.html";.
        botao.href = "/pages/painel-admin.html";

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (texto) {
            // Consulta ou atualiza o texto exibido pelo elemento.
            texto.textContent = "Painel Admin";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (tipo === "empresa") {
        // Compõe a operação com a expressão botao.href = "/pages/painel-empresa.html";.
        botao.href = "/pages/painel-empresa.html";

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (texto) {
            // Consulta ou atualiza o texto exibido pelo elemento.
            texto.textContent = "Painel Empresa";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão botao.href = "/pages/catalogo.html";.
    botao.href = "/pages/catalogo.html";

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (texto) {
        // Consulta ou atualiza o texto exibido pelo elemento.
        texto.textContent = "Voltar";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Executa uma requisição autenticada à API de conversas e trata respostas de erro.
async function requisitarApi(caminho, opcoes = {}) {
    // Define token com o valor ou expressão indicada.
    const token = obterToken();

    // Define resposta com o valor ou expressão indicada.
    const resposta = await fetch(`${API_URL}${caminho}`, {
        // Continua a expressão com o método ou propriedade indicado.
        ...opcoes,
        // Define a propriedade headers com o valor indicado.
        headers: {
            // Fornece o texto literal usado nesta operação.
            "Content-Type": "application/json",
            // Continua a expressão com o método ou propriedade indicado.
            ...(token
                // Seleciona este resultado quando a condição é verdadeira.
                ? { Authorization: `Bearer ${token}` }
                // Seleciona o resultado alternativo da condição.
                : {}),
            // Continua a expressão com o método ou propriedade indicado.
            ...(opcoes.headers || {})
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Define dados com o valor ou expressão indicada.
    const dados = await resposta
        // Continua a expressão com o método ou propriedade indicado.
        .json()
        // Trata a falha da operação anterior.
        .catch(() => ({}));

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (resposta.status === 401) {
        // Executa limparSessaoEIrParaLogin para atualizar esta etapa da interface.
        limparSessaoEIrParaLogin();
        // Lança o erro indicado para o tratamento de falhas.
        throw new Error("Sessão expirada.");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!resposta.ok) {
        // Lança o erro indicado para o tratamento de falhas.
        throw new Error(
            // Compõe a operação com a expressão dados.erro ||.
            dados.erro ||
            // Compõe a operação com a expressão dados.mensagem ||.
            dados.mensagem ||
            // Compõe a operação com a expressão `Erro ${resposta.status}`.
            `Erro ${resposta.status}`
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return dados;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Escapa caracteres especiais antes de inserir valores nos modelos HTML.
function esc(valor) {
    // Retorna o resultado indicado e encerra esta execução da função.
    return String(valor ?? "").replace(
        // Compõe a operação com a expressão /[&<>"']/g,.
        /[&<>"']/g,
        // Define a função executada nesta operação.
        (caractere) => ({
            // Fornece o texto literal usado nesta operação.
            "&": "&amp;",
            // Fornece o texto literal usado nesta operação.
            "<": "&lt;",
            // Fornece o texto literal usado nesta operação.
            ">": "&gt;",
            // Fornece o texto literal usado nesta operação.
            '"': "&quot;",
            // Fornece o texto literal usado nesta operação.
            "'": "&#39;"
        // Compõe a operação com a expressão })[caractere].
        })[caractere]
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Extrai até duas iniciais do nome para usar no avatar.
function obterIniciais(nome) {
    // Define iniciais com o valor ou expressão indicada.
    const iniciais = String(nome || "")
        // Remove espaços no início e no final do texto.
        .trim()
        // Continua a expressão com o método ou propriedade indicado.
        .split(/\s+/)
        // Mantém os itens que atendem à condição indicada.
        .filter(Boolean)
        // Continua a expressão com o método ou propriedade indicado.
        .slice(0, 2)
        // Transforma os itens usando a função indicada.
        .map((parte) => parte.charAt(0))
        // Continua a expressão com o método ou propriedade indicado.
        .join("")
        // Continua a expressão com o método ou propriedade indicado.
        .toUpperCase();

    // Retorna o resultado indicado e encerra esta execução da função.
    return iniciais || "US";
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Cria uma notificação temporária com animação de entrada e saída.
function exibirToast(mensagem, tipo = "ok") {
    // Define area com o valor ou expressão indicada.
    const area = $("toastArea");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!area) return;

    // Define toast com o valor ou expressão indicada.
    const toast = document.createElement("div");
    // Compõe a operação com a expressão toast.className =.
    toast.className =
        // Compõe a operação com a expressão `toast ${tipo === "erro" ? "erro" : ""}`;.
        `toast ${tipo === "erro" ? "erro" : ""}`;

    // Define conteudo com o valor ou expressão indicada.
    const conteudo = document.createElement("div");
    // Define titulo com o valor ou expressão indicada.
    const titulo = document.createElement("b");
    // Define texto com o valor ou expressão indicada.
    const texto = document.createElement("span");

    // Consulta ou atualiza o texto exibido pelo elemento.
    titulo.textContent = "MotorFlex";
    // Consulta ou atualiza o texto exibido pelo elemento.
    texto.textContent = String(mensagem || "");

    // Compõe a operação com a expressão conteudo.append(titulo, texto);.
    conteudo.append(titulo, texto);
    // Compõe a operação com a expressão toast.appendChild(conteudo);.
    toast.appendChild(conteudo);
    // Compõe a operação com a expressão area.appendChild(toast);.
    area.appendChild(toast);

    // Agenda a atualização visual para o próximo quadro do navegador.
    requestAnimationFrame(() => {
        // Adiciona a classe CSS para ativar o estado visual indicado.
        toast.classList.add("on");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Agenda a execução da função após o intervalo indicado em milissegundos.
    setTimeout(() => {
        // Remove a classe CSS associada ao estado visual indicado.
        toast.classList.remove("on");

        // Agenda a execução da função após o intervalo indicado em milissegundos.
        setTimeout(() => {
            // Compõe a operação com a expressão toast.remove();.
            toast.remove();
        // Compõe a operação com a expressão }, 200);.
        }, 200);
    // Compõe a operação com a expressão }, 3500);.
    }, 3500);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Atualiza o aviso de estado ou erro do chat.
function mostrarFeedback(texto = "", erro = false) {
    // Define elemento com o valor ou expressão indicada.
    const elemento = $("chatFeedback");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!elemento) return;

    // Consulta ou atualiza o texto exibido pelo elemento.
    elemento.textContent = texto;
    // Ativa ou desativa a classe CSS conforme a condição indicada.
    elemento.classList.toggle("erro", erro);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Habilita os controles conforme a conversa selecionada e o texto digitado.
function atualizarEstadoDoFormulario() {
    // Define input com o valor ou expressão indicada.
    const input = $("inputMensagem");
    // Define botao com o valor ou expressão indicada.
    const botao = $("btnEnviarMensagem");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!input || !botao) return;

    // Define conversaDisponivel com o valor ou expressão indicada.
    const conversaDisponivel =
        // Compõe a operação com a expressão Number.isInteger(conversaAtivaId) &&.
        Number.isInteger(conversaAtivaId) &&
        // Compõe a operação com a expressão conversaAtivaId > 0;.
        conversaAtivaId > 0;

    // Define se o controle pode receber interação.
    input.disabled = !conversaDisponivel;

    // Define se o controle pode receber interação.
    botao.disabled =
        // Compõe a operação com a expressão !conversaDisponivel ||.
        !conversaDisponivel ||
        // Remove espaços no início e no final do texto.
        !input.value.trim();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Conecta o Socket.IO autenticado e registra os eventos de mensagens e leitura.
function inicializarSocketPrivado() {
    // Define token com o valor ou expressão indicada.
    const token = obterToken();

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!token || typeof window.io !== "function") {
        // Compõe a operação com a expressão mostrarFeedback(.
        mostrarFeedback(
            // Fornece o texto literal usado nesta operação.
            "Não foi possível iniciar as mensagens em tempo real.",
            // Usa o valor de true na expressão em andamento.
            true
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão socketPrivado = window.io({.
    socketPrivado = window.io({
        // Define a propriedade auth com o valor indicado.
        auth: { token },
        // Define a propriedade transports com o valor indicado.
        transports: ["websocket", "polling"]
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Registra o tratamento do evento recebido pela conexão em tempo real.
    socketPrivado.on("privado:conectado", () => {
        // Compõe a operação com a expressão mostrarFeedback("");.
        mostrarFeedback("");
        // Compõe a operação com a expressão carregarConversas(true);.
        carregarConversas(true);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Registra o tratamento do evento recebido pela conexão em tempo real.
    socketPrivado.on("connect_error", (erro) => {
        // Define codigo com o valor ou expressão indicada.
        const codigo = erro?.data?.codigo;

        // Define errosDeToken com o valor ou expressão indicada.
        const errosDeToken = [
            // Fornece o texto literal usado nesta operação.
            "TOKEN_AUSENTE",
            // Fornece o texto literal usado nesta operação.
            "TOKEN_EXPIRADO",
            // Fornece o texto literal usado nesta operação.
            "TOKEN_INVALIDO",
            // Fornece o texto literal usado nesta operação.
            "USUARIO_INVALIDO"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ];

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (errosDeToken.includes(codigo)) {
            // Executa limparSessaoEIrParaLogin para atualizar esta etapa da interface.
            limparSessaoEIrParaLogin();
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Registra no console os detalhes da falha.
        console.error(
            // Fornece o texto literal usado nesta operação.
            "Erro no Socket.IO privado:",
            // Compõe a operação com a expressão erro?.message || erro.
            erro?.message || erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão mostrarFeedback(.
        mostrarFeedback(
            // Fornece o texto literal usado nesta operação.
            "Tentando reconectar às mensagens em tempo real...",
            // Usa o valor de true na expressão em andamento.
            true
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Registra o tratamento do evento recebido pela conexão em tempo real.
    socketPrivado.on("disconnect", (motivo) => {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (motivo !== "io client disconnect") {
            // Compõe a operação com a expressão mostrarFeedback(.
            mostrarFeedback(
                // Fornece o texto literal usado nesta operação.
                "Reconectando às mensagens em tempo real...",
                // Usa o valor de true na expressão em andamento.
                true
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Registra o tratamento do evento recebido pela conexão em tempo real.
    socketPrivado.on("privado:mensagem", async (dados) => {
        // Define conversaId com o valor ou expressão indicada.
        const conversaId = Number(dados?.conversa_id);
        // Define remetenteId com o valor ou expressão indicada.
        const remetenteId = Number(
            // Compõe a operação com a expressão dados?.mensagem?.remetente_id.
            dados?.mensagem?.remetente_id
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão !Number.isInteger(conversaId) ||.
            !Number.isInteger(conversaId) ||
            // Compõe a operação com a expressão conversaId <= 0.
            conversaId <= 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Aguarda a conclusão da operação assíncrona indicada.
        await carregarConversas(true);

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão conversaId === Number(conversaAtivaId) &&.
            conversaId === Number(conversaAtivaId) &&
            // Compõe a operação com a expressão remetenteId !== Number(meuUsuarioId).
            remetenteId !== Number(meuUsuarioId)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Aguarda a conclusão da operação assíncrona indicada.
            await marcarConversaComoLida(
                // Usa o valor de conversaId na expressão em andamento.
                conversaId,
                // Usa o valor de true na expressão em andamento.
                true
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão conversaId !== Number(conversaAtivaId) &&.
            conversaId !== Number(conversaAtivaId) &&
            // Compõe a operação com a expressão remetenteId !== Number(meuUsuarioId).
            remetenteId !== Number(meuUsuarioId)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão exibirToast(.
            exibirToast(
                // Fornece o texto literal usado nesta operação.
                "Você recebeu uma nova mensagem."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Registra o tratamento do evento recebido pela conexão em tempo real.
    socketPrivado.on(
        // Fornece o texto literal usado nesta operação.
        "privado:mensagem_excluida",
        // Define a função executada nesta operação.
        async (dados) => {
            // Define conversaId com o valor ou expressão indicada.
            const conversaId = Number(
                // Compõe a operação com a expressão dados?.conversa_id.
                dados?.conversa_id
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão !Number.isInteger(conversaId) ||.
                !Number.isInteger(conversaId) ||
                // Compõe a operação com a expressão conversaId <= 0.
                conversaId <= 0
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão conversaId === Number(conversaAtivaId).
                conversaId === Number(conversaAtivaId)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Compõe a operação com a expressão assinaturaMensagens = "";.
                assinaturaMensagens = "";
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Aguarda a conclusão da operação assíncrona indicada.
            await carregarConversas(true);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra o tratamento do evento recebido pela conexão em tempo real.
    socketPrivado.on(
        // Fornece o texto literal usado nesta operação.
        "privado:conversa_atualizada",
        // Define a função executada nesta operação.
        async () => {
            // Aguarda a conclusão da operação assíncrona indicada.
            await carregarConversas(true);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra o tratamento do evento recebido pela conexão em tempo real.
    socketPrivado.on(
        // Fornece o texto literal usado nesta operação.
        "privado:mensagens_lidas",
        // Define a função executada nesta operação.
        async (dados) => {
            // Define conversaId com o valor ou expressão indicada.
            const conversaId = Number(
                // Compõe a operação com a expressão dados?.conversa_id.
                dados?.conversa_id
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão conversaId === Number(conversaAtivaId).
                conversaId === Number(conversaAtivaId)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Compõe a operação com a expressão assinaturaMensagens = "";.
                assinaturaMensagens = "";

                // Aguarda a conclusão da operação assíncrona indicada.
                await carregarMensagens(
                    // Usa o valor de conversaId na expressão em andamento.
                    conversaId,
                    // Usa o valor de true na expressão em andamento.
                    true
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Aguarda a conclusão da operação assíncrona indicada.
            await carregarResumoNaoLidas(true);
            // Executa aplicarFiltrosEBusca para atualizar esta etapa da interface.
            aplicarFiltrosEBusca();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Converte a data da última atividade da conversa para milissegundos.
function obterMomentoConversa(conversa) {
    // Define data com o valor ou expressão indicada.
    const data = new Date(
        // Compõe a operação com a expressão conversa?.ultimo_envio ||.
        conversa?.ultimo_envio ||
        // Compõe a operação com a expressão conversa?.criado_em ||.
        conversa?.criado_em ||
        // Usa o valor de 0 na expressão em andamento.
        0
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Define momento com o valor ou expressão indicada.
    const momento = data.getTime();

    // Retorna o resultado indicado e encerra esta execução da função.
    return Number.isFinite(momento)
        // Seleciona este resultado quando a condição é verdadeira.
        ? momento
        // Seleciona o resultado alternativo da condição.
        : 0;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Agrupa as conversas da mesma pessoa e escolhe uma conversa principal.
function consolidarConversasPorUsuario(conversas) {
    // Define grupos com o valor ou expressão indicada.
    const grupos = new Map();
    // Define novoMapaCanonico com o valor ou expressão indicada.
    const novoMapaCanonico = new Map();

    // Percorre os itens da coleção indicada.
    for (const conversa of conversas) {
        // Define conversaId com o valor ou expressão indicada.
        const conversaId = Number(conversa.id);
        // Define outroUsuarioId com o valor ou expressão indicada.
        const outroUsuarioId = Number(
            // Compõe a operação com a expressão conversa.outro_usuario_id.
            conversa.outro_usuario_id
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão !Number.isInteger(conversaId) ||.
            !Number.isInteger(conversaId) ||
            // Compõe a operação com a expressão conversaId <= 0.
            conversaId <= 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Avança para o próximo item da repetição.
            continue;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define chave com o valor ou expressão indicada.
        const chave =
            // Compõe a operação com a expressão Number.isInteger(outroUsuarioId) &&.
            Number.isInteger(outroUsuarioId) &&
            // Compõe a operação com a expressão outroUsuarioId > 0.
            outroUsuarioId > 0
                // Seleciona este resultado quando a condição é verdadeira.
                ? `usuario:${outroUsuarioId}`
                // Seleciona o resultado alternativo da condição.
                : `conversa:${conversaId}`;

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!grupos.has(chave)) {
            // Compõe a operação com a expressão grupos.set(chave, []);.
            grupos.set(chave, []);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão grupos.get(chave).push(conversa);.
        grupos.get(chave).push(conversa);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define consolidadas com o valor ou expressão indicada.
    const consolidadas = [];

    // Percorre os itens da coleção indicada.
    for (const grupo of grupos.values()) {
        // Define ordenadas com o valor ou expressão indicada.
        const ordenadas = [...grupo].sort(
            // Define a função executada nesta operação.
            (a, b) =>
                // Compõe a operação com a expressão obterMomentoConversa(b) -.
                obterMomentoConversa(b) -
                // Compõe a operação com a expressão obterMomentoConversa(a).
                obterMomentoConversa(a)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define conversasDiretas com o valor ou expressão indicada.
        const conversasDiretas = ordenadas.filter(
            // Define a função executada nesta operação.
            (conversa) =>
                // Compõe a operação com a expressão !Number(conversa.veiculo_id).
                !Number(conversa.veiculo_id)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define conversaCanonica com o valor ou expressão indicada.
        const conversaCanonica =
            // Compõe a operação com a expressão conversasDiretas[0] ||.
            conversasDiretas[0] ||
            // Compõe a operação com a expressão ordenadas[0];.
            ordenadas[0];

        // Define conversaCanonicaId com o valor ou expressão indicada.
        const conversaCanonicaId = Number(
            // Compõe a operação com a expressão conversaCanonica.id.
            conversaCanonica.id
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define idsAgrupados com o valor ou expressão indicada.
        const idsAgrupados = ordenadas
            // Transforma os itens usando a função indicada.
            .map((conversa) => Number(conversa.id))
            // Mantém os itens que atendem à condição indicada.
            .filter(
                // Define a função executada nesta operação.
                (id) =>
                    // Compõe a operação com a expressão Number.isInteger(id) &&.
                    Number.isInteger(id) &&
                    // Compõe a operação com a expressão id > 0.
                    id > 0
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define totalNaoLidas com o valor ou expressão indicada.
        const totalNaoLidas = ordenadas.reduce(
            // Define a função executada nesta operação.
            (total, conversa) =>
                // Compõe a operação com a expressão total +.
                total +
                // Compõe a operação com a expressão Number(.
                Number(
                    // Compõe a operação com a expressão conversa.total_nao_lidas ||.
                    conversa.total_nao_lidas ||
                    // Usa o valor de 0 na expressão em andamento.
                    0
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ),
            // Usa o valor de 0 na expressão em andamento.
            0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Executa a função indicada para cada item da coleção.
        idsAgrupados.forEach((id) => {
            // Compõe a operação com a expressão novoMapaCanonico.set(.
            novoMapaCanonico.set(
                // Usa o valor de id na expressão em andamento.
                id,
                // Usa o valor de conversaCanonicaId na expressão em andamento.
                conversaCanonicaId
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Compõe a operação com a expressão consolidadas.push({.
        consolidadas.push({
            // Continua a expressão com o método ou propriedade indicado.
            ...conversaCanonica,
            // Define a propriedade id com o valor indicado.
            id: conversaCanonicaId,
            // Define a propriedade total_nao_lidas com o valor indicado.
            total_nao_lidas: totalNaoLidas,
            // Define a propriedade tem_nova com o valor indicado.
            tem_nova: totalNaoLidas > 0,
            // Define a propriedade conversas_agrupadas com o valor indicado.
            conversas_agrupadas: idsAgrupados
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão mapaConversaCanonica = novoMapaCanonico;.
    mapaConversaCanonica = novoMapaCanonico;

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (conversaAtivaId) {
        // Compõe a operação com a expressão conversaAtivaId =.
        conversaAtivaId =
            // Compõe a operação com a expressão mapaConversaCanonica.get(.
            mapaConversaCanonica.get(
                // Compõe a operação com a expressão Number(conversaAtivaId).
                Number(conversaAtivaId)
            // Compõe a operação com a expressão ) || Number(conversaAtivaId);.
            ) || Number(conversaAtivaId);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return consolidadas.sort(
        // Define a função executada nesta operação.
        (a, b) =>
            // Compõe a operação com a expressão obterMomentoConversa(b) -.
            obterMomentoConversa(b) -
            // Compõe a operação com a expressão obterMomentoConversa(a).
            obterMomentoConversa(a)
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Consulta e atualiza os contadores de mensagens não lidas.
async function carregarResumoNaoLidas(
    // Compõe a operação com a expressão silencioso = false.
    silencioso = false
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Define dados com o valor ou expressão indicada.
        const dados = await requisitarApi(
            // Fornece o texto literal usado nesta operação.
            "/nao-lidas/resumo"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define resumos com o valor ou expressão indicada.
        const resumos = Array.isArray(dados.conversas)
            // Seleciona este resultado quando a condição é verdadeira.
            ? dados.conversas
            // Seleciona o resultado alternativo da condição.
            : [];

        // Define novoMapaNaoLidas com o valor ou expressão indicada.
        const novoMapaNaoLidas = new Map();

        // Executa a função indicada para cada item da coleção.
        resumos.forEach((item) => {
            // Define conversaOriginalId com o valor ou expressão indicada.
            const conversaOriginalId = Number(
                // Compõe a operação com a expressão item.conversa_id.
                item.conversa_id
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define conversaCanonicaId com o valor ou expressão indicada.
            const conversaCanonicaId =
                // Compõe a operação com a expressão mapaConversaCanonica.get(.
                mapaConversaCanonica.get(
                    // Usa o valor de conversaOriginalId na expressão em andamento.
                    conversaOriginalId
                // Compõe a operação com a expressão ) || conversaOriginalId;.
                ) || conversaOriginalId;

            // Define quantidade com o valor ou expressão indicada.
            const quantidade = Number(
                // Compõe a operação com a expressão item.total_nao_lidas.
                item.total_nao_lidas
            // Compõe a operação com a expressão ) || 0;.
            ) || 0;

            // Compõe a operação com a expressão novoMapaNaoLidas.set(.
            novoMapaNaoLidas.set(
                // Usa o valor de conversaCanonicaId na expressão em andamento.
                conversaCanonicaId,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                (
                    // Compõe a operação com a expressão novoMapaNaoLidas.get(.
                    novoMapaNaoLidas.get(
                        // Usa o valor de conversaCanonicaId na expressão em andamento.
                        conversaCanonicaId
                    // Compõe a operação com a expressão ) || 0.
                    ) || 0
                // Compõe a operação com a expressão ) + quantidade.
                ) + quantidade
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Compõe a operação com a expressão mapaNaoLidas = novoMapaNaoLidas;.
        mapaNaoLidas = novoMapaNaoLidas;

        // Compõe a operação com a expressão totalNaoLidasGeral =.
        totalNaoLidasGeral =
            // Compõe a operação com a expressão Number(dados.total_nao_lidas) || 0;.
            Number(dados.total_nao_lidas) || 0;

        // Transforma os itens usando a função indicada.
        listaConversas = listaConversas.map(
            // Define a função executada nesta operação.
            (conversa) => {
                // Define totalNaoLidas com o valor ou expressão indicada.
                const totalNaoLidas =
                    // Compõe a operação com a expressão mapaNaoLidas.get(.
                    mapaNaoLidas.get(
                        // Compõe a operação com a expressão Number(conversa.id).
                        Number(conversa.id)
                    // Compõe a operação com a expressão ) || 0;.
                    ) || 0;

                // Retorna o resultado indicado e encerra esta execução da função.
                return {
                    // Continua a expressão com o método ou propriedade indicado.
                    ...conversa,
                    // Define a propriedade total_nao_lidas com o valor indicado.
                    total_nao_lidas: totalNaoLidas,
                    // Define a propriedade tem_nova com o valor indicado.
                    tem_nova: totalNaoLidas > 0
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                };
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define contador com o valor ou expressão indicada.
        const contador = $("totalNaoLidas");

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (contador) {
            // Consulta ou atualiza o texto exibido pelo elemento.
            contador.textContent = totalNaoLidasGeral;
            // Consulta ou atualiza a visibilidade do elemento.
            contador.hidden = totalNaoLidasGeral <= 0;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna o resultado indicado e encerra esta execução da função.
        return true;
    // Trata a falha da operação anterior.
    } catch (erro) {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!silencioso) {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "Erro ao carregar mensagens não lidas:",
                // Usa o valor de erro na expressão em andamento.
                erro
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna o resultado indicado e encerra esta execução da função.
        return false;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Marca as conversas agrupadas como lidas e atualiza os contadores.
async function marcarConversaComoLida(
    // Usa o valor de conversaId na expressão em andamento.
    conversaId,
    // Compõe a operação com a expressão silencioso = false.
    silencioso = false
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define id com o valor ou expressão indicada.
    const id = Number(conversaId);

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!Number.isInteger(id) || id <= 0) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Define conversa com o valor ou expressão indicada.
        const conversa = listaConversas.find(
            // Define a função executada nesta operação.
            (item) => Number(item.id) === id
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define idsAgrupados com o valor ou expressão indicada.
        const idsAgrupados =
            // Compõe a operação com a expressão Array.isArray(.
            Array.isArray(
                // Compõe a operação com a expressão conversa?.conversas_agrupadas.
                conversa?.conversas_agrupadas
            // Compõe a operação com a expressão ) &&.
            ) &&
            // Compõe a operação com a expressão conversa.conversas_agrupadas.length > 0.
            conversa.conversas_agrupadas.length > 0
                // Seleciona este resultado quando a condição é verdadeira.
                ? conversa.conversas_agrupadas
                // Seleciona o resultado alternativo da condição.
                : [id];

        // Aguarda a conclusão conjunta das operações assíncronas.
        await Promise.all(
            // Transforma os itens usando a função indicada.
            idsAgrupados.map(
                // Define a função executada nesta operação.
                (conversaIdAgrupada) =>
                    // Compõe a operação com a expressão requisitarApi(.
                    requisitarApi(
                        // Compõe a operação com a expressão `/${conversaIdAgrupada}/ler`,.
                        `/${conversaIdAgrupada}/ler`,
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        {
                            // Define a propriedade method com o valor indicado.
                            method: "POST",
                            // Converte os dados em texto JSON para envio ao servidor.
                            body: JSON.stringify({})
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        }
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Executa a função indicada para cada item da coleção.
        idsAgrupados.forEach(
            // Define a função executada nesta operação.
            (conversaIdAgrupada) =>
                // Compõe a operação com a expressão mapaNaoLidas.delete(.
                mapaNaoLidas.delete(
                    // Compõe a operação com a expressão Number(conversaIdAgrupada).
                    Number(conversaIdAgrupada)
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão mapaNaoLidas.delete(id);.
        mapaNaoLidas.delete(id);

        // Transforma os itens usando a função indicada.
        listaConversas = listaConversas.map(
            // Define a função executada nesta operação.
            (conversa) =>
                // Compõe a operação com a expressão Number(conversa.id) === id.
                Number(conversa.id) === id
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? {
                        // Continua a expressão com o método ou propriedade indicado.
                        ...conversa,
                        // Define a propriedade total_nao_lidas com o valor indicado.
                        total_nao_lidas: 0,
                        // Define a propriedade tem_nova com o valor indicado.
                        tem_nova: false
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                    // Seleciona o resultado alternativo da condição.
                    : conversa
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão totalNaoLidasGeral = [.
        totalNaoLidasGeral = [
            // Continua a expressão com o método ou propriedade indicado.
            ...mapaNaoLidas.values()
        // Acumula os valores da coleção com a função indicada.
        ].reduce(
            // Define a função executada nesta operação.
            (total, quantidade) =>
                // Compõe a operação com a expressão total + Number(quantidade || 0),.
                total + Number(quantidade || 0),
            // Usa o valor de 0 na expressão em andamento.
            0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define contador com o valor ou expressão indicada.
        const contador = $("totalNaoLidas");

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (contador) {
            // Consulta ou atualiza o texto exibido pelo elemento.
            contador.textContent = totalNaoLidasGeral;
            // Consulta ou atualiza a visibilidade do elemento.
            contador.hidden = totalNaoLidasGeral <= 0;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Executa aplicarFiltrosEBusca para atualizar esta etapa da interface.
        aplicarFiltrosEBusca();
    // Trata a falha da operação anterior.
    } catch (erro) {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!silencioso) {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "Erro ao marcar conversa como lida:",
                // Usa o valor de erro na expressão em andamento.
                erro
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Consulta, consolida e apresenta as conversas da conta.
async function carregarConversas(silencioso = false) {
    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Define dados com o valor ou expressão indicada.
        const dados = await requisitarApi("/");

        // Compõe a operação com a expressão listaConversas = Array.isArray(dados.conversas).
        listaConversas = Array.isArray(dados.conversas)
            // Seleciona este resultado quando a condição é verdadeira.
            ? dados.conversas
            // Seleciona o resultado alternativo da condição.
            : [];

        // Aguarda a conclusão da operação assíncrona indicada.
        await carregarResumoNaoLidas(true);

        // Compõe a operação com a expressão listaConversas =.
        listaConversas =
            // Compõe a operação com a expressão consolidarConversasPorUsuario(.
            consolidarConversasPorUsuario(
                // Usa o valor de listaConversas na expressão em andamento.
                listaConversas
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define total com o valor ou expressão indicada.
        const total = $("totalConversas");

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (total) {
            // Consulta ou atualiza o texto exibido pelo elemento.
            total.textContent = listaConversas.length;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Executa aplicarFiltrosEBusca para atualizar esta etapa da interface.
        aplicarFiltrosEBusca();

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (conversaAtivaId) {
            // Aguarda a conclusão da operação assíncrona indicada.
            await carregarMensagens(
                // Usa o valor de conversaAtivaId na expressão em andamento.
                conversaAtivaId,
                // Usa o valor de true na expressão em andamento.
                true
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Trata a falha da operação anterior.
    } catch (erro) {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (silencioso) return;

        // Registra no console os detalhes da falha.
        console.error(
            // Fornece o texto literal usado nesta operação.
            "Erro ao carregar conversas:",
            // Usa o valor de erro na expressão em andamento.
            erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define container com o valor ou expressão indicada.
        const container = $("conversasList");

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (container) {
            // Linha 1 do modelo. Compõe o conteúdo dinâmico com container.innerHTML = `.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com <div class="chat-loading">.
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com Erro ao carregar conversas..
            // Linha 4 do modelo. Compõe o conteúdo dinâmico com </div>.
            // Linha 5 do modelo. Compõe o conteúdo dinâmico com `;.
            container.innerHTML = `
                <div class="chat-loading">
                    Erro ao carregar conversas.
                </div>
            `;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Filtra as conversas pelo texto digitado e pelo estado de leitura.
function aplicarFiltrosEBusca() {
    // Define termo com o valor ou expressão indicada.
    const termo = termoBusca.toLowerCase().trim();

    // Define filtradas com o valor ou expressão indicada.
    const filtradas = listaConversas.filter(
        // Define a função executada nesta operação.
        (conversa) => {
            // Define campos com o valor ou expressão indicada.
            const campos = [
                // Compõe a operação com a expressão conversa.outro_usuario_nome,.
                conversa.outro_usuario_nome,
                // Compõe a operação com a expressão conversa.veiculo_modelo,.
                conversa.veiculo_modelo,
                // Compõe a operação com a expressão conversa.veiculo_marca,.
                conversa.veiculo_marca,
                // Compõe a operação com a expressão conversa.ultima_mensagem.
                conversa.ultima_mensagem
            // Transforma os itens usando a função indicada.
            ].map((valor) =>
                // Compõe a operação com a expressão String(valor || "").toLowerCase().
                String(valor || "").toLowerCase()
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define corresponde com o valor ou expressão indicada.
            const corresponde =
                // Compõe a operação com a expressão !termo ||.
                !termo ||
                // Define a função executada nesta operação.
                campos.some((campo) =>
                    // Compõe a operação com a expressão campo.includes(termo).
                    campo.includes(termo)
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (filtroAtual === "nao-lidas") {
                // Retorna o resultado indicado e encerra esta execução da função.
                return (
                    // Compõe a operação com a expressão corresponde &&.
                    corresponde &&
                    // Compõe a operação com a expressão Boolean(conversa.tem_nova).
                    Boolean(conversa.tem_nova)
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Retorna o resultado indicado e encerra esta execução da função.
            return corresponde;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Compõe a operação com a expressão renderizarListaSidebar(filtradas);.
    renderizarListaSidebar(filtradas);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Monta a lista lateral com nomes, avatares e contadores das conversas.
function renderizarListaSidebar(conversas) {
    // Define container com o valor ou expressão indicada.
    const container = $("conversasList");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!container) return;

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!conversas.length) {
        // Linha 1 do modelo. Compõe o conteúdo dinâmico com container.innerHTML = `.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com <div class="lista-vazia">.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com <i class="fa-regular fa-comments"></i>.
        // Linha 4 do modelo. Compõe o conteúdo dinâmico com Nenhuma conversa encontrada..
        // Linha 5 do modelo. Compõe o conteúdo dinâmico com </div>.
        // Linha 6 do modelo. Compõe o conteúdo dinâmico com `;.
        container.innerHTML = `
            <div class="lista-vazia">
                <i class="fa-regular fa-comments"></i>
                Nenhuma conversa encontrada.
            </div>
        `;
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Consulta ou atualiza a marcação HTML do elemento.
    container.innerHTML = conversas
        // Transforma os itens usando a função indicada.
        .map((conversa) => {
            // Define conversaId com o valor ou expressão indicada.
            const conversaId = Number(conversa.id);
            // Define outroUsuarioId com o valor ou expressão indicada.
            const outroUsuarioId = Number(
                // Compõe a operação com a expressão conversa.outro_usuario_id.
                conversa.outro_usuario_id
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define ativa com o valor ou expressão indicada.
            const ativa =
                // Compõe a operação com a expressão conversaId === Number(conversaAtivaId).
                conversaId === Number(conversaAtivaId)
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? "ativo"
                    // Seleciona o resultado alternativo da condição.
                    : "";

            // Define totalNaoLidas com o valor ou expressão indicada.
            const totalNaoLidas =
                // Compõe a operação com a expressão Number(conversa.total_nao_lidas) || 0;.
                Number(conversa.total_nao_lidas) || 0;

            // Define nova com o valor ou expressão indicada.
            const nova =
                // Compõe a operação com a expressão totalNaoLidas > 0 ? "tem-nova" : "";.
                totalNaoLidas > 0 ? "tem-nova" : "";

            // Define nome com o valor ou expressão indicada.
            const nome =
                // Compõe a operação com a expressão conversa.outro_usuario_nome ||.
                conversa.outro_usuario_nome ||
                // Fornece o texto literal usado nesta operação.
                "Usuário";

            // Define iniciais com o valor ou expressão indicada.
            const iniciais = obterIniciais(nome);

            // Define data com o valor ou expressão indicada.
            const data = new Date(
                // Compõe a operação com a expressão conversa.ultimo_envio ||.
                conversa.ultimo_envio ||
                // Compõe a operação com a expressão conversa.criado_em.
                conversa.criado_em
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define hora com o valor ou expressão indicada.
            const hora = Number.isNaN(data.getTime())
                // Seleciona este resultado quando a condição é verdadeira.
                ? ""
                // Seleciona o resultado alternativo da condição.
                : data.toLocaleTimeString("pt-BR", {
                    // Define a propriedade hour com o valor indicado.
                    hour: "2-digit",
                    // Define a propriedade minute com o valor indicado.
                    minute: "2-digit"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });

            // Define foto com o valor ou expressão indicada.
            const foto =
                // Compõe a operação com a expressão conversa.outro_usuario_foto ||.
                conversa.outro_usuario_foto ||
                // Compõe a operação com a expressão conversa.foto_perfil;.
                conversa.foto_perfil;

            // Linha 1 do modelo. Compõe o conteúdo dinâmico com return `.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com <div.
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com class="conversa-item ${ativa} ${nova}".
            // Linha 4 do modelo. Compõe o conteúdo dinâmico com data-id="${conversaId}".
            // Linha 5 do modelo. Compõe o conteúdo dinâmico com data-usuario-id="${outroUsuarioId}".
            // Linha 6 do modelo. Compõe o conteúdo dinâmico com tabindex="0".
            // Linha 7 do modelo. Compõe o conteúdo dinâmico com role="button".
            // Linha 8 do modelo. Compõe o conteúdo dinâmico com aria-label="Abrir conversa com ${esc(nome)}".
            // Linha 9 do modelo. Compõe o conteúdo dinâmico com >.
            // Linha 10 do modelo. Compõe o conteúdo dinâmico com <div class="av av-md">.
            // Linha 11 do modelo. Compõe o conteúdo dinâmico com ${.
            // Linha 12 do modelo. Compõe o conteúdo dinâmico com foto.
            // Linha 13 do modelo. Compõe o conteúdo dinâmico com ? `.
            // Linha 14 do modelo. Compõe o conteúdo dinâmico com <img.
            // Linha 15 do modelo. Compõe o conteúdo dinâmico com src="${esc(foto)}".
            // Linha 16 do modelo. Compõe o conteúdo dinâmico com alt="Foto de ${esc(nome)}".
            // Linha 17 do modelo. Compõe o conteúdo dinâmico com loading="lazy".
            // Linha 18 do modelo. Compõe o conteúdo dinâmico com >.
            // Linha 19 do modelo. Compõe o conteúdo dinâmico com `.
            // Linha 20 do modelo. Compõe o conteúdo dinâmico com : esc(iniciais).
            // Linha 21 do modelo. Compõe o conteúdo dinâmico com }.
            // Linha 22 do modelo. Compõe o conteúdo dinâmico com </div>.
            // Linha 23 do modelo. Compõe o conteúdo dinâmico com .
            // Linha 24 do modelo. Compõe o conteúdo dinâmico com <div class="conversa-info">.
            // Linha 25 do modelo. Compõe o conteúdo dinâmico com <div class="conversa-linha">.
            // Linha 26 do modelo. Compõe o conteúdo dinâmico com <h4>${esc(nome)}</h4>.
            // Linha 27 do modelo. Compõe o conteúdo dinâmico com .
            // Linha 28 do modelo. Compõe o conteúdo dinâmico com <div class="conversa-acoes">.
            // Linha 29 do modelo. Compõe o conteúdo dinâmico com <span class="conversa-hora">.
            // Linha 30 do modelo. Compõe o conteúdo dinâmico com ${esc(hora)}.
            // Linha 31 do modelo. Compõe o conteúdo dinâmico com </span>.
            // Linha 32 do modelo. Compõe o conteúdo dinâmico com .
            // Linha 33 do modelo. Compõe o conteúdo dinâmico com <button.
            // Linha 34 do modelo. Compõe o conteúdo dinâmico com type="button".
            // Linha 35 do modelo. Compõe o conteúdo dinâmico com class="btn-remover-conversa".
            // Linha 36 do modelo. Compõe o conteúdo dinâmico com data-usuario-id="${outroUsuarioId}".
            // Linha 37 do modelo. Compõe o conteúdo dinâmico com data-usuario-nome="${esc(nome)}".
            // Linha 38 do modelo. Compõe o conteúdo dinâmico com title="Remover da lista".
            // Linha 39 do modelo. Compõe o conteúdo dinâmico com aria-label="Remover conversa com ${esc(nome)}".
            // Linha 40 do modelo. Compõe o conteúdo dinâmico com >.
            // Linha 41 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid fa-xmark"></i>.
            // Linha 42 do modelo. Compõe o conteúdo dinâmico com </button>.
            // Linha 43 do modelo. Compõe o conteúdo dinâmico com </div>.
            // Linha 44 do modelo. Compõe o conteúdo dinâmico com </div>.
            // Linha 45 do modelo. Compõe o conteúdo dinâmico com .
            // Linha 46 do modelo. Compõe o conteúdo dinâmico com <div class="conversa-linha">.
            // Linha 47 do modelo. Compõe o conteúdo dinâmico com <p>.
            // Linha 48 do modelo. Compõe o conteúdo dinâmico com ${esc(.
            // Linha 49 do modelo. Compõe o conteúdo dinâmico com conversa.ultima_mensagem ||.
            // Linha 50 do modelo. Compõe o conteúdo dinâmico com "Conversa iniciada".
            // Linha 51 do modelo. Compõe o conteúdo dinâmico com )}.
            // Linha 52 do modelo. Compõe o conteúdo dinâmico com </p>.
            // Linha 53 do modelo. Compõe o conteúdo dinâmico com .
            // Linha 54 do modelo. Compõe o conteúdo dinâmico com ${.
            // Linha 55 do modelo. Compõe o conteúdo dinâmico com totalNaoLidas > 0.
            // Linha 56 do modelo. Compõe o conteúdo dinâmico com ? `.
            // Linha 57 do modelo. Compõe o conteúdo dinâmico com <span class="badge-nova">.
            // Linha 58 do modelo. Compõe o conteúdo dinâmico com ${.
            // Linha 59 do modelo. Compõe o conteúdo dinâmico com totalNaoLidas > 99.
            // Linha 60 do modelo. Compõe o conteúdo dinâmico com ? "99+".
            // Linha 61 do modelo. Compõe o conteúdo dinâmico com : totalNaoLidas.
            // Linha 62 do modelo. Compõe o conteúdo dinâmico com }.
            // Linha 63 do modelo. Compõe o conteúdo dinâmico com </span>.
            // Linha 64 do modelo. Compõe o conteúdo dinâmico com `.
            // Linha 65 do modelo. Compõe o conteúdo dinâmico com : "".
            // Linha 66 do modelo. Compõe o conteúdo dinâmico com }.
            // Linha 67 do modelo. Compõe o conteúdo dinâmico com </div>.
            // Linha 68 do modelo. Compõe o conteúdo dinâmico com .
            // Linha 69 do modelo. Compõe o conteúdo dinâmico com <span class="conversa-veic">.
            // Linha 70 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid fa-user"></i>.
            // Linha 71 do modelo. Compõe o conteúdo dinâmico com Conversa direta.
            // Linha 72 do modelo. Compõe o conteúdo dinâmico com </span>.
            // Linha 73 do modelo. Compõe o conteúdo dinâmico com </div>.
            // Linha 74 do modelo. Compõe o conteúdo dinâmico com </div>.
            // Linha 75 do modelo. Compõe o conteúdo dinâmico com `;.
            return `
                <div
                    class="conversa-item ${ativa} ${nova}"
                    data-id="${conversaId}"
                    data-usuario-id="${outroUsuarioId}"
                    tabindex="0"
                    role="button"
                    aria-label="Abrir conversa com ${esc(nome)}"
                >
                    <div class="av av-md">
                        ${
                            foto
                                ? `
                                    <img
                                        src="${esc(foto)}"
                                        alt="Foto de ${esc(nome)}"
                                        loading="lazy"
                                    >
                                `
                                : esc(iniciais)
                        }
                    </div>

                    <div class="conversa-info">
                        <div class="conversa-linha">
                            <h4>${esc(nome)}</h4>

                            <div class="conversa-acoes">
                                <span class="conversa-hora">
                                    ${esc(hora)}
                                </span>

                                <button
                                    type="button"
                                    class="btn-remover-conversa"
                                    data-usuario-id="${outroUsuarioId}"
                                    data-usuario-nome="${esc(nome)}"
                                    title="Remover da lista"
                                    aria-label="Remover conversa com ${esc(nome)}"
                                >
                                    <i class="fa-solid fa-xmark"></i>
                                </button>
                            </div>
                        </div>

                        <div class="conversa-linha">
                            <p>
                                ${esc(
                                    conversa.ultima_mensagem ||
                                    "Conversa iniciada"
                                )}
                            </p>

                            ${
                                totalNaoLidas > 0
                                    ? `
                                        <span class="badge-nova">
                                            ${
                                                totalNaoLidas > 99
                                                    ? "99+"
                                                    : totalNaoLidas
                                            }
                                        </span>
                                    `
                                    : ""
                            }
                        </div>

                        <span class="conversa-veic">
                            <i class="fa-solid fa-user"></i>
                            Conversa direta
                        </span>
                    </div>
                </div>
            `;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        })
        // Continua a expressão com o método ou propriedade indicado.
        .join("");
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Limpa a seleção e restaura o estado inicial da área de conversa.
function fecharConversaAtual() {
    // Compõe a operação com a expressão conversaAtivaId = null;.
    conversaAtivaId = null;
    // Compõe a operação com a expressão assinaturaMensagens = "";.
    assinaturaMensagens = "";
    // Compõe a operação com a expressão novasMensagensAbaixoCount = 0;.
    novasMensagensAbaixoCount = 0;

    // Remove a classe CSS associada ao estado visual indicado.
    $("chatWrapper")?.classList.remove("em-conversa");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if ($("chatEmptyState")) {
        // Consulta ou atualiza a visibilidade do elemento.
        $("chatEmptyState").hidden = false;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if ($("chatActiveBox")) {
        // Consulta ou atualiza a visibilidade do elemento.
        $("chatActiveBox").hidden = true;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if ($("chatMessagesScroll")) {
        // Consulta ou atualiza a marcação HTML do elemento.
        $("chatMessagesScroll").innerHTML = "";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define input com o valor ou expressão indicada.
    const input = $("inputMensagem");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (input) {
        // Compõe a operação com a expressão input.value = "";.
        input.value = "";
        // Define se o controle pode receber interação.
        input.disabled = true;
        // Compõe a operação com a expressão input.style.height = "auto";.
        input.style.height = "auto";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if ($("btnEnviarMensagem")) {
        // Define se o controle pode receber interação.
        $("btnEnviarMensagem").disabled = true;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define url com o valor ou expressão indicada.
    const url = new URL(window.location.href);
    // Compõe a operação com a expressão url.searchParams.delete("conversa");.
    url.searchParams.delete("conversa");
    // Compõe a operação com a expressão window.history.replaceState({}, "", url);.
    window.history.replaceState({}, "", url);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Prepara a confirmação para remover a pessoa da lista.
function abrirModalRemoverPessoa(usuarioId, nome) {
    // Define id com o valor ou expressão indicada.
    const id = Number(usuarioId);

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!Number.isInteger(id) || id <= 0) return;

    // Compõe a operação com a expressão pessoaSelecionadaParaRemover = {.
    pessoaSelecionadaParaRemover = {
        // Usa o valor de id na expressão em andamento.
        id,
        // Define a propriedade nome com o valor indicado.
        nome: String(nome || "esta pessoa")
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };

    // Define modal com o valor ou expressão indicada.
    const modal = $("modalRemoverConversa");
    // Define nomeElemento com o valor ou expressão indicada.
    const nomeElemento = $("nomePessoaRemover");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!modal) return;

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (nomeElemento) {
        // Consulta ou atualiza o texto exibido pelo elemento.
        nomeElemento.textContent =
            // Compõe a operação com a expressão pessoaSelecionadaParaRemover.nome;.
            pessoaSelecionadaParaRemover.nome;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Consulta ou atualiza a visibilidade do elemento.
    modal.hidden = false;
    // Define o atributo indicado no elemento.
    modal.setAttribute("aria-hidden", "false");
    // Compõe a operação com a expressão document.body.style.overflow = "hidden";.
    document.body.style.overflow = "hidden";

    // Agenda a atualização visual para o próximo quadro do navegador.
    requestAnimationFrame(() => {
        // Move o foco de teclado para o elemento indicado.
        $("btnCancelarRemoverConversa")?.focus();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Fecha a confirmação de remoção da pessoa.
function fecharModalRemoverPessoa() {
    // Define modal com o valor ou expressão indicada.
    const modal = $("modalRemoverConversa");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (modal) {
        // Consulta ou atualiza a visibilidade do elemento.
        modal.hidden = true;
        // Define o atributo indicado no elemento.
        modal.setAttribute("aria-hidden", "true");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão document.body.style.overflow = "";.
    document.body.style.overflow = "";
    // Compõe a operação com a expressão pessoaSelecionadaParaRemover = null;.
    pessoaSelecionadaParaRemover = null;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Solicita à API a remoção da pessoa da lista de conversas.
async function removerPessoaDaLista(usuarioId) {
    // Define id com o valor ou expressão indicada.
    const id = Number(usuarioId);

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!Number.isInteger(id) || id <= 0) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return false;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Define conversaRemovida com o valor ou expressão indicada.
        const conversaRemovida = listaConversas.find(
            // Define a função executada nesta operação.
            (conversa) =>
                // Compõe a operação com a expressão Number(conversa.outro_usuario_id) === id.
                Number(conversa.outro_usuario_id) === id
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Aguarda a conclusão da operação assíncrona indicada.
        await requisitarApi(`/usuario/${id}`, {
            // Define a propriedade method com o valor indicado.
            method: "DELETE"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão conversaRemovida &&.
            conversaRemovida &&
            // Compõe a operação com a expressão Number(conversaRemovida.id) ===.
            Number(conversaRemovida.id) ===
                // Compõe a operação com a expressão Number(conversaAtivaId).
                Number(conversaAtivaId)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Executa fecharConversaAtual para atualizar esta etapa da interface.
            fecharConversaAtual();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Mantém os itens que atendem à condição indicada.
        listaConversas = listaConversas.filter(
            // Define a função executada nesta operação.
            (conversa) =>
                // Compõe a operação com a expressão Number(conversa.outro_usuario_id) !== id.
                Number(conversa.outro_usuario_id) !== id
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define total com o valor ou expressão indicada.
        const total = $("totalConversas");

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (total) {
            // Consulta ou atualiza o texto exibido pelo elemento.
            total.textContent = listaConversas.length;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Executa aplicarFiltrosEBusca para atualizar esta etapa da interface.
        aplicarFiltrosEBusca();
        // Aguarda a conclusão da operação assíncrona indicada.
        await carregarResumoNaoLidas(true);

        // Compõe a operação com a expressão exibirToast("Conversa removida da lista.");.
        exibirToast("Conversa removida da lista.");
        // Retorna o resultado indicado e encerra esta execução da função.
        return true;
    // Trata a falha da operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error(
            // Fornece o texto literal usado nesta operação.
            "Erro ao remover conversa:",
            // Usa o valor de erro na expressão em andamento.
            erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão exibirToast(.
        exibirToast(
            // Compõe a operação com a expressão erro.message ||.
            erro.message ||
            // Fornece o texto literal usado nesta operação.
            "Não foi possível remover a conversa.",
            // Fornece o texto literal usado nesta operação.
            "erro"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Retorna o resultado indicado e encerra esta execução da função.
        return false;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Processa a confirmação de remoção e atualiza o botão durante a operação.
async function confirmarRemocaoPessoa() {
    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!pessoaSelecionadaParaRemover) return;

    // Define pessoa com o valor ou expressão indicada.
    const pessoa = {
        // Continua a expressão com o método ou propriedade indicado.
        ...pessoaSelecionadaParaRemover
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };

    // Define botao com o valor ou expressão indicada.
    const botao =
        // Compõe a operação com a expressão $("btnConfirmarRemoverConversa");.
        $("btnConfirmarRemoverConversa");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (botao) {
        // Define se o controle pode receber interação.
        botao.disabled = true;
        // Linha 1 do modelo. Compõe o conteúdo dinâmico com botao.innerHTML = `.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid fa-spinner fa-spin"></i>.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com Removendo....
        // Linha 4 do modelo. Compõe o conteúdo dinâmico com `;.
        botao.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Removendo...
        `;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define removeu com o valor ou expressão indicada.
    const removeu =
        // Aguarda a conclusão da operação assíncrona indicada.
        await removerPessoaDaLista(pessoa.id);

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (botao) {
        // Define se o controle pode receber interação.
        botao.disabled = false;
        // Linha 1 do modelo. Compõe o conteúdo dinâmico com botao.innerHTML = `.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid fa-user-minus"></i>.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com Remover da lista.
        // Linha 4 do modelo. Compõe o conteúdo dinâmico com `;.
        botao.innerHTML = `
            <i class="fa-solid fa-user-minus"></i>
            Remover da lista
        `;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (removeu) {
        // Executa fecharModalRemoverPessoa para atualizar esta etapa da interface.
        fecharModalRemoverPessoa();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Obtém os identificadores associados à conversa principal.
function obterIdsAgrupadosDaConversa(conversaId) {
    // Define id com o valor ou expressão indicada.
    const id = Number(conversaId);

    // Define conversa com o valor ou expressão indicada.
    const conversa = listaConversas.find(
        // Define a função executada nesta operação.
        (item) => Number(item.id) === id
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão conversa &&.
        conversa &&
        // Compõe a operação com a expressão Array.isArray(conversa.conversas_agrupadas) &&.
        Array.isArray(conversa.conversas_agrupadas) &&
        // Compõe a operação com a expressão conversa.conversas_agrupadas.length > 0.
        conversa.conversas_agrupadas.length > 0
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return [
            // Continua a expressão com o método ou propriedade indicado.
            ...new Set(
                // Compõe a operação com a expressão conversa.conversas_agrupadas.
                conversa.conversas_agrupadas
                    // Transforma os itens usando a função indicada.
                    .map(Number)
                    // Mantém os itens que atendem à condição indicada.
                    .filter(
                        // Define a função executada nesta operação.
                        (valor) =>
                            // Compõe a operação com a expressão Number.isInteger(valor) &&.
                            Number.isInteger(valor) &&
                            // Compõe a operação com a expressão valor > 0.
                            valor > 0
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ];
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return Number.isInteger(id) && id > 0
        // Seleciona este resultado quando a condição é verdadeira.
        ? [id]
        // Seleciona o resultado alternativo da condição.
        : [];
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Seleciona a conversa e prepara o cabeçalho, as mensagens e o formulário.
async function abrirConversa(conversaId) {
    // Define idSolicitado com o valor ou expressão indicada.
    const idSolicitado = Number(conversaId);

    // Define id com o valor ou expressão indicada.
    const id =
        // Compõe a operação com a expressão mapaConversaCanonica.get(idSolicitado) ||.
        mapaConversaCanonica.get(idSolicitado) ||
        // Usa o valor de idSolicitado na expressão em andamento.
        idSolicitado;

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!Number.isInteger(id) || id <= 0) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão conversaAtivaId = id;.
    conversaAtivaId = id;
    // Compõe a operação com a expressão assinaturaMensagens = "";.
    assinaturaMensagens = "";
    // Compõe a operação com a expressão novasMensagensAbaixoCount = 0;.
    novasMensagensAbaixoCount = 0;

    // Adiciona a classe CSS para ativar o estado visual indicado.
    $("chatWrapper")?.classList.add("em-conversa");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if ($("chatEmptyState")) {
        // Consulta ou atualiza a visibilidade do elemento.
        $("chatEmptyState").hidden = true;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if ($("chatActiveBox")) {
        // Consulta ou atualiza a visibilidade do elemento.
        $("chatActiveBox").hidden = false;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define container com o valor ou expressão indicada.
    const container = $("chatMessagesScroll");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (container) {
        // Linha 1 do modelo. Compõe o conteúdo dinâmico com container.innerHTML = `.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com <div class="chat-loading">.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com Carregando mensagens....
        // Linha 4 do modelo. Compõe o conteúdo dinâmico com </div>.
        // Linha 5 do modelo. Compõe o conteúdo dinâmico com `;.
        container.innerHTML = `
            <div class="chat-loading">
                Carregando mensagens...
            </div>
        `;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Usa o valor de document na expressão em andamento.
    document
        // Continua a expressão com o método ou propriedade indicado.
        .querySelectorAll(".conversa-item")
        // Executa a função indicada para cada item da coleção.
        .forEach((item) => {
            // Ativa ou desativa a classe CSS conforme a condição indicada.
            item.classList.toggle(
                // Fornece o texto literal usado nesta operação.
                "ativo",
                // Compõe a operação com a expressão Number(item.dataset.id) === id.
                Number(item.dataset.id) === id
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

    // Define conversa com o valor ou expressão indicada.
    const conversa = listaConversas.find(
        // Define a função executada nesta operação.
        (item) => Number(item.id) === id
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (conversa) {
        // Define nome com o valor ou expressão indicada.
        const nome =
            // Compõe a operação com a expressão conversa.outro_usuario_nome ||.
            conversa.outro_usuario_nome ||
            // Fornece o texto literal usado nesta operação.
            "Usuário";

        // Define temVeiculo com o valor ou expressão indicada.
        const temVeiculo =
            // Compõe a operação com a expressão Boolean(conversa.veiculo_id);.
            Boolean(conversa.veiculo_id);

        // Define referencia com o valor ou expressão indicada.
        const referencia = conversa.veiculo_modelo
            // Remove espaços no início e no final do texto.
            ? `${conversa.veiculo_marca || ""} ${conversa.veiculo_modelo}`.trim()
            // Seleciona o resultado alternativo da condição.
            : temVeiculo
                // Seleciona este resultado quando a condição é verdadeira.
                ? "Veículo em negociação"
                // Seleciona o resultado alternativo da condição.
                : "Conversa direta";

        // Define iconeReferencia com o valor ou expressão indicada.
        const iconeReferencia = temVeiculo
            // Seleciona este resultado quando a condição é verdadeira.
            ? "fa-car-side"
            // Seleciona o resultado alternativo da condição.
            : "fa-user";

        // Define foto com o valor ou expressão indicada.
        const foto =
            // Compõe a operação com a expressão conversa.outro_usuario_foto ||.
            conversa.outro_usuario_foto ||
            // Compõe a operação com a expressão conversa.foto_perfil;.
            conversa.foto_perfil;

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if ($("chatDestinatarioNome")) {
            // Consulta ou atualiza o texto exibido pelo elemento.
            $("chatDestinatarioNome").textContent =
                // Usa o valor de nome na expressão em andamento.
                nome;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if ($("chatVeiculoRef")) {
            // Linha 1 do modelo. Compõe o conteúdo dinâmico com $("chatVeiculoRef").innerHTML = `.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid ${iconeReferencia}"></i>.
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com <span>${esc(referencia)}</span>.
            // Linha 4 do modelo. Compõe o conteúdo dinâmico com `;.
            $("chatVeiculoRef").innerHTML = `
                <i class="fa-solid ${iconeReferencia}"></i>
                <span>${esc(referencia)}</span>
            `;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if ($("chatAvatar")) {
            // Consulta ou atualiza a marcação HTML do elemento.
            $("chatAvatar").innerHTML = foto
                // Linha 1 do modelo. Compõe o conteúdo dinâmico com ? `.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com <img.
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com src="${esc(foto)}".
                // Linha 4 do modelo. Compõe o conteúdo dinâmico com alt="Foto de ${esc(nome)}".
                // Linha 5 do modelo. Compõe o conteúdo dinâmico com >.
                // Linha 6 do modelo. Compõe o conteúdo dinâmico com `.
                ? `
                    <img
                        src="${esc(foto)}"
                        alt="Foto de ${esc(nome)}"
                    >
                `
                // Seleciona o resultado alternativo da condição.
                : esc(obterIniciais(nome));
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define input com o valor ou expressão indicada.
    const input = $("inputMensagem");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (input) {
        // Compõe a operação com a expressão input.value = "";.
        input.value = "";
        // Compõe a operação com a expressão input.style.height = "auto";.
        input.style.height = "auto";
        // Compõe a operação com a expressão input.maxLength =.
        input.maxLength =
            // Usa o valor de MAX_CARACTERES_MENSAGEM na expressão em andamento.
            MAX_CARACTERES_MENSAGEM;
        // Compõe a operação com a expressão input.placeholder =.
        input.placeholder =
            // Fornece o texto literal usado nesta operação.
            "Escreva sua mensagem...";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão mostrarFeedback("");.
    mostrarFeedback("");
    // Executa atualizarEstadoDoFormulario para atualizar esta etapa da interface.
    atualizarEstadoDoFormulario();

    // Aguarda a conclusão da operação assíncrona indicada.
    await carregarMensagens(id);
    // Aguarda a conclusão da operação assíncrona indicada.
    await marcarConversaComoLida(id, true);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Busca as mensagens das conversas agrupadas e atualiza a apresentação.
async function carregarMensagens(
    // Usa o valor de conversaId na expressão em andamento.
    conversaId,
    // Compõe a operação com a expressão silencioso = false.
    silencioso = false
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define container com o valor ou expressão indicada.
    const container = $("chatMessagesScroll");
    // Define idCanonico com o valor ou expressão indicada.
    const idCanonico = Number(conversaId);

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão !container ||.
        !container ||
        // Compõe a operação com a expressão !Number.isInteger(idCanonico) ||.
        !Number.isInteger(idCanonico) ||
        // Compõe a operação com a expressão idCanonico <= 0.
        idCanonico <= 0
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Define idsAgrupados com o valor ou expressão indicada.
        const idsAgrupados =
            // Compõe a operação com a expressão obterIdsAgrupadosDaConversa(.
            obterIdsAgrupadosDaConversa(
                // Usa o valor de idCanonico na expressão em andamento.
                idCanonico
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define resultados com o valor ou expressão indicada.
        const resultados = await Promise.all(
            // Transforma os itens usando a função indicada.
            idsAgrupados.map(
                // Define a função executada nesta operação.
                async (idConversa) => {
                    // Inicia a operação cujas falhas serão tratadas no catch.
                    try {
                        // Define dados com o valor ou expressão indicada.
                        const dados =
                            // Aguarda a conclusão da operação assíncrona indicada.
                            await requisitarApi(
                                // Compõe a operação com a expressão `/${idConversa}/mensagens`.
                                `/${idConversa}/mensagens`
                            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                            );

                        // Retorna o resultado indicado e encerra esta execução da função.
                        return (
                            // Compõe a operação com a expressão Array.isArray(dados.mensagens).
                            Array.isArray(dados.mensagens)
                                // Seleciona este resultado quando a condição é verdadeira.
                                ? dados.mensagens
                                // Seleciona o resultado alternativo da condição.
                                : []
                        // Transforma os itens usando a função indicada.
                        ).map((mensagem) => ({
                            // Continua a expressão com o método ou propriedade indicado.
                            ...mensagem,
                            // Define a propriedade id com o valor indicado.
                            id: Number(mensagem.id),
                            // Define a propriedade conversa_id com o valor indicado.
                            conversa_id:
                                // Compõe a operação com a expressão Number(.
                                Number(
                                    // Compõe a operação com a expressão mensagem.conversa_id.
                                    mensagem.conversa_id
                                // Compõe a operação com a expressão ) || idConversa.
                                ) || idConversa
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        }));
                    // Trata a falha da operação anterior.
                    } catch (erro) {
                        // Registra no console os detalhes da falha.
                        console.error(
                            // Compõe a operação com a expressão `Erro ao carregar a conversa ${idConversa}:`,.
                            `Erro ao carregar a conversa ${idConversa}:`,
                            // Usa o valor de erro na expressão em andamento.
                            erro
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );

                        // Retorna o resultado indicado e encerra esta execução da função.
                        return [];
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão Number(conversaAtivaId) !==.
            Number(conversaAtivaId) !==
            // Usa o valor de idCanonico na expressão em andamento.
            idCanonico
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define mapaMensagens com o valor ou expressão indicada.
        const mapaMensagens = new Map();

        // Usa o valor de resultados na expressão em andamento.
        resultados
            // Continua a expressão com o método ou propriedade indicado.
            .flat()
            // Executa a função indicada para cada item da coleção.
            .forEach((mensagem) => {
                // Define chave com o valor ou expressão indicada.
                const chave =
                    // Compõe a operação com a expressão `${mensagem.conversa_id}:${mensagem.id}`;.
                    `${mensagem.conversa_id}:${mensagem.id}`;

                // Verifica a condição antes de executar a ação ou o bloco seguinte.
                if (!mapaMensagens.has(chave)) {
                    // Compõe a operação com a expressão mapaMensagens.set(.
                    mapaMensagens.set(
                        // Usa o valor de chave na expressão em andamento.
                        chave,
                        // Usa o valor de mensagem na expressão em andamento.
                        mensagem
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });

        // Define mensagens com o valor ou expressão indicada.
        const mensagens = [
            // Continua a expressão com o método ou propriedade indicado.
            ...mapaMensagens.values()
        // Ordena os itens conforme os critérios de comparação indicados.
        ].sort((a, b) => {
            // Define dataA com o valor ou expressão indicada.
            const dataA = new Date(
                // Compõe a operação com a expressão a.criado_em || 0.
                a.criado_em || 0
            // Compõe a operação com a expressão ).getTime();.
            ).getTime();

            // Define dataB com o valor ou expressão indicada.
            const dataB = new Date(
                // Compõe a operação com a expressão b.criado_em || 0.
                b.criado_em || 0
            // Compõe a operação com a expressão ).getTime();.
            ).getTime();

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (dataA !== dataB) {
                // Retorna o resultado indicado e encerra esta execução da função.
                return dataA - dataB;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Retorna o resultado indicado e encerra esta execução da função.
            return Number(a.id) - Number(b.id);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Compõe a operação com a expressão renderizarListaMensagens(.
        renderizarListaMensagens(
            // Usa o valor de mensagens na expressão em andamento.
            mensagens,
            // Usa o valor de container na expressão em andamento.
            container
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Trata a falha da operação anterior.
    } catch (erro) {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (silencioso) return;

        // Registra no console os detalhes da falha.
        console.error(
            // Fornece o texto literal usado nesta operação.
            "Erro ao buscar mensagens:",
            // Usa o valor de erro na expressão em andamento.
            erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Linha 1 do modelo. Compõe o conteúdo dinâmico com container.innerHTML = `.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com <div class="chat-loading">.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com Erro ao carregar mensagens..
        // Linha 4 do modelo. Compõe o conteúdo dinâmico com </div>.
        // Linha 5 do modelo. Compõe o conteúdo dinâmico com `;.
        container.innerHTML = `
            <div class="chat-loading">
                Erro ao carregar mensagens.
            </div>
        `;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Calcula as larguras dos balões conforme o conteúdo e o espaço disponível.
function ajustarLarguraBaloes() {
    // Define container com o valor ou expressão indicada.
    const container = $("chatMessagesScroll");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão !container ||.
        !container ||
        // Compõe a operação com a expressão container.clientWidth <= 0.
        container.clientWidth <= 0
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define canvas com o valor ou expressão indicada.
    const canvas =
        // Cria o elemento HTML do tipo informado.
        document.createElement("canvas");

    // Define contexto com o valor ou expressão indicada.
    const contexto =
        // Compõe a operação com a expressão canvas.getContext("2d");.
        canvas.getContext("2d");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!contexto) return;

    // Define limitePercentual com o valor ou expressão indicada.
    const limitePercentual =
        // Compõe a operação com a expressão window.innerWidth <= 767.
        window.innerWidth <= 767
            // Seleciona este resultado quando a condição é verdadeira.
            ? 0.84
            // Seleciona o resultado alternativo da condição.
            : 0.68;

    // Define larguraMaxima com o valor ou expressão indicada.
    const larguraMaxima =
        // Compõe a operação com a expressão container.clientWidth *.
        container.clientWidth *
        // Usa o valor de limitePercentual na expressão em andamento.
        limitePercentual;

    // Usa o valor de container na expressão em andamento.
    container
        // Continua a expressão com o método ou propriedade indicado.
        .querySelectorAll(".msg-bubble")
        // Executa a função indicada para cada item da coleção.
        .forEach((balao) => {
            // Define textoElemento com o valor ou expressão indicada.
            const textoElemento =
                // Compõe a operação com a expressão balao.querySelector(.
                balao.querySelector(
                    // Fornece o texto literal usado nesta operação.
                    ".conteudo-texto"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Define rodape com o valor ou expressão indicada.
            const rodape =
                // Compõe a operação com a expressão balao.querySelector(.
                balao.querySelector(
                    // Fornece o texto literal usado nesta operação.
                    ".rodape-msg"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!textoElemento) return;

            // Define estiloTexto com o valor ou expressão indicada.
            const estiloTexto =
                // Compõe a operação com a expressão window.getComputedStyle(.
                window.getComputedStyle(
                    // Usa o valor de textoElemento na expressão em andamento.
                    textoElemento
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Compõe a operação com a expressão contexto.font = [.
            contexto.font = [
                // Compõe a operação com a expressão estiloTexto.fontWeight || "400",.
                estiloTexto.fontWeight || "400",
                // Compõe a operação com a expressão estiloTexto.fontSize || "14px",.
                estiloTexto.fontSize || "14px",
                // Compõe a operação com a expressão estiloTexto.fontFamily || "Arial".
                estiloTexto.fontFamily || "Arial"
            // Compõe a operação com a expressão ].join(" ");.
            ].join(" ");

            // Define texto com o valor ou expressão indicada.
            const texto =
                // Consulta ou atualiza o texto exibido pelo elemento.
                textoElemento.textContent.trim() ||
                // Fornece o texto literal usado nesta operação.
                " ";

            // Define larguraTexto com o valor ou expressão indicada.
            const larguraTexto = Math.max(
                // Continua a expressão com o método ou propriedade indicado.
                ...texto
                    // Continua a expressão com o método ou propriedade indicado.
                    .split("\n")
                    // Transforma os itens usando a função indicada.
                    .map((linha) =>
                        // Compõe a operação com a expressão contexto.measureText(.
                        contexto.measureText(
                            // Compõe a operação com a expressão linha || " ".
                            linha || " "
                        // Compõe a operação com a expressão ).width.
                        ).width
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define larguraHora com o valor ou expressão indicada.
            const larguraHora =
                // Usa o valor de rodape na expressão em andamento.
                rodape
                    // Seleciona este resultado quando a condição é verdadeira.
                    ?.querySelector(".hora")
                    // Seleciona este resultado quando a condição é verdadeira.
                    ?.getBoundingClientRect()
                    // Continua a expressão com o método ou propriedade indicado.
                    .width || 0;

            // Define larguraLeitura com o valor ou expressão indicada.
            const larguraLeitura =
                // Usa o valor de rodape na expressão em andamento.
                rodape
                    // Seleciona este resultado quando a condição é verdadeira.
                    ?.querySelector(
                        // Fornece o texto literal usado nesta operação.
                        ".status-leitura"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                    // Seleciona este resultado quando a condição é verdadeira.
                    ?.getBoundingClientRect()
                    // Continua a expressão com o método ou propriedade indicado.
                    .width || 0;

            // Define larguraRodape com o valor ou expressão indicada.
            const larguraRodape =
                // Compõe a operação com a expressão larguraHora +.
                larguraHora +
                // Compõe a operação com a expressão larguraLeitura +.
                larguraLeitura +
                // Usa o valor de 8 na expressão em andamento.
                8;

            // Define larguraNecessaria com o valor ou expressão indicada.
            const larguraNecessaria =
                // Compõe a operação com a expressão Math.max(.
                Math.max(
                    // Usa o valor de larguraTexto na expressão em andamento.
                    larguraTexto,
                    // Usa o valor de larguraRodape na expressão em andamento.
                    larguraRodape
                // Compõe a operação com a expressão ) + 18;.
                ) + 18;

            // Define larguraFinal com o valor ou expressão indicada.
            const larguraFinal = Math.min(
                // Compõe a operação com a expressão Math.max(.
                Math.max(
                    // Usa o valor de larguraNecessaria na expressão em andamento.
                    larguraNecessaria,
                    // Usa o valor de 58 na expressão em andamento.
                    58
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ),
                // Usa o valor de larguraMaxima na expressão em andamento.
                larguraMaxima
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão balao.style.setProperty(.
            balao.style.setProperty(
                // Fornece o texto literal usado nesta operação.
                "width",
                // Compõe a operação com a expressão `${Math.ceil(larguraFinal)}px`,.
                `${Math.ceil(larguraFinal)}px`,
                // Fornece o texto literal usado nesta operação.
                "important"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão balao.style.setProperty(.
            balao.style.setProperty(
                // Fornece o texto literal usado nesta operação.
                "min-width",
                // Fornece o texto literal usado nesta operação.
                "0",
                // Fornece o texto literal usado nesta operação.
                "important"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão balao.style.setProperty(.
            balao.style.setProperty(
                // Fornece o texto literal usado nesta operação.
                "max-width",
                // Compõe a operação com a expressão `${Math.floor(larguraMaxima)}px`,.
                `${Math.floor(larguraMaxima)}px`,
                // Fornece o texto literal usado nesta operação.
                "important"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Monta os balões com informações de autoria, leitura e opções.
function renderizarListaMensagens(
    // Usa o valor de mensagens na expressão em andamento.
    mensagens,
    // Usa o valor de container na expressão em andamento.
    container
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define assinaturaAtual com o valor ou expressão indicada.
    const assinaturaAtual = mensagens
        // Transforma os itens usando a função indicada.
        .map((mensagem) => {
            // Define id com o valor ou expressão indicada.
            const id = Number(mensagem.id);
            // Define conversaId com o valor ou expressão indicada.
            const conversaId = Number(
                // Compõe a operação com a expressão mensagem.conversa_id.
                mensagem.conversa_id
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define lida com o valor ou expressão indicada.
            const lida = mensagem.lida_em
                // Seleciona este resultado quando a condição é verdadeira.
                ? 1
                // Seleciona o resultado alternativo da condição.
                : 0;

            // Retorna o resultado indicado e encerra esta execução da função.
            return `${conversaId}:${id}:${lida}`;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        })
        // Continua a expressão com o método ou propriedade indicado.
        .join(",");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!mensagens.length) {
        // Linha 1 do modelo. Compõe o conteúdo dinâmico com container.innerHTML = `.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com <div class="dia-sep">.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com Início da conversa.
        // Linha 4 do modelo. Compõe o conteúdo dinâmico com </div>.
        // Linha 5 do modelo. Compõe o conteúdo dinâmico com .
        // Linha 6 do modelo. Compõe o conteúdo dinâmico com <div class="msg-sistema">.
        // Linha 7 do modelo. Compõe o conteúdo dinâmico com Envie a primeira mensagem..
        // Linha 8 do modelo. Compõe o conteúdo dinâmico com </div>.
        // Linha 9 do modelo. Compõe o conteúdo dinâmico com `;.
        container.innerHTML = `
            <div class="dia-sep">
                Início da conversa
            </div>

            <div class="msg-sistema">
                Envie a primeira mensagem.
            </div>
        `;

        // Compõe a operação com a expressão assinaturaMensagens = "";.
        assinaturaMensagens = "";
        // Compõe a operação com a expressão novasMensagensAbaixoCount = 0;.
        novasMensagensAbaixoCount = 0;
        // Executa atualizarBotaoBaixoScroll para atualizar esta etapa da interface.
        atualizarBotaoBaixoScroll();
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão assinaturaAtual ===.
        assinaturaAtual ===
        // Usa o valor de assinaturaMensagens na expressão em andamento.
        assinaturaMensagens
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Executa ajustarLarguraBaloes para atualizar esta etapa da interface.
        ajustarLarguraBaloes();
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define estavaNoFim com o valor ou expressão indicada.
    const estavaNoFim =
        // Compõe a operação com a expressão container.scrollHeight -.
        container.scrollHeight -
        // Compõe a operação com a expressão container.scrollTop <=.
        container.scrollTop <=
        // Compõe a operação com a expressão container.clientHeight + 100;.
        container.clientHeight + 100;

    // Define quantidadeAnterior com o valor ou expressão indicada.
    const quantidadeAnterior =
        // Usa o valor de assinaturaMensagens na expressão em andamento.
        assinaturaMensagens
            // Seleciona este resultado quando a condição é verdadeira.
            ? assinaturaMensagens
                // Continua a expressão com o método ou propriedade indicado.
                .split(",")
                // Mantém os itens que atendem à condição indicada.
                .filter(Boolean)
                // Continua a expressão com o método ou propriedade indicado.
                .length
            // Seleciona o resultado alternativo da condição.
            : 0;

    // Define elementos com o valor ou expressão indicada.
    const elementos = mensagens
        // Transforma os itens usando a função indicada.
        .map((mensagem) => {
            // Define minha com o valor ou expressão indicada.
            const minha =
                // Compõe a operação com a expressão Number(.
                Number(
                    // Compõe a operação com a expressão mensagem.enviada_por_mim.
                    mensagem.enviada_por_mim
                // Compõe a operação com a expressão ) === 1 ||.
                ) === 1 ||
                // Compõe a operação com a expressão Number(.
                Number(
                    // Compõe a operação com a expressão mensagem.remetente_id.
                    mensagem.remetente_id
                // Compõe a operação com a expressão ) === Number(meuUsuarioId);.
                ) === Number(meuUsuarioId);

            // Define data com o valor ou expressão indicada.
            const data = new Date(
                // Compõe a operação com a expressão mensagem.criado_em.
                mensagem.criado_em
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define hora com o valor ou expressão indicada.
            const hora = Number.isNaN(
                // Compõe a operação com a expressão data.getTime().
                data.getTime()
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
                // Seleciona este resultado quando a condição é verdadeira.
                ? "Agora"
                // Seleciona o resultado alternativo da condição.
                : data.toLocaleTimeString(
                    // Fornece o texto literal usado nesta operação.
                    "pt-BR",
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    {
                        // Define a propriedade hour com o valor indicado.
                        hour: "2-digit",
                        // Define a propriedade minute com o valor indicado.
                        minute: "2-digit"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Linha 1 do modelo. Compõe o conteúdo dinâmico com return `.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com <div.
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com class="msg-bubble ${.
            // Linha 4 do modelo. Compõe o conteúdo dinâmico com minha.
            // Linha 5 do modelo. Compõe o conteúdo dinâmico com ? "enviada".
            // Linha 6 do modelo. Compõe o conteúdo dinâmico com : "recebida".
            // Linha 7 do modelo. Compõe o conteúdo dinâmico com }".
            // Linha 8 do modelo. Compõe o conteúdo dinâmico com data-id="${Number(.
            // Linha 9 do modelo. Compõe o conteúdo dinâmico com mensagem.id.
            // Linha 10 do modelo. Compõe o conteúdo dinâmico com )}".
            // Linha 11 do modelo. Compõe o conteúdo dinâmico com >.
            // Linha 12 do modelo. Compõe o conteúdo dinâmico com <span class="conteudo-texto">${esc(.
            // Linha 13 do modelo. Compõe o conteúdo dinâmico com mensagem.texto.
            // Linha 14 do modelo. Compõe o conteúdo dinâmico com )}</span>.
            // Linha 15 do modelo. Compõe o conteúdo dinâmico com .
            // Linha 16 do modelo. Compõe o conteúdo dinâmico com <span class="rodape-msg">.
            // Linha 17 do modelo. Compõe o conteúdo dinâmico com <span class="hora">.
            // Linha 18 do modelo. Compõe o conteúdo dinâmico com ${esc(hora)}.
            // Linha 19 do modelo. Compõe o conteúdo dinâmico com </span>.
            // Linha 20 do modelo. Compõe o conteúdo dinâmico com .
            // Linha 21 do modelo. Compõe o conteúdo dinâmico com ${.
            // Linha 22 do modelo. Compõe o conteúdo dinâmico com minha.
            // Linha 23 do modelo. Compõe o conteúdo dinâmico com ? `.
            // Linha 24 do modelo. Compõe o conteúdo dinâmico com <span.
            // Linha 25 do modelo. Compõe o conteúdo dinâmico com class="status-leitura ${.
            // Linha 26 do modelo. Compõe o conteúdo dinâmico com mensagem.lida_em.
            // Linha 27 do modelo. Compõe o conteúdo dinâmico com ? "lida".
            // Linha 28 do modelo. Compõe o conteúdo dinâmico com : "".
            // Linha 29 do modelo. Compõe o conteúdo dinâmico com }".
            // Linha 30 do modelo. Compõe o conteúdo dinâmico com title="${.
            // Linha 31 do modelo. Compõe o conteúdo dinâmico com mensagem.lida_em.
            // Linha 32 do modelo. Compõe o conteúdo dinâmico com ? "Mensagem lida".
            // Linha 33 do modelo. Compõe o conteúdo dinâmico com : "Mensagem enviada".
            // Linha 34 do modelo. Compõe o conteúdo dinâmico com }".
            // Linha 35 do modelo. Compõe o conteúdo dinâmico com aria-label="${.
            // Linha 36 do modelo. Compõe o conteúdo dinâmico com mensagem.lida_em.
            // Linha 37 do modelo. Compõe o conteúdo dinâmico com ? "Mensagem lida".
            // Linha 38 do modelo. Compõe o conteúdo dinâmico com : "Mensagem enviada".
            // Linha 39 do modelo. Compõe o conteúdo dinâmico com }".
            // Linha 40 do modelo. Compõe o conteúdo dinâmico com >.
            // Linha 41 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid ${.
            // Linha 42 do modelo. Compõe o conteúdo dinâmico com mensagem.lida_em.
            // Linha 43 do modelo. Compõe o conteúdo dinâmico com ? "fa-check-double".
            // Linha 44 do modelo. Compõe o conteúdo dinâmico com : "fa-check".
            // Linha 45 do modelo. Compõe o conteúdo dinâmico com }"></i>.
            // Linha 46 do modelo. Compõe o conteúdo dinâmico com </span>.
            // Linha 47 do modelo. Compõe o conteúdo dinâmico com `.
            // Linha 48 do modelo. Compõe o conteúdo dinâmico com : "".
            // Linha 49 do modelo. Compõe o conteúdo dinâmico com }.
            // Linha 50 do modelo. Compõe o conteúdo dinâmico com .
            // Linha 51 do modelo. Compõe o conteúdo dinâmico com <button.
            // Linha 52 do modelo. Compõe o conteúdo dinâmico com type="button".
            // Linha 53 do modelo. Compõe o conteúdo dinâmico com class="btn-opcoes-msg".
            // Linha 54 do modelo. Compõe o conteúdo dinâmico com data-mensagem-id="${Number(.
            // Linha 55 do modelo. Compõe o conteúdo dinâmico com mensagem.id.
            // Linha 56 do modelo. Compõe o conteúdo dinâmico com )}".
            // Linha 57 do modelo. Compõe o conteúdo dinâmico com data-minha="${.
            // Linha 58 do modelo. Compõe o conteúdo dinâmico com minha.
            // Linha 59 do modelo. Compõe o conteúdo dinâmico com ? "true".
            // Linha 60 do modelo. Compõe o conteúdo dinâmico com : "false".
            // Linha 61 do modelo. Compõe o conteúdo dinâmico com }".
            // Linha 62 do modelo. Compõe o conteúdo dinâmico com title="Opções".
            // Linha 63 do modelo. Compõe o conteúdo dinâmico com aria-label="Opções da mensagem".
            // Linha 64 do modelo. Compõe o conteúdo dinâmico com >.
            // Linha 65 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid fa-chevron-down"></i>.
            // Linha 66 do modelo. Compõe o conteúdo dinâmico com </button>.
            // Linha 67 do modelo. Compõe o conteúdo dinâmico com </span>.
            // Linha 68 do modelo. Compõe o conteúdo dinâmico com </div>.
            // Linha 69 do modelo. Compõe o conteúdo dinâmico com `;.
            return `
                <div
                    class="msg-bubble ${
                        minha
                            ? "enviada"
                            : "recebida"
                    }"
                    data-id="${Number(
                        mensagem.id
                    )}"
                >
                    <span class="conteudo-texto">${esc(
                        mensagem.texto
                    )}</span>

                    <span class="rodape-msg">
                        <span class="hora">
                            ${esc(hora)}
                        </span>

                        ${
                            minha
                                ? `
                                    <span
                                        class="status-leitura ${
                                            mensagem.lida_em
                                                ? "lida"
                                                : ""
                                        }"
                                        title="${
                                            mensagem.lida_em
                                                ? "Mensagem lida"
                                                : "Mensagem enviada"
                                        }"
                                        aria-label="${
                                            mensagem.lida_em
                                                ? "Mensagem lida"
                                                : "Mensagem enviada"
                                        }"
                                    >
                                        <i class="fa-solid ${
                                            mensagem.lida_em
                                                ? "fa-check-double"
                                                : "fa-check"
                                        }"></i>
                                    </span>
                                `
                                : ""
                        }

                        <button
                            type="button"
                            class="btn-opcoes-msg"
                            data-mensagem-id="${Number(
                                mensagem.id
                            )}"
                            data-minha="${
                                minha
                                    ? "true"
                                    : "false"
                            }"
                            title="Opções"
                            aria-label="Opções da mensagem"
                        >
                            <i class="fa-solid fa-chevron-down"></i>
                        </button>
                    </span>
                </div>
            `;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        })
        // Continua a expressão com o método ou propriedade indicado.
        .join("");

    // Linha 1 do modelo. Compõe o conteúdo dinâmico com container.innerHTML = `.
    // Linha 2 do modelo. Compõe o conteúdo dinâmico com <div class="dia-sep">.
    // Linha 3 do modelo. Compõe o conteúdo dinâmico com Mensagens.
    // Linha 4 do modelo. Compõe o conteúdo dinâmico com </div>.
    // Linha 5 do modelo. Compõe o conteúdo dinâmico com .
    // Linha 6 do modelo. Compõe o conteúdo dinâmico com ${elementos}.
    // Linha 7 do modelo. Compõe o conteúdo dinâmico com `;.
    container.innerHTML = `
        <div class="dia-sep">
            Mensagens
        </div>

        ${elementos}
    `;

    // Agenda a atualização visual para o próximo quadro do navegador.
    requestAnimationFrame(() => {
        // Executa ajustarLarguraBaloes para atualizar esta etapa da interface.
        ajustarLarguraBaloes();

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (estavaNoFim) {
            // Compõe a operação com a expressão container.scrollTop =.
            container.scrollTop =
                // Compõe a operação com a expressão container.scrollHeight;.
                container.scrollHeight;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Compõe a operação com a expressão assinaturaMensagens = assinaturaAtual;.
    assinaturaMensagens = assinaturaAtual;

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (estavaNoFim) {
        // Compõe a operação com a expressão novasMensagensAbaixoCount = 0;.
        novasMensagensAbaixoCount = 0;
    // Executa o caminho alternativo da condição anterior.
    } else {
        // Compõe a operação com a expressão novasMensagensAbaixoCount += Math.max(.
        novasMensagensAbaixoCount += Math.max(
            // Usa o valor de 0 na expressão em andamento.
            0,
            // Compõe a operação com a expressão mensagens.length -.
            mensagens.length -
            // Usa o valor de quantidadeAnterior na expressão em andamento.
            quantidadeAnterior
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Executa atualizarBotaoBaixoScroll para atualizar esta etapa da interface.
    atualizarBotaoBaixoScroll();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Valida o texto e envia a mensagem para a conversa ativa.
async function enviarMensagem(evento) {
    // Impede a ação padrão do navegador para este evento.
    evento?.preventDefault();

    // Define input com o valor ou expressão indicada.
    const input = $("inputMensagem");
    // Define botao com o valor ou expressão indicada.
    const botao = $("btnEnviarMensagem");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!input || !conversaAtivaId) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define texto com o valor ou expressão indicada.
    const texto = input.value.trim();

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!texto) return;

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão texto.length >.
        texto.length >
        // Usa o valor de MAX_CARACTERES_MENSAGEM na expressão em andamento.
        MAX_CARACTERES_MENSAGEM
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Define aviso com o valor ou expressão indicada.
        const aviso =
            // Compõe a operação com a expressão `A mensagem pode ter no máximo ${MAX_CARACTERES_MENSAGEM} caracteres.`;.
            `A mensagem pode ter no máximo ${MAX_CARACTERES_MENSAGEM} caracteres.`;

        // Compõe a operação com a expressão mostrarFeedback(aviso, true);.
        mostrarFeedback(aviso, true);
        // Compõe a operação com a expressão exibirToast(aviso, "erro");.
        exibirToast(aviso, "erro");
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (botao) {
        // Define se o controle pode receber interação.
        botao.disabled = true;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão mostrarFeedback("");.
    mostrarFeedback("");

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Aguarda a conclusão da operação assíncrona indicada.
        await requisitarApi(
            // Compõe a operação com a expressão `/${conversaAtivaId}/mensagem`,.
            `/${conversaAtivaId}/mensagem`,
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade method com o valor indicado.
                method: "POST",
                // Converte os dados em texto JSON para envio ao servidor.
                body: JSON.stringify({
                    // Usa o valor de texto na expressão em andamento.
                    texto
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                })
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão input.value = "";.
        input.value = "";
        // Compõe a operação com a expressão input.style.height = "auto";.
        input.style.height = "auto";
        // Compõe a operação com a expressão assinaturaMensagens = "";.
        assinaturaMensagens = "";

        // Aguarda a conclusão da operação assíncrona indicada.
        await carregarMensagens(
            // Usa o valor de conversaAtivaId na expressão em andamento.
            conversaAtivaId,
            // Usa o valor de true na expressão em andamento.
            true
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Aguarda a conclusão da operação assíncrona indicada.
        await carregarConversas(true);
    // Trata a falha da operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error(
            // Fornece o texto literal usado nesta operação.
            "Erro ao enviar mensagem:",
            // Usa o valor de erro na expressão em andamento.
            erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão mostrarFeedback(.
        mostrarFeedback(
            // Compõe a operação com a expressão erro.message ||.
            erro.message ||
            // Fornece o texto literal usado nesta operação.
            "Erro ao enviar mensagem.",
            // Usa o valor de true na expressão em andamento.
            true
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão exibirToast(.
        exibirToast(
            // Compõe a operação com a expressão erro.message ||.
            erro.message ||
            // Fornece o texto literal usado nesta operação.
            "Erro ao enviar mensagem.",
            // Fornece o texto literal usado nesta operação.
            "erro"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Executa a finalização após sucesso ou falha.
    } finally {
        // Executa atualizarEstadoDoFormulario para atualizar esta etapa da interface.
        atualizarEstadoDoFormulario();
        // Move o foco de teclado para o elemento indicado.
        input.focus();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Atualiza o botão para chegar às mensagens mais recentes.
function atualizarBotaoBaixoScroll() {
    // Define botao com o valor ou expressão indicada.
    const botao = $("btnBaixo");
    // Define contador com o valor ou expressão indicada.
    const contador = $("baixoContador");
    // Define container com o valor ou expressão indicada.
    const container =
        // Compõe a operação com a expressão $("chatMessagesScroll");.
        $("chatMessagesScroll");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!botao || !container) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define longeDoFim com o valor ou expressão indicada.
    const longeDoFim =
        // Compõe a operação com a expressão container.scrollHeight -.
        container.scrollHeight -
        // Compõe a operação com a expressão container.scrollTop >.
        container.scrollTop >
        // Compõe a operação com a expressão container.clientHeight + 140;.
        container.clientHeight + 140;

    // Consulta ou atualiza a visibilidade do elemento.
    botao.hidden = !longeDoFim;

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (contador) {
        // Consulta ou atualiza a visibilidade do elemento.
        contador.hidden =
            // Compõe a operação com a expressão !longeDoFim ||.
            !longeDoFim ||
            // Compõe a operação com a expressão novasMensagensAbaixoCount <= 0;.
            novasMensagensAbaixoCount <= 0;

        // Consulta ou atualiza o texto exibido pelo elemento.
        contador.textContent =
            // Usa o valor de novasMensagensAbaixoCount na expressão em andamento.
            novasMensagensAbaixoCount;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!longeDoFim) {
        // Compõe a operação com a expressão novasMensagensAbaixoCount = 0;.
        novasMensagensAbaixoCount = 0;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Fecha o modal com as opções de exclusão de mensagem.
function fecharModalDelecao() {
    // Define modal com o valor ou expressão indicada.
    const modal = $("modalDeleteMsg");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (modal) {
        // Consulta ou atualiza a visibilidade do elemento.
        modal.hidden = true;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão mensagemSelecionadaId = null;.
    mensagemSelecionadaId = null;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Seleciona a mensagem e apresenta as opções de exclusão permitidas pela interface.
function abrirMenuExclusao(
    // Usa o valor de mensagemId na expressão em andamento.
    mensagemId,
    // Usa o valor de minha na expressão em andamento.
    minha
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão !Number.isInteger(mensagemId) ||.
        !Number.isInteger(mensagemId) ||
        // Compõe a operação com a expressão mensagemId <= 0.
        mensagemId <= 0
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão mensagemSelecionadaId = mensagemId;.
    mensagemSelecionadaId = mensagemId;

    // Define modal com o valor ou expressão indicada.
    const modal = $("modalDeleteMsg");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!modal) return;

    // Define botaoTodos com o valor ou expressão indicada.
    const botaoTodos =
        // Compõe a operação com a expressão $("btnDeleteParaTodos");.
        $("btnDeleteParaTodos");

    // Define texto com o valor ou expressão indicada.
    const texto =
        // Compõe a operação com a expressão $("modalDeleteTexto");.
        $("modalDeleteTexto");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (botaoTodos) {
        // Consulta ou atualiza a visibilidade do elemento.
        botaoTodos.hidden = !minha;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (texto) {
        // Consulta ou atualiza o texto exibido pelo elemento.
        texto.textContent = minha
            // Seleciona este resultado quando a condição é verdadeira.
            ? "Você pode apagar esta mensagem para você ou para todos."
            // Seleciona o resultado alternativo da condição.
            : "Você pode apagar esta mensagem apenas para você.";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Consulta ou atualiza a visibilidade do elemento.
    modal.hidden = false;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Solicita a exclusão da mensagem com o alcance escolhido.
async function apagarMensagem(
    // Usa o valor de mensagemId na expressão em andamento.
    mensagemId,
    // Usa o valor de tipo na expressão em andamento.
    tipo
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Aguarda a conclusão da operação assíncrona indicada.
        await requisitarApi(
            // Compõe a operação com a expressão `/mensagem/${mensagemId}`,.
            `/mensagem/${mensagemId}`,
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade method com o valor indicado.
                method: "DELETE",
                // Converte os dados em texto JSON para envio ao servidor.
                body: JSON.stringify({
                    // Usa o valor de tipo na expressão em andamento.
                    tipo
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                })
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão assinaturaMensagens = "";.
        assinaturaMensagens = "";

        // Compõe a operação com a expressão exibirToast(.
        exibirToast(
            // Compõe a operação com a expressão tipo === "para_todos".
            tipo === "para_todos"
                // Seleciona este resultado quando a condição é verdadeira.
                ? "Mensagem removida para todos."
                // Seleciona o resultado alternativo da condição.
                : "Mensagem removida para você."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Aguarda a conclusão da operação assíncrona indicada.
        await carregarMensagens(
            // Usa o valor de conversaAtivaId na expressão em andamento.
            conversaAtivaId,
            // Usa o valor de true na expressão em andamento.
            true
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Aguarda a conclusão da operação assíncrona indicada.
        await carregarConversas(true);
    // Trata a falha da operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error(
            // Fornece o texto literal usado nesta operação.
            "Erro ao apagar mensagem:",
            // Usa o valor de erro na expressão em andamento.
            erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão exibirToast(.
        exibirToast(
            // Compõe a operação com a expressão erro.message ||.
            erro.message ||
            // Fornece o texto literal usado nesta operação.
            "Erro ao apagar mensagem.",
            // Fornece o texto literal usado nesta operação.
            "erro"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Configura os painéis de emojis e respostas rápidas.
function inicializarPaineisAuxiliares() {
    // Define painelEmoji com o valor ou expressão indicada.
    const painelEmoji = $("emojiPanel");
    // Define respostas com o valor ou expressão indicada.
    const respostas =
        // Compõe a operação com a expressão $("respostasRapidas");.
        $("respostasRapidas");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (painelEmoji) {
        // Consulta ou atualiza a marcação HTML do elemento.
        painelEmoji.innerHTML = EMOJIS
            // Linha 1 do modelo. Compõe o conteúdo dinâmico com .map((emoji) => `.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com <button.
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com type="button".
            // Linha 4 do modelo. Compõe o conteúdo dinâmico com aria-label="Adicionar emoji ${emoji}".
            // Linha 5 do modelo. Compõe o conteúdo dinâmico com >.
            // Linha 6 do modelo. Compõe o conteúdo dinâmico com ${emoji}.
            // Linha 7 do modelo. Compõe o conteúdo dinâmico com </button>.
            // Linha 8 do modelo. Compõe o conteúdo dinâmico com `).
            .map((emoji) => `
                <button
                    type="button"
                    aria-label="Adicionar emoji ${emoji}"
                >
                    ${emoji}
                </button>
            `)
            // Continua a expressão com o método ou propriedade indicado.
            .join("");

        // Registra a função que responderá ao evento indicado.
        painelEmoji.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "click",
            // Define a função executada nesta operação.
            (evento) => {
                // Define botao com o valor ou expressão indicada.
                const botao =
                    // Compõe a operação com a expressão evento.target.closest(.
                    evento.target.closest(
                        // Fornece o texto literal usado nesta operação.
                        "button"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Define input com o valor ou expressão indicada.
                const input =
                    // Compõe a operação com a expressão $("inputMensagem");.
                    $("inputMensagem");

                // Verifica a condição antes de executar a ação ou o bloco seguinte.
                if (
                    // Compõe a operação com a expressão !botao ||.
                    !botao ||
                    // Compõe a operação com a expressão !input ||.
                    !input ||
                    // Define se o controle pode receber interação.
                    input.disabled
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Encerra esta execução da função sem retornar um valor.
                    return;
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Compõe a operação com a expressão input.value +=.
                input.value +=
                    // Consulta ou atualiza o texto exibido pelo elemento.
                    botao.textContent.trim();

                // Compõe a operação com a expressão input.dispatchEvent(.
                input.dispatchEvent(
                    // Compõe a operação com a expressão new Event("input").
                    new Event("input")
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Move o foco de teclado para o elemento indicado.
                input.focus();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (respostas) {
        // Consulta ou atualiza a marcação HTML do elemento.
        respostas.innerHTML =
            // Usa o valor de RESPOSTAS_RAPIDAS na expressão em andamento.
            RESPOSTAS_RAPIDAS
                // Linha 1 do modelo. Compõe o conteúdo dinâmico com .map((texto) => `.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com <button.
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com type="button".
                // Linha 4 do modelo. Compõe o conteúdo dinâmico com class="resposta-chip".
                // Linha 5 do modelo. Compõe o conteúdo dinâmico com >.
                // Linha 6 do modelo. Compõe o conteúdo dinâmico com ${esc(texto)}.
                // Linha 7 do modelo. Compõe o conteúdo dinâmico com </button>.
                // Linha 8 do modelo. Compõe o conteúdo dinâmico com `).
                .map((texto) => `
                    <button
                        type="button"
                        class="resposta-chip"
                    >
                        ${esc(texto)}
                    </button>
                `)
                // Continua a expressão com o método ou propriedade indicado.
                .join("");

        // Registra a função que responderá ao evento indicado.
        respostas.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "click",
            // Define a função executada nesta operação.
            (evento) => {
                // Define botao com o valor ou expressão indicada.
                const botao =
                    // Compõe a operação com a expressão evento.target.closest(.
                    evento.target.closest(
                        // Fornece o texto literal usado nesta operação.
                        ".resposta-chip"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Define input com o valor ou expressão indicada.
                const input =
                    // Compõe a operação com a expressão $("inputMensagem");.
                    $("inputMensagem");

                // Verifica a condição antes de executar a ação ou o bloco seguinte.
                if (!botao || !input) {
                    // Encerra esta execução da função sem retornar um valor.
                    return;
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Compõe a operação com a expressão input.value =.
                input.value =
                    // Consulta ou atualiza o texto exibido pelo elemento.
                    botao.textContent.trim();

                // Compõe a operação com a expressão input.dispatchEvent(.
                input.dispatchEvent(
                    // Compõe a operação com a expressão new Event("input").
                    new Event("input")
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Move o foco de teclado para o elemento indicado.
                input.focus();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Registra a função que responderá ao evento indicado.
    $("btnEmoji")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        () => {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (painelEmoji) {
                // Consulta ou atualiza a visibilidade do elemento.
                painelEmoji.hidden =
                    // Consulta ou atualiza a visibilidade do elemento.
                    !painelEmoji.hidden;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (respostas) {
                // Consulta ou atualiza a visibilidade do elemento.
                respostas.hidden = true;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    $("btnRapidas")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        () => {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (respostas) {
                // Consulta ou atualiza a visibilidade do elemento.
                respostas.hidden =
                    // Consulta ou atualiza a visibilidade do elemento.
                    !respostas.hidden;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (painelEmoji) {
                // Consulta ou atualiza a visibilidade do elemento.
                painelEmoji.hidden = true;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Exibe a orientação inicial da pesquisa de contas.
function estadoInicialBuscaContas() {
    // Define lista com o valor ou expressão indicada.
    const lista =
        // Compõe a operação com a expressão $("listaUsuariosBusca");.
        $("listaUsuariosBusca");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!lista) return;

    // Linha 1 do modelo. Compõe o conteúdo dinâmico com lista.innerHTML = `.
    // Linha 2 do modelo. Compõe o conteúdo dinâmico com <div class="resultado-contas-vazio">.
    // Linha 3 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid fa-user-group"></i>.
    // Linha 4 do modelo. Compõe o conteúdo dinâmico com .
    // Linha 5 do modelo. Compõe o conteúdo dinâmico com <span>.
    // Linha 6 do modelo. Compõe o conteúdo dinâmico com Pesquise uma conta para iniciar uma conversa..
    // Linha 7 do modelo. Compõe o conteúdo dinâmico com </span>.
    // Linha 8 do modelo. Compõe o conteúdo dinâmico com </div>.
    // Linha 9 do modelo. Compõe o conteúdo dinâmico com `;.
    lista.innerHTML = `
        <div class="resultado-contas-vazio">
            <i class="fa-solid fa-user-group"></i>

            <span>
                Pesquise uma conta para iniciar uma conversa.
            </span>
        </div>
    `;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Exibe o estado de carregamento ou erro na busca de contas.
function mostrarEstadoBuscaContas(
    // Usa o valor de mensagem na expressão em andamento.
    mensagem,
    // Compõe a operação com a expressão icone = "fa-magnifying-glass",.
    icone = "fa-magnifying-glass",
    // Compõe a operação com a expressão erro = false.
    erro = false
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define lista com o valor ou expressão indicada.
    const lista =
        // Compõe a operação com a expressão $("listaUsuariosBusca");.
        $("listaUsuariosBusca");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!lista) return;

    // Linha 1 do modelo. Compõe o conteúdo dinâmico com lista.innerHTML = `.
    // Linha 2 do modelo. Compõe o conteúdo dinâmico com <div class="resultado-contas-vazio ${.
    // Linha 3 do modelo. Compõe o conteúdo dinâmico com erro ? "erro" : "".
    // Linha 4 do modelo. Compõe o conteúdo dinâmico com }">.
    // Linha 5 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid ${esc(.
    // Linha 6 do modelo. Compõe o conteúdo dinâmico com icone.
    // Linha 7 do modelo. Compõe o conteúdo dinâmico com )}"></i>.
    // Linha 8 do modelo. Compõe o conteúdo dinâmico com .
    // Linha 9 do modelo. Compõe o conteúdo dinâmico com <span>.
    // Linha 10 do modelo. Compõe o conteúdo dinâmico com ${esc(mensagem)}.
    // Linha 11 do modelo. Compõe o conteúdo dinâmico com </span>.
    // Linha 12 do modelo. Compõe o conteúdo dinâmico com </div>.
    // Linha 13 do modelo. Compõe o conteúdo dinâmico com `;.
    lista.innerHTML = `
        <div class="resultado-contas-vazio ${
            erro ? "erro" : ""
        }">
            <i class="fa-solid ${esc(
                icone
            )}"></i>

            <span>
                ${esc(mensagem)}
            </span>
        </div>
    `;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Abre o modal para procurar uma conta e iniciar uma conversa.
function abrirModalNovaConversa() {
    // Define modal com o valor ou expressão indicada.
    const modal =
        // Compõe a operação com a expressão $("modalNovaConversa");.
        $("modalNovaConversa");

    // Define input com o valor ou expressão indicada.
    const input =
        // Compõe a operação com a expressão $("inputBuscaUsuarios");.
        $("inputBuscaUsuarios");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!modal || !input) return;

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (temporizadorBuscaUsuarios) {
        // Cancela a execução anteriormente agendada.
        clearTimeout(
            // Usa o valor de temporizadorBuscaUsuarios na expressão em andamento.
            temporizadorBuscaUsuarios
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão temporizadorBuscaUsuarios = null;.
        temporizadorBuscaUsuarios = null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Cancela a pesquisa ainda em andamento.
    controleBuscaUsuarios?.abort();
    // Compõe a operação com a expressão controleBuscaUsuarios = null;.
    controleBuscaUsuarios = null;

    // Compõe a operação com a expressão input.value = "";.
    input.value = "";
    // Consulta ou atualiza a visibilidade do elemento.
    modal.hidden = false;

    // Executa estadoInicialBuscaContas para atualizar esta etapa da interface.
    estadoInicialBuscaContas();

    // Agenda a atualização visual para o próximo quadro do navegador.
    requestAnimationFrame(() => {
        // Move o foco de teclado para o elemento indicado.
        input.focus();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Fecha o modal de busca e cancela operações relacionadas.
function fecharModalNovaConversa() {
    // Define modal com o valor ou expressão indicada.
    const modal =
        // Compõe a operação com a expressão $("modalNovaConversa");.
        $("modalNovaConversa");

    // Define input com o valor ou expressão indicada.
    const input =
        // Compõe a operação com a expressão $("inputBuscaUsuarios");.
        $("inputBuscaUsuarios");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (temporizadorBuscaUsuarios) {
        // Cancela a execução anteriormente agendada.
        clearTimeout(
            // Usa o valor de temporizadorBuscaUsuarios na expressão em andamento.
            temporizadorBuscaUsuarios
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão temporizadorBuscaUsuarios = null;.
        temporizadorBuscaUsuarios = null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Cancela a pesquisa ainda em andamento.
    controleBuscaUsuarios?.abort();
    // Compõe a operação com a expressão controleBuscaUsuarios = null;.
    controleBuscaUsuarios = null;

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (modal) {
        // Consulta ou atualiza a visibilidade do elemento.
        modal.hidden = true;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (input) {
        // Compõe a operação com a expressão input.value = "";.
        input.value = "";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Executa estadoInicialBuscaContas para atualizar esta etapa da interface.
    estadoInicialBuscaContas();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Monta os botões das contas encontradas na pesquisa.
function renderizarUsuariosEncontrados(
    // Usa o valor de usuarios na expressão em andamento.
    usuarios
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define lista com o valor ou expressão indicada.
    const lista =
        // Compõe a operação com a expressão $("listaUsuariosBusca");.
        $("listaUsuariosBusca");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!lista) return;

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão !Array.isArray(usuarios) ||.
        !Array.isArray(usuarios) ||
        // Compõe a operação com a expressão usuarios.length === 0.
        usuarios.length === 0
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Compõe a operação com a expressão mostrarEstadoBuscaContas(.
        mostrarEstadoBuscaContas(
            // Fornece o texto literal usado nesta operação.
            "Nenhuma conta encontrada.",
            // Fornece o texto literal usado nesta operação.
            "fa-user-slash"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Consulta ou atualiza a marcação HTML do elemento.
    lista.innerHTML = usuarios
        // Transforma os itens usando a função indicada.
        .map((usuario) => {
            // Define id com o valor ou expressão indicada.
            const id = Number(
                // Compõe a operação com a expressão usuario.id.
                usuario.id
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define nome com o valor ou expressão indicada.
            const nome = String(
                // Compõe a operação com a expressão usuario.nome ||.
                usuario.nome ||
                // Compõe a operação com a expressão usuario.nome_usuario ||.
                usuario.nome_usuario ||
                // Compõe a operação com a expressão usuario.nome_empresa ||.
                usuario.nome_empresa ||
                // Fornece o texto literal usado nesta operação.
                "Usuário"
            // Remove espaços no início e no final do texto.
            ).trim();

            // Define tipo com o valor ou expressão indicada.
            const tipo =
                // Compõe a operação com a expressão String(.
                String(
                    // Compõe a operação com a expressão usuario.tipo ||.
                    usuario.tipo ||
                    // Fornece o texto literal usado nesta operação.
                    "individual"
                // Compõe a operação com a expressão ).toLowerCase() ===.
                ).toLowerCase() ===
                // Fornece o texto literal usado nesta operação.
                "empresa"
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? "Empresa"
                    // Seleciona o resultado alternativo da condição.
                    : "Pessoa";

            // Define iniciais com o valor ou expressão indicada.
            const iniciais =
                // Compõe a operação com a expressão obterIniciais(nome);.
                obterIniciais(nome);

            // Define foto com o valor ou expressão indicada.
            const foto =
                // Compõe a operação com a expressão usuario.foto_perfil.
                usuario.foto_perfil
                    // Linha 1 do modelo. Compõe o conteúdo dinâmico com ? `.
                    // Linha 2 do modelo. Compõe o conteúdo dinâmico com <img.
                    // Linha 3 do modelo. Compõe o conteúdo dinâmico com src="${esc(.
                    // Linha 4 do modelo. Compõe o conteúdo dinâmico com usuario.foto_perfil.
                    // Linha 5 do modelo. Compõe o conteúdo dinâmico com )}".
                    // Linha 6 do modelo. Compõe o conteúdo dinâmico com alt="Foto de ${esc(.
                    // Linha 7 do modelo. Compõe o conteúdo dinâmico com nome.
                    // Linha 8 do modelo. Compõe o conteúdo dinâmico com )}".
                    // Linha 9 do modelo. Compõe o conteúdo dinâmico com loading="lazy".
                    // Linha 10 do modelo. Compõe o conteúdo dinâmico com >.
                    // Linha 11 do modelo. Compõe o conteúdo dinâmico com `.
                    ? `
                        <img
                            src="${esc(
                                usuario.foto_perfil
                            )}"
                            alt="Foto de ${esc(
                                nome
                            )}"
                            loading="lazy"
                        >
                    `
                    // Seleciona o resultado alternativo da condição.
                    : esc(iniciais);

            // Linha 1 do modelo. Compõe o conteúdo dinâmico com return `.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com <button.
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com type="button".
            // Linha 4 do modelo. Compõe o conteúdo dinâmico com class="resultado-conta".
            // Linha 5 do modelo. Compõe o conteúdo dinâmico com data-usuario-id="${id}".
            // Linha 6 do modelo. Compõe o conteúdo dinâmico com aria-label="Iniciar conversa com ${esc(.
            // Linha 7 do modelo. Compõe o conteúdo dinâmico com nome.
            // Linha 8 do modelo. Compõe o conteúdo dinâmico com )}".
            // Linha 9 do modelo. Compõe o conteúdo dinâmico com >.
            // Linha 10 do modelo. Compõe o conteúdo dinâmico com <span class="resultado-conta-avatar">.
            // Linha 11 do modelo. Compõe o conteúdo dinâmico com ${foto}.
            // Linha 12 do modelo. Compõe o conteúdo dinâmico com </span>.
            // Linha 13 do modelo. Compõe o conteúdo dinâmico com .
            // Linha 14 do modelo. Compõe o conteúdo dinâmico com <span class="resultado-conta-info">.
            // Linha 15 do modelo. Compõe o conteúdo dinâmico com <strong>.
            // Linha 16 do modelo. Compõe o conteúdo dinâmico com ${esc(nome)}.
            // Linha 17 do modelo. Compõe o conteúdo dinâmico com </strong>.
            // Linha 18 do modelo. Compõe o conteúdo dinâmico com .
            // Linha 19 do modelo. Compõe o conteúdo dinâmico com <small>.
            // Linha 20 do modelo. Compõe o conteúdo dinâmico com ${esc(tipo)}.
            // Linha 21 do modelo. Compõe o conteúdo dinâmico com </small>.
            // Linha 22 do modelo. Compõe o conteúdo dinâmico com </span>.
            // Linha 23 do modelo. Compõe o conteúdo dinâmico com .
            // Linha 24 do modelo. Compõe o conteúdo dinâmico com <i.
            // Linha 25 do modelo. Compõe o conteúdo dinâmico com class="fa-solid fa-chevron-right resultado-conta-seta".
            // Linha 26 do modelo. Compõe o conteúdo dinâmico com aria-hidden="true".
            // Linha 27 do modelo. Compõe o conteúdo dinâmico com ></i>.
            // Linha 28 do modelo. Compõe o conteúdo dinâmico com </button>.
            // Linha 29 do modelo. Compõe o conteúdo dinâmico com `;.
            return `
                <button
                    type="button"
                    class="resultado-conta"
                    data-usuario-id="${id}"
                    aria-label="Iniciar conversa com ${esc(
                        nome
                    )}"
                >
                    <span class="resultado-conta-avatar">
                        ${foto}
                    </span>

                    <span class="resultado-conta-info">
                        <strong>
                            ${esc(nome)}
                        </strong>

                        <small>
                            ${esc(tipo)}
                        </small>
                    </span>

                    <i
                        class="fa-solid fa-chevron-right resultado-conta-seta"
                        aria-hidden="true"
                    ></i>
                </button>
            `;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        })
        // Continua a expressão com o método ou propriedade indicado.
        .join("");
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Busca contas, cancela consultas anteriores e descarta resultados desatualizados.
async function pesquisarUsuarios(
    // Usa o valor de termoInformado na expressão em andamento.
    termoInformado
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define termo com o valor ou expressão indicada.
    const termo = String(
        // Compõe a operação com a expressão termoInformado || "".
        termoInformado || ""
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    )
        // Continua a expressão com o método ou propriedade indicado.
        .replace(/\s+/g, " ")
        // Remove espaços no início e no final do texto.
        .trim();

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (termo.length < 2) {
        // Executa estadoInicialBuscaContas para atualizar esta etapa da interface.
        estadoInicialBuscaContas();
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Cancela a pesquisa ainda em andamento.
    controleBuscaUsuarios?.abort();

    // Compõe a operação com a expressão controleBuscaUsuarios =.
    controleBuscaUsuarios =
        // Compõe a operação com a expressão new AbortController();.
        new AbortController();

    // Compõe a operação com a expressão mostrarEstadoBuscaContas(.
    mostrarEstadoBuscaContas(
        // Fornece o texto literal usado nesta operação.
        "Procurando contas...",
        // Fornece o texto literal usado nesta operação.
        "fa-spinner fa-spin"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Define token com o valor ou expressão indicada.
        const token = obterToken();

        // Define resposta com o valor ou expressão indicada.
        const resposta = await fetch(
            // Linha 1 do modelo. Compõe o conteúdo dinâmico com `${API_URL}/usuarios/buscar?termo=${encodeURIComponent(.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com termo.
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com )}`,.
            `${API_URL}/usuarios/buscar?termo=${encodeURIComponent(
                termo
            )}`,
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade headers com o valor indicado.
                headers: {
                    // Define a propriedade Authorization com o valor indicado.
                    Authorization:
                        // Compõe a operação com a expressão `Bearer ${token}`.
                        `Bearer ${token}`
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                },
                // Define a propriedade signal com o valor indicado.
                signal:
                    // Compõe a operação com a expressão controleBuscaUsuarios.signal.
                    controleBuscaUsuarios.signal
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define dados com o valor ou expressão indicada.
        const dados = await resposta
            // Continua a expressão com o método ou propriedade indicado.
            .json()
            // Trata a falha da operação anterior.
            .catch(() => ({}));

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (resposta.status === 401) {
            // Executa limparSessaoEIrParaLogin para atualizar esta etapa da interface.
            limparSessaoEIrParaLogin();
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!resposta.ok) {
            // Lança o erro indicado para o tratamento de falhas.
            throw new Error(
                // Compõe a operação com a expressão dados.erro ||.
                dados.erro ||
                // Compõe a operação com a expressão dados.mensagem ||.
                dados.mensagem ||
                // Fornece o texto literal usado nesta operação.
                "Não foi possível pesquisar as contas."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define input com o valor ou expressão indicada.
        const input =
            // Compõe a operação com a expressão $("inputBuscaUsuarios");.
            $("inputBuscaUsuarios");

        // Define termoAtual com o valor ou expressão indicada.
        const termoAtual = input
            // Seleciona este resultado quando a condição é verdadeira.
            ? input.value
                // Continua a expressão com o método ou propriedade indicado.
                .replace(/\s+/g, " ")
                // Remove espaços no início e no final do texto.
                .trim()
            // Seleciona o resultado alternativo da condição.
            : "";

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (termoAtual !== termo) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define usuariosPermitidos com o valor ou expressão indicada.
        const usuariosPermitidos =
            // Compõe a operação com a expressão Array.isArray(dados.usuarios).
            Array.isArray(dados.usuarios)
                // Mantém os itens que atendem à condição indicada.
                ? dados.usuarios.filter(
                    // Define a função executada nesta operação.
                    (usuario) => {
                        // Define tipo com o valor ou expressão indicada.
                        const tipo = String(
                            // Compõe a operação com a expressão usuario.tipo || "".
                            usuario.tipo || ""
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        )
                            // Remove espaços no início e no final do texto.
                            .trim()
                            // Continua a expressão com o método ou propriedade indicado.
                            .toLowerCase();

                        // Retorna o resultado indicado e encerra esta execução da função.
                        return (
                            // Compõe a operação com a expressão Number(.
                            Number(
                                // Compõe a operação com a expressão usuario.id.
                                usuario.id
                            // Compõe a operação com a expressão ) !==.
                            ) !==
                                // Compõe a operação com a expressão Number(.
                                Number(
                                    // Usa o valor de meuUsuarioId na expressão em andamento.
                                    meuUsuarioId
                                // Compõe a operação com a expressão ) &&.
                                ) &&
                            // Compõe a operação com a expressão ![.
                            ![
                                // Fornece o texto literal usado nesta operação.
                                "admin",
                                // Fornece o texto literal usado nesta operação.
                                "super_admin",
                                // Fornece o texto literal usado nesta operação.
                                "administrador"
                            // Compõe a operação com a expressão ].includes(tipo).
                            ].includes(tipo)
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
                // Seleciona o resultado alternativo da condição.
                : [];

        // Compõe a operação com a expressão renderizarUsuariosEncontrados(.
        renderizarUsuariosEncontrados(
            // Usa o valor de usuariosPermitidos na expressão em andamento.
            usuariosPermitidos
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Trata a falha da operação anterior.
    } catch (erro) {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão erro.name === "AbortError".
            erro.name === "AbortError"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Registra no console os detalhes da falha.
        console.error(
            // Fornece o texto literal usado nesta operação.
            "Erro ao pesquisar contas:",
            // Usa o valor de erro na expressão em andamento.
            erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão mostrarEstadoBuscaContas(.
        mostrarEstadoBuscaContas(
            // Compõe a operação com a expressão erro.message ||.
            erro.message ||
            // Fornece o texto literal usado nesta operação.
            "Erro ao pesquisar contas.",
            // Fornece o texto literal usado nesta operação.
            "fa-triangle-exclamation",
            // Usa o valor de true na expressão em andamento.
            true
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Abre uma conversa existente ou solicita uma nova conversa com a conta escolhida.
async function iniciarConversaDireta(
    // Usa o valor de usuarioId na expressão em andamento.
    usuarioId,
    // Usa o valor de botao na expressão em andamento.
    botao
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define destinatarioId com o valor ou expressão indicada.
    const destinatarioId =
        // Compõe a operação com a expressão Number(usuarioId);.
        Number(usuarioId);

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão iniciandoConversaDireta ||.
        iniciandoConversaDireta ||
        // Compõe a operação com a expressão !Number.isInteger(.
        !Number.isInteger(
            // Usa o valor de destinatarioId na expressão em andamento.
            destinatarioId
        // Compõe a operação com a expressão ) ||.
        ) ||
        // Compõe a operação com a expressão destinatarioId <= 0.
        destinatarioId <= 0
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão iniciandoConversaDireta = true;.
    iniciandoConversaDireta = true;

    // Define conteudoOriginal com o valor ou expressão indicada.
    const conteudoOriginal =
        // Consulta ou atualiza a marcação HTML do elemento.
        botao?.innerHTML;

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (botao) {
        // Define se o controle pode receber interação.
        botao.disabled = true;

        // Linha 1 do modelo. Compõe o conteúdo dinâmico com botao.innerHTML = `.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com <span class="resultado-conta-info">.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com <strong>.
        // Linha 4 do modelo. Compõe o conteúdo dinâmico com Abrindo conversa....
        // Linha 5 do modelo. Compõe o conteúdo dinâmico com </strong>.
        // Linha 6 do modelo. Compõe o conteúdo dinâmico com .
        // Linha 7 do modelo. Compõe o conteúdo dinâmico com <small>.
        // Linha 8 do modelo. Compõe o conteúdo dinâmico com Aguarde um momento.
        // Linha 9 do modelo. Compõe o conteúdo dinâmico com </small>.
        // Linha 10 do modelo. Compõe o conteúdo dinâmico com </span>.
        // Linha 11 do modelo. Compõe o conteúdo dinâmico com .
        // Linha 12 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid fa-spinner fa-spin"></i>.
        // Linha 13 do modelo. Compõe o conteúdo dinâmico com `;.
        botao.innerHTML = `
            <span class="resultado-conta-info">
                <strong>
                    Abrindo conversa...
                </strong>

                <small>
                    Aguarde um momento
                </small>
            </span>

            <i class="fa-solid fa-spinner fa-spin"></i>
        `;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Define conversaExistente com o valor ou expressão indicada.
        const conversaExistente =
            // Procura o primeiro item que atende à condição indicada.
            listaConversas.find(
                // Define a função executada nesta operação.
                (conversa) =>
                    // Compõe a operação com a expressão Number(.
                    Number(
                        // Compõe a operação com a expressão conversa.outro_usuario_id.
                        conversa.outro_usuario_id
                    // Compõe a operação com a expressão ) === destinatarioId.
                    ) === destinatarioId
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (conversaExistente) {
            // Define conversaId com o valor ou expressão indicada.
            const conversaId =
                // Compõe a operação com a expressão Number(.
                Number(
                    // Compõe a operação com a expressão conversaExistente.id.
                    conversaExistente.id
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Executa fecharModalNovaConversa para atualizar esta etapa da interface.
            fecharModalNovaConversa();

            // Aguarda a conclusão da operação assíncrona indicada.
            await abrirConversa(
                // Usa o valor de conversaId na expressão em andamento.
                conversaId
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão exibirToast(.
            exibirToast(
                // Fornece o texto literal usado nesta operação.
                "Conversa existente aberta."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define url com o valor ou expressão indicada.
            const url = new URL(
                // Compõe a operação com a expressão window.location.href.
                window.location.href
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão url.searchParams.set(.
            url.searchParams.set(
                // Fornece o texto literal usado nesta operação.
                "conversa",
                // Compõe a operação com a expressão String(conversaId).
                String(conversaId)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão window.history.replaceState(.
            window.history.replaceState(
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {},
                // Fornece o texto literal usado nesta operação.
                "",
                // Usa o valor de url na expressão em andamento.
                url
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define dados com o valor ou expressão indicada.
        const dados =
            // Aguarda a conclusão da operação assíncrona indicada.
            await requisitarApi(
                // Fornece o texto literal usado nesta operação.
                "/iniciar-direta",
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {
                    // Define a propriedade method com o valor indicado.
                    method: "POST",
                    // Converte os dados em texto JSON para envio ao servidor.
                    body: JSON.stringify({
                        // Define a propriedade destinatario_id com o valor indicado.
                        destinatario_id:
                            // Usa o valor de destinatarioId na expressão em andamento.
                            destinatarioId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    })
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define conversaId com o valor ou expressão indicada.
        const conversaId = Number(
            // Compõe a operação com a expressão dados.conversa_id.
            dados.conversa_id
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão !Number.isInteger(.
            !Number.isInteger(
                // Usa o valor de conversaId na expressão em andamento.
                conversaId
            // Compõe a operação com a expressão ) ||.
            ) ||
            // Compõe a operação com a expressão conversaId <= 0.
            conversaId <= 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Lança o erro indicado para o tratamento de falhas.
            throw new Error(
                // Fornece o texto literal usado nesta operação.
                "O servidor não retornou a conversa criada."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Executa fecharModalNovaConversa para atualizar esta etapa da interface.
        fecharModalNovaConversa();

        // Aguarda a conclusão da operação assíncrona indicada.
        await carregarConversas(true);
        // Aguarda a conclusão da operação assíncrona indicada.
        await abrirConversa(conversaId);

        // Compõe a operação com a expressão exibirToast(.
        exibirToast(
            // Compõe a operação com a expressão dados.conversa_criada.
            dados.conversa_criada
                // Seleciona este resultado quando a condição é verdadeira.
                ? "Nova conversa iniciada."
                // Seleciona o resultado alternativo da condição.
                : "Conversa aberta."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define url com o valor ou expressão indicada.
        const url = new URL(
            // Compõe a operação com a expressão window.location.href.
            window.location.href
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão url.searchParams.set(.
        url.searchParams.set(
            // Fornece o texto literal usado nesta operação.
            "conversa",
            // Compõe a operação com a expressão String(conversaId).
            String(conversaId)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão window.history.replaceState(.
        window.history.replaceState(
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {},
            // Fornece o texto literal usado nesta operação.
            "",
            // Usa o valor de url na expressão em andamento.
            url
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Trata a falha da operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error(
            // Fornece o texto literal usado nesta operação.
            "Erro ao iniciar conversa:",
            // Usa o valor de erro na expressão em andamento.
            erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão exibirToast(.
        exibirToast(
            // Compõe a operação com a expressão erro.message ||.
            erro.message ||
            // Fornece o texto literal usado nesta operação.
            "Erro ao iniciar a conversa.",
            // Fornece o texto literal usado nesta operação.
            "erro"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão botao &&.
            botao &&
            // Usa o valor de conteudoOriginal na expressão em andamento.
            conteudoOriginal
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Consulta ou atualiza a marcação HTML do elemento.
            botao.innerHTML =
                // Usa o valor de conteudoOriginal na expressão em andamento.
                conteudoOriginal;

            // Define se o controle pode receber interação.
            botao.disabled = false;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Executa a finalização após sucesso ou falha.
    } finally {
        // Compõe a operação com a expressão iniciandoConversaDireta = false;.
        iniciandoConversaDireta = false;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Registra os eventos do modal e a espera entre digitação e pesquisa.
function inicializarBuscaContas() {
    // Define modal com o valor ou expressão indicada.
    const modal =
        // Compõe a operação com a expressão $("modalNovaConversa");.
        $("modalNovaConversa");

    // Define input com o valor ou expressão indicada.
    const input =
        // Compõe a operação com a expressão $("inputBuscaUsuarios");.
        $("inputBuscaUsuarios");

    // Define lista com o valor ou expressão indicada.
    const lista =
        // Compõe a operação com a expressão $("listaUsuariosBusca");.
        $("listaUsuariosBusca");

    // Registra a função que responderá ao evento indicado.
    $("btnNovaConversa")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Usa o valor de abrirModalNovaConversa na expressão em andamento.
        abrirModalNovaConversa
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    $("btnFecharNovaConversa")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Usa o valor de fecharModalNovaConversa na expressão em andamento.
        fecharModalNovaConversa
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    modal?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        (evento) => {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão evento.target === modal.
                evento.target === modal
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Executa fecharModalNovaConversa para atualizar esta etapa da interface.
                fecharModalNovaConversa();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    input?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "input",
        // Define a função executada nesta operação.
        () => {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Usa o valor de temporizadorBuscaUsuarios na expressão em andamento.
                temporizadorBuscaUsuarios
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Cancela a execução anteriormente agendada.
                clearTimeout(
                    // Usa o valor de temporizadorBuscaUsuarios na expressão em andamento.
                    temporizadorBuscaUsuarios
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define termo com o valor ou expressão indicada.
            const termo = input.value;

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Remove espaços no início e no final do texto.
                termo.trim().length < 2
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Cancela a pesquisa ainda em andamento.
                controleBuscaUsuarios?.abort();
                // Executa estadoInicialBuscaContas para atualizar esta etapa da interface.
                estadoInicialBuscaContas();
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão temporizadorBuscaUsuarios =.
            temporizadorBuscaUsuarios =
                // Agenda a execução da função após o intervalo indicado em milissegundos.
                setTimeout(
                    // Define a função executada nesta operação.
                    () =>
                        // Compõe a operação com a expressão pesquisarUsuarios(.
                        pesquisarUsuarios(
                            // Usa o valor de termo na expressão em andamento.
                            termo
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        ),
                    // Usa o valor de TEMPO_ESPERA_BUSCA na expressão em andamento.
                    TEMPO_ESPERA_BUSCA
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    lista?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        (evento) => {
            // Define botao com o valor ou expressão indicada.
            const botao =
                // Compõe a operação com a expressão evento.target.closest(.
                evento.target.closest(
                    // Fornece o texto literal usado nesta operação.
                    ".resultado-conta[data-usuario-id]"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!botao) return;

            // Compõe a operação com a expressão iniciarConversaDireta(.
            iniciarConversaDireta(
                // Compõe a operação com a expressão botao.dataset.usuarioId,.
                botao.dataset.usuarioId,
                // Usa o valor de botao na expressão em andamento.
                botao
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Executa estadoInicialBuscaContas para atualizar esta etapa da interface.
    estadoInicialBuscaContas();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Registra os filtros, a navegação e os controles de envio e exclusão.
function inicializarEventosInterface() {
    // Compõe a operação com a expressão $("inputPesquisaConversa").
    $("inputPesquisaConversa")
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "input",
            // Define a função executada nesta operação.
            (evento) => {
                // Compõe a operação com a expressão termoBusca =.
                termoBusca =
                    // Compõe a operação com a expressão evento.target.value;.
                    evento.target.value;

                // Executa aplicarFiltrosEBusca para atualizar esta etapa da interface.
                aplicarFiltrosEBusca();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Usa o valor de document na expressão em andamento.
    document
        // Continua a expressão com o método ou propriedade indicado.
        .querySelectorAll(".filtro")
        // Executa a função indicada para cada item da coleção.
        .forEach((botao) => {
            // Registra a função que responderá ao evento indicado.
            botao.addEventListener(
                // Fornece o texto literal usado nesta operação.
                "click",
                // Define a função executada nesta operação.
                () => {
                    // Usa o valor de document na expressão em andamento.
                    document
                        // Continua a expressão com o método ou propriedade indicado.
                        .querySelectorAll(
                            // Fornece o texto literal usado nesta operação.
                            ".filtro"
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        )
                        // Executa a função indicada para cada item da coleção.
                        .forEach(
                            // Define a função executada nesta operação.
                            (item) => {
                                // Remove a classe CSS associada ao estado visual indicado.
                                item.classList.remove(
                                    // Fornece o texto literal usado nesta operação.
                                    "ativo"
                                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                                );

                                // Define o atributo indicado no elemento.
                                item.setAttribute(
                                    // Fornece o texto literal usado nesta operação.
                                    "aria-selected",
                                    // Fornece o texto literal usado nesta operação.
                                    "false"
                                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                                );
                            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                            }
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );

                    // Adiciona a classe CSS para ativar o estado visual indicado.
                    botao.classList.add(
                        // Fornece o texto literal usado nesta operação.
                        "ativo"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                    // Define o atributo indicado no elemento.
                    botao.setAttribute(
                        // Fornece o texto literal usado nesta operação.
                        "aria-selected",
                        // Fornece o texto literal usado nesta operação.
                        "true"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                    // Compõe a operação com a expressão filtroAtual =.
                    filtroAtual =
                        // Compõe a operação com a expressão botao.dataset.filtro;.
                        botao.dataset.filtro;

                    // Executa aplicarFiltrosEBusca para atualizar esta etapa da interface.
                    aplicarFiltrosEBusca();
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

    // Registra a função que responderá ao evento indicado.
    $("conversasList")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        (evento) => {
            // Define botaoRemover com o valor ou expressão indicada.
            const botaoRemover =
                // Compõe a operação com a expressão evento.target.closest(.
                evento.target.closest(
                    // Fornece o texto literal usado nesta operação.
                    ".btn-remover-conversa"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (botaoRemover) {
                // Impede a ação padrão do navegador para este evento.
                evento.preventDefault();
                // Impede a propagação do evento para os elementos ancestrais.
                evento.stopPropagation();

                // Compõe a operação com a expressão abrirModalRemoverPessoa(.
                abrirModalRemoverPessoa(
                    // Compõe a operação com a expressão botaoRemover.dataset.
                    botaoRemover.dataset
                        // Continua a expressão com o método ou propriedade indicado.
                        .usuarioId,
                    // Compõe a operação com a expressão botaoRemover.dataset.
                    botaoRemover.dataset
                        // Continua a expressão com o método ou propriedade indicado.
                        .usuarioNome
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define item com o valor ou expressão indicada.
            const item =
                // Compõe a operação com a expressão evento.target.closest(.
                evento.target.closest(
                    // Fornece o texto literal usado nesta operação.
                    ".conversa-item"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (item) {
                // Compõe a operação com a expressão abrirConversa(.
                abrirConversa(
                    // Compõe a operação com a expressão item.dataset.id.
                    item.dataset.id
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    $("conversasList")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "keydown",
        // Define a função executada nesta operação.
        (evento) => {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão evento.target.closest(.
                evento.target.closest(
                    // Fornece o texto literal usado nesta operação.
                    ".btn-remover-conversa"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão evento.key !== "Enter" &&.
                evento.key !== "Enter" &&
                // Compõe a operação com a expressão evento.key !== " ".
                evento.key !== " "
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define item com o valor ou expressão indicada.
            const item =
                // Compõe a operação com a expressão evento.target.closest(.
                evento.target.closest(
                    // Fornece o texto literal usado nesta operação.
                    ".conversa-item"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!item) return;

            // Impede a ação padrão do navegador para este evento.
            evento.preventDefault();

            // Compõe a operação com a expressão abrirConversa(.
            abrirConversa(
                // Compõe a operação com a expressão item.dataset.id.
                item.dataset.id
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    $("btnListaVoltar")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        () => {
            // Compõe a operação com a expressão $("chatWrapper").
            $("chatWrapper")
                // Remove a classe CSS associada ao estado visual indicado.
                ?.classList.remove(
                    // Fornece o texto literal usado nesta operação.
                    "em-conversa"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Define container com o valor ou expressão indicada.
    const container =
        // Compõe a operação com a expressão $("chatMessagesScroll");.
        $("chatMessagesScroll");

    // Registra a função que responderá ao evento indicado.
    container?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "scroll",
        // Usa o valor de atualizarBotaoBaixoScroll na expressão em andamento.
        atualizarBotaoBaixoScroll
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    container?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        (evento) => {
            // Define botao com o valor ou expressão indicada.
            const botao =
                // Compõe a operação com a expressão evento.target.closest(.
                evento.target.closest(
                    // Fornece o texto literal usado nesta operação.
                    ".btn-opcoes-msg"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!botao) return;

            // Compõe a operação com a expressão abrirMenuExclusao(.
            abrirMenuExclusao(
                // Compõe a operação com a expressão Number(.
                Number(
                    // Compõe a operação com a expressão botao.dataset.
                    botao.dataset
                        // Continua a expressão com o método ou propriedade indicado.
                        .mensagemId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ),
                // Compõe a operação com a expressão botao.dataset.minha ===.
                botao.dataset.minha ===
                    // Fornece o texto literal usado nesta operação.
                    "true"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    $("btnBaixo")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        () => {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!container) return;

            // Compõe a operação com a expressão container.scrollTop =.
            container.scrollTop =
                // Compõe a operação com a expressão container.scrollHeight;.
                container.scrollHeight;

            // Compõe a operação com a expressão novasMensagensAbaixoCount = 0;.
            novasMensagensAbaixoCount = 0;

            // Executa atualizarBotaoBaixoScroll para atualizar esta etapa da interface.
            atualizarBotaoBaixoScroll();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Define input com o valor ou expressão indicada.
    const input =
        // Compõe a operação com a expressão $("inputMensagem");.
        $("inputMensagem");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (input) {
        // Compõe a operação com a expressão input.maxLength =.
        input.maxLength =
            // Usa o valor de MAX_CARACTERES_MENSAGEM na expressão em andamento.
            MAX_CARACTERES_MENSAGEM;

        // Define se o controle pode receber interação.
        input.disabled = true;

        // Registra a função que responderá ao evento indicado.
        input.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "input",
            // Define a função executada nesta operação.
            () => {
                // Compõe a operação com a expressão input.style.height =.
                input.style.height =
                    // Fornece o texto literal usado nesta operação.
                    "auto";

                // Compõe a operação com a expressão input.style.height =.
                input.style.height =
                    // Linha 1 do modelo. Compõe o conteúdo dinâmico com `${Math.min(.
                    // Linha 2 do modelo. Compõe o conteúdo dinâmico com input.scrollHeight,.
                    // Linha 3 do modelo. Compõe o conteúdo dinâmico com 130.
                    // Linha 4 do modelo. Compõe o conteúdo dinâmico com )}px`;.
                    `${Math.min(
                        input.scrollHeight,
                        130
                    )}px`;

                // Executa atualizarEstadoDoFormulario para atualizar esta etapa da interface.
                atualizarEstadoDoFormulario();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Registra a função que responderá ao evento indicado.
        input.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "keydown",
            // Define a função executada nesta operação.
            (evento) => {
                // Verifica a condição antes de executar a ação ou o bloco seguinte.
                if (
                    // Compõe a operação com a expressão evento.key ===.
                    evento.key ===
                        // Fornece o texto literal usado nesta operação.
                        "Enter" &&
                    // Compõe a operação com a expressão !evento.shiftKey.
                    !evento.shiftKey
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Impede a ação padrão do navegador para este evento.
                    evento.preventDefault();

                    // Compõe a operação com a expressão $("chatForm").
                    $("chatForm")
                        // Seleciona este resultado quando a condição é verdadeira.
                        ?.requestSubmit();
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Registra a função que responderá ao evento indicado.
    $("chatForm")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "submit",
        // Usa o valor de enviarMensagem na expressão em andamento.
        enviarMensagem
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    $("modalDeleteMsg")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        (evento) => {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão evento.target ===.
                evento.target ===
                // Compõe a operação com a expressão $("modalDeleteMsg").
                $("modalDeleteMsg")
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Executa fecharModalDelecao para atualizar esta etapa da interface.
                fecharModalDelecao();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Compõe a operação com a expressão $("btnDeleteCancelar").
    $("btnDeleteCancelar")
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "click",
            // Usa o valor de fecharModalDelecao na expressão em andamento.
            fecharModalDelecao
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Compõe a operação com a expressão $("btnDeleteParaTodos").
    $("btnDeleteParaTodos")
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "click",
            // Define a função executada nesta operação.
            async () => {
                // Define id com o valor ou expressão indicada.
                const id =
                    // Usa o valor de mensagemSelecionadaId na expressão em andamento.
                    mensagemSelecionadaId;

                // Executa fecharModalDelecao para atualizar esta etapa da interface.
                fecharModalDelecao();

                // Verifica a condição antes de executar a ação ou o bloco seguinte.
                if (id) {
                    // Aguarda a conclusão da operação assíncrona indicada.
                    await apagarMensagem(
                        // Usa o valor de id na expressão em andamento.
                        id,
                        // Fornece o texto literal usado nesta operação.
                        "para_todos"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Compõe a operação com a expressão $("btnDeleteParaMim").
    $("btnDeleteParaMim")
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "click",
            // Define a função executada nesta operação.
            async () => {
                // Define id com o valor ou expressão indicada.
                const id =
                    // Usa o valor de mensagemSelecionadaId na expressão em andamento.
                    mensagemSelecionadaId;

                // Executa fecharModalDelecao para atualizar esta etapa da interface.
                fecharModalDelecao();

                // Verifica a condição antes de executar a ação ou o bloco seguinte.
                if (id) {
                    // Aguarda a conclusão da operação assíncrona indicada.
                    await apagarMensagem(
                        // Usa o valor de id na expressão em andamento.
                        id,
                        // Fornece o texto literal usado nesta operação.
                        "para_mim"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Define modalRemover com o valor ou expressão indicada.
    const modalRemover =
        // Compõe a operação com a expressão $("modalRemoverConversa");.
        $("modalRemoverConversa");

    // Registra a função que responderá ao evento indicado.
    modalRemover?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        (evento) => {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão evento.target ===.
                evento.target ===
                // Usa o valor de modalRemover na expressão em andamento.
                modalRemover
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Executa fecharModalRemoverPessoa para atualizar esta etapa da interface.
                fecharModalRemoverPessoa();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Compõe a operação com a expressão $("btnFecharRemoverConversa").
    $("btnFecharRemoverConversa")
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "click",
            // Usa o valor de fecharModalRemoverPessoa na expressão em andamento.
            fecharModalRemoverPessoa
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Compõe a operação com a expressão $("btnCancelarRemoverConversa").
    $("btnCancelarRemoverConversa")
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "click",
            // Usa o valor de fecharModalRemoverPessoa na expressão em andamento.
            fecharModalRemoverPessoa
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Compõe a operação com a expressão $("btnConfirmarRemoverConversa").
    $("btnConfirmarRemoverConversa")
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "click",
            // Usa o valor de confirmarRemocaoPessoa na expressão em andamento.
            confirmarRemocaoPessoa
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Registra a função que responderá ao evento indicado.
    document.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "keydown",
        // Define a função executada nesta operação.
        (evento) => {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão evento.key === "Escape".
                evento.key === "Escape"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Executa fecharModalDelecao para atualizar esta etapa da interface.
                fecharModalDelecao();
                // Executa fecharModalNovaConversa para atualizar esta etapa da interface.
                fecharModalNovaConversa();
                // Executa fecharModalRemoverPessoa para atualizar esta etapa da interface.
                fecharModalRemoverPessoa();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Registra a função que responderá ao evento indicado.
document.addEventListener(
    // Fornece o texto literal usado nesta operação.
    "DOMContentLoaded",
    // Define a função executada nesta operação.
    async () => {
        // Define sessao com o valor ou expressão indicada.
        const sessao = obterSessao();
        // Define token com o valor ou expressão indicada.
        const token = obterToken();

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!sessao || !token) {
            // Abre o destino substituindo a entrada atual no histórico.
            window.location.replace(
                // Usa o valor de LOGIN_URL na expressão em andamento.
                LOGIN_URL
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão meuUsuarioId = Number(.
        meuUsuarioId = Number(
            // Compõe a operação com a expressão sessao.id ||.
            sessao.id ||
            // Compõe a operação com a expressão sessao._id ||.
            sessao._id ||
            // Compõe a operação com a expressão sessao.usuario_id.
            sessao.usuario_id
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão !Number.isInteger(.
            !Number.isInteger(
                // Usa o valor de meuUsuarioId na expressão em andamento.
                meuUsuarioId
            // Compõe a operação com a expressão ) ||.
            ) ||
            // Compõe a operação com a expressão meuUsuarioId <= 0.
            meuUsuarioId <= 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Abre o destino substituindo a entrada atual no histórico.
            window.location.replace(
                // Usa o valor de LOGIN_URL na expressão em andamento.
                LOGIN_URL
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão configurarNavegacao(sessao);.
        configurarNavegacao(sessao);
        // Executa inicializarPaineisAuxiliares para atualizar esta etapa da interface.
        inicializarPaineisAuxiliares();
        // Executa inicializarBuscaContas para atualizar esta etapa da interface.
        inicializarBuscaContas();
        // Executa inicializarEventosInterface para atualizar esta etapa da interface.
        inicializarEventosInterface();
        // Executa inicializarSocketPrivado para atualizar esta etapa da interface.
        inicializarSocketPrivado();

        // Aguarda a conclusão da operação assíncrona indicada.
        await carregarConversas();

        // Define parametros com o valor ou expressão indicada.
        const parametros =
            // Compõe a operação com a expressão new URLSearchParams(.
            new URLSearchParams(
                // Compõe a operação com a expressão window.location.search.
                window.location.search
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define conversaUrlId com o valor ou expressão indicada.
        const conversaUrlId =
            // Compõe a operação com a expressão parametros.get("conversa");.
            parametros.get("conversa");

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (conversaUrlId) {
            // Aguarda a conclusão da operação assíncrona indicada.
            await abrirConversa(
                // Usa o valor de conversaUrlId na expressão em andamento.
                conversaUrlId
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Testa uma condição alternativa quando a anterior não foi atendida.
        } else if (
            // Compõe a operação com a expressão listaConversas.length > 0 &&.
            listaConversas.length > 0 &&
            // Compõe a operação com a expressão window.innerWidth >= 768.
            window.innerWidth >= 768
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Aguarda a conclusão da operação assíncrona indicada.
            await abrirConversa(
                // Compõe a operação com a expressão listaConversas[0].id.
                listaConversas[0].id
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// Registra a função que responderá ao evento indicado.
window.addEventListener(
    // Fornece o texto literal usado nesta operação.
    "resize",
    // Define a função executada nesta operação.
    () => {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Usa o valor de temporizadorAjusteBaloes na expressão em andamento.
            temporizadorAjusteBaloes
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Cancela a execução anteriormente agendada.
            clearTimeout(
                // Usa o valor de temporizadorAjusteBaloes na expressão em andamento.
                temporizadorAjusteBaloes
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão temporizadorAjusteBaloes =.
        temporizadorAjusteBaloes =
            // Agenda a execução da função após o intervalo indicado em milissegundos.
            setTimeout(
                // Usa o valor de ajustarLarguraBaloes na expressão em andamento.
                ajustarLarguraBaloes,
                // Usa o valor de 120 na expressão em andamento.
                120
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// Registra a função que responderá ao evento indicado.
window.addEventListener(
    // Fornece o texto literal usado nesta operação.
    "beforeunload",
    // Define a função executada nesta operação.
    () => {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Usa o valor de temporizadorAjusteBaloes na expressão em andamento.
            temporizadorAjusteBaloes
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Cancela a execução anteriormente agendada.
            clearTimeout(
                // Usa o valor de temporizadorAjusteBaloes na expressão em andamento.
                temporizadorAjusteBaloes
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Usa o valor de temporizadorBuscaUsuarios na expressão em andamento.
            temporizadorBuscaUsuarios
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Cancela a execução anteriormente agendada.
            clearTimeout(
                // Usa o valor de temporizadorBuscaUsuarios na expressão em andamento.
                temporizadorBuscaUsuarios
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Cancela a pesquisa ainda em andamento.
        controleBuscaUsuarios?.abort();
        // Encerra a conexão de mensagens em tempo real.
        socketPrivado?.disconnect();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);