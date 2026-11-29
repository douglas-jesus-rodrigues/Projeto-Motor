// Ativa o modo estrito do JavaScript.
"use strict";

// ==========================================================
// ESTADO E CONFIGURAÇÕES
// ==========================================================
// Define CHAVES_SESSAO com a expressão indicada.
const CHAVES_SESSAO = ["usuario", "usuario_logado"];

// Define IMAGEM_PADRAO com a expressão indicada.
const IMAGEM_PADRAO =
    // Fornece o texto literal utilizado nesta operação.
    "https://images.unsplash.com/photo-1553440569-bcc63803a83d?auto=format&fit=crop&w=800&q=80";

// Define nomesCombustivel com a expressão indicada.
const nomesCombustivel = {
    // Define o valor da propriedade 1.
    1: "Gasolina",
    // Define o valor da propriedade 2.
    2: "Etanol",
    // Define o valor da propriedade 3.
    3: "Flex",
    // Define o valor da propriedade 4.
    4: "Diesel",
    // Define o valor da propriedade 5.
    5: "Elétrico",
    // Define o valor da propriedade 6.
    6: "Híbrido"
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// Define nomesCambio com a expressão indicada.
const nomesCambio = {
    // Define o valor da propriedade 1.
    1: "Manual",
    // Define o valor da propriedade 2.
    2: "Automático",
    // Define o valor da propriedade 3.
    3: "Semi-automático"
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// Define COMBUSTIVEIS com a expressão indicada.
const COMBUSTIVEIS = {
    // Define o valor da propriedade gasolina.
    gasolina: {
        // Define o valor da propriedade rotulo.
        rotulo: "Gasolina",
        // Define o valor da propriedade grupo.
        grupo: "liquido",
        // Define o valor da propriedade tipo.
        tipo: "Combustível líquido",
        // Define o valor da propriedade icones.
        icones: ["folha"],
        // Define o valor da propriedade descricao.
        descricao:
            // Fornece o texto literal utilizado nesta operação.
            "Combustível derivado do petróleo que oferece boa resposta de desempenho e autonomia."
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    },

    // Define o valor da propriedade etanol.
    etanol: {
        // Define o valor da propriedade rotulo.
        rotulo: "Etanol",
        // Define o valor da propriedade grupo.
        grupo: "liquido",
        // Define o valor da propriedade tipo.
        tipo: "Combustível líquido",
        // Define o valor da propriedade icones.
        icones: ["folha"],
        // Define o valor da propriedade descricao.
        descricao:
            // Fornece o texto literal utilizado nesta operação.
            "Biocombustível renovável produzido principalmente a partir da cana-de-açúcar."
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    },

    // Define o valor da propriedade flex.
    flex: {
        // Define o valor da propriedade rotulo.
        rotulo: "Flex",
        // Define o valor da propriedade grupo.
        grupo: "liquido",
        // Define o valor da propriedade tipo.
        tipo: "Combustível líquido",
        // Define o valor da propriedade icones.
        icones: ["folha"],
        // Define o valor da propriedade descricao.
        descricao:
            // Fornece o texto literal utilizado nesta operação.
            "Motor capaz de funcionar com gasolina, etanol ou uma mistura dos dois."
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    },

    // Define o valor da propriedade diesel.
    diesel: {
        // Define o valor da propriedade rotulo.
        rotulo: "Diesel",
        // Define o valor da propriedade grupo.
        grupo: "liquido",
        // Define o valor da propriedade tipo.
        tipo: "Combustível líquido",
        // Define o valor da propriedade icones.
        icones: ["folha"],
        // Define o valor da propriedade descricao.
        descricao:
            // Fornece o texto literal utilizado nesta operação.
            "Combustível utilizado em motores com maior torque e eficiência em longas distâncias."
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    },

    // Define o valor da propriedade eletrico.
    eletrico: {
        // Define o valor da propriedade rotulo.
        rotulo: "Elétrico",
        // Define o valor da propriedade grupo.
        grupo: "eletrico",
        // Define o valor da propriedade tipo.
        tipo: "Energia elétrica",
        // Define o valor da propriedade icones.
        icones: ["raio"],
        // Define o valor da propriedade descricao.
        descricao:
            // Fornece o texto literal utilizado nesta operação.
            "Veículo movido exclusivamente por energia elétrica armazenada em baterias."
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    },

    // Define o valor da propriedade hibrido.
    hibrido: {
        // Define o valor da propriedade rotulo.
        rotulo: "Híbrido",
        // Define o valor da propriedade grupo.
        grupo: "hibrido",
        // Define o valor da propriedade tipo.
        tipo: "Combustível e energia elétrica",
        // Define o valor da propriedade icones.
        icones: ["raio", "folha"],
        // Define o valor da propriedade descricao.
        descricao:
            // Fornece o texto literal utilizado nesta operação.
            "Combina um motor tradicional com um motor elétrico para melhorar a eficiência."
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// Define ICONES com a expressão indicada.
const ICONES = {
    // Define o valor da propriedade raio.
    raio: "fa-bolt",
    // Define o valor da propriedade folha.
    folha: "fa-leaf"
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// Inicializa veiculoAtual com a expressão indicada.
let veiculoAtual = null;
// Inicializa veiculoIdAtual com a expressão indicada.
let veiculoIdAtual = null;
// Inicializa enviandoProposta com a expressão indicada.
let enviandoProposta = false;
// Inicializa temporizadorToast com a expressão indicada.
let temporizadorToast = null;

// ==========================================================
// FUNÇÕES AUXILIARES
// ==========================================================
// Atualiza o texto de um elemento quando ele existe na página.
function definirTexto(id, texto) {
    // Define elemento com a expressão indicada.
    const elemento = document.getElementById(id);

    // Testa a condição indicada para decidir se executa este bloco.
    if (elemento) {
        // Lê ou atualiza o texto do elemento indicado.
        elemento.textContent = texto ?? "";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Lê o JSON da resposta e usa um objeto vazio se a conversão falhar.
async function lerRespostaJson(resposta) {
    // Inicia o trecho cujas falhas serão tratadas no catch.
    try {
        // Retorna o resultado indicado e encerra esta execução da função.
        return await resposta.json();
    // Trata uma falha lançada durante a operação anterior.
    } catch {
        // Retorna o resultado indicado e encerra esta execução da função.
        return {};
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Exibe uma mensagem temporária e renova o prazo para ocultá-la.
function mostrarToast(mensagem) {
    // Define toast com a expressão indicada.
    const toast = document.getElementById("toast");

    // Testa a condição indicada para decidir se executa este bloco.
    if (!toast) {
        // Compõe a operação com a expressão console.log(mensagem);.
        console.log(mensagem);
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Lê ou atualiza o texto do elemento indicado.
    toast.textContent = String(mensagem || "");
    // Consulta ou define se o elemento deve ficar oculto.
    toast.hidden = false;

    // Cancela o temporizador anterior para evitar sua execução.
    clearTimeout(temporizadorToast);

    // Agenda a execução da função após o intervalo indicado em milissegundos.
    temporizadorToast = setTimeout(() => {
        // Consulta ou define se o elemento deve ficar oculto.
        toast.hidden = true;
    // Compõe a operação com a expressão }, 3500);.
    }, 3500);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Aceita um nome textual preenchido que não contenha apenas números.
function nomeValido(valor) {
    // Testa a condição indicada para decidir se executa este bloco.
    if (typeof valor !== "string") {
        // Retorna o resultado indicado e encerra esta execução da função.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define texto com a expressão indicada.
    const texto = valor.trim();

    // Testa a condição indicada para decidir se executa este bloco.
    if (!texto || /^\d+$/.test(texto)) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return texto;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Remove acentos e converte o texto para minúsculas para facilitar comparações.
function normalizarTexto(valor) {
    // Retorna o resultado indicado e encerra esta execução da função.
    return String(valor ?? "")
        // Continua a expressão acessando normalize("NFD").
        .normalize("NFD")
        // Substitui as partes do texto que correspondem ao padrão.
        .replace(/[\u0300-\u036f]/g, "")
        // Continua a expressão acessando toLowerCase().
        .toLowerCase();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Formata um número finito como preço em reais.
function formatarPreco(valor) {
    // Define numero com a expressão indicada.
    const numero = Number(valor);

    // Testa a condição indicada para decidir se executa este bloco.
    if (!Number.isFinite(numero)) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return "R$ --";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return numero.toLocaleString("pt-BR", {
        // Define o valor da propriedade style.
        style: "currency",
        // Define o valor da propriedade currency.
        currency: "BRL"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Converte os caminhos de fotos recebidos para endereços utilizáveis na página.
function normalizarUrlImagem(valor) {
    // Testa a condição indicada para decidir se executa este bloco.
    if (typeof valor !== "string") {
        // Retorna o resultado indicado e encerra esta execução da função.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Inicializa caminho com a expressão indicada.
    let caminho = valor.trim();

    // Testa a condição indicada para decidir se executa este bloco.
    if (
        // Compõe a operação com a expressão !caminho ||.
        !caminho ||
        // Verifica se o texto ou lista contém o valor informado.
        ["null", "undefined", "false", "0"].includes(
            // Compõe a operação com a expressão caminho.toLowerCase().
            caminho.toLowerCase()
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Testa a condição indicada para decidir se executa este bloco.
    if (
        // Compõe a operação com a expressão /^(data:image\/|blob:|https?:\/\/|\/\/)/i.test(.
        /^(data:image\/|blob:|https?:\/\/|\/\/)/i.test(
            // Usa o valor de caminho na expressão em andamento.
            caminho
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return caminho;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão caminho = caminho.
    caminho = caminho
        // Substitui as partes do texto que correspondem ao padrão.
        .replace(/\\/g, "/")
        // Substitui as partes do texto que correspondem ao padrão.
        .replace(/^\.\//, "");

    // Testa a condição indicada para decidir se executa este bloco.
    if (caminho.startsWith("/")) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return caminho;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Testa a condição indicada para decidir se executa este bloco.
    if (caminho.startsWith("uploads/")) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return `/${caminho}`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return `/uploads/${encodeURIComponent(caminho)}`;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// SESSÃO E AUTENTICAÇÃO
// ==========================================================
// Procura e interpreta os dados do usuário nas chaves de sessão conhecidas.
function lerUsuario() {
    // Percorre os itens da coleção indicada.
    for (const chave of CHAVES_SESSAO) {
        // Define valor com a expressão indicada.
        const valor =
            // Lê o conteúdo da chave indicada no armazenamento do navegador.
            localStorage.getItem(chave) ||
            // Lê o conteúdo da chave indicada no armazenamento do navegador.
            sessionStorage.getItem(chave);

        // Testa a condição indicada para decidir se executa este bloco.
        if (
            // Compõe a operação com a expressão !valor ||.
            !valor ||
            // Compõe a operação com a expressão valor === "undefined" ||.
            valor === "undefined" ||
            // Compõe a operação com a expressão valor === "null".
            valor === "null"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Passa para o próximo item da repetição.
            continue;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia o trecho cujas falhas serão tratadas no catch.
        try {
            // Define usuario com a expressão indicada.
            const usuario = JSON.parse(valor);

            // Testa a condição indicada para decidir se executa este bloco.
            if (
                // Compõe a operação com a expressão usuario &&.
                usuario &&
                // Compõe a operação com a expressão typeof usuario === "object".
                typeof usuario === "object"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Retorna o resultado indicado e encerra esta execução da função.
                return usuario;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Trata uma falha lançada durante a operação anterior.
        } catch {
            // Continua procurando outra chave.
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return null;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Busca o token nos armazenamentos local e de sessão.
function obterToken() {
    // Retorna o resultado indicado e encerra esta execução da função.
    return (
        // Lê o conteúdo da chave indicada no armazenamento do navegador.
        localStorage.getItem("token") ||
        // Lê o conteúdo da chave indicada no armazenamento do navegador.
        sessionStorage.getItem("token")
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Confere se há um identificador de usuário e um token salvos.
function usuarioEstaLogado() {
    // Define usuario com a expressão indicada.
    const usuario = lerUsuario();
    // Define token com a expressão indicada.
    const token = obterToken();

    // Retorna o resultado indicado e encerra esta execução da função.
    return Boolean(usuario?.id && token);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Escolhe o endereço do painel conforme o tipo ou cargo da conta.
function obterRotaPainel(usuario) {
    // Testa a condição indicada para decidir se executa este bloco.
    if (!usuario) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return "/pages/login.html";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Testa a condição indicada para decidir se executa este bloco.
    if (usuario.tipo === "empresa") {
        // Retorna o resultado indicado e encerra esta execução da função.
        return "/pages/painel-empresa.html";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Testa a condição indicada para decidir se executa este bloco.
    if (
        // Verifica se o texto ou lista contém o valor informado.
        ["admin", "super_admin"].includes(
            // Compõe a operação com a expressão usuario.tipo.
            usuario.tipo
        // Compõe a operação com a expressão ) ||.
        ) ||
        // Compõe a operação com a expressão usuario.cargo === "admin".
        usuario.cargo === "admin"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return "/pages/painel-admin.html";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return "/pages/painel-cliente.html";
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Cria um erro marcado para o tratamento de sessão expirada.
function criarErroSessao() {
    // Define erro com a expressão indicada.
    const erro = new Error(
        // Fornece o texto literal utilizado nesta operação.
        "Sua sessão expirou. Entre novamente."
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Compõe a operação com a expressão erro.sessaoExpirada = true;.
    erro.sessaoExpirada = true;

    // Retorna o resultado indicado e encerra esta execução da função.
    return erro;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// COMBUSTÍVEL E CÂMBIO
// ==========================================================
// Consulta uma lista da API e atualiza os nomes associados aos identificadores.
async function carregarListaAuxiliar(url, destino) {
    // Inicia o trecho cujas falhas serão tratadas no catch.
    try {
        // Define resposta com a expressão indicada.
        const resposta = await fetch(url);

        // Testa a condição indicada para decidir se executa este bloco.
        if (!resposta.ok) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define lista com a expressão indicada.
        const lista = await resposta.json();

        // Testa a condição indicada para decidir se executa este bloco.
        if (!Array.isArray(lista)) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Executa a função indicada para cada item da lista.
        lista.forEach((item) => {
            // Testa a condição indicada para decidir se executa este bloco.
            if (
                // Compõe a operação com a expressão item &&.
                item &&
                // Compõe a operação com a expressão item.id != null &&.
                item.id != null &&
                // Compõe a operação com a expressão item.nome.
                item.nome
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Compõe a operação com a expressão destino[item.id] =.
                destino[item.id] =
                    // Compõe a operação com a expressão String(item.nome);.
                    String(item.nome);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Trata uma falha lançada durante a operação anterior.
    } catch {
        // Mantém os valores padrões.
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Carrega as listas de combustíveis e câmbios em paralelo.
function carregarListasAuxiliares() {
    // Retorna o resultado indicado e encerra esta execução da função.
    return Promise.all([
        // Compõe a operação com a expressão carregarListaAuxiliar(.
        carregarListaAuxiliar(
            // Fornece o texto literal utilizado nesta operação.
            "/api/combustiveis",
            // Usa o valor de nomesCombustivel na expressão em andamento.
            nomesCombustivel
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ),

        // Compõe a operação com a expressão carregarListaAuxiliar(.
        carregarListaAuxiliar(
            // Fornece o texto literal utilizado nesta operação.
            "/api/cambios",
            // Usa o valor de nomesCambio na expressão em andamento.
            nomesCambio
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ]);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Identifica a categoria do combustível pelo nome recebido do banco.
function infoCombustivel(nomeBanco) {
    // Define nome com a expressão indicada.
    const nome = normalizarTexto(nomeBanco);

    // Testa a condição indicada para decidir se executa este bloco.
    if (nome.includes("hibrid")) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return COMBUSTIVEIS.hibrido;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Testa a condição indicada para decidir se executa este bloco.
    if (nome.includes("eletric")) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return COMBUSTIVEIS.eletrico;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Testa a condição indicada para decidir se executa este bloco.
    if (
        // Verifica se o texto ou lista contém o valor informado.
        nome.includes("flex") ||
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        (
            // Verifica se o texto ou lista contém o valor informado.
            nome.includes("gasolina") &&
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            (
                // Verifica se o texto ou lista contém o valor informado.
                nome.includes("etanol") ||
                // Verifica se o texto ou lista contém o valor informado.
                nome.includes("alcool")
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return COMBUSTIVEIS.flex;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Testa a condição indicada para decidir se executa este bloco.
    if (nome.includes("gasolina")) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return COMBUSTIVEIS.gasolina;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Testa a condição indicada para decidir se executa este bloco.
    if (
        // Verifica se o texto ou lista contém o valor informado.
        nome.includes("etanol") ||
        // Verifica se o texto ou lista contém o valor informado.
        nome.includes("alcool")
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return COMBUSTIVEIS.etanol;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Testa a condição indicada para decidir se executa este bloco.
    if (nome.includes("diesel")) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return COMBUSTIVEIS.diesel;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return null;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Cria os ícones do combustível e substitui os ícones anteriores do elemento.
function aplicarIcones(id, icones) {
    // Define elemento com a expressão indicada.
    const elemento = document.getElementById(id);

    // Testa a condição indicada para decidir se executa este bloco.
    if (!elemento) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define lista com a expressão indicada.
    const lista =
        // Confere se o valor recebido é uma lista.
        Array.isArray(icones) &&
        // Compõe a operação com a expressão icones.length > 0.
        icones.length > 0
            // Seleciona este resultado quando a condição é verdadeira.
            ? icones
            // Seleciona o resultado alternativo da condição.
            : ["bomba"];

    // Define elementos com a expressão indicada.
    const elementos = lista.map((nome) => {
        // Define icone com a expressão indicada.
        const icone =
            // Cria um elemento HTML do tipo informado.
            document.createElement("i");

        // Compõe a operação com a expressão icone.setAttribute(.
        icone.setAttribute(
            // Fornece o texto literal utilizado nesta operação.
            "aria-hidden",
            // Fornece o texto literal utilizado nesta operação.
            "true"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Testa a condição indicada para decidir se executa este bloco.
        if (nome === "bomba") {
            // Compõe a operação com a expressão icone.className =.
            icone.className =
                // Fornece o texto literal utilizado nesta operação.
                "fa-solid fa-gas-pump";
        // Executa o ramo alternativo da condição anterior.
        } else {
            // Compõe a operação com a expressão icone.className =.
            icone.className =
                // Compõe a operação com a expressão `fa-solid ${ICONES[nome]} ic-${nome}`;.
                `fa-solid ${ICONES[nome]} ic-${nome}`;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna o resultado indicado e encerra esta execução da função.
        return icone;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Compõe a operação com a expressão elemento.replaceChildren(...elementos);.
    elemento.replaceChildren(...elementos);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Preenche os ícones e a explicação do combustível do veículo.
function mostrarTipoCombustivel(nomeBanco) {
    // Define info com a expressão indicada.
    const info = infoCombustivel(nomeBanco);
    // Define icones com a expressão indicada.
    const icones = info?.icones || null;

    // Compõe a operação com a expressão aplicarIcones(.
    aplicarIcones(
        // Fornece o texto literal utilizado nesta operação.
        "chipCombIcones",
        // Usa o valor de icones na expressão em andamento.
        icones
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Compõe a operação com a expressão aplicarIcones(.
    aplicarIcones(
        // Fornece o texto literal utilizado nesta operação.
        "specCombIcones",
        // Usa o valor de icones na expressão em andamento.
        icones
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Define caixa com a expressão indicada.
    const caixa =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "combustivelInfo"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Testa a condição indicada para decidir se executa este bloco.
    if (!caixa) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Testa a condição indicada para decidir se executa este bloco.
    if (!info) {
        // Consulta ou define se o elemento deve ficar oculto.
        caixa.hidden = true;
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão aplicarIcones(.
    aplicarIcones(
        // Fornece o texto literal utilizado nesta operação.
        "combustivelInfoIcones",
        // Compõe a operação com a expressão info.icones.
        info.icones
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Compõe a operação com a expressão definirTexto(.
    definirTexto(
        // Fornece o texto literal utilizado nesta operação.
        "combustivelInfoNome",
        // Usa o valor de nomeBanco na expressão em andamento.
        nomeBanco
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Compõe a operação com a expressão definirTexto(.
    definirTexto(
        // Fornece o texto literal utilizado nesta operação.
        "combustivelInfoTipo",
        // Compõe a operação com a expressão info.tipo.
        info.tipo
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Compõe a operação com a expressão definirTexto(.
    definirTexto(
        // Fornece o texto literal utilizado nesta operação.
        "combustivelInfoTexto",
        // Compõe a operação com a expressão info.descricao.
        info.descricao
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Compõe a operação com a expressão caixa.className =.
    caixa.className =
        // Compõe a operação com a expressão `combustivel-info combustivel-info--${info.grupo}`;.
        `combustivel-info combustivel-info--${info.grupo}`;

    // Consulta ou define se o elemento deve ficar oculto.
    caixa.hidden = false;

    // Define chip com a expressão indicada.
    const chip =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "chipCombustivel"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Testa a condição indicada para decidir se executa este bloco.
    if (chip) {
        // Compõe a operação com a expressão chip.title =.
        chip.title =
            // Compõe a operação com a expressão `${info.rotulo}: ${info.tipo}`;.
            `${info.rotulo}: ${info.tipo}`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// INICIALIZAÇÃO
// ==========================================================
// Registra a função que responderá ao evento indicado.
document.addEventListener(
    // Fornece o texto literal utilizado nesta operação.
    "DOMContentLoaded",
    // Define a função executada nesta operação.
    async () => {
        // Registra a função que responderá ao evento indicado.
        window.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "pageshow",
            // Define a função executada nesta operação.
            (evento) => {
                // Testa a condição indicada para decidir se executa este bloco.
                if (evento.persisted) {
                    // Compõe a operação com a expressão window.location.reload();.
                    window.location.reload();
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define parametros com a expressão indicada.
        const parametros =
            // Compõe a operação com a expressão new URLSearchParams(.
            new URLSearchParams(
                // Compõe a operação com a expressão window.location.search.
                window.location.search
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Compõe a operação com a expressão veiculoIdAtual =.
        veiculoIdAtual =
            // Compõe a operação com a expressão parametros.get("id");.
            parametros.get("id");

        // Testa a condição indicada para decidir se executa este bloco.
        if (!veiculoIdAtual) {
            // Compõe a operação com a expressão alert("Veículo não especificado!");.
            alert("Veículo não especificado!");

            // Define o endereço para o qual o navegador será redirecionado.
            window.location.href =
                // Fornece o texto literal utilizado nesta operação.
                "/pages/catalogo.html";

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão configurarModais();.
        configurarModais();

        // Aguarda a conclusão da chamada assíncrona indicada.
        await carregarDetalhesDoCarro(
            // Usa o valor de veiculoIdAtual na expressão em andamento.
            veiculoIdAtual
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão configurarBotaoFavorito(.
        configurarBotaoFavorito(
            // Usa o valor de veiculoIdAtual na expressão em andamento.
            veiculoIdAtual
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão registrarVisualizacaoUnica(.
        registrarVisualizacaoUnica(
            // Usa o valor de veiculoIdAtual na expressão em andamento.
            veiculoIdAtual
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================================
// CARREGAR DADOS DO VEÍCULO
// ==========================================================
// Consulta os dados do veículo e preenche as informações da página.
async function carregarDetalhesDoCarro(id) {
    // Define loadingEl com a expressão indicada.
    const loadingEl =
        // Localiza o elemento pelo identificador informado.
        document.getElementById("loading");

    // Define conteudoEl com a expressão indicada.
    const conteudoEl =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "conteudoVeiculo"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Inicia o trecho cujas falhas serão tratadas no catch.
    try {
        // Compõe a operação com a expressão const [resposta] =.
        const [resposta] =
            // Aguarda em conjunto as operações assíncronas da lista.
            await Promise.all([
                // Inicia uma requisição HTTP ao endereço indicado.
                fetch(
                    // Linha 1 do modelo. Compõe o conteúdo dinâmico com `/api/veiculos/${encodeURIComponent(.
                    // Linha 2 do modelo. Compõe o conteúdo dinâmico com id.
                    // Linha 3 do modelo. Compõe o conteúdo dinâmico com )}`.
                    `/api/veiculos/${encodeURIComponent(
                        id
                    )}`
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ),

                // Compõe a operação com a expressão carregarListasAuxiliares().
                carregarListasAuxiliares()
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ]);

        // Define dados com a expressão indicada.
        const dados =
            // Aguarda a conclusão da chamada assíncrona indicada.
            await lerRespostaJson(resposta);

        // Testa a condição indicada para decidir se executa este bloco.
        if (
            // Compõe a operação com a expressão !resposta.ok ||.
            !resposta.ok ||
            // Compõe a operação com a expressão !dados.sucesso ||.
            !dados.sucesso ||
            // Compõe a operação com a expressão !dados.veiculo.
            !dados.veiculo
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão alert("Veículo não encontrado.");.
            alert("Veículo não encontrado.");

            // Define o endereço para o qual o navegador será redirecionado.
            window.location.href =
                // Fornece o texto literal utilizado nesta operação.
                "/pages/catalogo.html";

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define veiculo com a expressão indicada.
        const veiculo = dados.veiculo;

        // Compõe a operação com a expressão veiculoAtual = veiculo;.
        veiculoAtual = veiculo;

        // Define marca com a expressão indicada.
        const marca =
            // Compõe a operação com a expressão veiculo.marca_nome ||.
            veiculo.marca_nome ||
            // Compõe a operação com a expressão veiculo.marca ||.
            veiculo.marca ||
            // Fornece o texto literal utilizado nesta operação.
            "Marca";

        // Define modelo com a expressão indicada.
        const modelo =
            // Compõe a operação com a expressão veiculo.modelo_nome ||.
            veiculo.modelo_nome ||
            // Compõe a operação com a expressão veiculo.modelo ||.
            veiculo.modelo ||
            // Fornece o texto literal utilizado nesta operação.
            "Modelo";

        // Define titulo com a expressão indicada.
        const titulo =
            // Compõe a operação com a expressão `${marca} ${modelo}`.
            `${marca} ${modelo}`
                // Substitui as partes do texto que correspondem ao padrão.
                .replace(/\s+/g, " ")
                // Remove espaços no início e no final do texto.
                .trim();

        // Define ano com a expressão indicada.
        const ano =
            // Compõe a operação com a expressão `${veiculo.ano_fabricacao || "--"} / ` +.
            `${veiculo.ano_fabricacao || "--"} / ` +
            // Compõe a operação com a expressão `${veiculo.ano_modelo || "--"}`;.
            `${veiculo.ano_modelo || "--"}`;

        // Define quilometragem com a expressão indicada.
        const quilometragem =
            // Compõe a operação com a expressão Number(veiculo.quilometragem) > 0.
            Number(veiculo.quilometragem) > 0
                // Linha 1 do modelo. Compõe o conteúdo dinâmico com ? `${Number(.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com veiculo.quilometragem.
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com ).toLocaleString("pt-BR")} km`.
                ? `${Number(
                    veiculo.quilometragem
                ).toLocaleString("pt-BR")} km`
                // Seleciona o resultado alternativo da condição.
                : "0 km";

        // Define combustivel com a expressão indicada.
        const combustivel =
            // Compõe a operação com a expressão nomeValido(.
            nomeValido(
                // Compõe a operação com a expressão veiculo.combustivel_nome.
                veiculo.combustivel_nome
            // Compõe a operação com a expressão ) ||.
            ) ||
            // Compõe a operação com a expressão nomeValido(.
            nomeValido(
                // Compõe a operação com a expressão veiculo.combustivel.
                veiculo.combustivel
            // Compõe a operação com a expressão ) ||.
            ) ||
            // Compõe a operação com a expressão nomesCombustivel[.
            nomesCombustivel[
                // Compõe a operação com a expressão veiculo.tipo_combustivel_id.
                veiculo.tipo_combustivel_id
            // Compõe a operação com a expressão ] ||.
            ] ||
            // Fornece o texto literal utilizado nesta operação.
            "Não informado";

        // Define cambio com a expressão indicada.
        const cambio =
            // Compõe a operação com a expressão nomeValido(.
            nomeValido(
                // Compõe a operação com a expressão veiculo.cambio_nome.
                veiculo.cambio_nome
            // Compõe a operação com a expressão ) ||.
            ) ||
            // Compõe a operação com a expressão nomeValido(.
            nomeValido(
                // Compõe a operação com a expressão veiculo.cambio.
                veiculo.cambio
            // Compõe a operação com a expressão ) ||.
            ) ||
            // Compõe a operação com a expressão nomeValido(.
            nomeValido(
                // Compõe a operação com a expressão veiculo.transmissao_nome.
                veiculo.transmissao_nome
            // Compõe a operação com a expressão ) ||.
            ) ||
            // Compõe a operação com a expressão nomesCambio[.
            nomesCambio[
                // Compõe a operação com a expressão veiculo.tipo_transmissao_id.
                veiculo.tipo_transmissao_id
            // Compõe a operação com a expressão ] ||.
            ] ||
            // Fornece o texto literal utilizado nesta operação.
            "Não informado";

        // Compõe a operação com a expressão document.title =.
        document.title =
            // Compõe a operação com a expressão `${titulo} - MotorFlex`;.
            `${titulo} - MotorFlex`;

        // Compõe a operação com a expressão definirTexto(.
        definirTexto(
            // Fornece o texto literal utilizado nesta operação.
            "breadcrumbAtual",
            // Usa o valor de titulo na expressão em andamento.
            titulo
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão definirTexto(.
        definirTexto(
            // Fornece o texto literal utilizado nesta operação.
            "marcaModeloBadge",
            // Compõe a operação com a expressão `${marca} / ${modelo}`.
            `${marca} / ${modelo}`
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão definirTexto(.
        definirTexto(
            // Fornece o texto literal utilizado nesta operação.
            "tituloVeiculo",
            // Usa o valor de titulo na expressão em andamento.
            titulo
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão definirTexto(.
        definirTexto(
            // Fornece o texto literal utilizado nesta operação.
            "versaoVeiculo",
            // Compõe a operação com a expressão veiculo.versao ||.
            veiculo.versao ||
            // Fornece o texto literal utilizado nesta operação.
            "Versão padrão"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão definirTexto(.
        definirTexto(
            // Fornece o texto literal utilizado nesta operação.
            "precoVeiculo",
            // Compõe a operação com a expressão formatarPreco(veiculo.preco).
            formatarPreco(veiculo.preco)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão definirTexto(.
        definirTexto(
            // Fornece o texto literal utilizado nesta operação.
            "specAno",
            // Usa o valor de ano na expressão em andamento.
            ano
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão definirTexto(.
        definirTexto(
            // Fornece o texto literal utilizado nesta operação.
            "specQuilometragem",
            // Usa o valor de quilometragem na expressão em andamento.
            quilometragem
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão definirTexto(.
        definirTexto(
            // Fornece o texto literal utilizado nesta operação.
            "specCombustivel",
            // Usa o valor de combustivel na expressão em andamento.
            combustivel
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão definirTexto(.
        definirTexto(
            // Fornece o texto literal utilizado nesta operação.
            "specCambio",
            // Usa o valor de cambio na expressão em andamento.
            cambio
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão definirTexto(.
        definirTexto(
            // Fornece o texto literal utilizado nesta operação.
            "specCor",
            // Compõe a operação com a expressão veiculo.cor ||.
            veiculo.cor ||
            // Fornece o texto literal utilizado nesta operação.
            "Não informada"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão definirTexto(.
        definirTexto(
            // Fornece o texto literal utilizado nesta operação.
            "specPortas",
            // Compõe a operação com a expressão veiculo.portas.
            veiculo.portas
                // Seleciona este resultado quando a condição é verdadeira.
                ? `${veiculo.portas} portas`
                // Seleciona o resultado alternativo da condição.
                : "Não informado"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão definirTexto(.
        definirTexto(
            // Fornece o texto literal utilizado nesta operação.
            "chipAno",
            // Compõe a operação com a expressão veiculo.ano_modelo ||.
            veiculo.ano_modelo ||
            // Compõe a operação com a expressão veiculo.ano_fabricacao ||.
            veiculo.ano_fabricacao ||
            // Fornece o texto literal utilizado nesta operação.
            "--"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão definirTexto(.
        definirTexto(
            // Fornece o texto literal utilizado nesta operação.
            "chipKm",
            // Usa o valor de quilometragem na expressão em andamento.
            quilometragem
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão definirTexto(.
        definirTexto(
            // Fornece o texto literal utilizado nesta operação.
            "chipComb",
            // Usa o valor de combustivel na expressão em andamento.
            combustivel
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão mostrarTipoCombustivel(.
        mostrarTipoCombustivel(
            // Usa o valor de combustivel na expressão em andamento.
            combustivel
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Testa a condição indicada para decidir se executa este bloco.
        if (
            // Compõe a operação com a expressão veiculo.descricao &&.
            veiculo.descricao &&
            // Remove espaços no início e no final do texto.
            String(veiculo.descricao).trim()
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão definirTexto(.
            definirTexto(
                // Fornece o texto literal utilizado nesta operação.
                "descricaoVeiculo",
                // Compõe a operação com a expressão veiculo.descricao.
                veiculo.descricao
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão montarGaleria(veiculo);.
        montarGaleria(veiculo);
        // Compõe a operação com a expressão renderizarCardContato(veiculo);.
        renderizarCardContato(veiculo);

        // Testa a condição indicada para decidir se executa este bloco.
        if (loadingEl) {
            // Compõe a operação com a expressão loadingEl.style.display =.
            loadingEl.style.display =
                // Fornece o texto literal utilizado nesta operação.
                "none";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Testa a condição indicada para decidir se executa este bloco.
        if (conteudoEl) {
            // Compõe a operação com a expressão conteudoEl.style.display =.
            conteudoEl.style.display =
                // Fornece o texto literal utilizado nesta operação.
                "block";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Trata uma falha lançada durante a operação anterior.
    } catch (erro) {
        // Compõe a operação com a expressão console.error(.
        console.error(
            // Fornece o texto literal utilizado nesta operação.
            "Erro ao carregar detalhes:",
            // Usa o valor de erro na expressão em andamento.
            erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Testa a condição indicada para decidir se executa este bloco.
        if (loadingEl) {
            // Linha 1 do modelo. Compõe o conteúdo dinâmico com loadingEl.innerHTML = `.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com <p style="color: #e50914;">.
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com Erro ao carregar os dados do veículo..
            // Linha 4 do modelo. Compõe o conteúdo dinâmico com </p>.
            // Linha 5 do modelo. Compõe o conteúdo dinâmico com `;.
            loadingEl.innerHTML = `
                <p style="color: #e50914;">
                    Erro ao carregar os dados do veículo.
                </p>
            `;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// GALERIA
// ==========================================================
// Prepara a foto principal e os botões das miniaturas disponíveis.
function montarGaleria(veiculo) {
    // Define fotoPrincipal com a expressão indicada.
    const fotoPrincipal =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "fotoPrincipal"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Define miniaturas com a expressão indicada.
    const miniaturas =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "miniaturas"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Testa a condição indicada para decidir se executa este bloco.
    if (!fotoPrincipal) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define principal com a expressão indicada.
    const principal =
        // Compõe a operação com a expressão normalizarUrlImagem(.
        normalizarUrlImagem(
            // Compõe a operação com a expressão veiculo.imagem.
            veiculo.imagem
        // Compõe a operação com a expressão ) ||.
        ) ||
        // Usa o valor de IMAGEM_PADRAO na expressão em andamento.
        IMAGEM_PADRAO;

    // Define listaBruta com a expressão indicada.
    const listaBruta =
        // Confere se o valor recebido é uma lista.
        Array.isArray(veiculo.fotos)
            // Seleciona este resultado quando a condição é verdadeira.
            ? veiculo.fotos
            // Seleciona o resultado alternativo da condição.
            : [];

    // Define fotos com a expressão indicada.
    const fotos = listaBruta
        // Transforma cada item usando a função indicada.
        .map((foto) => {
            // Testa a condição indicada para decidir se executa este bloco.
            if (typeof foto === "string") {
                // Retorna o resultado indicado e encerra esta execução da função.
                return foto;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Retorna o resultado indicado e encerra esta execução da função.
            return (
                // Compõe a operação com a expressão foto?.url ||.
                foto?.url ||
                // Compõe a operação com a expressão foto?.caminho ||.
                foto?.caminho ||
                // Compõe a operação com a expressão foto?.caminho_arquivo ||.
                foto?.caminho_arquivo ||
                // Compõe a operação com a expressão foto?.imagem.
                foto?.imagem
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        })
        // Transforma cada item usando a função indicada.
        .map(normalizarUrlImagem)
        // Mantém apenas os itens que satisfazem a condição informada.
        .filter(Boolean);

    // Testa a condição indicada para decidir se executa este bloco.
    if (!fotos.includes(principal)) {
        // Compõe a operação com a expressão fotos.unshift(principal);.
        fotos.unshift(principal);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define a função executada nesta operação.
    fotoPrincipal.onerror = () => {
        // Compõe a operação com a expressão fotoPrincipal.onerror = null;.
        fotoPrincipal.onerror = null;
        // Consulta ou define o endereço da imagem.
        fotoPrincipal.src =
            // Usa o valor de IMAGEM_PADRAO na expressão em andamento.
            IMAGEM_PADRAO;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };

    // Consulta ou define o endereço da imagem.
    fotoPrincipal.src = principal;

    // Compõe a operação com a expressão fotoPrincipal.alt =.
    fotoPrincipal.alt =
        // Linha 1 do modelo. Compõe o conteúdo dinâmico com `Foto de ${.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com veiculo.marca_nome ||.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com veiculo.marca ||.
        // Linha 4 do modelo. Compõe o conteúdo dinâmico com "".
        // Linha 5 do modelo. Compõe o conteúdo dinâmico com } ${.
        // Linha 6 do modelo. Compõe o conteúdo dinâmico com veiculo.modelo_nome ||.
        // Linha 7 do modelo. Compõe o conteúdo dinâmico com veiculo.modelo ||.
        // Linha 8 do modelo. Compõe o conteúdo dinâmico com "".
        // Linha 9 do modelo. Compõe o conteúdo dinâmico com }`.trim();.
        `Foto de ${
            veiculo.marca_nome ||
            veiculo.marca ||
            ""
        } ${
            veiculo.modelo_nome ||
            veiculo.modelo ||
            ""
        }`.trim();

    // Testa a condição indicada para decidir se executa este bloco.
    if (
        // Compõe a operação com a expressão !miniaturas ||.
        !miniaturas ||
        // Compõe a operação com a expressão fotos.length <= 1.
        fotos.length <= 1
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Testa a condição indicada para decidir se executa este bloco.
        if (miniaturas) {
            // Consulta ou define se o elemento deve ficar oculto.
            miniaturas.hidden = true;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Lê ou atualiza a marcação HTML do elemento indicado.
    miniaturas.innerHTML = "";

    // Executa a função indicada para cada item da lista.
    fotos.forEach((url, indice) => {
        // Define botao com a expressão indicada.
        const botao =
            // Cria um elemento HTML do tipo informado.
            document.createElement("button");

        // Define imagem com a expressão indicada.
        const imagem =
            // Cria um elemento HTML do tipo informado.
            document.createElement("img");

        // Compõe a operação com a expressão botao.type = "button";.
        botao.type = "button";

        // Compõe a operação com a expressão botao.className =.
        botao.className =
            // Compõe a operação com a expressão indice === 0.
            indice === 0
                // Seleciona este resultado quando a condição é verdadeira.
                ? "ativa"
                // Seleciona o resultado alternativo da condição.
                : "";

        // Compõe a operação com a expressão botao.setAttribute(.
        botao.setAttribute(
            // Fornece o texto literal utilizado nesta operação.
            "aria-label",
            // Compõe a operação com a expressão `Ver foto ${indice + 1}`.
            `Ver foto ${indice + 1}`
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Consulta ou define o endereço da imagem.
        imagem.src = url;
        // Compõe a operação com a expressão imagem.alt = "";.
        imagem.alt = "";

        // Define a função executada nesta operação.
        imagem.onerror = () => {
            // Compõe a operação com a expressão botao.remove();.
            botao.remove();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Compõe a operação com a expressão botao.appendChild(imagem);.
        botao.appendChild(imagem);

        // Registra a função que responderá ao evento indicado.
        botao.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "click",
            // Define a função executada nesta operação.
            () => {
                // Consulta ou define o endereço da imagem.
                fotoPrincipal.src = url;

                // Usa o valor de miniaturas na expressão em andamento.
                miniaturas
                    // Continua a expressão acessando querySelectorAll("button").
                    .querySelectorAll("button")
                    // Executa a função indicada para cada item da lista.
                    .forEach((item) => {
                        // Compõe a operação com a expressão item.classList.remove(.
                        item.classList.remove(
                            // Fornece o texto literal utilizado nesta operação.
                            "ativa"
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    });

                // Compõe a operação com a expressão botao.classList.add("ativa");.
                botao.classList.add("ativa");
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão miniaturas.appendChild(botao);.
        miniaturas.appendChild(botao);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Consulta ou define se o elemento deve ficar oculto.
    miniaturas.hidden = false;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// CARD DE CONTATO
// ==========================================================
// Monta o cartão de contato conforme a relação do usuário com o anúncio.
function renderizarCardContato(veiculo) {
    // Define card com a expressão indicada.
    const card =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "contatoCard"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Testa a condição indicada para decidir se executa este bloco.
    if (!card) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define usuario com a expressão indicada.
    const usuario = lerUsuario();

    // Define idDono com a expressão indicada.
    const idDono = Number(
        // Compõe a operação com a expressão veiculo.usuario_id ||.
        veiculo.usuario_id ||
        // Compõe a operação com a expressão veiculo.proprietario_id ||.
        veiculo.proprietario_id ||
        // Usa o valor de 0 na expressão em andamento.
        0
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Define idAtual com a expressão indicada.
    const idAtual =
        // Compõe a operação com a expressão usuario?.id.
        usuario?.id
            // Seleciona este resultado quando a condição é verdadeira.
            ? Number(usuario.id)
            // Seleciona o resultado alternativo da condição.
            : null;

    // Define ehDono com a expressão indicada.
    const ehDono =
        // Compõe a operação com a expressão Boolean(.
        Boolean(
            // Compõe a operação com a expressão idAtual &&.
            idAtual &&
            // Compõe a operação com a expressão idDono > 0 &&.
            idDono > 0 &&
            // Compõe a operação com a expressão idAtual === idDono.
            idAtual === idDono
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Testa a condição indicada para decidir se executa este bloco.
    if (ehDono) {
        // Define destino com a expressão indicada.
        const destino =
            // Compõe a operação com a expressão `${obterRotaPainel(usuario)}` +.
            `${obterRotaPainel(usuario)}` +
            // Linha 1 do modelo. Compõe o conteúdo dinâmico com `?editar=${encodeURIComponent(.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com veiculo.id ||.
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com veiculoIdAtual.
            // Linha 4 do modelo. Compõe o conteúdo dinâmico com )}`;.
            `?editar=${encodeURIComponent(
                veiculo.id ||
                veiculoIdAtual
            )}`;

        // Linha 1 do modelo. Compõe o conteúdo dinâmico com card.innerHTML = `.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com <span class="selo-dono">.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid fa-circle-check"></i>.
        // Linha 4 do modelo. Compõe o conteúdo dinâmico com Este anúncio é seu.
        // Linha 5 do modelo. Compõe o conteúdo dinâmico com </span>.
        // Linha 6 do modelo. Compõe o conteúdo dinâmico com .
        // Linha 7 do modelo. Compõe o conteúdo dinâmico com <h3>.
        // Linha 8 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid fa-sliders"></i>.
        // Linha 9 do modelo. Compõe o conteúdo dinâmico com Gestão do Anúncio.
        // Linha 10 do modelo. Compõe o conteúdo dinâmico com </h3>.
        // Linha 11 do modelo. Compõe o conteúdo dinâmico com .
        // Linha 12 do modelo. Compõe o conteúdo dinâmico com <p>.
        // Linha 13 do modelo. Compõe o conteúdo dinâmico com Você é o proprietário deste veículo..
        // Linha 14 do modelo. Compõe o conteúdo dinâmico com Clique abaixo para editar as informações,.
        // Linha 15 do modelo. Compõe o conteúdo dinâmico com fotos e preço no seu painel..
        // Linha 16 do modelo. Compõe o conteúdo dinâmico com </p>.
        // Linha 17 do modelo. Compõe o conteúdo dinâmico com .
        // Linha 18 do modelo. Compõe o conteúdo dinâmico com <a.
        // Linha 19 do modelo. Compõe o conteúdo dinâmico com href="${destino}".
        // Linha 20 do modelo. Compõe o conteúdo dinâmico com class="btn-proposta secundario".
        // Linha 21 do modelo. Compõe o conteúdo dinâmico com >.
        // Linha 22 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid fa-pen-to-square"></i>.
        // Linha 23 do modelo. Compõe o conteúdo dinâmico com Editar meu anúncio.
        // Linha 24 do modelo. Compõe o conteúdo dinâmico com </a>.
        // Linha 25 do modelo. Compõe o conteúdo dinâmico com `;.
        card.innerHTML = `
            <span class="selo-dono">
                <i class="fa-solid fa-circle-check"></i>
                Este anúncio é seu
            </span>

            <h3>
                <i class="fa-solid fa-sliders"></i>
                Gestão do Anúncio
            </h3>

            <p>
                Você é o proprietário deste veículo.
                Clique abaixo para editar as informações,
                fotos e preço no seu painel.
            </p>

            <a
                href="${destino}"
                class="btn-proposta secundario"
            >
                <i class="fa-solid fa-pen-to-square"></i>
                Editar meu anúncio
            </a>
        `;

        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Linha 1 do modelo. Compõe o conteúdo dinâmico com card.innerHTML = `.
    // Linha 2 do modelo. Compõe o conteúdo dinâmico com <h3>.
    // Linha 3 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid fa-headset"></i>.
    // Linha 4 do modelo. Compõe o conteúdo dinâmico com Interessado neste carro?.
    // Linha 5 do modelo. Compõe o conteúdo dinâmico com </h3>.
    // Linha 6 do modelo. Compõe o conteúdo dinâmico com .
    // Linha 7 do modelo. Compõe o conteúdo dinâmico com <p>.
    // Linha 8 do modelo. Compõe o conteúdo dinâmico com Envie uma mensagem diretamente ao anunciante..
    // Linha 9 do modelo. Compõe o conteúdo dinâmico com A mensagem será enviada para a conversa já existente..
    // Linha 10 do modelo. Compõe o conteúdo dinâmico com </p>.
    // Linha 11 do modelo. Compõe o conteúdo dinâmico com .
    // Linha 12 do modelo. Compõe o conteúdo dinâmico com <button.
    // Linha 13 do modelo. Compõe o conteúdo dinâmico com type="button".
    // Linha 14 do modelo. Compõe o conteúdo dinâmico com class="btn-proposta".
    // Linha 15 do modelo. Compõe o conteúdo dinâmico com id="btnAbrirProposta".
    // Linha 16 do modelo. Compõe o conteúdo dinâmico com >.
    // Linha 17 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid fa-paper-plane"></i>.
    // Linha 18 do modelo. Compõe o conteúdo dinâmico com Enviar mensagem.
    // Linha 19 do modelo. Compõe o conteúdo dinâmico com </button>.
    // Linha 20 do modelo. Compõe o conteúdo dinâmico com `;.
    card.innerHTML = `
        <h3>
            <i class="fa-solid fa-headset"></i>
            Interessado neste carro?
        </h3>

        <p>
            Envie uma mensagem diretamente ao anunciante.
            A mensagem será enviada para a conversa já existente.
        </p>

        <button
            type="button"
            class="btn-proposta"
            id="btnAbrirProposta"
        >
            <i class="fa-solid fa-paper-plane"></i>
            Enviar mensagem
        </button>
    `;

    // Usa o valor de document na expressão em andamento.
    document
        // Localiza o elemento pelo identificador informado.
        .getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "btnAbrirProposta"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "click",
            // Usa o valor de abrirFluxoProposta na expressão em andamento.
            abrirFluxoProposta
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// REGISTRAR VISUALIZAÇÃO
// ==========================================================
// Solicita à API o registro de uma visualização deste veículo.
async function registrarVisualizacaoUnica(
    // Usa o valor de veiculoId na expressão em andamento.
    veiculoId
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Inicia o trecho cujas falhas serão tratadas no catch.
    try {
        // Define usuario com a expressão indicada.
        const usuario = lerUsuario();
        // Define token com a expressão indicada.
        const token = obterToken();

        // Testa a condição indicada para decidir se executa este bloco.
        if (!usuario?.id || !token) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define resposta com a expressão indicada.
        const resposta = await fetch(
            // Linha 1 do modelo. Compõe o conteúdo dinâmico com `/api/veiculos/${encodeURIComponent(.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com veiculoId.
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com )}/visualizar`,.
            `/api/veiculos/${encodeURIComponent(
                veiculoId
            )}/visualizar`,
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define o valor da propriedade method.
                method: "POST",

                // Define o valor da propriedade headers.
                headers: {
                    // Define o valor da propriedade Authorization.
                    Authorization:
                        // Compõe a operação com a expressão `Bearer ${token}`.
                        `Bearer ${token}`
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Testa a condição indicada para decidir se executa este bloco.
        if (
            // Compõe a operação com a expressão !resposta.ok &&.
            !resposta.ok &&
            // Compõe a operação com a expressão resposta.status !== 401 &&.
            resposta.status !== 401 &&
            // Compõe a operação com a expressão resposta.status !== 403.
            resposta.status !== 403
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão console.warn(.
            console.warn(
                // Fornece o texto literal utilizado nesta operação.
                "Não foi possível registrar a visualização."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Trata uma falha lançada durante a operação anterior.
    } catch (erro) {
        // Compõe a operação com a expressão console.error(.
        console.error(
            // Fornece o texto literal utilizado nesta operação.
            "Erro ao registrar visualização:",
            // Usa o valor de erro na expressão em andamento.
            erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// FAVORITOS
// ==========================================================
// Lê a lista de identificadores de veículos favoritos do navegador.
function lerFavoritos() {
    // Inicia o trecho cujas falhas serão tratadas no catch.
    try {
        // Define lista com a expressão indicada.
        const lista = JSON.parse(
            // Lê o conteúdo da chave indicada no armazenamento do navegador.
            localStorage.getItem(
                // Fornece o texto literal utilizado nesta operação.
                "favoritos_veiculos"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Retorna o resultado indicado e encerra esta execução da função.
        return Array.isArray(lista)
            // Transforma cada item usando a função indicada.
            ? lista.map(Number)
            // Seleciona o resultado alternativo da condição.
            : [];
    // Trata uma falha lançada durante a operação anterior.
    } catch {
        // Retorna o resultado indicado e encerra esta execução da função.
        return [];
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Prepara o estado e o evento do botão de favoritos.
function configurarBotaoFavorito(
    // Usa o valor de veiculoId na expressão em andamento.
    veiculoId
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define botao com a expressão indicada.
    const botao =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "btnFavoritarDetalhe"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Define icone com a expressão indicada.
    const icone =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "iconeFavorito"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Testa a condição indicada para decidir se executa este bloco.
    if (!botao || !icone) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define idNumerico com a expressão indicada.
    const idNumerico =
        // Compõe a operação com a expressão Number(veiculoId);.
        Number(veiculoId);

    // Compõe a operação com a expressão atualizarVisualBotaoFavorito(.
    atualizarVisualBotaoFavorito(
        // Compõe a operação com a expressão usuarioEstaLogado() &&.
        usuarioEstaLogado() &&
        // Verifica se o texto ou lista contém o valor informado.
        lerFavoritos().includes(
            // Usa o valor de idNumerico na expressão em andamento.
            idNumerico
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ),
        // Usa o valor de botao na expressão em andamento.
        botao,
        // Usa o valor de icone na expressão em andamento.
        icone
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    botao.addEventListener(
        // Fornece o texto literal utilizado nesta operação.
        "click",
        // Define a função executada nesta operação.
        (evento) => {
            // Impede que este clique alcance os elementos ancestrais.
            evento.stopPropagation();

            // Testa a condição indicada para decidir se executa este bloco.
            if (!usuarioEstaLogado()) {
                // Compõe a operação com a expressão abrirModalLoginNecessario();.
                abrirModalLoginNecessario();
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Inicializa favoritos com a expressão indicada.
            let favoritos =
                // Compõe a operação com a expressão lerFavoritos();.
                lerFavoritos();

            // Define indice com a expressão indicada.
            const indice =
                // Compõe a operação com a expressão favoritos.indexOf(.
                favoritos.indexOf(
                    // Usa o valor de idNumerico na expressão em andamento.
                    idNumerico
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Inicializa ehFavorito com a expressão indicada.
            let ehFavorito;

            // Testa a condição indicada para decidir se executa este bloco.
            if (indice >= 0) {
                // Compõe a operação com a expressão favoritos.splice(indice, 1);.
                favoritos.splice(indice, 1);
                // Compõe a operação com a expressão ehFavorito = false;.
                ehFavorito = false;
            // Executa o ramo alternativo da condição anterior.
            } else {
                // Compõe a operação com a expressão favoritos.push(idNumerico);.
                favoritos.push(idNumerico);
                // Compõe a operação com a expressão ehFavorito = true;.
                ehFavorito = true;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão favoritos = [.
            favoritos = [
                // Continua a expressão acessando new Set(favoritos).
                ...new Set(favoritos)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ];

            // Grava os dados na chave indicada do armazenamento.
            localStorage.setItem(
                // Fornece o texto literal utilizado nesta operação.
                "favoritos_veiculos",
                // Converte os dados para o texto JSON enviado ou armazenado.
                JSON.stringify(favoritos)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão atualizarVisualBotaoFavorito(.
            atualizarVisualBotaoFavorito(
                // Usa o valor de ehFavorito na expressão em andamento.
                ehFavorito,
                // Usa o valor de botao na expressão em andamento.
                botao,
                // Usa o valor de icone na expressão em andamento.
                icone
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão mostrarToast(.
            mostrarToast(
                // Usa o valor de ehFavorito na expressão em andamento.
                ehFavorito
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? "Adicionado aos favoritos"
                    // Seleciona o resultado alternativo da condição.
                    : "Removido dos favoritos"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Atualiza o ícone, a cor e os atributos do botão de favoritos.
function atualizarVisualBotaoFavorito(
    // Usa o valor de ehFavorito na expressão em andamento.
    ehFavorito,
    // Usa o valor de botao na expressão em andamento.
    botao,
    // Usa o valor de icone na expressão em andamento.
    icone
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Testa a condição indicada para decidir se executa este bloco.
    if (ehFavorito) {
        // Compõe a operação com a expressão icone.className =.
        icone.className =
            // Fornece o texto literal utilizado nesta operação.
            "fa-solid fa-heart";

        // Compõe a operação com a expressão icone.style.color =.
        icone.style.color =
            // Fornece o texto literal utilizado nesta operação.
            "#ff2b36";

        // Compõe a operação com a expressão botao.setAttribute(.
        botao.setAttribute(
            // Fornece o texto literal utilizado nesta operação.
            "aria-pressed",
            // Fornece o texto literal utilizado nesta operação.
            "true"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão botao.title =.
        botao.title =
            // Fornece o texto literal utilizado nesta operação.
            "Remover dos favoritos";
    // Executa o ramo alternativo da condição anterior.
    } else {
        // Compõe a operação com a expressão icone.className =.
        icone.className =
            // Fornece o texto literal utilizado nesta operação.
            "fa-regular fa-heart";

        // Compõe a operação com a expressão icone.style.color =.
        icone.style.color =
            // Fornece o texto literal utilizado nesta operação.
            "#ffffff";

        // Compõe a operação com a expressão botao.setAttribute(.
        botao.setAttribute(
            // Fornece o texto literal utilizado nesta operação.
            "aria-pressed",
            // Fornece o texto literal utilizado nesta operação.
            "false"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão botao.title =.
        botao.title =
            // Fornece o texto literal utilizado nesta operação.
            "Favoritar veículo";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Registra a função que responderá ao evento indicado.
window.addEventListener(
    // Fornece o texto literal utilizado nesta operação.
    "storage",
    // Define a função executada nesta operação.
    (evento) => {
        // Testa a condição indicada para decidir se executa este bloco.
        if (
            // Compõe a operação com a expressão evento.key !==.
            evento.key !==
            // Fornece o texto literal utilizado nesta operação.
            "favoritos_veiculos"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define botao com a expressão indicada.
        const botao =
            // Localiza o elemento pelo identificador informado.
            document.getElementById(
                // Fornece o texto literal utilizado nesta operação.
                "btnFavoritarDetalhe"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define icone com a expressão indicada.
        const icone =
            // Localiza o elemento pelo identificador informado.
            document.getElementById(
                // Fornece o texto literal utilizado nesta operação.
                "iconeFavorito"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define id com a expressão indicada.
        const id =
            // Compõe a operação com a expressão Number(veiculoIdAtual);.
            Number(veiculoIdAtual);

        // Testa a condição indicada para decidir se executa este bloco.
        if (botao && icone && id) {
            // Compõe a operação com a expressão atualizarVisualBotaoFavorito(.
            atualizarVisualBotaoFavorito(
                // Compõe a operação com a expressão usuarioEstaLogado() &&.
                usuarioEstaLogado() &&
                // Verifica se o texto ou lista contém o valor informado.
                lerFavoritos().includes(id),
                // Usa o valor de botao na expressão em andamento.
                botao,
                // Usa o valor de icone na expressão em andamento.
                icone
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================================
// CONTROLE DOS MODAIS
// ==========================================================
// Atualiza a classe que controla a rolagem enquanto há um modal aberto.
function atualizarBloqueioScroll() {
    // Define propostaAberta com a expressão indicada.
    const propostaAberta =
        // Localiza o elemento pelo identificador informado.
        !document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "modalProposta"
        // Consulta ou define se o elemento deve ficar oculto.
        )?.hidden;

    // Define loginAberto com a expressão indicada.
    const loginAberto =
        // Localiza o elemento pelo identificador informado.
        !document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "modalLoginNecessario"
        // Consulta ou define se o elemento deve ficar oculto.
        )?.hidden;

    // Define imagemAberta com a expressão indicada.
    const imagemAberta =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "modalImagem"
        // Compõe a operação com a expressão )?.classList.contains("ativo");.
        )?.classList.contains("ativo");

    // Compõe a operação com a expressão document.body.classList.toggle(.
    document.body.classList.toggle(
        // Fornece o texto literal utilizado nesta operação.
        "modal-aberto",
        // Compõe a operação com a expressão Boolean(.
        Boolean(
            // Compõe a operação com a expressão propostaAberta ||.
            propostaAberta ||
            // Compõe a operação com a expressão loginAberto ||.
            loginAberto ||
            // Usa o valor de imagemAberta na expressão em andamento.
            imagemAberta
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Exibe o aviso de login necessário e atualiza o bloqueio da rolagem.
function abrirModalLoginNecessario() {
    // Define modal com a expressão indicada.
    const modal =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "modalLoginNecessario"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Testa a condição indicada para decidir se executa este bloco.
    if (modal) {
        // Consulta ou define se o elemento deve ficar oculto.
        modal.hidden = false;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão atualizarBloqueioScroll();.
    atualizarBloqueioScroll();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Oculta o aviso de login e recalcula o bloqueio da rolagem.
function fecharModalLoginNecessario() {
    // Define modal com a expressão indicada.
    const modal =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "modalLoginNecessario"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Testa a condição indicada para decidir se executa este bloco.
    if (modal) {
        // Consulta ou define se o elemento deve ficar oculto.
        modal.hidden = true;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão atualizarBloqueioScroll();.
    atualizarBloqueioScroll();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Exibe a foto ampliada no modal de imagem.
function abrirModalImagem(url) {
    // Define modal com a expressão indicada.
    const modal =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "modalImagem"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Define imagem com a expressão indicada.
    const imagem =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "imagemAmpliada"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Testa a condição indicada para decidir se executa este bloco.
    if (!modal || !imagem) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Consulta ou define o endereço da imagem.
    imagem.src = url;
    // Compõe a operação com a expressão modal.classList.add("ativo");.
    modal.classList.add("ativo");

    // Compõe a operação com a expressão atualizarBloqueioScroll();.
    atualizarBloqueioScroll();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Fecha a foto ampliada e atualiza o bloqueio da rolagem.
function fecharModalImagem() {
    // Define modal com a expressão indicada.
    const modal =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "modalImagem"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Testa a condição indicada para decidir se executa este bloco.
    if (modal) {
        // Compõe a operação com a expressão modal.classList.remove("ativo");.
        modal.classList.remove("ativo");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão atualizarBloqueioScroll();.
    atualizarBloqueioScroll();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Oculta a proposta e atualiza o bloqueio da rolagem.
function fecharModalProposta() {
    // Define modal com a expressão indicada.
    const modal =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "modalProposta"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Testa a condição indicada para decidir se executa este bloco.
    if (modal) {
        // Consulta ou define se o elemento deve ficar oculto.
        modal.hidden = true;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão atualizarBloqueioScroll();.
    atualizarBloqueioScroll();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Registra cliques e atalhos de teclado para os modais da página.
function configurarModais() {
    // Usa o valor de document na expressão em andamento.
    document
        // Localiza o elemento pelo identificador informado.
        .getElementById("fotoWrapper")
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "click",
            // Define a função executada nesta operação.
            () => {
                // Define foto com a expressão indicada.
                const foto =
                    // Localiza o elemento pelo identificador informado.
                    document.getElementById(
                        // Fornece o texto literal utilizado nesta operação.
                        "fotoPrincipal"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Testa a condição indicada para decidir se executa este bloco.
                if (foto) {
                    // Compõe a operação com a expressão abrirModalImagem(.
                    abrirModalImagem(
                        // Consulta ou define o endereço da imagem.
                        foto.src
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Usa o valor de document na expressão em andamento.
    document
        // Localiza o elemento pelo identificador informado.
        .getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "modalImagem"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "click",
            // Usa o valor de fecharModalImagem na expressão em andamento.
            fecharModalImagem
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Usa o valor de document na expressão em andamento.
    document
        // Continua a expressão acessando querySelector(.
        .querySelector(
            // Fornece o texto literal utilizado nesta operação.
            ".modal-imagem-conteudo"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "click",
            // Define a função executada nesta operação.
            (evento) => {
                // Impede que este clique alcance os elementos ancestrais.
                evento.stopPropagation();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Usa o valor de document na expressão em andamento.
    document
        // Localiza o elemento pelo identificador informado.
        .getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "btnFecharImagem"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "click",
            // Usa o valor de fecharModalImagem na expressão em andamento.
            fecharModalImagem
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Usa o valor de document na expressão em andamento.
    document
        // Localiza o elemento pelo identificador informado.
        .getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "btnCancelarLogin"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "click",
            // Usa o valor de fecharModalLoginNecessario na expressão em andamento.
            fecharModalLoginNecessario
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Usa o valor de document na expressão em andamento.
    document
        // Localiza o elemento pelo identificador informado.
        .getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "modalLoginNecessario"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "click",
            // Define a função executada nesta operação.
            (evento) => {
                // Testa a condição indicada para decidir se executa este bloco.
                if (
                    // Compõe a operação com a expressão evento.target.id ===.
                    evento.target.id ===
                    // Fornece o texto literal utilizado nesta operação.
                    "modalLoginNecessario"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Compõe a operação com a expressão fecharModalLoginNecessario();.
                    fecharModalLoginNecessario();
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Usa o valor de document na expressão em andamento.
    document
        // Localiza o elemento pelo identificador informado.
        .getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "btnFecharProposta"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "click",
            // Usa o valor de fecharModalProposta na expressão em andamento.
            fecharModalProposta
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Usa o valor de document na expressão em andamento.
    document
        // Localiza o elemento pelo identificador informado.
        .getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "btnCancelarProposta"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "click",
            // Usa o valor de fecharModalProposta na expressão em andamento.
            fecharModalProposta
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Usa o valor de document na expressão em andamento.
    document
        // Localiza o elemento pelo identificador informado.
        .getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "btnEnviarProposta"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "click",
            // Usa o valor de enviarProposta na expressão em andamento.
            enviarProposta
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Usa o valor de document na expressão em andamento.
    document
        // Localiza o elemento pelo identificador informado.
        .getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "modalProposta"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "click",
            // Define a função executada nesta operação.
            (evento) => {
                // Testa a condição indicada para decidir se executa este bloco.
                if (
                    // Compõe a operação com a expressão evento.target.id ===.
                    evento.target.id ===
                    // Fornece o texto literal utilizado nesta operação.
                    "modalProposta"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Compõe a operação com a expressão fecharModalProposta();.
                    fecharModalProposta();
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Usa o valor de document na expressão em andamento.
    document
        // Localiza o elemento pelo identificador informado.
        .getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "propostaChips"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "click",
            // Define a função executada nesta operação.
            (evento) => {
                // Define botao com a expressão indicada.
                const botao =
                    // Compõe a operação com a expressão evento.target.closest(.
                    evento.target.closest(
                        // Fornece o texto literal utilizado nesta operação.
                        "button[data-frase]"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Testa a condição indicada para decidir se executa este bloco.
                if (!botao) {
                    // Encerra esta execução da função sem retornar um valor.
                    return;
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Define campo com a expressão indicada.
                const campo =
                    // Localiza o elemento pelo identificador informado.
                    document.getElementById(
                        // Fornece o texto literal utilizado nesta operação.
                        "propostaTexto"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Define frase com a expressão indicada.
                const frase =
                    // Compõe a operação com a expressão botao.dataset.frase || "";.
                    botao.dataset.frase || "";

                // Testa a condição indicada para decidir se executa este bloco.
                if (
                    // Compõe a operação com a expressão campo &&.
                    campo &&
                    // Compõe a operação com a expressão frase &&.
                    frase &&
                    // Verifica se o texto ou lista contém o valor informado.
                    !campo.value.includes(frase)
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Define novoTexto com a expressão indicada.
                    const novoTexto =
                        // Remove espaços no início e no final do texto.
                        `${campo.value.trim()} ${frase}`
                            // Remove espaços no início e no final do texto.
                            .trim();

                    // Testa a condição indicada para decidir se executa este bloco.
                    if (novoTexto.length <= 255) {
                        // Compõe a operação com a expressão campo.value = novoTexto;.
                        campo.value = novoTexto;
                    // Executa o ramo alternativo da condição anterior.
                    } else {
                        // Compõe a operação com a expressão mostrarToast(.
                        mostrarToast(
                            // Fornece o texto literal utilizado nesta operação.
                            "A mensagem pode ter no máximo 255 caracteres."
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Move o foco de teclado para este elemento.
                campo?.focus();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Usa o valor de document na expressão em andamento.
    document
        // Localiza o elemento pelo identificador informado.
        .getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "propostaTexto"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
        // Registra a função que responderá ao evento indicado.
        ?.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "keydown",
            // Define a função executada nesta operação.
            (evento) => {
                // Testa a condição indicada para decidir se executa este bloco.
                if (
                    // Compõe a operação com a expressão evento.key === "Enter" &&.
                    evento.key === "Enter" &&
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    (
                        // Compõe a operação com a expressão evento.ctrlKey ||.
                        evento.ctrlKey ||
                        // Compõe a operação com a expressão evento.metaKey.
                        evento.metaKey
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Impede a ação padrão do navegador para este evento.
                    evento.preventDefault();
                    // Compõe a operação com a expressão enviarProposta();.
                    enviarProposta();
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Registra a função que responderá ao evento indicado.
    document.addEventListener(
        // Fornece o texto literal utilizado nesta operação.
        "keydown",
        // Define a função executada nesta operação.
        (evento) => {
            // Testa a condição indicada para decidir se executa este bloco.
            if (evento.key === "Escape") {
                // Compõe a operação com a expressão fecharModalImagem();.
                fecharModalImagem();
                // Compõe a operação com a expressão fecharModalLoginNecessario();.
                fecharModalLoginNecessario();
                // Compõe a operação com a expressão fecharModalProposta();.
                fecharModalProposta();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// PROPOSTA E MENSAGEM AUTOMÁTICA
// ==========================================================
// Monta uma mensagem de interesse no veículo limitada a 255 caracteres.
function montarMensagemAutomatica() {
    // Define usuario com a expressão indicada.
    const usuario = lerUsuario();

    // Define marca com a expressão indicada.
    const marca =
        // Compõe a operação com a expressão veiculoAtual?.marca_nome ||.
        veiculoAtual?.marca_nome ||
        // Compõe a operação com a expressão veiculoAtual?.marca ||.
        veiculoAtual?.marca ||
        // Fornece o texto literal utilizado nesta operação.
        "";

    // Define modelo com a expressão indicada.
    const modelo =
        // Compõe a operação com a expressão veiculoAtual?.modelo_nome ||.
        veiculoAtual?.modelo_nome ||
        // Compõe a operação com a expressão veiculoAtual?.modelo ||.
        veiculoAtual?.modelo ||
        // Fornece o texto literal utilizado nesta operação.
        "";

    // Define versao com a expressão indicada.
    const versao =
        // Compõe a operação com a expressão veiculoAtual?.versao.
        veiculoAtual?.versao
            // Seleciona este resultado quando a condição é verdadeira.
            ? ` ${veiculoAtual.versao}`
            // Seleciona o resultado alternativo da condição.
            : "";

    // Define ano com a expressão indicada.
    const ano =
        // Compõe a operação com a expressão veiculoAtual?.ano_modelo ||.
        veiculoAtual?.ano_modelo ||
        // Compõe a operação com a expressão veiculoAtual?.ano_fabricacao;.
        veiculoAtual?.ano_fabricacao;

    // Define preco com a expressão indicada.
    const preco =
        // Compõe a operação com a expressão formatarPreco(.
        formatarPreco(
            // Compõe a operação com a expressão veiculoAtual?.preco.
            veiculoAtual?.preco
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Define nomeUsuario com a expressão indicada.
    const nomeUsuario =
        // Compõe a operação com a expressão usuario?.tipo === "empresa".
        usuario?.tipo === "empresa"
            // Seleciona este resultado quando a condição é verdadeira.
            ? (
                // Compõe a operação com a expressão usuario.empresa?.nome_empresa ||.
                usuario.empresa?.nome_empresa ||
                // Compõe a operação com a expressão usuario.nome_empresa ||.
                usuario.nome_empresa ||
                // Compõe a operação com a expressão usuario.nome.
                usuario.nome
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
            // Seleciona o resultado alternativo da condição.
            : usuario?.nome;

    // Define primeiroNome com a expressão indicada.
    const primeiroNome =
        // Usa o valor de nomeUsuario na expressão em andamento.
        nomeUsuario
            // Seleciona este resultado quando a condição é verdadeira.
            ? String(nomeUsuario)
                // Remove espaços no início e no final do texto.
                .trim()
                // Continua a expressão acessando split(/\s+/)[0].
                .split(/\s+/)[0]
            // Seleciona o resultado alternativo da condição.
            : "";

    // Define identificacaoVeiculo com a expressão indicada.
    const identificacaoVeiculo =
        // Compõe a operação com a expressão `${marca} ${modelo}${versao}`.
        `${marca} ${modelo}${versao}`
            // Substitui as partes do texto que correspondem ao padrão.
            .replace(/\s+/g, " ")
            // Remove espaços no início e no final do texto.
            .trim() ||
        // Fornece o texto literal utilizado nesta operação.
        "veículo";

    // Define informacaoAno com a expressão indicada.
    const informacaoAno =
        // Usa o valor de ano na expressão em andamento.
        ano
            // Seleciona este resultado quando a condição é verdadeira.
            ? `, ano ${ano}`
            // Seleciona o resultado alternativo da condição.
            : "";

    // Define assinatura com a expressão indicada.
    const assinatura =
        // Usa o valor de primeiroNome na expressão em andamento.
        primeiroNome
            // Seleciona este resultado quando a condição é verdadeira.
            ? ` Meu nome é ${primeiroNome}.`
            // Seleciona o resultado alternativo da condição.
            : "";

    // Define mensagem com a expressão indicada.
    const mensagem =
        // Compõe a operação com a expressão `Olá! Tenho interesse no ${identificacaoVeiculo}` +.
        `Olá! Tenho interesse no ${identificacaoVeiculo}` +
        // Compõe a operação com a expressão `${informacaoAno}, anunciado por ${preco}. ` +.
        `${informacaoAno}, anunciado por ${preco}. ` +
        // Fornece o texto literal utilizado nesta operação.
        "O veículo ainda está disponível? " +
        // Fornece o texto literal utilizado nesta operação.
        "Gostaria de conversar sobre a negociação." +
        // Usa o valor de assinatura na expressão em andamento.
        assinatura;

    // Retorna o resultado indicado e encerra esta execução da função.
    return mensagem.slice(0, 255);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Confere a conta e prepara o modal para contatar o anunciante.
function abrirFluxoProposta() {
    // Testa a condição indicada para decidir se executa este bloco.
    if (!usuarioEstaLogado()) {
        // Compõe a operação com a expressão abrirModalLoginNecessario();.
        abrirModalLoginNecessario();
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define usuario com a expressão indicada.
    const usuario = lerUsuario();

    // Define idDono com a expressão indicada.
    const idDono = Number(
        // Compõe a operação com a expressão veiculoAtual?.usuario_id ||.
        veiculoAtual?.usuario_id ||
        // Compõe a operação com a expressão veiculoAtual?.proprietario_id ||.
        veiculoAtual?.proprietario_id ||
        // Usa o valor de 0 na expressão em andamento.
        0
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Testa a condição indicada para decidir se executa este bloco.
    if (
        // Compõe a operação com a expressão idDono > 0 &&.
        idDono > 0 &&
        // Compõe a operação com a expressão Number(usuario?.id) === idDono.
        Number(usuario?.id) === idDono
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Compõe a operação com a expressão mostrarToast(.
        mostrarToast(
            // Fornece o texto literal utilizado nesta operação.
            "Você não pode enviar mensagem para o próprio anúncio."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define modal com a expressão indicada.
    const modal =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "modalProposta"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Testa a condição indicada para decidir se executa este bloco.
    if (!modal) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define foto com a expressão indicada.
    const foto =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "propostaFoto"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Testa a condição indicada para decidir se executa este bloco.
    if (foto) {
        // Consulta ou define o endereço da imagem.
        foto.src =
            // Localiza o elemento pelo identificador informado.
            document.getElementById(
                // Fornece o texto literal utilizado nesta operação.
                "fotoPrincipal"
            // Consulta ou define o endereço da imagem.
            )?.src ||
            // Usa o valor de IMAGEM_PADRAO na expressão em andamento.
            IMAGEM_PADRAO;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão definirTexto(.
    definirTexto(
        // Fornece o texto literal utilizado nesta operação.
        "propostaTitulo",
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "tituloVeiculo"
        // Lê ou atualiza o texto do elemento indicado.
        )?.textContent ||
        // Fornece o texto literal utilizado nesta operação.
        "Veículo"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Compõe a operação com a expressão definirTexto(.
    definirTexto(
        // Fornece o texto literal utilizado nesta operação.
        "propostaPreco",
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "precoVeiculo"
        // Lê ou atualiza o texto do elemento indicado.
        )?.textContent ||
        // Fornece o texto literal utilizado nesta operação.
        ""
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Define campo com a expressão indicada.
    const campo =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "propostaTexto"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Testa a condição indicada para decidir se executa este bloco.
    if (campo) {
        // Compõe a operação com a expressão campo.value =.
        campo.value =
            // Compõe a operação com a expressão montarMensagemAutomatica();.
            montarMensagemAutomatica();

        // Compõe a operação com a expressão campo.maxLength = 255;.
        campo.maxLength = 255;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Consulta ou define se o elemento deve ficar oculto.
    modal.hidden = false;

    // Compõe a operação com a expressão atualizarBloqueioScroll();.
    atualizarBloqueioScroll();

    // Usa o valor de document na expressão em andamento.
    document
        // Localiza o elemento pelo identificador informado.
        .getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "btnEnviarProposta"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
        // Move o foco de teclado para este elemento.
        ?.focus();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Abre o fluxo de proposta pelo ponto de entrada usado na página.
function enviarPropostaModal() {
    // Compõe a operação com a expressão abrirFluxoProposta();.
    abrirFluxoProposta();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// CONVERSA ÚNICA ENTRE AS DUAS CONTAS
// ==========================================================
// Busca uma conversa com o destinatário e prioriza a conversa direta.
async function buscarConversaExistente(
    // Usa o valor de destinatarioId na expressão em andamento.
    destinatarioId,
    // Usa o valor de token na expressão em andamento.
    token
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define resposta com a expressão indicada.
    const resposta = await fetch(
        // Fornece o texto literal utilizado nesta operação.
        "/api/conversas",
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        {
            // Define o valor da propriedade method.
            method: "GET",

            // Define o valor da propriedade headers.
            headers: {
                // Define o valor da propriedade Authorization.
                Authorization:
                    // Compõe a operação com a expressão `Bearer ${token}`.
                    `Bearer ${token}`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Define dados com a expressão indicada.
    const dados =
        // Aguarda a conclusão da chamada assíncrona indicada.
        await lerRespostaJson(resposta);

    // Testa a condição indicada para decidir se executa este bloco.
    if (
        // Compõe a operação com a expressão resposta.status === 401 ||.
        resposta.status === 401 ||
        // Compõe a operação com a expressão resposta.status === 403.
        resposta.status === 403
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Lança o erro indicado para o tratamento de falhas.
        throw criarErroSessao();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Testa a condição indicada para decidir se executa este bloco.
    if (!resposta.ok) {
        // Lança o erro indicado para o tratamento de falhas.
        throw new Error(
            // Compõe a operação com a expressão dados.erro ||.
            dados.erro ||
            // Compõe a operação com a expressão dados.mensagem ||.
            dados.mensagem ||
            // Fornece o texto literal utilizado nesta operação.
            "Não foi possível consultar as conversas."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define conversas com a expressão indicada.
    const conversas =
        // Confere se o valor recebido é uma lista.
        Array.isArray(dados.conversas)
            // Seleciona este resultado quando a condição é verdadeira.
            ? dados.conversas
            // Seleciona o resultado alternativo da condição.
            : [];

    // Define conversasComUsuario com a expressão indicada.
    const conversasComUsuario =
        // Mantém apenas os itens que satisfazem a condição informada.
        conversas.filter(
            // Define a função executada nesta operação.
            (conversa) =>
                // Compõe a operação com a expressão Number(.
                Number(
                    // Compõe a operação com a expressão conversa.outro_usuario_id.
                    conversa.outro_usuario_id
                // Compõe a operação com a expressão ) === Number(.
                ) === Number(
                    // Usa o valor de destinatarioId na expressão em andamento.
                    destinatarioId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Testa a condição indicada para decidir se executa este bloco.
    if (
        // Compõe a operação com a expressão conversasComUsuario.length === 0.
        conversasComUsuario.length === 0
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    /*
     * Prioriza a conversa direta.
     * Se ela não existir, reutiliza qualquer conversa
     * já existente com a mesma conta.
     */
    // Define conversaDireta com a expressão indicada.
    const conversaDireta =
        // Compõe a operação com a expressão conversasComUsuario.find(.
        conversasComUsuario.find(
            // Define a função executada nesta operação.
            (conversa) =>
                // Compõe a operação com a expressão !Number(.
                !Number(
                    // Compõe a operação com a expressão conversa.veiculo_id.
                    conversa.veiculo_id
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Define conversaEscolhida com a expressão indicada.
    const conversaEscolhida =
        // Compõe a operação com a expressão conversaDireta ||.
        conversaDireta ||
        // Compõe a operação com a expressão conversasComUsuario[0];.
        conversasComUsuario[0];

    // Define conversaId com a expressão indicada.
    const conversaId =
        // Compõe a operação com a expressão Number(conversaEscolhida.id);.
        Number(conversaEscolhida.id);

    // Testa a condição indicada para decidir se executa este bloco.
    if (
        // Compõe a operação com a expressão !Number.isInteger(conversaId) ||.
        !Number.isInteger(conversaId) ||
        // Compõe a operação com a expressão conversaId <= 0.
        conversaId <= 0
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return conversaId;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Solicita a criação de uma conversa direta e valida o identificador retornado.
async function criarConversaDireta(
    // Usa o valor de destinatarioId na expressão em andamento.
    destinatarioId,
    // Usa o valor de token na expressão em andamento.
    token
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define resposta com a expressão indicada.
    const resposta = await fetch(
        // Fornece o texto literal utilizado nesta operação.
        "/api/conversas/iniciar-direta",
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        {
            // Define o valor da propriedade method.
            method: "POST",

            // Define o valor da propriedade headers.
            headers: {
                // Fornece o texto literal utilizado nesta operação.
                "Content-Type":
                    // Fornece o texto literal utilizado nesta operação.
                    "application/json",

                // Define o valor da propriedade Authorization.
                Authorization:
                    // Compõe a operação com a expressão `Bearer ${token}`.
                    `Bearer ${token}`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },

            // Converte os dados para o texto JSON enviado ou armazenado.
            body: JSON.stringify({
                // Define o valor da propriedade destinatario_id.
                destinatario_id:
                    // Usa o valor de destinatarioId na expressão em andamento.
                    destinatarioId
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            })
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Define dados com a expressão indicada.
    const dados =
        // Aguarda a conclusão da chamada assíncrona indicada.
        await lerRespostaJson(resposta);

    // Testa a condição indicada para decidir se executa este bloco.
    if (
        // Compõe a operação com a expressão resposta.status === 401 ||.
        resposta.status === 401 ||
        // Compõe a operação com a expressão resposta.status === 403.
        resposta.status === 403
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Lança o erro indicado para o tratamento de falhas.
        throw criarErroSessao();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Testa a condição indicada para decidir se executa este bloco.
    if (
        // Compõe a operação com a expressão !resposta.ok ||.
        !resposta.ok ||
        // Compõe a operação com a expressão !dados.sucesso.
        !dados.sucesso
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Lança o erro indicado para o tratamento de falhas.
        throw new Error(
            // Compõe a operação com a expressão dados.erro ||.
            dados.erro ||
            // Compõe a operação com a expressão dados.mensagem ||.
            dados.mensagem ||
            // Fornece o texto literal utilizado nesta operação.
            "Não foi possível iniciar a conversa."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define conversaId com a expressão indicada.
    const conversaId =
        // Compõe a operação com a expressão Number(dados.conversa_id);.
        Number(dados.conversa_id);

    // Testa a condição indicada para decidir se executa este bloco.
    if (
        // Compõe a operação com a expressão !Number.isInteger(conversaId) ||.
        !Number.isInteger(conversaId) ||
        // Compõe a operação com a expressão conversaId <= 0.
        conversaId <= 0
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Lança o erro indicado para o tratamento de falhas.
        throw new Error(
            // Fornece o texto literal utilizado nesta operação.
            "O servidor não retornou uma conversa válida."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return conversaId;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Reutiliza uma conversa encontrada ou solicita uma nova conversa direta.
async function obterConversaUnica(
    // Usa o valor de destinatarioId na expressão em andamento.
    destinatarioId,
    // Usa o valor de token na expressão em andamento.
    token
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define conversaExistenteId com a expressão indicada.
    const conversaExistenteId =
        // Aguarda a conclusão da chamada assíncrona indicada.
        await buscarConversaExistente(
            // Usa o valor de destinatarioId na expressão em andamento.
            destinatarioId,
            // Usa o valor de token na expressão em andamento.
            token
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Testa a condição indicada para decidir se executa este bloco.
    if (conversaExistenteId) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return conversaExistenteId;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return criarConversaDireta(
        // Usa o valor de destinatarioId na expressão em andamento.
        destinatarioId,
        // Usa o valor de token na expressão em andamento.
        token
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Envia o texto para a conversa autenticada e verifica a resposta.
async function enviarMensagemNaConversa(
    // Usa o valor de conversaId na expressão em andamento.
    conversaId,
    // Usa o valor de texto na expressão em andamento.
    texto,
    // Usa o valor de token na expressão em andamento.
    token
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define resposta com a expressão indicada.
    const resposta = await fetch(
        // Linha 1 do modelo. Compõe o conteúdo dinâmico com `/api/conversas/${encodeURIComponent(.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com conversaId.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com )}/mensagem`,.
        `/api/conversas/${encodeURIComponent(
            conversaId
        )}/mensagem`,
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        {
            // Define o valor da propriedade method.
            method: "POST",

            // Define o valor da propriedade headers.
            headers: {
                // Fornece o texto literal utilizado nesta operação.
                "Content-Type":
                    // Fornece o texto literal utilizado nesta operação.
                    "application/json",

                // Define o valor da propriedade Authorization.
                Authorization:
                    // Compõe a operação com a expressão `Bearer ${token}`.
                    `Bearer ${token}`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },

            // Converte os dados para o texto JSON enviado ou armazenado.
            body: JSON.stringify({
                // Usa o valor de texto na expressão em andamento.
                texto
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            })
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Define dados com a expressão indicada.
    const dados =
        // Aguarda a conclusão da chamada assíncrona indicada.
        await lerRespostaJson(resposta);

    // Testa a condição indicada para decidir se executa este bloco.
    if (
        // Compõe a operação com a expressão resposta.status === 401 ||.
        resposta.status === 401 ||
        // Compõe a operação com a expressão resposta.status === 403.
        resposta.status === 403
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Lança o erro indicado para o tratamento de falhas.
        throw criarErroSessao();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Testa a condição indicada para decidir se executa este bloco.
    if (
        // Compõe a operação com a expressão !resposta.ok ||.
        !resposta.ok ||
        // Compõe a operação com a expressão !dados.sucesso.
        !dados.sucesso
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Lança o erro indicado para o tratamento de falhas.
        throw new Error(
            // Compõe a operação com a expressão dados.erro ||.
            dados.erro ||
            // Compõe a operação com a expressão dados.mensagem ||.
            dados.mensagem ||
            // Fornece o texto literal utilizado nesta operação.
            "Não foi possível enviar a mensagem."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o resultado indicado e encerra esta execução da função.
    return dados;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// ENVIAR MENSAGEM AO ANUNCIANTE
// ==========================================================
// Valida e envia a mensagem ao anunciante e abre a conversa após o sucesso.
async function enviarProposta() {
    // Testa a condição indicada para decidir se executa este bloco.
    if (enviandoProposta) {
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define usuario com a expressão indicada.
    const usuario = lerUsuario();
    // Define token com a expressão indicada.
    const token = obterToken();

    // Testa a condição indicada para decidir se executa este bloco.
    if (!usuario?.id || !token) {
        // Compõe a operação com a expressão fecharModalProposta();.
        fecharModalProposta();
        // Compõe a operação com a expressão abrirModalLoginNecessario();.
        abrirModalLoginNecessario();
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define campo com a expressão indicada.
    const campo =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "propostaTexto"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Define texto com a expressão indicada.
    const texto =
        // Remove espaços no início e no final do texto.
        campo?.value.trim() || "";

    // Testa a condição indicada para decidir se executa este bloco.
    if (!texto) {
        // Compõe a operação com a expressão mostrarToast(.
        mostrarToast(
            // Fornece o texto literal utilizado nesta operação.
            "Escreva uma mensagem antes de enviar."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Move o foco de teclado para este elemento.
        campo?.focus();
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Testa a condição indicada para decidir se executa este bloco.
    if (texto.length > 255) {
        // Compõe a operação com a expressão mostrarToast(.
        mostrarToast(
            // Fornece o texto literal utilizado nesta operação.
            "A mensagem pode ter no máximo 255 caracteres."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Move o foco de teclado para este elemento.
        campo?.focus();
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define anuncianteId com a expressão indicada.
    const anuncianteId =
        // Compõe a operação com a expressão Number(.
        Number(
            // Compõe a operação com a expressão veiculoAtual?.usuario_id ||.
            veiculoAtual?.usuario_id ||
            // Compõe a operação com a expressão veiculoAtual?.proprietario_id ||.
            veiculoAtual?.proprietario_id ||
            // Usa o valor de 0 na expressão em andamento.
            0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Testa a condição indicada para decidir se executa este bloco.
    if (
        // Compõe a operação com a expressão !Number.isInteger(anuncianteId) ||.
        !Number.isInteger(anuncianteId) ||
        // Compõe a operação com a expressão anuncianteId <= 0.
        anuncianteId <= 0
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Compõe a operação com a expressão mostrarToast(.
        mostrarToast(
            // Fornece o texto literal utilizado nesta operação.
            "Não foi possível identificar o anunciante."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Testa a condição indicada para decidir se executa este bloco.
    if (
        // Compõe a operação com a expressão Number(usuario.id) ===.
        Number(usuario.id) ===
        // Usa o valor de anuncianteId na expressão em andamento.
        anuncianteId
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Compõe a operação com a expressão mostrarToast(.
        mostrarToast(
            // Fornece o texto literal utilizado nesta operação.
            "Você não pode enviar mensagem para o próprio anúncio."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define botao com a expressão indicada.
    const botao =
        // Localiza o elemento pelo identificador informado.
        document.getElementById(
            // Fornece o texto literal utilizado nesta operação.
            "btnEnviarProposta"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Define conteudoOriginal com a expressão indicada.
    const conteudoOriginal =
        // Lê ou atualiza a marcação HTML do elemento indicado.
        botao?.innerHTML || "";

    // Compõe a operação com a expressão enviandoProposta = true;.
    enviandoProposta = true;

    // Testa a condição indicada para decidir se executa este bloco.
    if (botao) {
        // Define se o botão pode receber interação.
        botao.disabled = true;

        // Linha 1 do modelo. Compõe o conteúdo dinâmico com botao.innerHTML = `.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid fa-circle-notch fa-spin"></i>.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com &nbsp;Enviando....
        // Linha 4 do modelo. Compõe o conteúdo dinâmico com `;.
        botao.innerHTML = `
            <i class="fa-solid fa-circle-notch fa-spin"></i>
            &nbsp;Enviando...
        `;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Inicia o trecho cujas falhas serão tratadas no catch.
    try {
        /*
         * Procura uma conversa com a conta.
         * Não usa o veículo como chave da conversa.
         */
        // Define conversaId com a expressão indicada.
        const conversaId =
            // Aguarda a conclusão da chamada assíncrona indicada.
            await obterConversaUnica(
                // Usa o valor de anuncianteId na expressão em andamento.
                anuncianteId,
                // Usa o valor de token na expressão em andamento.
                token
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Aguarda a conclusão da chamada assíncrona indicada.
        await enviarMensagemNaConversa(
            // Usa o valor de conversaId na expressão em andamento.
            conversaId,
            // Usa o valor de texto na expressão em andamento.
            texto,
            // Usa o valor de token na expressão em andamento.
            token
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão fecharModalProposta();.
        fecharModalProposta();

        // Compõe a operação com a expressão mostrarToast(.
        mostrarToast(
            // Fornece o texto literal utilizado nesta operação.
            "Mensagem enviada ao anunciante!"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Agenda a execução da função após o intervalo indicado em milissegundos.
        setTimeout(() => {
            // Define o endereço para o qual o navegador será redirecionado.
            window.location.href =
                // Linha 1 do modelo. Compõe o conteúdo dinâmico com `/pages/mensagens.html?conversa=${encodeURIComponent(.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com conversaId.
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com )}`;.
                `/pages/mensagens.html?conversa=${encodeURIComponent(
                    conversaId
                )}`;
        // Compõe a operação com a expressão }, 500);.
        }, 500);
    // Trata uma falha lançada durante a operação anterior.
    } catch (erro) {
        // Compõe a operação com a expressão console.error(.
        console.error(
            // Fornece o texto literal utilizado nesta operação.
            "Erro ao enviar proposta:",
            // Usa o valor de erro na expressão em andamento.
            erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Testa a condição indicada para decidir se executa este bloco.
        if (erro.sessaoExpirada) {
            // Compõe a operação com a expressão fecharModalProposta();.
            fecharModalProposta();

            // Compõe a operação com a expressão mostrarToast(.
            mostrarToast(
                // Fornece o texto literal utilizado nesta operação.
                "Sua sessão expirou. Entre novamente."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Agenda a execução da função após o intervalo indicado em milissegundos.
            setTimeout(() => {
                // Define o endereço para o qual o navegador será redirecionado.
                window.location.href =
                    // Fornece o texto literal utilizado nesta operação.
                    "/pages/login.html";
            // Compõe a operação com a expressão }, 1200);.
            }, 1200);

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão mostrarToast(.
        mostrarToast(
            // Compõe a operação com a expressão erro.message ||.
            erro.message ||
            // Fornece o texto literal utilizado nesta operação.
            "Erro ao enviar a mensagem. Tente novamente."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Executa a finalização após o sucesso ou a falha da operação.
    } finally {
        // Compõe a operação com a expressão enviandoProposta = false;.
        enviandoProposta = false;

        // Testa a condição indicada para decidir se executa este bloco.
        if (botao) {
            // Define se o botão pode receber interação.
            botao.disabled = false;

            // Lê ou atualiza a marcação HTML do elemento indicado.
            botao.innerHTML =
                // Usa o valor de conteudoOriginal na expressão em andamento.
                conteudoOriginal;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}