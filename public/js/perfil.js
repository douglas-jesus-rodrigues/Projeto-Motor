// Ativa o modo estrito do JavaScript.
"use strict";

// ==========================================================
// CONFIGURAÇÕES
// ==========================================================
// Define LOGIN_URL com o valor ou expressão indicada.
const LOGIN_URL = "/pages/login.html";

// Define PAINEL_POR_TIPO com o valor ou expressão indicada.
const PAINEL_POR_TIPO = {
    // Define a propriedade admin com o valor indicado.
    admin: "/pages/painel-admin.html",
    // Define a propriedade empresa com o valor indicado.
    empresa: "/pages/painel-empresa.html"
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// Define PAINEL_PADRAO com o valor ou expressão indicada.
const PAINEL_PADRAO =
    // Fornece o texto literal usado nesta operação.
    "/pages/painel-cliente.html";

// Define ROTULOS_TIPO com o valor ou expressão indicada.
const ROTULOS_TIPO = {
    // Define a propriedade admin com o valor indicado.
    admin: "Administrador",
    // Define a propriedade empresa com o valor indicado.
    empresa: "Conta Jurídica",
    // Define a propriedade individual com o valor indicado.
    individual: "Conta Individual"
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// Define ROTULOS_VERIFICACAO com o valor ou expressão indicada.
const ROTULOS_VERIFICACAO = {
    // Define a propriedade pendente com o valor indicado.
    pendente: [
        // Fornece o texto literal usado nesta operação.
        "Em análise",
        // Fornece o texto literal usado nesta operação.
        "Estamos analisando os dados da sua empresa."
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ],

    // Define a propriedade aprovada com o valor indicado.
    aprovada: [
        // Fornece o texto literal usado nesta operação.
        "Verificada",
        // Fornece o texto literal usado nesta operação.
        "Sua empresa foi aprovada."
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ],

    // Define a propriedade recusada com o valor indicado.
    recusada: [
        // Fornece o texto literal usado nesta operação.
        "Recusada",
        // Fornece o texto literal usado nesta operação.
        "Sua empresa não foi aprovada."
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ]
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// Define SUBTITULO_POR_TIPO com o valor ou expressão indicada.
const SUBTITULO_POR_TIPO = {
    // Define a propriedade admin com o valor indicado.
    admin:
        // Fornece o texto literal usado nesta operação.
        "Dados da sua conta de administrador da plataforma.",

    // Define a propriedade empresa com o valor indicado.
    empresa:
        // Fornece o texto literal usado nesta operação.
        "Dados do responsável e da empresa cadastrada na plataforma.",

    // Define a propriedade individual com o valor indicado.
    individual:
        // Fornece o texto literal usado nesta operação.
        "Visualize os dados de cadastro da sua conta na plataforma."
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// Define MASCARA_CPF com o valor ou expressão indicada.
const MASCARA_CPF =
    // Fornece o texto literal usado nesta operação.
    "***.***.***-**";

// Define MASCARA_SENHA com o valor ou expressão indicada.
const MASCARA_SENHA =
    // Fornece o texto literal usado nesta operação.
    "********";

// Define AUTO_OCULTAR_MS com o valor ou expressão indicada.
const AUTO_OCULTAR_MS =
    // Usa o valor de 30000 na expressão em andamento.
    30000;

// ==========================================================
// ESTADO
// ==========================================================
// Define $ com o valor ou expressão indicada.
const $ = (id) =>
    // Compõe a operação com a expressão document.getElementById(id);.
    document.getElementById(id);

// Define dadosReais com o valor ou expressão indicada.
const dadosReais = {
    // Define a propriedade email com o valor indicado.
    email: "",
    // Define a propriedade cpf com o valor indicado.
    cpf: ""
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// Define timers com o valor ou expressão indicada.
const timers = {};

// Inicializa sessao com o valor ou expressão indicada.
let sessao = null;
// Inicializa focoAnterior com o valor ou expressão indicada.
let focoAnterior = null;

// ==========================================================
// SESSÃO
// ==========================================================
// Procura os dados da conta e retorna a chave e o armazenamento da sessão encontrada.
function obterSessao() {
    // Define storages com o valor ou expressão indicada.
    const storages = [
        // Usa o valor de localStorage na expressão em andamento.
        localStorage,
        // Usa o valor de sessionStorage na expressão em andamento.
        sessionStorage
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ];

    // Define chaves com o valor ou expressão indicada.
    const chaves = [
        // Fornece o texto literal usado nesta operação.
        "usuario",
        // Fornece o texto literal usado nesta operação.
        "usuario_logado"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ];

    // Percorre os itens indicados nesta repetição.
    for (
        // Define storage com o valor ou expressão indicada.
        const storage of storages
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Percorre os itens indicados nesta repetição.
        for (
            // Define chave com o valor ou expressão indicada.
            const chave of chaves
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Define bruto com o valor ou expressão indicada.
            const bruto =
                // Lê o valor da chave indicada do armazenamento.
                storage.getItem(chave);

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!bruto) continue;

            // Inicia a operação cujas falhas serão tratadas no catch.
            try {
                // Define dados com o valor ou expressão indicada.
                const dados =
                    // Interpreta o texto salvo como um valor JavaScript.
                    JSON.parse(bruto);

                // Verifica a condição antes de executar a ação ou o bloco seguinte.
                if (
                    // Compõe a operação com a expressão dados &&.
                    dados &&
                    // Compõe a operação com a expressão typeof dados ===.
                    typeof dados ===
                        // Fornece o texto literal usado nesta operação.
                        "object"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Retorna o resultado indicado e encerra esta execução da função.
                    return {
                        // Usa o valor de dados na expressão em andamento.
                        dados,
                        // Usa o valor de storage na expressão em andamento.
                        storage,
                        // Usa o valor de chave na expressão em andamento.
                        chave
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    };
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Trata a falha ocorrida durante a operação anterior.
            } catch {
                // Tenta a próxima opção.
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return null;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Obtém o token salvo no armazenamento local ou de sessão.
function getToken() {
    // Retorna o resultado indicado e encerra esta execução da função.
    return (
        // Lê o valor da chave indicada do armazenamento.
        localStorage.getItem("token") ||
        // Lê o valor da chave indicada do armazenamento.
        sessionStorage.getItem("token")
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Monta os cabeçalhos de JSON e autenticação da requisição.
function authHeaders() {
    // Define token com o valor ou expressão indicada.
    const token = getToken();

    // Retorna o resultado indicado e encerra esta execução da função.
    return {
        // Fornece o texto literal usado nesta operação.
        "Content-Type":
            // Fornece o texto literal usado nesta operação.
            "application/json",

        // Continua a expressão com o método ou propriedade indicado.
        ...(token && {
            // Define a propriedade Authorization com o valor indicado.
            Authorization:
                // Compõe a operação com a expressão `Bearer ${token}`.
                `Bearer ${token}`
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        })
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Remove os dados de autenticação dos dois armazenamentos e abre o login.
function encerrarSessao() {
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    [
        // Usa o valor de localStorage na expressão em andamento.
        localStorage,
        // Usa o valor de sessionStorage na expressão em andamento.
        sessionStorage
    // Executa a função indicada para cada item da coleção.
    ].forEach((storage) => {
        // Remove a chave indicada do armazenamento.
        storage.removeItem("token");
        // Remove a chave indicada do armazenamento.
        storage.removeItem("usuario");
        // Remove a chave indicada do armazenamento.
        storage.removeItem(
            // Fornece o texto literal usado nesta operação.
            "usuario_logado"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Abre o destino substituindo a entrada atual no histórico.
    window.location.replace(
        // Usa o valor de LOGIN_URL na expressão em andamento.
        LOGIN_URL
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Envia uma requisição com autenticação e encerra a sessão em respostas HTTP 401.
async function fetchAutenticado(
    // Usa o valor de url na expressão em andamento.
    url,
    // Compõe a operação com a expressão opcoes = {}.
    opcoes = {}
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!getToken()) {
        // Executa encerrarSessao para atualizar esta etapa do perfil.
        encerrarSessao();

        // Lança o erro indicado para o tratamento de falhas.
        throw new Error(
            // Fornece o texto literal usado nesta operação.
            "Sessão expirada."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define resposta com o valor ou expressão indicada.
    const resposta = await fetch(
        // Usa o valor de url na expressão em andamento.
        url,
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        {
            // Continua a expressão com o método ou propriedade indicado.
            ...opcoes,

            // Define a propriedade headers com o valor indicado.
            headers: {
                // Continua a expressão com o método ou propriedade indicado.
                ...authHeaders(),
                // Continua a expressão com o método ou propriedade indicado.
                ...opcoes.headers
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (resposta.status === 401) {
        // Executa encerrarSessao para atualizar esta etapa do perfil.
        encerrarSessao();

        // Lança o erro indicado para o tratamento de falhas.
        throw new Error(
            // Fornece o texto literal usado nesta operação.
            "Sessão expirada."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return resposta;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Converte o tipo de conta para texto em minúsculas e sem espaços externos.
function tipoNormalizado(tipo) {
    // Retorna o resultado indicado e encerra esta execução da função.
    return String(
        // Compõe a operação com a expressão tipo || "individual".
        tipo || "individual"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    )
        // Continua a expressão com o método ou propriedade indicado.
        .toLowerCase()
        // Remove os espaços no início e no final do texto.
        .trim();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Escolhe o endereço do painel conforme o tipo de conta.
function painelDoTipo(tipo) {
    // Retorna o resultado indicado e encerra esta execução da função.
    return (
        // Compõe a operação com a expressão PAINEL_POR_TIPO[.
        PAINEL_POR_TIPO[
            // Compõe a operação com a expressão tipoNormalizado(tipo).
            tipoNormalizado(tipo)
        // Compõe a operação com a expressão ] ||.
        ] ||
        // Usa o valor de PAINEL_PADRAO na expressão em andamento.
        PAINEL_PADRAO
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Atualiza os links de retorno para o painel da conta.
function configurarBotaoVoltar(
    // Usa o valor de tipo na expressão em andamento.
    tipo
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define destino com o valor ou expressão indicada.
    const destino =
        // Compõe a operação com a expressão painelDoTipo(tipo);.
        painelDoTipo(tipo);

    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    [
        // Fornece o texto literal usado nesta operação.
        "btnVoltar",
        // Fornece o texto literal usado nesta operação.
        "logoLink"
    // Executa a função indicada para cada item da coleção.
    ].forEach((id) => {
        // Define elemento com o valor ou expressão indicada.
        const elemento = $(id);

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (elemento) {
            // Define o atributo indicado no elemento.
            elemento.setAttribute(
                // Fornece o texto literal usado nesta operação.
                "href",
                // Usa o valor de destino na expressão em andamento.
                destino
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// AVISOS
// ==========================================================
// Cria um aviso temporário com ícone e animação.
function toast(
    // Usa o valor de mensagem na expressão em andamento.
    mensagem,
    // Compõe a operação com a expressão tipo = "ok".
    tipo = "ok"
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define area com o valor ou expressão indicada.
    const area =
        // Compõe a operação com a expressão $("toastArea");.
        $("toastArea");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!area) return;

    // Define elemento com o valor ou expressão indicada.
    const elemento =
        // Compõe a operação com a expressão document.createElement(.
        document.createElement(
            // Fornece o texto literal usado nesta operação.
            "div"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Compõe a operação com a expressão elemento.className =.
    elemento.className =
        // Compõe a operação com a expressão `toast toast--${tipo}`;.
        `toast toast--${tipo}`;

    // Define icone com o valor ou expressão indicada.
    const icone =
        // Compõe a operação com a expressão document.createElement("i");.
        document.createElement("i");

    // Compõe a operação com a expressão icone.className =.
    icone.className =
        // Compõe a operação com a expressão tipo === "erro".
        tipo === "erro"
            // Seleciona este resultado quando a condição é verdadeira.
            ? "fa-solid fa-circle-exclamation"
            // Seleciona o resultado alternativo da condição.
            : "fa-solid fa-circle-check";

    // Define texto com o valor ou expressão indicada.
    const texto =
        // Compõe a operação com a expressão document.createElement(.
        document.createElement(
            // Fornece o texto literal usado nesta operação.
            "span"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Atualiza o texto exibido pelo elemento.
    texto.textContent =
        // Compõe a operação com a expressão String(mensagem || "");.
        String(mensagem || "");

    // Compõe a operação com a expressão elemento.append(.
    elemento.append(
        // Usa o valor de icone na expressão em andamento.
        icone,
        // Usa o valor de texto na expressão em andamento.
        texto
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Insere o elemento de imagem no avatar.
    area.appendChild(elemento);

    // Agenda a atualização visual para o próximo quadro do navegador.
    requestAnimationFrame(() => {
        // Adiciona a classe CSS para ativar o estado visual indicado.
        elemento.classList.add(
            // Fornece o texto literal usado nesta operação.
            "visivel"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Agenda a função após o intervalo indicado em milissegundos.
    setTimeout(() => {
        // Remove a classe CSS associada ao estado visual indicado.
        elemento.classList.remove(
            // Fornece o texto literal usado nesta operação.
            "visivel"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Agenda a função após o intervalo indicado em milissegundos.
        setTimeout(() => {
            // Compõe a operação com a expressão elemento.remove();.
            elemento.remove();
        // Compõe a operação com a expressão }, 300);.
        }, 300);
    // Compõe a operação com a expressão }, 3500);.
    }, 3500);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// FORMATAÇÃO
// ==========================================================
// Monta uma versão parcialmente ocultada do endereço de e-mail.
function gerarMascaraEmail(email) {
    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão !email ||.
        !email ||
        // Compõe a operação com a expressão !email.includes("@").
        !email.includes("@")
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return "******";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão const [.
    const [
        // Usa o valor de usuario na expressão em andamento.
        usuario,
        // Usa o valor de dominio na expressão em andamento.
        dominio
    // Compõe a operação com a expressão ] = email.split("@");.
    ] = email.split("@");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (usuario.length <= 3) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return (
            // Compõe a operação com a expressão `${usuario}***@${dominio}`.
            `${usuario}***@${dominio}`
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return (
        // Linha 1 do modelo. Compõe o texto dinâmico com `${usuario.substring(.
        // Linha 2 do modelo. Compõe o texto dinâmico com 0,.
        // Linha 3 do modelo. Compõe o texto dinâmico com 3.
        // Linha 4 do modelo. Compõe o texto dinâmico com )}***@${dominio}`.
        `${usuario.substring(
            0,
            3
        )}***@${dominio}`
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Remove caracteres não numéricos e aplica a pontuação do CPF.
function formatarCPF(cpf) {
    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!cpf) return "";

    // Retorna o resultado indicado e encerra esta execução da função.
    return String(cpf)
        // Substitui os trechos de texto correspondentes ao padrão indicado.
        .replace(/\D/g, "")
        // Substitui os trechos de texto correspondentes ao padrão indicado.
        .replace(
            // Compõe a operação com a expressão /(\d{3})(\d{3})(\d{3})(\d{2})/,.
            /(\d{3})(\d{3})(\d{3})(\d{2})/,
            // Fornece o texto literal usado nesta operação.
            "$1.$2.$3-$4"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Remove caracteres não numéricos e aplica a pontuação do CNPJ.
function formatarCNPJ(cnpj) {
    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!cnpj) return "";

    // Retorna o resultado indicado e encerra esta execução da função.
    return String(cnpj)
        // Substitui os trechos de texto correspondentes ao padrão indicado.
        .replace(/\D/g, "")
        // Substitui os trechos de texto correspondentes ao padrão indicado.
        .replace(
            // Compõe a operação com a expressão /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,.
            /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,
            // Fornece o texto literal usado nesta operação.
            "$1.$2.$3/$4-$5"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Aplica o formato de telefone com DDD conforme a quantidade de dígitos.
function formatarTelefone(
    // Usa o valor de telefone na expressão em andamento.
    telefone
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!telefone) return "";

    // Define limpo com o valor ou expressão indicada.
    const limpo =
        // Compõe a operação com a expressão String(telefone).
        String(telefone)
            // Substitui os trechos de texto correspondentes ao padrão indicado.
            .replace(/\D/g, "");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (limpo.length === 11) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return limpo.replace(
            // Compõe a operação com a expressão /(\d{2})(\d{5})(\d{4})/,.
            /(\d{2})(\d{5})(\d{4})/,
            // Fornece o texto literal usado nesta operação.
            "($1) $2-$3"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return limpo.replace(
        // Compõe a operação com a expressão /(\d{2})(\d{4})(\d{4})/,.
        /(\d{2})(\d{4})(\d{4})/,
        // Fornece o texto literal usado nesta operação.
        "($1) $2-$3"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Aplica o hífen quando o CEP possui oito dígitos.
function formatarCEP(cep) {
    // Define limpo com o valor ou expressão indicada.
    const limpo =
        // Compõe a operação com a expressão String(cep || "").
        String(cep || "")
            // Substitui os trechos de texto correspondentes ao padrão indicado.
            .replace(/\D/g, "");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (limpo.length === 8) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return limpo.replace(
            // Compõe a operação com a expressão /(\d{5})(\d{3})/,.
            /(\d{5})(\d{3})/,
            // Fornece o texto literal usado nesta operação.
            "$1-$2"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return cep || "";
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Formata uma data válida com data e hora no padrão brasileiro.
function formatarData(data) {
    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!data) return "";

    // Define objetoData com o valor ou expressão indicada.
    const objetoData =
        // Compõe a operação com a expressão new Date(data);.
        new Date(data);

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão Number.isNaN(.
        Number.isNaN(
            // Compõe a operação com a expressão objetoData.getTime().
            objetoData.getTime()
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return "";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return objetoData
        // Continua a expressão com o método ou propriedade indicado.
        .toLocaleString(
            // Fornece o texto literal usado nesta operação.
            "pt-BR",
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade dateStyle com o valor indicado.
                dateStyle: "short",
                // Define a propriedade timeStyle com o valor indicado.
                timeStyle: "short"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Preenche o campo indicado quando ele existe na página.
function setValor(
    // Usa o valor de id na expressão em andamento.
    id,
    // Usa o valor de valor na expressão em andamento.
    valor
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define elemento com o valor ou expressão indicada.
    const elemento = $(id);

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (elemento) {
        // Compõe a operação com a expressão elemento.value =.
        elemento.value =
            // Compõe a operação com a expressão valor || "";.
            valor || "";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// FOTO E AVATAR
// ==========================================================
// Mantém o endereço de foto reconhecido ou acrescenta o diretório de uploads.
function urlUpload(foto) {
    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!foto) return "";

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão /^(https?:)?\//.test(.
        /^(https?:)?\//.test(
            // Usa o valor de foto na expressão em andamento.
            foto
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return foto;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return `/uploads/${foto}`;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Exibe as iniciais do perfil e acrescenta a foto após seu carregamento.
function montarAvatar(
    // Usa o valor de foto na expressão em andamento.
    foto,
    // Usa o valor de nomeCompleto na expressão em andamento.
    nomeCompleto
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define avatar com o valor ou expressão indicada.
    const avatar =
        // Compõe a operação com a expressão $("heroAvatar");.
        $("heroAvatar");

    // Define iniciais com o valor ou expressão indicada.
    const iniciais =
        // Compõe a operação com a expressão $("heroIniciais");.
        $("heroIniciais");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão !avatar ||.
        !avatar ||
        // Compõe a operação com a expressão !iniciais.
        !iniciais
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define partes com o valor ou expressão indicada.
    const partes =
        // Compõe a operação com a expressão String(nomeCompleto || "").
        String(nomeCompleto || "")
            // Continua a expressão com o método ou propriedade indicado.
            .split(/\s+/)
            // Continua a expressão com o método ou propriedade indicado.
            .filter(Boolean);

    // Atualiza o texto exibido pelo elemento.
    iniciais.textContent =
        // Compõe a operação com a expressão partes.length.
        partes.length
            // Seleciona este resultado quando a condição é verdadeira.
            ? (
                // Compõe a operação com a expressão partes[0][0] +.
                partes[0][0] +
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                (
                    // Compõe a operação com a expressão partes[1].
                    partes[1]
                        // Seleciona este resultado quando a condição é verdadeira.
                        ? partes[1][0]
                        // Seleciona o resultado alternativo da condição.
                        : ""
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
            // Compõe a operação com a expressão ).toUpperCase().
            ).toUpperCase()
            // Seleciona o resultado alternativo da condição.
            : "?";

    // Define imagemAnterior com o valor ou expressão indicada.
    const imagemAnterior =
        // Compõe a operação com a expressão avatar.querySelector("img");.
        avatar.querySelector("img");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (imagemAnterior) {
        // Compõe a operação com a expressão imagemAnterior.remove();.
        imagemAnterior.remove();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Consulta ou atualiza a visibilidade do elemento.
    iniciais.hidden = false;

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!foto) return;

    // Define imagem com o valor ou expressão indicada.
    const imagem = new Image();

    // Compõe a operação com a expressão imagem.alt =.
    imagem.alt =
        // Compõe a operação com a expressão `Foto de ${nomeCompleto || "perfil"}`;.
        `Foto de ${nomeCompleto || "perfil"}`;

    // Define o endereço da imagem do perfil.
    imagem.src =
        // Compõe a operação com a expressão urlUpload(foto);.
        urlUpload(foto);

    // Define a função executada nesta operação.
    imagem.onload = () => {
        // Consulta ou atualiza a visibilidade do elemento.
        iniciais.hidden = true;
        // Insere o elemento de imagem no avatar.
        avatar.appendChild(imagem);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// SEÇÕES DO PERFIL
// ==========================================================
// Controla as seções exibidas conforme o tipo de conta e a presença de endereço.
function aplicarSecoes(
    // Usa o valor de tipo na expressão em andamento.
    tipo,
    // Usa o valor de temEndereco na expressão em andamento.
    temEndereco
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define secaoEmpresa com o valor ou expressão indicada.
    const secaoEmpresa =
        // Compõe a operação com a expressão $("secaoEmpresa");.
        $("secaoEmpresa");

    // Define secaoAdmin com o valor ou expressão indicada.
    const secaoAdmin =
        // Compõe a operação com a expressão $("secaoAdmin");.
        $("secaoAdmin");

    // Define secaoEndereco com o valor ou expressão indicada.
    const secaoEndereco =
        // Compõe a operação com a expressão $("secaoEndereco");.
        $("secaoEndereco");

    // Define tituloPessoal com o valor ou expressão indicada.
    const tituloPessoal =
        // Compõe a operação com a expressão $("tituloPessoal");.
        $("tituloPessoal");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (secaoEmpresa) {
        // Consulta ou atualiza a visibilidade do elemento.
        secaoEmpresa.hidden =
            // Compõe a operação com a expressão tipo !== "empresa";.
            tipo !== "empresa";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (secaoAdmin) {
        // Consulta ou atualiza a visibilidade do elemento.
        secaoAdmin.hidden =
            // Compõe a operação com a expressão tipo !== "admin";.
            tipo !== "admin";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (secaoEndereco) {
        // Consulta ou atualiza a visibilidade do elemento.
        secaoEndereco.hidden =
            // Compõe a operação com a expressão !temEndereco;.
            !temEndereco;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (tituloPessoal) {
        // Atualiza o texto exibido pelo elemento.
        tituloPessoal.textContent =
            // Compõe a operação com a expressão tipo === "empresa".
            tipo === "empresa"
                // Seleciona este resultado quando a condição é verdadeira.
                ? "Dados do responsável"
                // Seleciona o resultado alternativo da condição.
                : "Dados pessoais";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Preenche os dados empresariais e a situação da verificação da empresa.
function preencherEmpresa(usuario) {
    // Compõe a operação com a expressão setValor(.
    setValor(
        // Fornece o texto literal usado nesta operação.
        "cnpj",
        // Compõe a operação com a expressão formatarCNPJ(.
        formatarCNPJ(
            // Compõe a operação com a expressão usuario.cnpj.
            usuario.cnpj
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Compõe a operação com a expressão setValor(.
    setValor(
        // Fornece o texto literal usado nesta operação.
        "nomeEmpresa",
        // Compõe a operação com a expressão usuario.nome_empresa.
        usuario.nome_empresa
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Compõe a operação com a expressão setValor(.
    setValor(
        // Fornece o texto literal usado nesta operação.
        "razaoSocial",
        // Compõe a operação com a expressão usuario.razao_social.
        usuario.razao_social
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Compõe a operação com a expressão setValor(.
    setValor(
        // Fornece o texto literal usado nesta operação.
        "inscricaoEstadual",
        // Compõe a operação com a expressão usuario.inscricao_estadual.
        usuario.inscricao_estadual
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Compõe a operação com a expressão setValor(.
    setValor(
        // Fornece o texto literal usado nesta operação.
        "site",
        // Compõe a operação com a expressão usuario.site.
        usuario.site
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Define status com o valor ou expressão indicada.
    const status =
        // Compõe a operação com a expressão String(.
        String(
            // Compõe a operação com a expressão usuario.status_verificacao ||.
            usuario.status_verificacao ||
            // Fornece o texto literal usado nesta operação.
            ""
        // Compõe a operação com a expressão ).toLowerCase();.
        ).toLowerCase();

    // Define configuracao com o valor ou expressão indicada.
    const configuracao =
        // Compõe a operação com a expressão ROTULOS_VERIFICACAO[.
        ROTULOS_VERIFICACAO[
            // Usa o valor de status na expressão em andamento.
            status
        // Compõe a operação com a expressão ] || ["—", ""];.
        ] || ["—", ""];

    // Compõe a operação com a expressão const [.
    const [
        // Usa o valor de rotulo na expressão em andamento.
        rotulo,
        // Usa o valor de nota na expressão em andamento.
        nota
    // Compõe a operação com a expressão ] = configuracao;.
    ] = configuracao;

    // Define badge com o valor ou expressão indicada.
    const badge =
        // Compõe a operação com a expressão $("badgeVerificacao");.
        $("badgeVerificacao");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (badge) {
        // Compõe a operação com a expressão badge.className =.
        badge.className =
            // Linha 1 do modelo. Compõe o texto dinâmico com `badge badge--${.
            // Linha 2 do modelo. Compõe o texto dinâmico com ROTULOS_VERIFICACAO[.
            // Linha 3 do modelo. Compõe o texto dinâmico com status.
            // Linha 4 do modelo. Compõe o texto dinâmico com ].
            // Linha 5 do modelo. Compõe o texto dinâmico com ? status.
            // Linha 6 do modelo. Compõe o texto dinâmico com : "neutro".
            // Linha 7 do modelo. Compõe o texto dinâmico com }`;.
            `badge badge--${
                ROTULOS_VERIFICACAO[
                    status
                ]
                    ? status
                    : "neutro"
            }`;

        // Atualiza o texto exibido pelo elemento.
        badge.textContent =
            // Usa o valor de rotulo na expressão em andamento.
            rotulo;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define notaVerificacao com o valor ou expressão indicada.
    const notaVerificacao =
        // Compõe a operação com a expressão $("notaVerificacao");.
        $("notaVerificacao");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (notaVerificacao) {
        // Atualiza o texto exibido pelo elemento.
        notaVerificacao.textContent =
            // Usa o valor de nota na expressão em andamento.
            nota;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define recusada com o valor ou expressão indicada.
    const recusada =
        // Compõe a operação com a expressão status === "recusada" &&.
        status === "recusada" &&
        // Compõe a operação com a expressão Boolean(.
        Boolean(
            // Compõe a operação com a expressão usuario.motivo_recusa.
            usuario.motivo_recusa
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Define grupoMotivo com o valor ou expressão indicada.
    const grupoMotivo =
        // Compõe a operação com a expressão $("grupoMotivo");.
        $("grupoMotivo");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (grupoMotivo) {
        // Consulta ou atualiza a visibilidade do elemento.
        grupoMotivo.hidden =
            // Compõe a operação com a expressão !recusada;.
            !recusada;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão setValor(.
    setValor(
        // Fornece o texto literal usado nesta operação.
        "motivoRecusa",
        // Usa o valor de recusada na expressão em andamento.
        recusada
            // Seleciona este resultado quando a condição é verdadeira.
            ? usuario.motivo_recusa
            // Seleciona o resultado alternativo da condição.
            : ""
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Preenche o CEP formatado e os demais campos do endereço.
function preencherEndereco(
    // Usa o valor de endereco na expressão em andamento.
    endereco
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Compõe a operação com a expressão setValor(.
    setValor(
        // Fornece o texto literal usado nesta operação.
        "cep",
        // Compõe a operação com a expressão formatarCEP(.
        formatarCEP(
            // Compõe a operação com a expressão endereco.cep.
            endereco.cep
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    [
        // Fornece o texto literal usado nesta operação.
        "estado",
        // Fornece o texto literal usado nesta operação.
        "cidade",
        // Fornece o texto literal usado nesta operação.
        "bairro",
        // Fornece o texto literal usado nesta operação.
        "rua",
        // Fornece o texto literal usado nesta operação.
        "numero",
        // Fornece o texto literal usado nesta operação.
        "complemento"
    // Executa a função indicada para cada item da coleção.
    ].forEach((campo) => {
        // Compõe a operação com a expressão setValor(.
        setValor(
            // Usa o valor de campo na expressão em andamento.
            campo,
            // Compõe a operação com a expressão endereco[campo].
            endereco[campo]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Distribui os dados do perfil, configura o avatar e aplica as máscaras iniciais.
function preencherPerfil(usuario) {
    // Define tipo com o valor ou expressão indicada.
    const tipo =
        // Compõe a operação com a expressão tipoNormalizado(.
        tipoNormalizado(
            // Compõe a operação com a expressão usuario.tipo.
            usuario.tipo
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Define nomeCompleto com o valor ou expressão indicada.
    const nomeCompleto =
        // Linha 1 do modelo. Compõe o texto dinâmico com `${usuario.nome || ""} ${.
        // Linha 2 do modelo. Compõe o texto dinâmico com usuario.sobrenome || "".
        // Linha 3 do modelo. Compõe o texto dinâmico com }`.trim();.
        `${usuario.nome || ""} ${
            usuario.sobrenome || ""
        }`.trim();

    // Define enderecoValido com o valor ou expressão indicada.
    const enderecoValido =
        // Compõe a operação com a expressão usuario.endereco &&.
        usuario.endereco &&
        // Compõe a operação com a expressão Object.values(.
        Object.values(
            // Compõe a operação com a expressão usuario.endereco.
            usuario.endereco
        // Compõe a operação com a expressão ).some(Boolean);.
        ).some(Boolean);

    // Define endereco com o valor ou expressão indicada.
    const endereco =
        // Usa o valor de enderecoValido na expressão em andamento.
        enderecoValido
            // Seleciona este resultado quando a condição é verdadeira.
            ? usuario.endereco
            // Seleciona o resultado alternativo da condição.
            : null;

    // Define badge com o valor ou expressão indicada.
    const badge =
        // Compõe a operação com a expressão $("badgeTipoConta");.
        $("badgeTipoConta");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (badge) {
        // Compõe a operação com a expressão badge.className =.
        badge.className =
            // Linha 1 do modelo. Compõe o texto dinâmico com `badge badge--${.
            // Linha 2 do modelo. Compõe o texto dinâmico com ROTULOS_TIPO[tipo].
            // Linha 3 do modelo. Compõe o texto dinâmico com ? tipo.
            // Linha 4 do modelo. Compõe o texto dinâmico com : "individual".
            // Linha 5 do modelo. Compõe o texto dinâmico com }`;.
            `badge badge--${
                ROTULOS_TIPO[tipo]
                    ? tipo
                    : "individual"
            }`;

        // Atualiza o texto exibido pelo elemento.
        badge.textContent =
            // Compõe a operação com a expressão ROTULOS_TIPO[tipo] ||.
            ROTULOS_TIPO[tipo] ||
            // Fornece o texto literal usado nesta operação.
            "Conta Individual";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define heroSub com o valor ou expressão indicada.
    const heroSub =
        // Compõe a operação com a expressão $("heroSub");.
        $("heroSub");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (heroSub) {
        // Atualiza o texto exibido pelo elemento.
        heroSub.textContent =
            // Compõe a operação com a expressão SUBTITULO_POR_TIPO[.
            SUBTITULO_POR_TIPO[
                // Usa o valor de tipo na expressão em andamento.
                tipo
            // Compõe a operação com a expressão ] ||.
            ] ||
            // Usa o valor de SUBTITULO_POR_TIPO na expressão em andamento.
            SUBTITULO_POR_TIPO
                // Continua a expressão com o método ou propriedade indicado.
                .individual;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define tituloHero com o valor ou expressão indicada.
    const tituloHero =
        // Compõe a operação com a expressão tipo === "empresa" &&.
        tipo === "empresa" &&
        // Compõe a operação com a expressão usuario.nome_empresa.
        usuario.nome_empresa
            // Seleciona este resultado quando a condição é verdadeira.
            ? usuario.nome_empresa
            // Seleciona o resultado alternativo da condição.
            : nomeCompleto;

    // Define heroNome com o valor ou expressão indicada.
    const heroNome =
        // Compõe a operação com a expressão $("heroNome");.
        $("heroNome");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (heroNome) {
        // Atualiza o texto exibido pelo elemento.
        heroNome.textContent =
            // Compõe a operação com a expressão tituloHero ||.
            tituloHero ||
            // Fornece o texto literal usado nesta operação.
            "Meu perfil";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão montarAvatar(.
    montarAvatar(
        // Compõe a operação com a expressão usuario.fotoUrl ||.
        usuario.fotoUrl ||
        // Compõe a operação com a expressão usuario.foto_perfil ||.
        usuario.foto_perfil ||
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        (
            // Compõe a operação com a expressão tipo === "empresa".
            tipo === "empresa"
                // Seleciona este resultado quando a condição é verdadeira.
                ? usuario.logo_empresa
                // Seleciona o resultado alternativo da condição.
                : ""
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ),
        // Usa o valor de tituloHero na expressão em andamento.
        tituloHero
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Compõe a operação com a expressão dadosReais.email =.
    dadosReais.email =
        // Compõe a operação com a expressão usuario.email || "";.
        usuario.email || "";

    // Compõe a operação com a expressão dadosReais.cpf =.
    dadosReais.cpf =
        // Compõe a operação com a expressão formatarCPF(.
        formatarCPF(
            // Compõe a operação com a expressão usuario.cpf.
            usuario.cpf
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Compõe a operação com a expressão setValor(.
    setValor(
        // Fornece o texto literal usado nesta operação.
        "nome",
        // Compõe a operação com a expressão usuario.nome.
        usuario.nome
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Compõe a operação com a expressão setValor(.
    setValor(
        // Fornece o texto literal usado nesta operação.
        "sobrenome",
        // Compõe a operação com a expressão usuario.sobrenome.
        usuario.sobrenome
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Compõe a operação com a expressão setValor(.
    setValor(
        // Fornece o texto literal usado nesta operação.
        "telefone",
        // Compõe a operação com a expressão formatarTelefone(.
        formatarTelefone(
            // Compõe a operação com a expressão usuario.telefone.
            usuario.telefone
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Usa o valor de document na expressão em andamento.
    document
        // Continua a expressão com o método ou propriedade indicado.
        .querySelectorAll(
            // Fornece o texto literal usado nesta operação.
            ".btn-revelar"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
        // Executa a função indicada para cada item da coleção.
        .forEach((botao) => {
            // Compõe a operação com a expressão ocultar(botao);.
            ocultar(botao);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

    // Compõe a operação com a expressão aplicarSecoes(.
    aplicarSecoes(
        // Usa o valor de tipo na expressão em andamento.
        tipo,
        // Compõe a operação com a expressão Boolean(endereco).
        Boolean(endereco)
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (tipo === "empresa") {
        // Compõe a operação com a expressão preencherEmpresa(.
        preencherEmpresa(
            // Usa o valor de usuario na expressão em andamento.
            usuario
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (tipo === "admin") {
        // Compõe a operação com a expressão setValor(.
        setValor(
            // Fornece o texto literal usado nesta operação.
            "adminStatus",

            // Compõe a operação com a expressão usuario.status.
            usuario.status
                // Seleciona este resultado quando a condição é verdadeira.
                ? (
                    // Compõe a operação com a expressão usuario.status.
                    usuario.status
                        // Continua a expressão com o método ou propriedade indicado.
                        .charAt(0)
                        // Continua a expressão com o método ou propriedade indicado.
                        .toUpperCase() +
                    // Compõe a operação com a expressão usuario.status.
                    usuario.status
                        // Continua a expressão com o método ou propriedade indicado.
                        .slice(1)
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
                // Seleciona o resultado alternativo da condição.
                : ""
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão setValor(.
        setValor(
            // Fornece o texto literal usado nesta operação.
            "adminUltimoLogin",
            // Compõe a operação com a expressão formatarData(.
            formatarData(
                // Compõe a operação com a expressão usuario.ultimo_login.
                usuario.ultimo_login
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (endereco) {
        // Compõe a operação com a expressão preencherEndereco(.
        preencherEndereco(
            // Usa o valor de endereco na expressão em andamento.
            endereco
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// CARREGAR PERFIL
// ==========================================================
// Consulta o perfil atualizado e usa os dados salvos no navegador quando ocorre uma falha.
async function carregarPerfil() {
    // Define formulario com o valor ou expressão indicada.
    const formulario =
        // Compõe a operação com a expressão $("formPerfil");.
        $("formPerfil");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (formulario) {
        // Adiciona a classe CSS para ativar o estado visual indicado.
        formulario.classList.add(
            // Fornece o texto literal usado nesta operação.
            "carregando"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define avisoErro com o valor ou expressão indicada.
    const avisoErro =
        // Compõe a operação com a expressão $("avisoErro");.
        $("avisoErro");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (avisoErro) {
        // Consulta ou atualiza a visibilidade do elemento.
        avisoErro.hidden = true;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Define resposta com o valor ou expressão indicada.
        const resposta =
            // Aguarda a conclusão da operação assíncrona indicada.
            await fetchAutenticado(
                // Fornece o texto literal usado nesta operação.
                "/api/perfil/meu-perfil"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define dados com o valor ou expressão indicada.
        const dados =
            // Aguarda a conclusão da operação assíncrona indicada.
            await resposta
                // Continua a expressão com o método ou propriedade indicado.
                .json()
                // Trata a falha ocorrida durante a operação anterior.
                .catch(() => ({}));

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão !resposta.ok ||.
            !resposta.ok ||
            // Compõe a operação com a expressão !dados.sucesso ||.
            !dados.sucesso ||
            // Compõe a operação com a expressão !dados.usuario.
            !dados.usuario
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Lança o erro indicado para o tratamento de falhas.
            throw new Error(
                // Compõe a operação com a expressão dados.mensagem ||.
                dados.mensagem ||
                // Compõe a operação com a expressão dados.erro ||.
                dados.erro ||
                // Fornece o texto literal usado nesta operação.
                "Não foi possível carregar as informações atualizadas do servidor."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão const {.
        const {
            // Usa o valor de senha na expressão em andamento.
            senha,
            // Continua a expressão com o método ou propriedade indicado.
            ...usuario
        // Compõe a operação com a expressão } = dados.usuario;.
        } = dados.usuario;

        // Compõe a operação com a expressão Object.assign(.
        Object.assign(
            // Compõe a operação com a expressão sessao.dados,.
            sessao.dados,
            // Usa o valor de usuario na expressão em andamento.
            usuario
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Remove o campo de senha do objeto mantido na sessão.
        delete sessao.dados.senha;

        // Grava os dados na chave indicada do armazenamento.
        sessao.storage.setItem(
            // Compõe a operação com a expressão sessao.chave,.
            sessao.chave,
            // Converte os dados do perfil para o texto JSON salvo na sessão.
            JSON.stringify(
                // Compõe a operação com a expressão sessao.dados.
                sessao.dados
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão configurarBotaoVoltar(.
        configurarBotaoVoltar(
            // Compõe a operação com a expressão usuario.tipo.
            usuario.tipo
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão preencherPerfil(usuario);.
        preencherPerfil(usuario);
    // Trata a falha ocorrida durante a operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error(
            // Fornece o texto literal usado nesta operação.
            "Erro ao carregar perfil:",
            // Usa o valor de erro na expressão em andamento.
            erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define avisoErroTexto com o valor ou expressão indicada.
        const avisoErroTexto =
            // Compõe a operação com a expressão $("avisoErroTexto");.
            $("avisoErroTexto");

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (avisoErroTexto) {
            // Atualiza o texto exibido pelo elemento.
            avisoErroTexto.textContent =
                // Compõe a operação com a expressão `${erro.message} Mostrando os dados salvos neste navegador.`;.
                `${erro.message} Mostrando os dados salvos neste navegador.`;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (avisoErro) {
            // Consulta ou atualiza a visibilidade do elemento.
            avisoErro.hidden = false;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão const {.
        const {
            // Usa o valor de senha na expressão em andamento.
            senha,
            // Continua a expressão com o método ou propriedade indicado.
            ...cache
        // Compõe a operação com a expressão } = sessao.dados;.
        } = sessao.dados;

        // Compõe a operação com a expressão preencherPerfil(cache);.
        preencherPerfil(cache);
    // Executa a finalização após sucesso ou falha.
    } finally {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (formulario) {
            // Remove a classe CSS associada ao estado visual indicado.
            formulario.classList.remove(
                // Fornece o texto literal usado nesta operação.
                "carregando"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// BOTÕES VER E OCULTAR
// ==========================================================
// Atualiza o texto, a classe e o estado acessível do botão de revelar.
function marcarBotao(
    // Usa o valor de botao na expressão em andamento.
    botao,
    // Usa o valor de visivel na expressão em andamento.
    visivel
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!botao) return;

    // Compõe a operação com a expressão botao.dataset.visivel =.
    botao.dataset.visivel =
        // Compõe a operação com a expressão visivel ? "1" : "0";.
        visivel ? "1" : "0";

    // Atualiza o texto exibido pelo elemento.
    botao.textContent =
        // Usa o valor de visivel na expressão em andamento.
        visivel
            // Seleciona este resultado quando a condição é verdadeira.
            ? "Ocultar"
            // Seleciona o resultado alternativo da condição.
            : "Ver";

    // Ativa ou desativa a classe CSS conforme a condição indicada.
    botao.classList.toggle(
        // Fornece o texto literal usado nesta operação.
        "ativo",
        // Usa o valor de visivel na expressão em andamento.
        visivel
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Define o atributo indicado no elemento.
    botao.setAttribute(
        // Fornece o texto literal usado nesta operação.
        "aria-pressed",
        // Compõe a operação com a expressão String(visivel).
        String(visivel)
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Cancela o temporizador do campo e restaura sua apresentação mascarada.
function ocultar(botao) {
    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!botao) return;

    // Define alvo com o valor ou expressão indicada.
    const alvo =
        // Compõe a operação com a expressão botao.dataset.alvo;.
        botao.dataset.alvo;

    // Define input com o valor ou expressão indicada.
    const input = $(alvo);

    // Cancela o temporizador que controla a ocultação deste campo.
    clearTimeout(
        // Compõe a operação com a expressão timers[alvo].
        timers[alvo]
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (input) {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (alvo === "email") {
            // Compõe a operação com a expressão input.value =.
            input.value =
                // Compõe a operação com a expressão dadosReais.email.
                dadosReais.email
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? gerarMascaraEmail(
                        // Compõe a operação com a expressão dadosReais.email.
                        dadosReais.email
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                    // Seleciona o resultado alternativo da condição.
                    : "";
        // Testa uma condição alternativa quando a anterior não foi atendida.
        } else if (
            // Compõe a operação com a expressão alvo === "cpf".
            alvo === "cpf"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão input.value =.
            input.value =
                // Compõe a operação com a expressão dadosReais.cpf.
                dadosReais.cpf
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? MASCARA_CPF
                    // Seleciona o resultado alternativo da condição.
                    : "";
        // Testa uma condição alternativa quando a anterior não foi atendida.
        } else if (
            // Compõe a operação com a expressão alvo ===.
            alvo ===
            // Fornece o texto literal usado nesta operação.
            "senhaAtualPerfil"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão input.value =.
            input.value =
                // Usa o valor de MASCARA_SENHA na expressão em andamento.
                MASCARA_SENHA;

            // Compõe a operação com a expressão input.type =.
            input.type =
                // Fornece o texto literal usado nesta operação.
                "password";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão marcarBotao(.
    marcarBotao(
        // Usa o valor de botao na expressão em andamento.
        botao,
        // Usa o valor de false na expressão em andamento.
        false
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Exibe o dado escolhido temporariamente ou abre a confirmação de senha.
function revelar(botao) {
    // Define alvo com o valor ou expressão indicada.
    const alvo =
        // Compõe a operação com a expressão botao.dataset.alvo;.
        botao.dataset.alvo;

    // Define input com o valor ou expressão indicada.
    const input = $(alvo);

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!input) return;

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão botao.dataset.visivel ===.
        botao.dataset.visivel ===
        // Fornece o texto literal usado nesta operação.
        "1"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Compõe a operação com a expressão ocultar(botao);.
        ocultar(botao);
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão alvo ===.
        alvo ===
        // Fornece o texto literal usado nesta operação.
        "senhaAtualPerfil"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Executa abrirModalSenha para atualizar esta etapa do perfil.
        abrirModalSenha();
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão !dadosReais[alvo].
        !dadosReais[alvo]
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão input.value =.
    input.value =
        // Compõe a operação com a expressão dadosReais[alvo];.
        dadosReais[alvo];

    // Compõe a operação com a expressão marcarBotao(.
    marcarBotao(
        // Usa o valor de botao na expressão em andamento.
        botao,
        // Usa o valor de true na expressão em andamento.
        true
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Cancela o temporizador que controla a ocultação deste campo.
    clearTimeout(
        // Compõe a operação com a expressão timers[alvo].
        timers[alvo]
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Compõe a operação com a expressão timers[alvo] =.
    timers[alvo] =
        // Agenda a função após o intervalo indicado em milissegundos.
        setTimeout(
            // Define a função executada nesta operação.
            () => {
                // Compõe a operação com a expressão ocultar(botao);.
                ocultar(botao);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Usa o valor de AUTO_OCULTAR_MS na expressão em andamento.
            AUTO_OCULTAR_MS
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Registra os cliques dos botões que alternam a exibição dos dados.
function configurarBotoesRevelar() {
    // Usa o valor de document na expressão em andamento.
    document
        // Continua a expressão com o método ou propriedade indicado.
        .querySelectorAll(
            // Fornece o texto literal usado nesta operação.
            ".btn-revelar"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
        // Executa a função indicada para cada item da coleção.
        .forEach((botao) => {
            // Registra a função que responderá ao evento informado.
            botao.addEventListener(
                // Fornece o texto literal usado nesta operação.
                "click",
                // Define a função executada nesta operação.
                () => {
                    // Compõe a operação com a expressão revelar(botao);.
                    revelar(botao);
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// MODAL DE SENHA
// ==========================================================
// Atualiza o aviso de erro e a aparência do campo no modal.
function mostrarErroSenha(
    // Usa o valor de mensagem na expressão em andamento.
    mensagem
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define erro com o valor ou expressão indicada.
    const erro =
        // Compõe a operação com a expressão $("erroSenha");.
        $("erroSenha");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (erro) {
        // Atualiza o texto exibido pelo elemento.
        erro.textContent =
            // Compõe a operação com a expressão mensagem || "";.
            mensagem || "";

        // Consulta ou atualiza a visibilidade do elemento.
        erro.hidden =
            // Compõe a operação com a expressão !mensagem;.
            !mensagem;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define campoModal com o valor ou expressão indicada.
    const campoModal =
        // Compõe a operação com a expressão document.querySelector(.
        document.querySelector(
            // Fornece o texto literal usado nesta operação.
            ".campo-modal"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (campoModal) {
        // Ativa ou desativa a classe CSS conforme a condição indicada.
        campoModal.classList.toggle(
            // Fornece o texto literal usado nesta operação.
            "invalido",
            // Compõe a operação com a expressão Boolean(mensagem).
            Boolean(mensagem)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Limpa os controles, abre a confirmação de senha e guarda o foco anterior.
function abrirModalSenha() {
    // Compõe a operação com a expressão focoAnterior =.
    focoAnterior =
        // Compõe a operação com a expressão document.activeElement;.
        document.activeElement;

    // Define input com o valor ou expressão indicada.
    const input =
        // Compõe a operação com a expressão $("senhaDigitadaModal");.
        $("senhaDigitadaModal");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!input) return;

    // Compõe a operação com a expressão input.value = "";.
    input.value = "";
    // Compõe a operação com a expressão input.type = "password";.
    input.type = "password";

    // Define botaoVer com o valor ou expressão indicada.
    const botaoVer =
        // Compõe a operação com a expressão $("btnVerSenhaModal");.
        $("btnVerSenhaModal");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (botaoVer) {
        // Atualiza o texto exibido pelo elemento.
        botaoVer.textContent =
            // Fornece o texto literal usado nesta operação.
            "Ver";

        // Define o atributo indicado no elemento.
        botaoVer.setAttribute(
            // Fornece o texto literal usado nesta operação.
            "aria-pressed",
            // Fornece o texto literal usado nesta operação.
            "false"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão mostrarErroSenha("");.
    mostrarErroSenha("");

    // Define modal com o valor ou expressão indicada.
    const modal =
        // Compõe a operação com a expressão $("modalSenha");.
        $("modalSenha");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (modal) {
        // Consulta ou atualiza a visibilidade do elemento.
        modal.hidden = false;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Move ou restaura o foco de teclado para o elemento indicado.
    input.focus();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Fecha o modal, limpa o campo de senha e restaura o foco anterior.
function fecharModalSenha() {
    // Define modal com o valor ou expressão indicada.
    const modal =
        // Compõe a operação com a expressão $("modalSenha");.
        $("modalSenha");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (modal) {
        // Consulta ou atualiza a visibilidade do elemento.
        modal.hidden = true;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define input com o valor ou expressão indicada.
    const input =
        // Compõe a operação com a expressão $("senhaDigitadaModal");.
        $("senhaDigitadaModal");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (input) {
        // Compõe a operação com a expressão input.value = "";.
        input.value = "";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão focoAnterior &&.
        focoAnterior &&
        // Compõe a operação com a expressão typeof focoAnterior.focus ===.
        typeof focoAnterior.focus ===
            // Fornece o texto literal usado nesta operação.
            "function"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Move ou restaura o foco de teclado para o elemento indicado.
        focoAnterior.focus();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Alterna a visibilidade da senha digitada e atualiza o botão.
function toggleSenhaModal() {
    // Define input com o valor ou expressão indicada.
    const input =
        // Compõe a operação com a expressão $("senhaDigitadaModal");.
        $("senhaDigitadaModal");

    // Define botao com o valor ou expressão indicada.
    const botao =
        // Compõe a operação com a expressão $("btnVerSenhaModal");.
        $("btnVerSenhaModal");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!input || !botao) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define mostrar com o valor ou expressão indicada.
    const mostrar =
        // Compõe a operação com a expressão input.type === "password";.
        input.type === "password";

    // Compõe a operação com a expressão input.type =.
    input.type =
        // Usa o valor de mostrar na expressão em andamento.
        mostrar
            // Seleciona este resultado quando a condição é verdadeira.
            ? "text"
            // Seleciona o resultado alternativo da condição.
            : "password";

    // Atualiza o texto exibido pelo elemento.
    botao.textContent =
        // Usa o valor de mostrar na expressão em andamento.
        mostrar
            // Seleciona este resultado quando a condição é verdadeira.
            ? "Ocultar"
            // Seleciona o resultado alternativo da condição.
            : "Ver";

    // Define o atributo indicado no elemento.
    botao.setAttribute(
        // Fornece o texto literal usado nesta operação.
        "aria-pressed",
        // Compõe a operação com a expressão String(mostrar).
        String(mostrar)
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Verifica a senha digitada na API e a exibe temporariamente após a confirmação.
async function confirmarSenhaModal() {
    // Define input com o valor ou expressão indicada.
    const input =
        // Compõe a operação com a expressão $("senhaDigitadaModal");.
        $("senhaDigitadaModal");

    // Define botao com o valor ou expressão indicada.
    const botao =
        // Compõe a operação com a expressão $("btnConfirmarModal");.
        $("btnConfirmarModal");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!input || !botao) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define senhaDigitada com o valor ou expressão indicada.
    const senhaDigitada =
        // Compõe a operação com a expressão input.value;.
        input.value;

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!senhaDigitada) {
        // Compõe a operação com a expressão mostrarErroSenha(.
        mostrarErroSenha(
            // Fornece o texto literal usado nesta operação.
            "Por favor, digite sua senha atual."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Move ou restaura o foco de teclado para o elemento indicado.
        input.focus();
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!getToken()) {
        // Compõe a operação com a expressão toast(.
        toast(
            // Fornece o texto literal usado nesta operação.
            "Sessão expirada. Faça login novamente.",
            // Fornece o texto literal usado nesta operação.
            "erro"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Executa encerrarSessao para atualizar esta etapa do perfil.
        encerrarSessao();
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define se o botão pode receber interação.
    botao.disabled = true;
    // Atualiza o texto exibido pelo elemento.
    botao.textContent =
        // Fornece o texto literal usado nesta operação.
        "Verificando...";

    // Compõe a operação com a expressão mostrarErroSenha("");.
    mostrarErroSenha("");

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Define resposta com o valor ou expressão indicada.
        const resposta =
            // Aguarda a conclusão da operação assíncrona indicada.
            await fetchAutenticado(
                // Fornece o texto literal usado nesta operação.
                "/api/usuarios/verificar-senha",
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {
                    // Define a propriedade method com o valor indicado.
                    method: "POST",

                    // Converte os dados do perfil para o texto JSON salvo na sessão.
                    body: JSON.stringify({
                        // Define a propriedade senha com o valor indicado.
                        senha:
                            // Usa o valor de senhaDigitada na expressão em andamento.
                            senhaDigitada
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    })
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define resultado com o valor ou expressão indicada.
        const resultado =
            // Aguarda a conclusão da operação assíncrona indicada.
            await resposta
                // Continua a expressão com o método ou propriedade indicado.
                .json()
                // Trata a falha ocorrida durante a operação anterior.
                .catch(() => ({}));

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão resposta.ok &&.
            resposta.ok &&
            // Compõe a operação com a expressão resultado.sucesso.
            resultado.sucesso
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Define campo com o valor ou expressão indicada.
            const campo =
                // Compõe a operação com a expressão $("senhaAtualPerfil");.
                $("senhaAtualPerfil");

            // Define botaoSenha com o valor ou expressão indicada.
            const botaoSenha =
                // Compõe a operação com a expressão document.querySelector(.
                document.querySelector(
                    // Fornece o texto literal usado nesta operação.
                    '[data-alvo="senhaAtualPerfil"]'
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (campo) {
                // Compõe a operação com a expressão campo.value =.
                campo.value =
                    // Usa o valor de senhaDigitada na expressão em andamento.
                    senhaDigitada;

                // Compõe a operação com a expressão campo.type =.
                campo.type =
                    // Fornece o texto literal usado nesta operação.
                    "text";
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (botaoSenha) {
                // Compõe a operação com a expressão marcarBotao(.
                marcarBotao(
                    // Usa o valor de botaoSenha na expressão em andamento.
                    botaoSenha,
                    // Usa o valor de true na expressão em andamento.
                    true
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Cancela o temporizador que controla a ocultação deste campo.
                clearTimeout(
                    // Usa o valor de timers na expressão em andamento.
                    timers
                        // Continua a expressão com o método ou propriedade indicado.
                        .senhaAtualPerfil
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Usa o valor de timers na expressão em andamento.
                timers
                    // Continua a expressão com o método ou propriedade indicado.
                    .senhaAtualPerfil =
                    // Agenda a função após o intervalo indicado em milissegundos.
                    setTimeout(
                        // Define a função executada nesta operação.
                        () => {
                            // Compõe a operação com a expressão ocultar(.
                            ocultar(
                                // Usa o valor de botaoSenha na expressão em andamento.
                                botaoSenha
                            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                            );
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        },

                        // Usa o valor de AUTO_OCULTAR_MS na expressão em andamento.
                        AUTO_OCULTAR_MS
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Executa fecharModalSenha para atualizar esta etapa do perfil.
            fecharModalSenha();
        // Executa o caminho alternativo da condição anterior.
        } else {
            // Compõe a operação com a expressão mostrarErroSenha(.
            mostrarErroSenha(
                // Compõe a operação com a expressão resultado.erro ||.
                resultado.erro ||
                // Compõe a operação com a expressão resultado.mensagem ||.
                resultado.mensagem ||
                // Fornece o texto literal usado nesta operação.
                "Senha incorreta."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão input.value = "";.
            input.value = "";
            // Move ou restaura o foco de teclado para o elemento indicado.
            input.focus();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Trata a falha ocorrida durante a operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error(
            // Fornece o texto literal usado nesta operação.
            "Erro ao validar senha:",
            // Usa o valor de erro na expressão em andamento.
            erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão mostrarErroSenha(.
        mostrarErroSenha(
            // Fornece o texto literal usado nesta operação.
            "Erro de conexão ao tentar validar a senha."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Executa a finalização após sucesso ou falha.
    } finally {
        // Define se o botão pode receber interação.
        botao.disabled = false;
        // Atualiza o texto exibido pelo elemento.
        botao.textContent =
            // Fornece o texto literal usado nesta operação.
            "Confirmar";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Registra os botões, os cliques externos e os atalhos do modal de senha.
function configurarModal() {
    // Define modal com o valor ou expressão indicada.
    const modal =
        // Compõe a operação com a expressão $("modalSenha");.
        $("modalSenha");

    // Define btnCancelar com o valor ou expressão indicada.
    const btnCancelar =
        // Compõe a operação com a expressão $("btnCancelarModal");.
        $("btnCancelarModal");

    // Define btnConfirmar com o valor ou expressão indicada.
    const btnConfirmar =
        // Compõe a operação com a expressão $("btnConfirmarModal");.
        $("btnConfirmarModal");

    // Define btnVer com o valor ou expressão indicada.
    const btnVer =
        // Compõe a operação com a expressão $("btnVerSenhaModal");.
        $("btnVerSenhaModal");

    // Define input com o valor ou expressão indicada.
    const input =
        // Compõe a operação com a expressão $("senhaDigitadaModal");.
        $("senhaDigitadaModal");

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (btnCancelar) {
        // Registra a função que responderá ao evento informado.
        btnCancelar.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "click",
            // Usa o valor de fecharModalSenha na expressão em andamento.
            fecharModalSenha
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (btnConfirmar) {
        // Registra a função que responderá ao evento informado.
        btnConfirmar.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "click",
            // Usa o valor de confirmarSenhaModal na expressão em andamento.
            confirmarSenhaModal
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (btnVer) {
        // Registra a função que responderá ao evento informado.
        btnVer.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "click",
            // Usa o valor de toggleSenhaModal na expressão em andamento.
            toggleSenhaModal
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (modal) {
        // Registra a função que responderá ao evento informado.
        modal.addEventListener(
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
                    // Executa fecharModalSenha para atualizar esta etapa do perfil.
                    fecharModalSenha();
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (input) {
        // Registra a função que responderá ao evento informado.
        input.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "input",
            // Define a função executada nesta operação.
            () => {
                // Compõe a operação com a expressão mostrarErroSenha("");.
                mostrarErroSenha("");
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Registra a função que responderá ao evento informado.
    document.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "keydown",
        // Define a função executada nesta operação.
        (evento) => {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão !modal ||.
                !modal ||
                // Consulta ou atualiza a visibilidade do elemento.
                modal.hidden
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão evento.key === "Escape".
                evento.key === "Escape"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Executa fecharModalSenha para atualizar esta etapa do perfil.
                fecharModalSenha();
            // Testa uma condição alternativa quando a anterior não foi atendida.
            } else if (
                // Compõe a operação com a expressão evento.key === "Enter" &&.
                evento.key === "Enter" &&
                // Compõe a operação com a expressão document.activeElement ===.
                document.activeElement ===
                    // Usa o valor de input na expressão em andamento.
                    input
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Impede a ação padrão do navegador para este evento.
                evento.preventDefault();
                // Executa confirmarSenhaModal para atualizar esta etapa do perfil.
                confirmarSenhaModal();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// INICIALIZAÇÃO
// ==========================================================
// Registra a função que responderá ao evento informado.
document.addEventListener(
    // Fornece o texto literal usado nesta operação.
    "DOMContentLoaded",
    // Define a função executada nesta operação.
    async () => {
        // Compõe a operação com a expressão sessao = obterSessao();.
        sessao = obterSessao();

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão !sessao ||.
            !sessao ||
            // Compõe a operação com a expressão !getToken().
            !getToken()
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Executa encerrarSessao para atualizar esta etapa do perfil.
            encerrarSessao();
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão configurarBotaoVoltar(.
        configurarBotaoVoltar(
            // Compõe a operação com a expressão sessao.dados.tipo.
            sessao.dados.tipo
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define formulario com o valor ou expressão indicada.
        const formulario =
            // Compõe a operação com a expressão $("formPerfil");.
            $("formPerfil");

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (formulario) {
            // Registra a função que responderá ao evento informado.
            formulario.addEventListener(
                // Fornece o texto literal usado nesta operação.
                "submit",
                // Define a função executada nesta operação.
                (evento) => {
                    // Impede a ação padrão do navegador para este evento.
                    evento.preventDefault();
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define tentarNovamente com o valor ou expressão indicada.
        const tentarNovamente =
            // Compõe a operação com a expressão $("btnTentarNovamente");.
            $("btnTentarNovamente");

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (tentarNovamente) {
            // Usa o valor de tentarNovamente na expressão em andamento.
            tentarNovamente
                // Registra a função que responderá ao evento informado.
                .addEventListener(
                    // Fornece o texto literal usado nesta operação.
                    "click",
                    // Usa o valor de carregarPerfil na expressão em andamento.
                    carregarPerfil
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Executa configurarBotoesRevelar para atualizar esta etapa do perfil.
        configurarBotoesRevelar();
        // Executa configurarModal para atualizar esta etapa do perfil.
        configurarModal();

        // Aguarda a conclusão da operação assíncrona indicada.
        await carregarPerfil();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);