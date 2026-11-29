/* ==========================================================================
   MOTORFLEX — PAINEL ADMINISTRATIVO
   ========================================================================== */

// Inicia a função que isola o estado e os utilitários do painel.
(() => {
    // Ativa o modo estrito do JavaScript.
    "use strict";

    // Define API_RESUMO com o valor ou expressão indicada.
    const API_RESUMO = "/api/admin/resumo";
    // Define LOGIN_URL com o valor ou expressão indicada.
    const LOGIN_URL = "/pages/login.html";
    // Define CHAVES_USUARIO com o valor ou expressão indicada.
    const CHAVES_USUARIO = ["usuario", "usuario_logado"];
    // Define CHAVE_TEMA com o valor ou expressão indicada.
    const CHAVE_TEMA = "mf_admin_tema";
    // Define CHAVE_AUTO com o valor ou expressão indicada.
    const CHAVE_AUTO = "mf_admin_auto";
    // Define TEMPO_AUTO com o valor ou expressão indicada.
    const TEMPO_AUTO = 60000;
    // Define TEMPO_LIMITE com o valor ou expressão indicada.
    const TEMPO_LIMITE = 15000;

    // Define $ com o valor ou expressão indicada.
    const $ = (id) => document.getElementById(id);
    // Define numero com o valor ou expressão indicada.
    const numero = new Intl.NumberFormat("pt-BR");
    // Define relativo com o valor ou expressão indicada.
    const relativo = new Intl.RelativeTimeFormat("pt-BR", {
        // Define a propriedade numeric com o valor indicado.
        numeric: "auto"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Define movimentoReduzido com o valor ou expressão indicada.
    const movimentoReduzido = window.matchMedia(
        // Fornece o texto literal usado nesta operação.
        "(prefers-reduced-motion: reduce)"
    // Compõe a operação com a expressão ).matches;.
    ).matches;

    // Inicializa carregando com o valor ou expressão indicada.
    let carregando = false;
    // Inicializa possuiDados com o valor ou expressão indicada.
    let possuiDados = false;
    // Inicializa ultimaAtualizacao com o valor ou expressão indicada.
    let ultimaAtualizacao = 0;
    // Inicializa intervaloAutomatico com o valor ou expressão indicada.
    let intervaloAutomatico = null;
    // Inicializa comandosFiltrados com o valor ou expressão indicada.
    let comandosFiltrados = [];
    // Inicializa comandoSelecionado com o valor ou expressão indicada.
    let comandoSelecionado = 0;
    // Define modaisAbertos com o valor ou expressão indicada.
    const modaisAbertos = [];

    // Converte caracteres especiais em entidades HTML para inserir valores nos modelos.
    function escapar(valor) {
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

    // Remove acentos, diferenças de caixa e espaços externos para comparar textos.
    function normalizar(valor) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return String(valor ?? "")
            // Continua a expressão com o método ou propriedade indicado.
            .normalize("NFD")
            // Substitui os trechos do texto correspondentes ao padrão.
            .replace(/[\u0300-\u036f]/g, "")
            // Continua a expressão com o método ou propriedade indicado.
            .toLowerCase()
            // Remove os espaços no início e no final do texto.
            .trim();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Formata um valor finito em reais sem casas decimais.
    function formatarDinheiro(valor) {
        // Define preco com o valor ou expressão indicada.
        const preco = Number(valor);

        // Verifica a condição antes de executar o bloco seguinte.
        if (!Number.isFinite(preco)) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return "—";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna o resultado indicado e encerra esta execução da função.
        return preco.toLocaleString("pt-BR", {
            // Define a propriedade style com o valor indicado.
            style: "currency",
            // Define a propriedade currency com o valor indicado.
            currency: "BRL",
            // Define a propriedade maximumFractionDigits com o valor indicado.
            maximumFractionDigits: 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Apresenta a data como tempo relativo ou data completa conforme a distância do instante atual.
    function formatarTempo(valor) {
        // Define data com o valor ou expressão indicada.
        const data = Date.parse(valor);

        // Verifica a condição antes de executar o bloco seguinte.
        if (!data) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return "";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define segundos com o valor ou expressão indicada.
        const segundos = Math.round(
            // Compõe a operação com a expressão (data - Date.now()) / 1000.
            (data - Date.now()) / 1000
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define absoluto com o valor ou expressão indicada.
        const absoluto = Math.abs(segundos);

        // Verifica a condição antes de executar o bloco seguinte.
        if (absoluto < 60) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return "agora";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (absoluto < 3600) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return relativo.format(
                // Compõe a operação com a expressão Math.round(segundos / 60),.
                Math.round(segundos / 60),
                // Fornece o texto literal usado nesta operação.
                "minute"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (absoluto < 86400) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return relativo.format(
                // Compõe a operação com a expressão Math.round(segundos / 3600),.
                Math.round(segundos / 3600),
                // Fornece o texto literal usado nesta operação.
                "hour"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (absoluto < 2592000) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return relativo.format(
                // Compõe a operação com a expressão Math.round(segundos / 86400),.
                Math.round(segundos / 86400),
                // Fornece o texto literal usado nesta operação.
                "day"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna o resultado indicado e encerra esta execução da função.
        return new Date(data).toLocaleDateString("pt-BR");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Normaliza os caminhos de imagem e descarta valores vazios ou inválidos.
    function normalizarFoto(valor) {
        // Verifica a condição antes de executar o bloco seguinte.
        if (typeof valor !== "string") {
            // Retorna o resultado indicado e encerra esta execução da função.
            return null;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicializa caminho com o valor ou expressão indicada.
        let caminho = valor.trim();

        // Verifica a condição antes de executar o bloco seguinte.
        if (
            // Compõe a operação com a expressão !caminho ||.
            !caminho ||
            // Compõe a operação com a expressão ["null", "undefined", "false", "0", "nan"].includes(.
            ["null", "undefined", "false", "0", "nan"].includes(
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

        // Verifica a condição antes de executar o bloco seguinte.
        if (
            // Compõe a operação com a expressão /^(data:image\/|blob:|https?:\/\/|\/\/)/i.test(caminho).
            /^(data:image\/|blob:|https?:\/\/|\/\/)/i.test(caminho)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return caminho;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão caminho = caminho.
        caminho = caminho
            // Substitui os trechos do texto correspondentes ao padrão.
            .replace(/\\/g, "/")
            // Substitui os trechos do texto correspondentes ao padrão.
            .replace(/^\.\//, "");

        // Verifica a condição antes de executar o bloco seguinte.
        if (caminho.startsWith("/")) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return caminho;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (caminho.startsWith("uploads/")) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return `/${caminho}`;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define caminhoSeguro com o valor ou expressão indicada.
        const caminhoSeguro = caminho
            // Continua a expressão com o método ou propriedade indicado.
            .split("/")
            // Transforma cada item usando a função indicada.
            .map((parte) => encodeURIComponent(parte))
            // Continua a expressão com o método ou propriedade indicado.
            .join("/");

        // Retorna o resultado indicado e encerra esta execução da função.
        return `/uploads/${caminhoSeguro}`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Obtém até duas iniciais do nome para usar no avatar.
    function iniciais(nome) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return (
            // Compõe a operação com a expressão String(nome || "?").
            String(nome || "?")
                // Remove os espaços no início e no final do texto.
                .trim()
                // Continua a expressão com o método ou propriedade indicado.
                .split(/\s+/)
                // Continua a expressão com o método ou propriedade indicado.
                .slice(0, 2)
                // Transforma cada item usando a função indicada.
                .map((parte) => parte.charAt(0))
                // Continua a expressão com o método ou propriedade indicado.
                .join("")
                // Continua a expressão com o método ou propriedade indicado.
                .toUpperCase() || "?"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Calcula uma tonalidade estável a partir dos caracteres do nome.
    function corDoNome(nome) {
        // Inicializa tonalidade com o valor ou expressão indicada.
        let tonalidade = 0;

        // Percorre os itens indicados na repetição.
        for (const caractere of String(nome)) {
            // Compõe a operação com a expressão tonalidade =.
            tonalidade =
                // Compõe a operação com a expressão (tonalidade * 31 + caractere.charCodeAt(0)) %.
                (tonalidade * 31 + caractere.charCodeAt(0)) %
                // Usa o valor de 360 na expressão em andamento.
                360;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna o resultado indicado e encerra esta execução da função.
        return `hsl(${tonalidade} 55% 42%)`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Monta o SVG que referencia um símbolo de ícone da página.
    function icone(id) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return (
            // Compõe a operação com a expressão `<svg class="i" aria-hidden="true">` +.
            `<svg class="i" aria-hidden="true">` +
            // Compõe a operação com a expressão `<use href="#${id}"></use>` +.
            `<use href="#${id}"></use>` +
            // Compõe a operação com a expressão `</svg>`.
            `</svg>`
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Procura a conta salva nos armazenamentos e formatos aceitos.
    function lerUsuario() {
        // Define armazenamentos com o valor ou expressão indicada.
        const armazenamentos = [
            // Usa o valor de localStorage na expressão em andamento.
            localStorage,
            // Usa o valor de sessionStorage na expressão em andamento.
            sessionStorage
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ];

        // Percorre os itens indicados na repetição.
        for (const armazenamento of armazenamentos) {
            // Percorre os itens indicados na repetição.
            for (const chave of CHAVES_USUARIO) {
                // Define conteudo com o valor ou expressão indicada.
                const conteudo = armazenamento.getItem(chave);

                // Verifica a condição antes de executar o bloco seguinte.
                if (
                    // Compõe a operação com a expressão !conteudo ||.
                    !conteudo ||
                    // Compõe a operação com a expressão conteudo === "undefined" ||.
                    conteudo === "undefined" ||
                    // Compõe a operação com a expressão conteudo === "null".
                    conteudo === "null"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Avança para o próximo item da repetição.
                    continue;
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Inicia a operação cujas falhas serão tratadas no catch.
                try {
                    // Define objeto com o valor ou expressão indicada.
                    const objeto = JSON.parse(conteudo);

                    // Define usuario com o valor ou expressão indicada.
                    const usuario =
                        // Compõe a operação com a expressão objeto?.usuario ||.
                        objeto?.usuario ||
                        // Compõe a operação com a expressão objeto?.user ||.
                        objeto?.user ||
                        // Compõe a operação com a expressão objeto?.dados?.usuario ||.
                        objeto?.dados?.usuario ||
                        // Compõe a operação com a expressão objeto?.data?.usuario ||.
                        objeto?.data?.usuario ||
                        // Usa o valor de objeto na expressão em andamento.
                        objeto;

                    // Verifica a condição antes de executar o bloco seguinte.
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
                // Trata uma falha na operação anterior.
                } catch {
                    // Continua procurando.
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

    // Confere se o tipo ou cargo corresponde a um perfil administrativo reconhecido.
    function usuarioEhAdmin(usuario) {
        // Define tipo com o valor ou expressão indicada.
        const tipo = normalizar(usuario?.tipo);
        // Define cargo com o valor ou expressão indicada.
        const cargo = normalizar(usuario?.cargo);

        // Define permitidos com o valor ou expressão indicada.
        const permitidos = [
            // Fornece o texto literal usado nesta operação.
            "admin",
            // Fornece o texto literal usado nesta operação.
            "super_admin",
            // Fornece o texto literal usado nesta operação.
            "superadmin"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ];

        // Retorna o resultado indicado e encerra esta execução da função.
        return (
            // Compõe a operação com a expressão permitidos.includes(tipo) ||.
            permitidos.includes(tipo) ||
            // Compõe a operação com a expressão permitidos.includes(cargo).
            permitidos.includes(cargo)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Escolhe o painel empresarial ou de cliente para o redirecionamento.
    function rotaDoUsuario(usuario) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return normalizar(usuario?.tipo) === "empresa"
            // Seleciona este resultado quando a condição é verdadeira.
            ? "/pages/painel-empresa.html"
            // Seleciona o resultado alternativo da condição.
            : "/pages/painel-cliente.html";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Lê o token nos armazenamentos local e de sessão.
    function obterToken() {
        // Retorna o resultado indicado e encerra esta execução da função.
        return (
            // Lê a chave indicada do armazenamento.
            localStorage.getItem("token") ||
            // Lê a chave indicada do armazenamento.
            sessionStorage.getItem("token") ||
            // Fornece o texto literal usado nesta operação.
            ""
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Remove os dados da conta e o token dos dois armazenamentos.
    function limparSessao() {
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        [
            // Continua a expressão com o método ou propriedade indicado.
            ...CHAVES_USUARIO,
            // Fornece o texto literal usado nesta operação.
            "token"
        // Executa a função indicada para cada item da coleção.
        ].forEach((chave) => {
            // Remove a chave indicada do armazenamento.
            localStorage.removeItem(chave);
            // Remove a chave indicada do armazenamento.
            sessionStorage.removeItem(chave);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Exibe uma mensagem temporária e limita a quantidade de avisos simultâneos.
    function mostrarToast(mensagem, tipo = "ok") {
        // Define area com o valor ou expressão indicada.
        const area = $("toastArea");

        // Verifica a condição antes de executar o bloco seguinte.
        if (!area) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Repete a ação enquanto a condição indicada for verdadeira.
        while (area.children.length >= 3) {
            // Compõe a operação com a expressão area.firstElementChild.remove();.
            area.firstElementChild.remove();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define toast com o valor ou expressão indicada.
        const toast = document.createElement("div");

        // Compõe a operação com a expressão toast.className =.
        toast.className =
            // Compõe a operação com a expressão `toast${tipo === "ok" ? "" : ` ${tipo}`}`;.
            `toast${tipo === "ok" ? "" : ` ${tipo}`}`;

        // Atualiza o texto exibido pelo elemento.
        toast.textContent = mensagem;
        // Insere o elemento criado no conteúdo do elemento pai.
        area.appendChild(toast);

        // Agenda a atualização visual para o próximo quadro do navegador.
        requestAnimationFrame(() => {
            // Adiciona a classe CSS para ativar o estado visual indicado.
            toast.classList.add("on");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Agenda a função para depois do intervalo informado em milissegundos.
        window.setTimeout(() => {
            // Remove a classe CSS associada ao estado visual indicado.
            toast.classList.remove("on");

            // Agenda a função para depois do intervalo informado em milissegundos.
            window.setTimeout(() => {
                // Compõe a operação com a expressão toast.remove();.
                toast.remove();
            // Compõe a operação com a expressão }, 300);.
            }, 300);
        // Compõe a operação com a expressão }, 3200);.
        }, 3200);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Abre o modal, guarda o foco anterior e bloqueia a rolagem.
    function abrirModal(modal) {
        // Verifica a condição antes de executar o bloco seguinte.
        if (
            // Compõe a operação com a expressão !modal ||.
            !modal ||
            // Compõe a operação com a expressão modal.classList.contains("mostrar-modal").
            modal.classList.contains("mostrar-modal")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão modal._focoAnterior = document.activeElement;.
        modal._focoAnterior = document.activeElement;
        // Adiciona a classe CSS para ativar o estado visual indicado.
        modal.classList.add("mostrar-modal");
        // Compõe a operação com a expressão modaisAbertos.push(modal);.
        modaisAbertos.push(modal);
        // Adiciona a classe CSS para ativar o estado visual indicado.
        document.body.classList.add("travado");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Fecha o modal, atualiza a lista de modais abertos e restaura o foco.
    function fecharModal(modal) {
        // Verifica a condição antes de executar o bloco seguinte.
        if (
            // Compõe a operação com a expressão !modal ||.
            !modal ||
            // Compõe a operação com a expressão !modal.classList.contains("mostrar-modal").
            !modal.classList.contains("mostrar-modal")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Remove a classe CSS associada ao estado visual indicado.
        modal.classList.remove("mostrar-modal");

        // Define indice com o valor ou expressão indicada.
        const indice = modaisAbertos.indexOf(modal);

        // Verifica a condição antes de executar o bloco seguinte.
        if (indice >= 0) {
            // Compõe a operação com a expressão modaisAbertos.splice(indice, 1);.
            modaisAbertos.splice(indice, 1);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (!modaisAbertos.length) {
            // Remove a classe CSS associada ao estado visual indicado.
            document.body.classList.remove("travado");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Move ou restaura o foco de teclado no elemento indicado.
        modal._focoAnterior?.focus?.();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Preenche a saudação, os dados da conta e o avatar do administrador.
    function preencherCabecalho(usuario) {
        // Define nomeCompleto com o valor ou expressão indicada.
        const nomeCompleto =
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            [
                // Compõe a operação com a expressão usuario.nome,.
                usuario.nome,
                // Compõe a operação com a expressão usuario.sobrenome.
                usuario.sobrenome
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ]
                // Mantém os itens que atendem à condição indicada.
                .filter(Boolean)
                // Continua a expressão com o método ou propriedade indicado.
                .join(" ") ||
            // Fornece o texto literal usado nesta operação.
            "Administrador";

        // Define primeiroNome com o valor ou expressão indicada.
        const primeiroNome = nomeCompleto
            // Remove os espaços no início e no final do texto.
            .trim()
            // Continua a expressão com o método ou propriedade indicado.
            .split(/\s+/)[0];

        // Define hora com o valor ou expressão indicada.
        const hora = new Date().getHours();

        // Define saudacao com o valor ou expressão indicada.
        const saudacao =
            // Compõe a operação com a expressão hora < 12.
            hora < 12
                // Seleciona este resultado quando a condição é verdadeira.
                ? "Bom dia"
                // Seleciona o resultado alternativo da condição.
                : hora < 18
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? "Boa tarde"
                    // Seleciona o resultado alternativo da condição.
                    : "Boa noite";

        // Define data com o valor ou expressão indicada.
        const data = new Date().toLocaleDateString(
            // Fornece o texto literal usado nesta operação.
            "pt-BR",
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade weekday com o valor indicado.
                weekday: "long",
                // Define a propriedade day com o valor indicado.
                day: "numeric",
                // Define a propriedade month com o valor indicado.
                month: "long"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar o bloco seguinte.
        if ($("saudacao")) {
            // Atualiza o texto exibido pelo elemento.
            $("saudacao").textContent =
                // Compõe a operação com a expressão `${saudacao} · ${data}`;.
                `${saudacao} · ${data}`;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if ($("nomeAdmin")) {
            // Atualiza a marcação HTML ou SVG exibida pelo elemento.
            $("nomeAdmin").innerHTML =
                // Compõe a operação com a expressão `Olá, <span class="nome-destaque">` +.
                `Olá, <span class="nome-destaque">` +
                // Compõe a operação com a expressão `${escapar(primeiroNome)}` +.
                `${escapar(primeiroNome)}` +
                // Compõe a operação com a expressão `</span>`;.
                `</span>`;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if ($("miniNome")) {
            // Atualiza o texto exibido pelo elemento.
            $("miniNome").textContent = primeiroNome;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if ($("ddNome")) {
            // Atualiza o texto exibido pelo elemento.
            $("ddNome").textContent = nomeCompleto;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if ($("ddEmail")) {
            // Atualiza o texto exibido pelo elemento.
            $("ddEmail").textContent =
                // Compõe a operação com a expressão usuario.email || "";.
                usuario.email || "";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define avatar com o valor ou expressão indicada.
        const avatar = $("avatarMini");

        // Verifica a condição antes de executar o bloco seguinte.
        if (!avatar) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Atualiza o texto exibido pelo elemento.
        avatar.textContent =
            // Compõe a operação com a expressão primeiroNome.charAt(0).toUpperCase();.
            primeiroNome.charAt(0).toUpperCase();

        // Define foto com o valor ou expressão indicada.
        const foto = normalizarFoto(
            // Compõe a operação com a expressão usuario.foto_perfil ||.
            usuario.foto_perfil ||
            // Compõe a operação com a expressão usuario.foto_url ||.
            usuario.foto_url ||
            // Compõe a operação com a expressão usuario.fotoUrl.
            usuario.fotoUrl
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar o bloco seguinte.
        if (!foto) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define imagem com o valor ou expressão indicada.
        const imagem = new Image();

        // Compõe a operação com a expressão imagem.className = "av-mini-img";.
        imagem.className = "av-mini-img";
        // Compõe a operação com a expressão imagem.alt = "";.
        imagem.alt = "";

        // Registra a função que responderá ao evento indicado.
        imagem.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "load",
            // Define a função executada nesta operação.
            () => {
                // Atualiza o texto exibido pelo elemento.
                avatar.textContent = "";
                // Insere o elemento criado no conteúdo do elemento pai.
                avatar.appendChild(imagem);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Compõe a operação com a expressão { once: true }.
            { once: true }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define o endereço da imagem que será carregada.
        imagem.src = foto;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Identifica o tema aplicado ao documento.
    function temaAtual() {
        // Retorna o resultado indicado e encerra esta execução da função.
        return (
            // Compõe a operação com a expressão document.documentElement.dataset.tema ===.
            document.documentElement.dataset.tema ===
            // Fornece o texto literal usado nesta operação.
            "claro"
                // Seleciona este resultado quando a condição é verdadeira.
                ? "claro"
                // Seleciona o resultado alternativo da condição.
                : "escuro"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Aplica o tema, salva a preferência e atualiza a cor usada pelo navegador.
    function aplicarTema(tema) {
        // Compõe a operação com a expressão document.documentElement.dataset.tema = tema;.
        document.documentElement.dataset.tema = tema;

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Grava a preferência na chave indicada do armazenamento.
            localStorage.setItem(CHAVE_TEMA, tema);
        // Trata uma falha na operação anterior.
        } catch {
            // Armazenamento indisponível.
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define meta com o valor ou expressão indicada.
        const meta = document.querySelector(
            // Fornece o texto literal usado nesta operação.
            'meta[name="theme-color"]'
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar o bloco seguinte.
        if (meta) {
            // Compõe a operação com a expressão meta.content =.
            meta.content =
                // Compõe a operação com a expressão tema === "claro".
                tema === "claro"
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? "#f3f5f8"
                    // Seleciona o resultado alternativo da condição.
                    : "#08080b";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Troca entre claro e escuro e avisa qual tema foi ativado.
    function alternarTema() {
        // Define novoTema com o valor ou expressão indicada.
        const novoTema =
            // Compõe a operação com a expressão temaAtual() === "claro".
            temaAtual() === "claro"
                // Seleciona este resultado quando a condição é verdadeira.
                ? "escuro"
                // Seleciona o resultado alternativo da condição.
                : "claro";

        // Compõe a operação com a expressão aplicarTema(novoTema);.
        aplicarTema(novoTema);

        // Compõe a operação com a expressão mostrarToast(.
        mostrarToast(
            // Compõe a operação com a expressão `Tema ${novoTema} ativado`,.
            `Tema ${novoTema} ativado`,
            // Fornece o texto literal usado nesta operação.
            "info"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Recupera a preferência visual e registra o botão de alternância.
    function configurarTema() {
        // Inicializa temaSalvo com o valor ou expressão indicada.
        let temaSalvo = "escuro";

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Compõe a operação com a expressão temaSalvo =.
            temaSalvo =
                // Lê a chave indicada do armazenamento.
                localStorage.getItem(CHAVE_TEMA) ||
                // Compõe a operação com a expressão document.documentElement.dataset.tema ||.
                document.documentElement.dataset.tema ||
                // Fornece o texto literal usado nesta operação.
                "escuro";
        // Trata uma falha na operação anterior.
        } catch {
            // Compõe a operação com a expressão temaSalvo = "escuro";.
            temaSalvo = "escuro";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão aplicarTema(.
        aplicarTema(
            // Compõe a operação com a expressão temaSalvo === "claro".
            temaSalvo === "claro"
                // Seleciona este resultado quando a condição é verdadeira.
                ? "claro"
                // Seleciona o resultado alternativo da condição.
                : "escuro"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Registra a função que responderá ao evento indicado.
        $("btnTema")?.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "click",
            // Usa o valor de alternarTema na expressão em andamento.
            alternarTema
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Configura a abertura e o fechamento do menu da conta.
    function configurarMenuUsuario() {
        // Define botao com o valor ou expressão indicada.
        const botao = $("btnConfig");
        // Define menu com o valor ou expressão indicada.
        const menu = $("menuConfig");

        // Verifica a condição antes de executar o bloco seguinte.
        if (!botao || !menu) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Atualiza a visibilidade e o estado acessível do menu da conta.
        function alternarMenu(abrir) {
            // Define aberto com o valor ou expressão indicada.
            const aberto =
                // Compõe a operação com a expressão abrir ??.
                abrir ??
                // Compõe a operação com a expressão !menu.classList.contains("mostrar");.
                !menu.classList.contains("mostrar");

            // Ativa ou desativa a classe CSS conforme a condição indicada.
            menu.classList.toggle(
                // Fornece o texto literal usado nesta operação.
                "mostrar",
                // Usa o valor de aberto na expressão em andamento.
                aberto
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define o atributo indicado no elemento.
            botao.setAttribute(
                // Fornece o texto literal usado nesta operação.
                "aria-expanded",
                // Compõe a operação com a expressão String(aberto).
                String(aberto)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Registra a função que responderá ao evento indicado.
        botao.addEventListener("click", (evento) => {
            // Impede que o evento alcance os elementos ancestrais.
            evento.stopPropagation();
            // Executa alternarMenu para atualizar esta etapa do painel.
            alternarMenu();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Registra a função que responderá ao evento indicado.
        document.addEventListener("click", (evento) => {
            // Verifica a condição antes de executar o bloco seguinte.
            if (
                // Compõe a operação com a expressão !menu.contains(evento.target) &&.
                !menu.contains(evento.target) &&
                // Compõe a operação com a expressão !botao.contains(evento.target).
                !botao.contains(evento.target)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Compõe a operação com a expressão alternarMenu(false);.
                alternarMenu(false);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Registra a função que responderá ao evento indicado.
        $("gatilhoSair")?.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "click",
            // Define a função executada nesta operação.
            (evento) => {
                // Impede a ação padrão do navegador para este evento.
                evento.preventDefault();
                // Compõe a operação com a expressão alternarMenu(false);.
                alternarMenu(false);

                // Compõe a operação com a expressão abrirModal(.
                abrirModal(
                    // Compõe a operação com a expressão $("modalSairContainer").
                    $("modalSairContainer")
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Move ou restaura o foco de teclado no elemento indicado.
                $("btnCancelarSair")?.focus();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Configura a confirmação de saída e o encerramento da sessão.
    function configurarSaida() {
        // Define modal com o valor ou expressão indicada.
        const modal = $("modalSairContainer");

        // Verifica a condição antes de executar o bloco seguinte.
        if (!modal) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Registra a função que responderá ao evento indicado.
        $("btnCancelarSair")?.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "click",
            // Define a função executada nesta operação.
            () => fecharModal(modal)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Registra a função que responderá ao evento indicado.
        modal.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "mousedown",
            // Define a função executada nesta operação.
            (evento) => {
                // Verifica a condição antes de executar o bloco seguinte.
                if (evento.target === modal) {
                    // Compõe a operação com a expressão fecharModal(modal);.
                    fecharModal(modal);
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Registra a função que responderá ao evento indicado.
        $("btnSair")?.addEventListener("click", () => {
            // Executa limparSessao para atualizar esta etapa do painel.
            limparSessao();
            // Abre o destino substituindo a entrada atual no histórico.
            window.location.replace(LOGIN_URL);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define os atalhos de navegação e ações disponíveis na paleta de comandos.
    function obterComandos() {
        // Define navegar com o valor ou expressão indicada.
        const navegar = (url) => () => {
            // Compõe a operação com a expressão window.location.href = url;.
            window.location.href = url;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Retorna o resultado indicado e encerra esta execução da função.
        return [
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade grupo com o valor indicado.
                grupo: "Ir para",
                // Define a propriedade icone com o valor indicado.
                icone: "i-shield",
                // Define a propriedade titulo com o valor indicado.
                titulo: "Painel administrativo",
                // Define a propriedade dica com o valor indicado.
                dica: "Início",
                // Define a propriedade pesquisa com o valor indicado.
                pesquisa: "inicio painel dashboard resumo",
                // Define a propriedade acao com o valor indicado.
                acao: navegar("/pages/painel-admin.html")
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade grupo com o valor indicado.
                grupo: "Ir para",
                // Define a propriedade icone com o valor indicado.
                icone: "i-users",
                // Define a propriedade titulo com o valor indicado.
                titulo: "Usuários",
                // Define a propriedade dica com o valor indicado.
                dica: "Contas e bloqueios",
                // Define a propriedade pesquisa com o valor indicado.
                pesquisa: "usuarios contas clientes empresas",
                // Define a propriedade acao com o valor indicado.
                acao: navegar("/pages/usuarios.html")
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade grupo com o valor indicado.
                grupo: "Ir para",
                // Define a propriedade icone com o valor indicado.
                icone: "i-check",
                // Define a propriedade titulo com o valor indicado.
                titulo: "Moderação",
                // Define a propriedade dica com o valor indicado.
                dica: "Anúncios e denúncias",
                // Define a propriedade pesquisa com o valor indicado.
                pesquisa: "moderacao anuncios denuncias",
                // Define a propriedade acao com o valor indicado.
                acao: navegar("/pages/moderacao.html")
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade grupo com o valor indicado.
                grupo: "Ir para",
                // Define a propriedade icone com o valor indicado.
                icone: "i-car",
                // Define a propriedade titulo com o valor indicado.
                titulo: "Catálogo",
                // Define a propriedade dica com o valor indicado.
                dica: "Veículos",
                // Define a propriedade pesquisa com o valor indicado.
                pesquisa: "catalogo veiculos carros",
                // Define a propriedade acao com o valor indicado.
                acao: navegar("/pages/catalogo.html")
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade grupo com o valor indicado.
                grupo: "Ir para",
                // Define a propriedade icone com o valor indicado.
                icone: "i-user",
                // Define a propriedade titulo com o valor indicado.
                titulo: "Minha conta",
                // Define a propriedade dica com o valor indicado.
                dica: "Dados pessoais",
                // Define a propriedade pesquisa com o valor indicado.
                pesquisa: "perfil minha conta",
                // Define a propriedade acao com o valor indicado.
                acao: navegar("/pages/perfil.html")
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade grupo com o valor indicado.
                grupo: "Ir para",
                // Define a propriedade icone com o valor indicado.
                icone: "i-home",
                // Define a propriedade titulo com o valor indicado.
                titulo: "Ver o site",
                // Define a propriedade dica com o valor indicado.
                dica: "Página inicial",
                // Define a propriedade pesquisa com o valor indicado.
                pesquisa: "site home inicio",
                // Define a propriedade acao com o valor indicado.
                acao: navegar("/pages/index.html")
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade grupo com o valor indicado.
                grupo: "Ações",
                // Define a propriedade icone com o valor indicado.
                icone: "i-refresh",
                // Define a propriedade titulo com o valor indicado.
                titulo: "Atualizar dados",
                // Define a propriedade dica com o valor indicado.
                dica: "Recarregar painel",
                // Define a propriedade pesquisa com o valor indicado.
                pesquisa: "atualizar recarregar refresh",
                // Define a propriedade acao com o valor indicado.
                acao: () => atualizarPainel(true)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade grupo com o valor indicado.
                grupo: "Ações",
                // Define a propriedade icone com o valor indicado.
                icone:
                    // Compõe a operação com a expressão temaAtual() === "claro".
                    temaAtual() === "claro"
                        // Seleciona este resultado quando a condição é verdadeira.
                        ? "i-moon"
                        // Seleciona o resultado alternativo da condição.
                        : "i-sun",
                // Define a propriedade titulo com o valor indicado.
                titulo: "Alternar tema",
                // Define a propriedade dica com o valor indicado.
                dica: "Claro ou escuro",
                // Define a propriedade pesquisa com o valor indicado.
                pesquisa: "tema claro escuro",
                // Define a propriedade acao com o valor indicado.
                acao: alternarTema
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade grupo com o valor indicado.
                grupo: "Ações",
                // Define a propriedade icone com o valor indicado.
                icone: "i-logout",
                // Define a propriedade titulo com o valor indicado.
                titulo: "Sair",
                // Define a propriedade dica com o valor indicado.
                dica: "Encerrar sessão",
                // Define a propriedade pesquisa com o valor indicado.
                pesquisa: "sair logout deslogar",
                // Define a propriedade acao com o valor indicado.
                acao: () => {
                    // Compõe a operação com a expressão abrirModal(.
                    abrirModal(
                        // Compõe a operação com a expressão $("modalSairContainer").
                        $("modalSairContainer")
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ];
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Filtra os comandos pelo texto pesquisado e monta a lista de resultados.
    function renderizarPaleta() {
        // Define lista com o valor ou expressão indicada.
        const lista = $("paletaLista");
        // Define campo com o valor ou expressão indicada.
        const campo = $("paletaInput");

        // Verifica a condição antes de executar o bloco seguinte.
        if (!lista || !campo) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define termos com o valor ou expressão indicada.
        const termos = normalizar(campo.value)
            // Continua a expressão com o método ou propriedade indicado.
            .split(/\s+/)
            // Mantém os itens que atendem à condição indicada.
            .filter(Boolean);

        // Mantém os itens que atendem à condição indicada.
        comandosFiltrados = obterComandos().filter(
            // Define a função executada nesta operação.
            (comando) => {
                // Define conteudo com o valor ou expressão indicada.
                const conteudo = normalizar(
                    // Compõe a operação com a expressão `${comando.grupo} ` +.
                    `${comando.grupo} ` +
                    // Compõe a operação com a expressão `${comando.titulo} ` +.
                    `${comando.titulo} ` +
                    // Compõe a operação com a expressão `${comando.dica} ` +.
                    `${comando.dica} ` +
                    // Compõe a operação com a expressão `${comando.pesquisa}`.
                    `${comando.pesquisa}`
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Retorna o resultado indicado e encerra esta execução da função.
                return termos.every(
                    // Define a função executada nesta operação.
                    (termo) =>
                        // Compõe a operação com a expressão conteudo.includes(termo).
                        conteudo.includes(termo)
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar o bloco seguinte.
        if (!comandosFiltrados.length) {
            // Atualiza a marcação HTML ou SVG exibida pelo elemento.
            lista.innerHTML =
                // Compõe a operação com a expressão `<li class="paleta-vazia">` +.
                `<li class="paleta-vazia">` +
                // Compõe a operação com a expressão `Nenhum resultado encontrado.` +.
                `Nenhum resultado encontrado.` +
                // Compõe a operação com a expressão `</li>`;.
                `</li>`;

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão comandoSelecionado = Math.min(.
        comandoSelecionado = Math.min(
            // Usa o valor de comandoSelecionado na expressão em andamento.
            comandoSelecionado,
            // Compõe a operação com a expressão comandosFiltrados.length - 1.
            comandosFiltrados.length - 1
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicializa html com o valor ou expressão indicada.
        let html = "";
        // Inicializa grupoAtual com o valor ou expressão indicada.
        let grupoAtual = "";

        // Executa a função indicada para cada item da coleção.
        comandosFiltrados.forEach(
            // Define a função executada nesta operação.
            (comando, indice) => {
                // Verifica a condição antes de executar o bloco seguinte.
                if (comando.grupo !== grupoAtual) {
                    // Compõe a operação com a expressão grupoAtual = comando.grupo;.
                    grupoAtual = comando.grupo;

                    // Compõe a operação com a expressão html +=.
                    html +=
                        // Compõe a operação com a expressão `<li class="paleta-grupo" ` +.
                        `<li class="paleta-grupo" ` +
                        // Compõe a operação com a expressão `role="presentation">` +.
                        `role="presentation">` +
                        // Compõe a operação com a expressão `${escapar(grupoAtual)}` +.
                        `${escapar(grupoAtual)}` +
                        // Compõe a operação com a expressão `</li>`;.
                        `</li>`;
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Compõe a operação com a expressão html +=.
                html +=
                    // Compõe a operação com a expressão `<li role="option" ` +.
                    `<li role="option" ` +
                    // Compõe a operação com a expressão `data-i="${indice}" ` +.
                    `data-i="${indice}" ` +
                    // Linha 1 do modelo. Compõe o conteúdo dinâmico com `aria-selected="${.
                    // Linha 2 do modelo. Compõe o conteúdo dinâmico com indice === comandoSelecionado.
                    // Linha 3 do modelo. Compõe o conteúdo dinâmico com }" ` +.
                    `aria-selected="${
                        indice === comandoSelecionado
                    }" ` +
                    // Linha 1 do modelo. Compõe o conteúdo dinâmico com `class="${.
                    // Linha 2 do modelo. Compõe o conteúdo dinâmico com indice === comandoSelecionado.
                    // Linha 3 do modelo. Compõe o conteúdo dinâmico com ? "sel".
                    // Linha 4 do modelo. Compõe o conteúdo dinâmico com : "".
                    // Linha 5 do modelo. Compõe o conteúdo dinâmico com }">` +.
                    `class="${
                        indice === comandoSelecionado
                            ? "sel"
                            : ""
                    }">` +
                    // Compõe a operação com a expressão `${icone(comando.icone)}` +.
                    `${icone(comando.icone)}` +
                    // Compõe a operação com a expressão `<span>${escapar(comando.titulo)}</span>` +.
                    `<span>${escapar(comando.titulo)}</span>` +
                    // Compõe a operação com a expressão `<small>${escapar(comando.dica)}</small>` +.
                    `<small>${escapar(comando.dica)}</small>` +
                    // Compõe a operação com a expressão `</li>`;.
                    `</li>`;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Atualiza a marcação HTML ou SVG exibida pelo elemento.
        lista.innerHTML = html;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Atualiza o comando selecionado e mantém o item visível quando solicitado.
    function atualizarSelecaoPaleta(rolar = true) {
        // Define lista com o valor ou expressão indicada.
        const lista = $("paletaLista");

        // Verifica a condição antes de executar o bloco seguinte.
        if (!lista) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Usa o valor de lista na expressão em andamento.
        lista
            // Continua a expressão com o método ou propriedade indicado.
            .querySelectorAll("li[data-i]")
            // Executa a função indicada para cada item da coleção.
            .forEach((item) => {
                // Define selecionado com o valor ou expressão indicada.
                const selecionado =
                    // Compõe a operação com a expressão Number(item.dataset.i) ===.
                    Number(item.dataset.i) ===
                    // Usa o valor de comandoSelecionado na expressão em andamento.
                    comandoSelecionado;

                // Ativa ou desativa a classe CSS conforme a condição indicada.
                item.classList.toggle(
                    // Fornece o texto literal usado nesta operação.
                    "sel",
                    // Usa o valor de selecionado na expressão em andamento.
                    selecionado
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Define o atributo indicado no elemento.
                item.setAttribute(
                    // Fornece o texto literal usado nesta operação.
                    "aria-selected",
                    // Compõe a operação com a expressão String(selecionado).
                    String(selecionado)
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Verifica a condição antes de executar o bloco seguinte.
                if (selecionado && rolar) {
                    // Compõe a operação com a expressão item.scrollIntoView({.
                    item.scrollIntoView({
                        // Define a propriedade block com o valor indicado.
                        block: "nearest"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    });
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Executa a ação associada ao comando indicado.
    function executarComando(indice) {
        // Define comando com o valor ou expressão indicada.
        const comando =
            // Compõe a operação com a expressão comandosFiltrados[indice];.
            comandosFiltrados[indice];

        // Verifica a condição antes de executar o bloco seguinte.
        if (!comando) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão fecharModal($("paleta"));.
        fecharModal($("paleta"));

        // Agenda a função para depois do intervalo informado em milissegundos.
        window.setTimeout(
            // Compõe a operação com a expressão comando.acao,.
            comando.acao,
            // Usa o valor de 50 na expressão em andamento.
            50
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Abre a paleta e prepara seu campo de pesquisa.
    function abrirPaleta() {
        // Define modal com o valor ou expressão indicada.
        const modal = $("paleta");
        // Define campo com o valor ou expressão indicada.
        const campo = $("paletaInput");

        // Verifica a condição antes de executar o bloco seguinte.
        if (!modal || !campo) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão campo.value = "";.
        campo.value = "";
        // Compõe a operação com a expressão comandoSelecionado = 0;.
        comandoSelecionado = 0;

        // Executa renderizarPaleta para atualizar esta etapa do painel.
        renderizarPaleta();
        // Compõe a operação com a expressão abrirModal(modal);.
        abrirModal(modal);

        // Agenda a função para depois do intervalo informado em milissegundos.
        window.setTimeout(
            // Move ou restaura o foco de teclado no elemento indicado.
            () => campo.focus(),
            // Usa o valor de 40 na expressão em andamento.
            40
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Configura pesquisa, cliques e navegação por teclado na paleta.
    function configurarPaleta() {
        // Define modal com o valor ou expressão indicada.
        const modal = $("paleta");
        // Define campo com o valor ou expressão indicada.
        const campo = $("paletaInput");
        // Define lista com o valor ou expressão indicada.
        const lista = $("paletaLista");

        // Verifica a condição antes de executar o bloco seguinte.
        if (!modal || !campo || !lista) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Registra a função que responderá ao evento indicado.
        $("btnPaleta")?.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "click",
            // Usa o valor de abrirPaleta na expressão em andamento.
            abrirPaleta
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Registra a função que responderá ao evento indicado.
        modal.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "mousedown",
            // Define a função executada nesta operação.
            (evento) => {
                // Verifica a condição antes de executar o bloco seguinte.
                if (evento.target === modal) {
                    // Compõe a operação com a expressão fecharModal(modal);.
                    fecharModal(modal);
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Registra a função que responderá ao evento indicado.
        campo.addEventListener("input", () => {
            // Compõe a operação com a expressão comandoSelecionado = 0;.
            comandoSelecionado = 0;
            // Executa renderizarPaleta para atualizar esta etapa do painel.
            renderizarPaleta();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Registra a função que responderá ao evento indicado.
        campo.addEventListener("keydown", (evento) => {
            // Verifica a condição antes de executar o bloco seguinte.
            if (!comandosFiltrados.length) {
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar o bloco seguinte.
            if (evento.key === "ArrowDown") {
                // Impede a ação padrão do navegador para este evento.
                evento.preventDefault();

                // Compõe a operação com a expressão comandoSelecionado =.
                comandoSelecionado =
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    (
                        // Compõe a operação com a expressão comandoSelecionado + 1.
                        comandoSelecionado + 1
                    // Compõe a operação com a expressão ) %.
                    ) %
                    // Compõe a operação com a expressão comandosFiltrados.length;.
                    comandosFiltrados.length;

                // Executa atualizarSelecaoPaleta para atualizar esta etapa do painel.
                atualizarSelecaoPaleta();
            // Testa a condição alternativa quando a anterior não foi atendida.
            } else if (evento.key === "ArrowUp") {
                // Impede a ação padrão do navegador para este evento.
                evento.preventDefault();

                // Compõe a operação com a expressão comandoSelecionado =.
                comandoSelecionado =
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    (
                        // Compõe a operação com a expressão comandoSelecionado -.
                        comandoSelecionado -
                        // Compõe a operação com a expressão 1 +.
                        1 +
                        // Compõe a operação com a expressão comandosFiltrados.length.
                        comandosFiltrados.length
                    // Compõe a operação com a expressão ) %.
                    ) %
                    // Compõe a operação com a expressão comandosFiltrados.length;.
                    comandosFiltrados.length;

                // Executa atualizarSelecaoPaleta para atualizar esta etapa do painel.
                atualizarSelecaoPaleta();
            // Testa a condição alternativa quando a anterior não foi atendida.
            } else if (evento.key === "Enter") {
                // Impede a ação padrão do navegador para este evento.
                evento.preventDefault();
                // Compõe a operação com a expressão executarComando(comandoSelecionado);.
                executarComando(comandoSelecionado);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Registra a função que responderá ao evento indicado.
        lista.addEventListener("mousemove", (evento) => {
            // Define item com o valor ou expressão indicada.
            const item =
                // Compõe a operação com a expressão evento.target.closest("li[data-i]");.
                evento.target.closest("li[data-i]");

            // Verifica a condição antes de executar o bloco seguinte.
            if (!item) {
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão comandoSelecionado =.
            comandoSelecionado =
                // Compõe a operação com a expressão Number(item.dataset.i);.
                Number(item.dataset.i);

            // Compõe a operação com a expressão atualizarSelecaoPaleta(false);.
            atualizarSelecaoPaleta(false);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Registra a função que responderá ao evento indicado.
        lista.addEventListener("click", (evento) => {
            // Define item com o valor ou expressão indicada.
            const item =
                // Compõe a operação com a expressão evento.target.closest("li[data-i]");.
                evento.target.closest("li[data-i]");

            // Verifica a condição antes de executar o bloco seguinte.
            if (item) {
                // Compõe a operação com a expressão executarComando(.
                executarComando(
                    // Compõe a operação com a expressão Number(item.dataset.i).
                    Number(item.dataset.i)
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Configura a atualização manual e a preferência de atualização automática.
    function configurarAtualizacao() {
        // Registra a função que responderá ao evento indicado.
        $("btnAtualizar")?.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "click",
            // Define a função executada nesta operação.
            () => atualizarPainel(true)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Registra a função que responderá ao evento indicado.
        $("btnTentar")?.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "click",
            // Define a função executada nesta operação.
            () => atualizarPainel(true)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define automatico com o valor ou expressão indicada.
        const automatico = $("autoAtualizar");

        // Verifica a condição antes de executar o bloco seguinte.
        if (!automatico) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Compõe a operação com a expressão automatico.checked =.
            automatico.checked =
                // Lê a chave indicada do armazenamento.
                localStorage.getItem(CHAVE_AUTO) === "1";
        // Trata uma falha na operação anterior.
        } catch {
            // Compõe a operação com a expressão automatico.checked = false;.
            automatico.checked = false;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Atualiza o temporizador usado para recarregar os dados automaticamente.
        function aplicarIntervalo() {
            // Interrompe o temporizador de execução repetida anterior.
            window.clearInterval(intervaloAutomatico);
            // Compõe a operação com a expressão intervaloAutomatico = null;.
            intervaloAutomatico = null;

            // Verifica a condição antes de executar o bloco seguinte.
            if (automatico.checked) {
                // Compõe a operação com a expressão intervaloAutomatico =.
                intervaloAutomatico =
                    // Agenda a execução repetida da função no intervalo informado.
                    window.setInterval(() => {
                        // Verifica a condição antes de executar o bloco seguinte.
                        if (!document.hidden) {
                            // Executa atualizarPainel para atualizar esta etapa do painel.
                            atualizarPainel();
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        }
                    // Compõe a operação com a expressão }, TEMPO_AUTO);.
                    }, TEMPO_AUTO);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Registra a função que responderá ao evento indicado.
        automatico.addEventListener("change", () => {
            // Inicia a operação cujas falhas serão tratadas no catch.
            try {
                // Grava a preferência na chave indicada do armazenamento.
                localStorage.setItem(
                    // Usa o valor de CHAVE_AUTO na expressão em andamento.
                    CHAVE_AUTO,
                    // Compõe a operação com a expressão automatico.checked ? "1" : "0".
                    automatico.checked ? "1" : "0"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Trata uma falha na operação anterior.
            } catch {
                // Ignora falha.
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Executa aplicarIntervalo para atualizar esta etapa do painel.
            aplicarIntervalo();

            // Compõe a operação com a expressão mostrarToast(.
            mostrarToast(
                // Compõe a operação com a expressão automatico.checked.
                automatico.checked
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? "Atualização automática ativada"
                    // Seleciona o resultado alternativo da condição.
                    : "Atualização automática desativada",
                // Fornece o texto literal usado nesta operação.
                "info"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Executa aplicarIntervalo para atualizar esta etapa do painel.
        aplicarIntervalo();

        // Registra a função que responderá ao evento indicado.
        document.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "visibilitychange",
            // Define a função executada nesta operação.
            () => {
                // Verifica a condição antes de executar o bloco seguinte.
                if (
                    // Consulta ou atualiza a visibilidade do elemento.
                    !document.hidden &&
                    // Compõe a operação com a expressão automatico.checked &&.
                    automatico.checked &&
                    // Compõe a operação com a expressão Date.now() - ultimaAtualizacao >.
                    Date.now() - ultimaAtualizacao >
                        // Usa o valor de TEMPO_AUTO na expressão em andamento.
                        TEMPO_AUTO
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Executa atualizarPainel para atualizar esta etapa do painel.
                    atualizarPainel();
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Registra os atalhos e eventos gerais do painel.
    function configurarEventosGlobais() {
        // Registra a função que responderá ao evento indicado.
        document.addEventListener("keydown", (evento) => {
            // Verifica a condição antes de executar o bloco seguinte.
            if (
                // Compõe a operação com a expressão (evento.ctrlKey || evento.metaKey) &&.
                (evento.ctrlKey || evento.metaKey) &&
                // Compõe a operação com a expressão evento.key.toLowerCase() === "k".
                evento.key.toLowerCase() === "k"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Impede a ação padrão do navegador para este evento.
                evento.preventDefault();

                // Define paleta com o valor ou expressão indicada.
                const paleta = $("paleta");

                // Verifica a condição antes de executar o bloco seguinte.
                if (
                    // Compõe a operação com a expressão paleta?.classList.contains(.
                    paleta?.classList.contains(
                        // Fornece o texto literal usado nesta operação.
                        "mostrar-modal"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Compõe a operação com a expressão fecharModal(paleta);.
                    fecharModal(paleta);
                // Executa o caminho alternativo da condição anterior.
                } else {
                    // Executa abrirPaleta para atualizar esta etapa do painel.
                    abrirPaleta();
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar o bloco seguinte.
            if (
                // Compõe a operação com a expressão evento.key === "Escape" &&.
                evento.key === "Escape" &&
                // Compõe a operação com a expressão modaisAbertos.length.
                modaisAbertos.length
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Compõe a operação com a expressão fecharModal(.
                fecharModal(
                    // Compõe a operação com a expressão modaisAbertos[.
                    modaisAbertos[
                        // Compõe a operação com a expressão modaisAbertos.length - 1.
                        modaisAbertos.length - 1
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Define topbar com o valor ou expressão indicada.
        const topbar =
            // Compõe a operação com a expressão document.querySelector(".topbar");.
            document.querySelector(".topbar");

        // Atualiza a aparência da barra superior conforme a rolagem.
        function atualizarTopbar() {
            // Ativa ou desativa a classe CSS conforme a condição indicada.
            topbar?.classList.toggle(
                // Fornece o texto literal usado nesta operação.
                "rolou",
                // Compõe a operação com a expressão window.scrollY > 8.
                window.scrollY > 8
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Registra a função que responderá ao evento indicado.
        window.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "scroll",
            // Usa o valor de atualizarTopbar na expressão em andamento.
            atualizarTopbar,
            // Compõe a operação com a expressão { passive: true }.
            { passive: true }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Executa atualizarTopbar para atualizar esta etapa do painel.
        atualizarTopbar();

        // Registra a função que responderá ao evento indicado.
        window.addEventListener("storage", (evento) => {
            // Verifica a condição antes de executar o bloco seguinte.
            if (
                // Compõe a operação com a expressão evento.key !== null &&.
                evento.key !== null &&
                // Compõe a operação com a expressão !CHAVES_USUARIO.includes(evento.key).
                !CHAVES_USUARIO.includes(evento.key)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define usuario com o valor ou expressão indicada.
            const usuario = lerUsuario();

            // Verifica a condição antes de executar o bloco seguinte.
            if (!usuario) {
                // Abre o destino substituindo a entrada atual no histórico.
                window.location.replace(LOGIN_URL);
            // Testa a condição alternativa quando a anterior não foi atendida.
            } else if (!usuarioEhAdmin(usuario)) {
                // Abre o destino substituindo a entrada atual no histórico.
                window.location.replace(
                    // Compõe a operação com a expressão rotaDoUsuario(usuario).
                    rotaDoUsuario(usuario)
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão class ErroApi extends Error {.
    class ErroApi extends Error {
        // Compõe a operação com a expressão constructor(mensagem, status = 0) {.
        constructor(mensagem, status = 0) {
            // Compõe a operação com a expressão super(mensagem);.
            super(mensagem);
            // Compõe a operação com a expressão this.name = "ErroApi";.
            this.name = "ErroApi";
            // Compõe a operação com a expressão this.status = status;.
            this.status = status;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Consulta o resumo administrativo com autenticação e tratamento de falhas.
    async function buscarResumo() {
        // Define controle com o valor ou expressão indicada.
        const controle = new AbortController();

        // Define limite com o valor ou expressão indicada.
        const limite = window.setTimeout(
            // Define a função executada nesta operação.
            () => controle.abort(),
            // Usa o valor de TEMPO_LIMITE na expressão em andamento.
            TEMPO_LIMITE
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Define headers com o valor ou expressão indicada.
            const headers = {
                // Define a propriedade Accept com o valor indicado.
                Accept: "application/json"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            };

            // Define token com o valor ou expressão indicada.
            const token = obterToken();

            // Verifica a condição antes de executar o bloco seguinte.
            if (token) {
                // Compõe a operação com a expressão headers.Authorization =.
                headers.Authorization =
                    // Compõe a operação com a expressão `Bearer ${token}`;.
                    `Bearer ${token}`;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define resposta com o valor ou expressão indicada.
            const resposta = await fetch(API_RESUMO, {
                // Define a propriedade method com o valor indicado.
                method: "GET",
                // Usa o valor de headers na expressão em andamento.
                headers,
                // Define a propriedade credentials com o valor indicado.
                credentials: "same-origin",
                // Define a propriedade cache com o valor indicado.
                cache: "no-store",
                // Define a propriedade signal com o valor indicado.
                signal: controle.signal
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });

            // Inicializa corpo com o valor ou expressão indicada.
            let corpo = null;

            // Inicia a operação cujas falhas serão tratadas no catch.
            try {
                // Compõe a operação com a expressão corpo = await resposta.json();.
                corpo = await resposta.json();
            // Trata uma falha na operação anterior.
            } catch {
                // Compõe a operação com a expressão corpo = null;.
                corpo = null;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar o bloco seguinte.
            if (
                // Compõe a operação com a expressão !resposta.ok ||.
                !resposta.ok ||
                // Compõe a operação com a expressão !corpo ||.
                !corpo ||
                // Compõe a operação com a expressão corpo.sucesso === false.
                corpo.sucesso === false
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Lança o erro indicado para o tratamento de falhas.
                throw new ErroApi(
                    // Compõe a operação com a expressão corpo?.mensagem ||.
                    corpo?.mensagem ||
                    // Compõe a operação com a expressão corpo?.erro ||.
                    corpo?.erro ||
                    // Compõe a operação com a expressão `Falha HTTP ${resposta.status}.`,.
                    `Falha HTTP ${resposta.status}.`,
                    // Compõe a operação com a expressão resposta.status.
                    resposta.status
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define dados com o valor ou expressão indicada.
            const dados =
                // Compõe a operação com a expressão corpo.dados ||.
                corpo.dados ||
                // Compõe a operação com a expressão corpo.resumo ||.
                corpo.resumo ||
                // Compõe a operação com a expressão corpo.data ||.
                corpo.data ||
                // Usa o valor de corpo na expressão em andamento.
                corpo;

            // Verifica a condição antes de executar o bloco seguinte.
            if (
                // Compõe a operação com a expressão !dados ||.
                !dados ||
                // Compõe a operação com a expressão typeof dados !== "object".
                typeof dados !== "object"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Lança o erro indicado para o tratamento de falhas.
                throw new ErroApi(
                    // Fornece o texto literal usado nesta operação.
                    "O servidor retornou dados inválidos.",
                    // Compõe a operação com a expressão resposta.status.
                    resposta.status
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Retorna o resultado indicado e encerra esta execução da função.
            return dados;
        // Trata uma falha na operação anterior.
        } catch (erro) {
            // Verifica a condição antes de executar o bloco seguinte.
            if (erro instanceof ErroApi) {
                // Lança o erro indicado para o tratamento de falhas.
                throw erro;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar o bloco seguinte.
            if (erro.name === "AbortError") {
                // Lança o erro indicado para o tratamento de falhas.
                throw new ErroApi(
                    // Fornece o texto literal usado nesta operação.
                    "O servidor demorou para responder."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Lança o erro indicado para o tratamento de falhas.
            throw new ErroApi(
                // Fornece o texto literal usado nesta operação.
                "Não foi possível conectar ao servidor."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Executa a finalização após sucesso ou falha.
        } finally {
            // Cancela o temporizador indicado.
            window.clearTimeout(limite);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Atualiza o indicador visual e textual de estado do painel.
    function definirIndicador(estado, texto) {
        // Define indicador com o valor ou expressão indicada.
        const indicador = $("atualizadoEm");

        // Verifica a condição antes de executar o bloco seguinte.
        if (!indicador) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Atualiza o texto exibido pelo elemento.
        indicador.textContent = texto;

        // Ativa ou desativa a classe CSS conforme a condição indicada.
        indicador.classList.toggle(
            // Fornece o texto literal usado nesta operação.
            "carregando",
            // Compõe a operação com a expressão estado === "carregando".
            estado === "carregando"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Ativa ou desativa a classe CSS conforme a condição indicada.
        indicador.classList.toggle(
            // Fornece o texto literal usado nesta operação.
            "erro",
            // Compõe a operação com a expressão estado === "erro".
            estado === "erro"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Exibe a mensagem de falha na área de erro.
    function mostrarErro(mensagem) {
        // Verifica a condição antes de executar o bloco seguinte.
        if ($("avisoErroTexto")) {
            // Atualiza o texto exibido pelo elemento.
            $("avisoErroTexto").textContent = mensagem;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if ($("avisoErro")) {
            // Consulta ou atualiza a visibilidade do elemento.
            $("avisoErro").hidden = false;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Oculta o aviso de falha anterior.
    function ocultarErro() {
        // Verifica a condição antes de executar o bloco seguinte.
        if ($("avisoErro")) {
            // Consulta ou atualiza a visibilidade do elemento.
            $("avisoErro").hidden = true;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Apresenta o estado de falha quando o painel ainda não possui dados.
    function exibirFalhaInicial() {
        // Define mensagem com o valor ou expressão indicada.
        const mensagem =
            // Compõe a operação com a expressão `<div class="vazio-lista falha">` +.
            `<div class="vazio-lista falha">` +
            // Compõe a operação com a expressão `Não foi possível carregar.` +.
            `Não foi possível carregar.` +
            // Compõe a operação com a expressão `</div>`;.
            `</div>`;

        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        [
            // Fornece o texto literal usado nesta operação.
            "grafico",
            // Fornece o texto literal usado nesta operação.
            "pendencias",
            // Fornece o texto literal usado nesta operação.
            "donut",
            // Fornece o texto literal usado nesta operação.
            "listaUsuarios",
            // Fornece o texto literal usado nesta operação.
            "listaAnuncios"
        // Executa a função indicada para cada item da coleção.
        ].forEach((id) => {
            // Verifica a condição antes de executar o bloco seguinte.
            if ($(id)) {
                // Atualiza a marcação HTML ou SVG exibida pelo elemento.
                $(id).innerHTML = mensagem;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Usa o valor de document na expressão em andamento.
        document
            // Continua a expressão com o método ou propriedade indicado.
            .querySelectorAll("[data-kpi]")
            // Executa a função indicada para cada item da coleção.
            .forEach((elemento) => {
                // Atualiza o texto exibido pelo elemento.
                elemento.textContent = "—";
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Busca o resumo, atualiza os blocos e trata o estado de carregamento.
    async function atualizarPainel(manual = false) {
        // Verifica a condição antes de executar o bloco seguinte.
        if (carregando) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão carregando = true;.
        carregando = true;

        // Define botao com o valor ou expressão indicada.
        const botao = $("btnAtualizar");

        // Verifica a condição antes de executar o bloco seguinte.
        if (botao) {
            // Define se o controle pode receber interação.
            botao.disabled = true;
            // Adiciona a classe CSS para ativar o estado visual indicado.
            botao.classList.add("girando");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão definirIndicador(.
        definirIndicador(
            // Fornece o texto literal usado nesta operação.
            "carregando",
            // Fornece o texto literal usado nesta operação.
            "Atualizando..."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Define dados com o valor ou expressão indicada.
            const dados = await buscarResumo();

            // Executa ocultarErro para atualizar esta etapa do painel.
            ocultarErro();
            // Compõe a operação com a expressão renderizarPainel(dados);.
            renderizarPainel(dados);

            // Compõe a operação com a expressão possuiDados = true;.
            possuiDados = true;
            // Compõe a operação com a expressão ultimaAtualizacao = Date.now();.
            ultimaAtualizacao = Date.now();

            // Define geradoEm com o valor ou expressão indicada.
            const geradoEm = dados.gerado_em
                // Seleciona este resultado quando a condição é verdadeira.
                ? new Date(dados.gerado_em)
                // Seleciona o resultado alternativo da condição.
                : new Date();

            // Compõe a operação com a expressão definirIndicador(.
            definirIndicador(
                // Fornece o texto literal usado nesta operação.
                "ok",
                // Linha 1 do modelo. Compõe o conteúdo dinâmico com `Atualizado às ${geradoEm.toLocaleTimeString(.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com "pt-BR",.
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com {.
                // Linha 4 do modelo. Compõe o conteúdo dinâmico com hour: "2-digit",.
                // Linha 5 do modelo. Compõe o conteúdo dinâmico com minute: "2-digit",.
                // Linha 6 do modelo. Compõe o conteúdo dinâmico com second: "2-digit".
                // Linha 7 do modelo. Compõe o conteúdo dinâmico com }.
                // Linha 8 do modelo. Compõe o conteúdo dinâmico com )}`.
                `Atualizado às ${geradoEm.toLocaleTimeString(
                    "pt-BR",
                    {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit"
                    }
                )}`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Verifica a condição antes de executar o bloco seguinte.
            if (manual) {
                // Compõe a operação com a expressão mostrarToast("Dados atualizados");.
                mostrarToast("Dados atualizados");
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Trata uma falha na operação anterior.
        } catch (erro) {
            // Compõe a operação com a expressão console.error(.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "Erro no painel administrativo:",
                // Usa o valor de erro na expressão em andamento.
                erro
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão definirIndicador(.
            definirIndicador(
                // Fornece o texto literal usado nesta operação.
                "erro",
                // Fornece o texto literal usado nesta operação.
                "Falha ao atualizar"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Inicializa mensagem com o valor ou expressão indicada.
            let mensagem = erro.message;

            // Verifica a condição antes de executar o bloco seguinte.
            if (erro.status === 401) {
                // Compõe a operação com a expressão mensagem =.
                mensagem =
                    // Fornece o texto literal usado nesta operação.
                    "Sua sessão não foi reconhecida. Saia da conta e entre novamente.";
            // Testa a condição alternativa quando a anterior não foi atendida.
            } else if (erro.status === 403) {
                // Compõe a operação com a expressão mensagem =.
                mensagem =
                    // Fornece o texto literal usado nesta operação.
                    "Sua conta não possui permissão de administrador.";
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão mostrarErro(mensagem);.
            mostrarErro(mensagem);

            // Verifica a condição antes de executar o bloco seguinte.
            if (!possuiDados) {
                // Executa exibirFalhaInicial para atualizar esta etapa do painel.
                exibirFalhaInicial();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar o bloco seguinte.
            if (manual) {
                // Compõe a operação com a expressão mostrarToast(.
                mostrarToast(
                    // Fornece o texto literal usado nesta operação.
                    "Não foi possível atualizar",
                    // Fornece o texto literal usado nesta operação.
                    "erro"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Executa a finalização após sucesso ou falha.
        } finally {
            // Compõe a operação com a expressão carregando = false;.
            carregando = false;

            // Verifica a condição antes de executar o bloco seguinte.
            if (botao) {
                // Define se o controle pode receber interação.
                botao.disabled = false;
                // Remove a classe CSS associada ao estado visual indicado.
                botao.classList.remove("girando");
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Distribui os dados do resumo entre os componentes do painel.
    function renderizarPainel(dados = {}) {
        // Define serie com o valor ou expressão indicada.
        const serie =
            // Compõe a operação com a expressão dados.serie ||.
            dados.serie ||
            // Compõe a operação com a expressão dados.crescimento ||.
            dados.crescimento ||
            // Compõe a operação com a expressão dados.series ||.
            dados.series ||
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            [];

        // Define recentes com o valor ou expressão indicada.
        const recentes =
            // Compõe a operação com a expressão dados.recentes ||.
            dados.recentes ||
            // Compõe a operação com a expressão dados.recent ||.
            dados.recent ||
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {};

        // Compõe a operação com a expressão renderizarKpis(dados);.
        renderizarKpis(dados);

        // Compõe a operação com a expressão renderizarGrafico(.
        renderizarGrafico(
            // Compõe a operação com a expressão Array.isArray(serie) ? serie : [].
            Array.isArray(serie) ? serie : []
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão renderizarPendencias(dados);.
        renderizarPendencias(dados);

        // Compõe a operação com a expressão renderizarDonut(.
        renderizarDonut(
            // Compõe a operação com a expressão dados.usuarios || {}.
            dados.usuarios || {}
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão renderizarUsuarios(.
        renderizarUsuarios(
            // Compõe a operação com a expressão Array.isArray(recentes.usuarios).
            Array.isArray(recentes.usuarios)
                // Seleciona este resultado quando a condição é verdadeira.
                ? recentes.usuarios
                // Seleciona o resultado alternativo da condição.
                : Array.isArray(dados.usuarios_recentes)
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? dados.usuarios_recentes
                    // Seleciona o resultado alternativo da condição.
                    : []
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão renderizarAnuncios(.
        renderizarAnuncios(
            // Compõe a operação com a expressão Array.isArray(recentes.anuncios).
            Array.isArray(recentes.anuncios)
                // Seleciona este resultado quando a condição é verdadeira.
                ? recentes.anuncios
                // Seleciona o resultado alternativo da condição.
                : Array.isArray(dados.anuncios_recentes)
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? dados.anuncios_recentes
                    // Seleciona o resultado alternativo da condição.
                    : []
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Prepara a transição numérica do indicador respeitando a preferência de movimento.
    function animarNumero(elemento, alvo) {
        // Verifica a condição antes de executar o bloco seguinte.
        if (!elemento) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define destino com o valor ou expressão indicada.
        const destino = Number(alvo) || 0;
        // Define inicio com o valor ou expressão indicada.
        const inicio =
            // Compõe a operação com a expressão Number(elemento.dataset.valor) || 0;.
            Number(elemento.dataset.valor) || 0;

        // Compõe a operação com a expressão elemento.dataset.valor = String(destino);.
        elemento.dataset.valor = String(destino);

        // Compõe a operação com a expressão cancelAnimationFrame(elemento._animacao);.
        cancelAnimationFrame(elemento._animacao);

        // Verifica a condição antes de executar o bloco seguinte.
        if (
            // Compõe a operação com a expressão movimentoReduzido ||.
            movimentoReduzido ||
            // Compõe a operação com a expressão inicio === destino.
            inicio === destino
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Atualiza o texto exibido pelo elemento.
            elemento.textContent = numero.format(destino);
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define inicioAnimacao com o valor ou expressão indicada.
        const inicioAnimacao = performance.now();
        // Define duracao com o valor ou expressão indicada.
        const duracao = 700;

        // Calcula e exibe o valor intermediário do indicador em cada quadro.
        function animar(tempo) {
            // Define progresso com o valor ou expressão indicada.
            const progresso = Math.min(
                // Usa o valor de 1 na expressão em andamento.
                1,
                // Compõe a operação com a expressão (tempo - inicioAnimacao) /.
                (tempo - inicioAnimacao) /
                    // Usa o valor de duracao na expressão em andamento.
                    duracao
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define suavizado com o valor ou expressão indicada.
            const suavizado =
                // Compõe a operação com a expressão 1 - Math.pow(1 - progresso, 3);.
                1 - Math.pow(1 - progresso, 3);

            // Define atual com o valor ou expressão indicada.
            const atual = Math.round(
                // Compõe a operação com a expressão inicio +.
                inicio +
                // Compõe a operação com a expressão (destino - inicio) *.
                (destino - inicio) *
                    // Usa o valor de suavizado na expressão em andamento.
                    suavizado
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Atualiza o texto exibido pelo elemento.
            elemento.textContent =
                // Compõe a operação com a expressão numero.format(atual);.
                numero.format(atual);

            // Verifica a condição antes de executar o bloco seguinte.
            if (progresso < 1) {
                // Compõe a operação com a expressão elemento._animacao =.
                elemento._animacao =
                    // Agenda a atualização visual para o próximo quadro do navegador.
                    requestAnimationFrame(animar);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão elemento._animacao =.
        elemento._animacao =
            // Agenda a atualização visual para o próximo quadro do navegador.
            requestAnimationFrame(animar);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Monta o texto HTML de um indicador secundário.
    function criarSubKpi(valor, texto) {
        // Define quantidade com o valor ou expressão indicada.
        const quantidade = Number(valor) || 0;

        // Retorna o resultado indicado e encerra esta execução da função.
        return (
            // Linha 1 do modelo. Compõe o conteúdo dinâmico com `<b class="${.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com quantidade > 0 ? "up" : "zero".
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com }">` +.
            `<b class="${
                quantidade > 0 ? "up" : "zero"
            }">` +
            // Linha 1 do modelo. Compõe o conteúdo dinâmico com `${.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com quantidade > 0 ? "+" : "".
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com }${numero.format(quantidade)}` +.
            `${
                quantidade > 0 ? "+" : ""
            }${numero.format(quantidade)}` +
            // Compõe a operação com a expressão `</b> ${texto}`.
            `</b> ${texto}`
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Atualiza os indicadores principais e seus valores complementares.
    function renderizarKpis(dados) {
        // Define usuarios com o valor ou expressão indicada.
        const usuarios = dados.usuarios || {};
        // Define anuncios com o valor ou expressão indicada.
        const anuncios = dados.anuncios || {};
        // Define conversas com o valor ou expressão indicada.
        const conversas = dados.conversas || {};

        // Compõe a operação com a expressão animarNumero(.
        animarNumero(
            // Compõe a operação com a expressão document.querySelector(.
            document.querySelector(
                // Fornece o texto literal usado nesta operação.
                '[data-kpi="usuarios"]'
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ),
            // Compõe a operação com a expressão usuarios.total.
            usuarios.total
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão animarNumero(.
        animarNumero(
            // Compõe a operação com a expressão document.querySelector(.
            document.querySelector(
                // Fornece o texto literal usado nesta operação.
                '[data-kpi="anuncios"]'
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ),
            // Compõe a operação com a expressão anuncios.total.
            anuncios.total
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão animarNumero(.
        animarNumero(
            // Compõe a operação com a expressão document.querySelector(.
            document.querySelector(
                // Fornece o texto literal usado nesta operação.
                '[data-kpi="views"]'
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ),
            // Compõe a operação com a expressão anuncios.visualizacoes.
            anuncios.visualizacoes
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão animarNumero(.
        animarNumero(
            // Compõe a operação com a expressão document.querySelector(.
            document.querySelector(
                // Fornece o texto literal usado nesta operação.
                '[data-kpi="conversas"]'
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ),
            // Compõe a operação com a expressão conversas.total.
            conversas.total
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar o bloco seguinte.
        if ($("kpiUsuariosSub")) {
            // Atualiza a marcação HTML ou SVG exibida pelo elemento.
            $("kpiUsuariosSub").innerHTML =
                // Compõe a operação com a expressão criarSubKpi(.
                criarSubKpi(
                    // Compõe a operação com a expressão usuarios.novos_30d,.
                    usuarios.novos_30d,
                    // Fornece o texto literal usado nesta operação.
                    "nos últimos 30 dias"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if ($("kpiAnunciosSub")) {
            // Atualiza a marcação HTML ou SVG exibida pelo elemento.
            $("kpiAnunciosSub").innerHTML =
                // Compõe a operação com a expressão criarSubKpi(.
                criarSubKpi(
                    // Compõe a operação com a expressão anuncios.novos_30d,.
                    anuncios.novos_30d,
                    // Fornece o texto literal usado nesta operação.
                    "nos últimos 30 dias"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Obtém o rótulo abreviado do mês para o eixo do gráfico.
    function rotuloMes(valor) {
        // Compõe a operação com a expressão const [ano, mes] = String(valor).
        const [ano, mes] = String(valor)
            // Continua a expressão com o método ou propriedade indicado.
            .split("-")
            // Transforma cada item usando a função indicada.
            .map(Number);

        // Verifica a condição antes de executar o bloco seguinte.
        if (!ano || !mes) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return "";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define nome com o valor ou expressão indicada.
        const nome = new Date(
            // Usa o valor de ano na expressão em andamento.
            ano,
            // Compõe a operação com a expressão mes - 1,.
            mes - 1,
            // Usa o valor de 1 na expressão em andamento.
            1
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
            // Continua a expressão com o método ou propriedade indicado.
            .toLocaleDateString("pt-BR", {
                // Define a propriedade month com o valor indicado.
                month: "short"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            })
            // Substitui os trechos do texto correspondentes ao padrão.
            .replace(".", "");

        // Retorna o resultado indicado e encerra esta execução da função.
        return `${nome}/${String(ano).slice(2)}`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Formata o nome completo do mês para a descrição do gráfico.
    function nomeCompletoMes(valor) {
        // Compõe a operação com a expressão const [ano, mes] = String(valor).
        const [ano, mes] = String(valor)
            // Continua a expressão com o método ou propriedade indicado.
            .split("-")
            // Transforma cada item usando a função indicada.
            .map(Number);

        // Verifica a condição antes de executar o bloco seguinte.
        if (!ano || !mes) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return "";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna o resultado indicado e encerra esta execução da função.
        return new Date(
            // Usa o valor de ano na expressão em andamento.
            ano,
            // Compõe a operação com a expressão mes - 1,.
            mes - 1,
            // Usa o valor de 1 na expressão em andamento.
            1
        // Compõe a operação com a expressão ).toLocaleDateString("pt-BR", {.
        ).toLocaleDateString("pt-BR", {
            // Define a propriedade month com o valor indicado.
            month: "long",
            // Define a propriedade year com o valor indicado.
            year: "numeric"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Calcula o intervalo entre as marcações da escala numérica do gráfico.
    function calcularPasso(valor) {
        // Verifica a condição antes de executar o bloco seguinte.
        if (
            // Compõe a operação com a expressão !Number.isFinite(valor) ||.
            !Number.isFinite(valor) ||
            // Compõe a operação com a expressão valor <= 0.
            valor <= 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return 1;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define potencia com o valor ou expressão indicada.
        const potencia = Math.pow(
            // Usa o valor de 10 na expressão em andamento.
            10,
            // Compõe a operação com a expressão Math.floor(Math.log10(valor)).
            Math.floor(Math.log10(valor))
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define fracao com o valor ou expressão indicada.
        const fracao = valor / potencia;

        // Define multiplicador com o valor ou expressão indicada.
        const multiplicador =
            // Compõe a operação com a expressão fracao <= 1.
            fracao <= 1
                // Seleciona este resultado quando a condição é verdadeira.
                ? 1
                // Seleciona o resultado alternativo da condição.
                : fracao <= 2
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? 2
                    // Seleciona o resultado alternativo da condição.
                    : fracao <= 5
                        // Seleciona este resultado quando a condição é verdadeira.
                        ? 5
                        // Seleciona o resultado alternativo da condição.
                        : 10;

        // Retorna o resultado indicado e encerra esta execução da função.
        return Math.max(
            // Usa o valor de 1 na expressão em andamento.
            1,
            // Compõe a operação com a expressão multiplicador * potencia.
            multiplicador * potencia
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Monta o gráfico de crescimento mensal de usuários e anúncios.
    function renderizarGrafico(serie) {
        // Define alvo com o valor ou expressão indicada.
        const alvo = $("grafico");

        // Verifica a condição antes de executar o bloco seguinte.
        if (!alvo) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (!serie.length) {
            // Atualiza a marcação HTML ou SVG exibida pelo elemento.
            alvo.innerHTML =
                // Compõe a operação com a expressão `<div class="vazio-lista">` +.
                `<div class="vazio-lista">` +
                // Compõe a operação com a expressão `Sem dados no período.` +.
                `Sem dados no período.` +
                // Compõe a operação com a expressão `</div>`;.
                `</div>`;

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define largura com o valor ou expressão indicada.
        const largura = 640;
        // Define altura com o valor ou expressão indicada.
        const altura = 270;

        // Define margem com o valor ou expressão indicada.
        const margem = {
            // Define a propriedade topo com o valor indicado.
            topo: 24,
            // Define a propriedade direita com o valor indicado.
            direita: 14,
            // Define a propriedade baixo com o valor indicado.
            baixo: 34,
            // Define a propriedade esquerda com o valor indicado.
            esquerda: 40
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Define larguraInterna com o valor ou expressão indicada.
        const larguraInterna =
            // Compõe a operação com a expressão largura -.
            largura -
            // Compõe a operação com a expressão margem.esquerda -.
            margem.esquerda -
            // Compõe a operação com a expressão margem.direita;.
            margem.direita;

        // Define alturaInterna com o valor ou expressão indicada.
        const alturaInterna =
            // Compõe a operação com a expressão altura -.
            altura -
            // Compõe a operação com a expressão margem.topo -.
            margem.topo -
            // Compõe a operação com a expressão margem.baixo;.
            margem.baixo;

        // Define maximo com o valor ou expressão indicada.
        const maximo = Math.max(
            // Usa o valor de 1 na expressão em andamento.
            1,
            // Continua a expressão com o método ou propriedade indicado.
            ...serie.flatMap((item) => [
                // Compõe a operação com a expressão Number(item.usuarios) || 0,.
                Number(item.usuarios) || 0,
                // Compõe a operação com a expressão Number(item.anuncios) || 0.
                Number(item.anuncios) || 0
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ])
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define passo com o valor ou expressão indicada.
        const passo =
            // Compõe a operação com a expressão calcularPasso(maximo / 4);.
            calcularPasso(maximo / 4);

        // Define topo com o valor ou expressão indicada.
        const topo =
            // Compõe a operação com a expressão passo *.
            passo *
            // Compõe a operação com a expressão Math.ceil(maximo / passo);.
            Math.ceil(maximo / passo);

        // Define posicaoY com o valor ou expressão indicada.
        const posicaoY = (valor) =>
            // Compõe a operação com a expressão margem.topo +.
            margem.topo +
            // Compõe a operação com a expressão alturaInterna -.
            alturaInterna -
            // Compõe a operação com a expressão (valor / topo) *.
            (valor / topo) *
                // Usa o valor de alturaInterna na expressão em andamento.
                alturaInterna;

        // Inicializa linhas com o valor ou expressão indicada.
        let linhas = "";

        // Percorre os itens indicados na repetição.
        for (
            // Inicializa valor com o valor ou expressão indicada.
            let valor = 0;
            // Compõe a operação com a expressão valor <= topo;.
            valor <= topo;
            // Compõe a operação com a expressão valor += passo.
            valor += passo
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão linhas +=.
            linhas +=
                // Compõe a operação com a expressão `<line class="grade-y" ` +.
                `<line class="grade-y" ` +
                // Compõe a operação com a expressão `x1="${margem.esquerda}" ` +.
                `x1="${margem.esquerda}" ` +
                // Compõe a operação com a expressão `x2="${largura - margem.direita}" ` +.
                `x2="${largura - margem.direita}" ` +
                // Compõe a operação com a expressão `y1="${posicaoY(valor)}" ` +.
                `y1="${posicaoY(valor)}" ` +
                // Compõe a operação com a expressão `y2="${posicaoY(valor)}">` +.
                `y2="${posicaoY(valor)}">` +
                // Compõe a operação com a expressão `</line>` +.
                `</line>` +
                // Compõe a operação com a expressão `<text ` +.
                `<text ` +
                // Compõe a operação com a expressão `x="${margem.esquerda - 10}" ` +.
                `x="${margem.esquerda - 10}" ` +
                // Compõe a operação com a expressão `y="${posicaoY(valor) + 4}" ` +.
                `y="${posicaoY(valor) + 4}" ` +
                // Compõe a operação com a expressão `text-anchor="end">` +.
                `text-anchor="end">` +
                // Compõe a operação com a expressão `${numero.format(valor)}` +.
                `${numero.format(valor)}` +
                // Compõe a operação com a expressão `</text>`;.
                `</text>`;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define tamanhoGrupo com o valor ou expressão indicada.
        const tamanhoGrupo =
            // Compõe a operação com a expressão larguraInterna / serie.length;.
            larguraInterna / serie.length;

        // Define tamanhoBarra com o valor ou expressão indicada.
        const tamanhoBarra = Math.min(
            // Usa o valor de 26 na expressão em andamento.
            26,
            // Compõe a operação com a expressão tamanhoGrupo * 0.28.
            tamanhoGrupo * 0.28
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define espaco com o valor ou expressão indicada.
        const espaco = 6;

        // Define grupos com o valor ou expressão indicada.
        const grupos = serie.map((item, indice) => {
            // Define usuarios com o valor ou expressão indicada.
            const usuarios =
                // Compõe a operação com a expressão Number(item.usuarios) || 0;.
                Number(item.usuarios) || 0;

            // Define anuncios com o valor ou expressão indicada.
            const anuncios =
                // Compõe a operação com a expressão Number(item.anuncios) || 0;.
                Number(item.anuncios) || 0;

            // Define centro com o valor ou expressão indicada.
            const centro =
                // Compõe a operação com a expressão margem.esquerda +.
                margem.esquerda +
                // Compõe a operação com a expressão tamanhoGrupo * indice +.
                tamanhoGrupo * indice +
                // Compõe a operação com a expressão tamanhoGrupo / 2;.
                tamanhoGrupo / 2;

            // Define xUsuarios com o valor ou expressão indicada.
            const xUsuarios =
                // Compõe a operação com a expressão centro -.
                centro -
                // Compõe a operação com a expressão espaco / 2 -.
                espaco / 2 -
                // Usa o valor de tamanhoBarra na expressão em andamento.
                tamanhoBarra;

            // Define xAnuncios com o valor ou expressão indicada.
            const xAnuncios =
                // Compõe a operação com a expressão centro + espaco / 2;.
                centro + espaco / 2;

            // Define alturaUsuarios com o valor ou expressão indicada.
            const alturaUsuarios =
                // Compõe a operação com a expressão (usuarios / topo) *.
                (usuarios / topo) *
                // Usa o valor de alturaInterna na expressão em andamento.
                alturaInterna;

            // Define alturaAnuncios com o valor ou expressão indicada.
            const alturaAnuncios =
                // Compõe a operação com a expressão (anuncios / topo) *.
                (anuncios / topo) *
                // Usa o valor de alturaInterna na expressão em andamento.
                alturaInterna;

            // Define atraso com o valor ou expressão indicada.
            const atraso = indice * 60;

            // Monta a barra e seu rótulo de valor no gráfico SVG.
            function barra(
                // Usa o valor de classe na expressão em andamento.
                classe,
                // Usa o valor de x na expressão em andamento.
                x,
                // Usa o valor de valor na expressão em andamento.
                valor,
                // Usa o valor de tamanho na expressão em andamento.
                tamanho
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Verifica a condição antes de executar o bloco seguinte.
                if (valor <= 0) {
                    // Retorna o resultado indicado e encerra esta execução da função.
                    return "";
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Retorna o resultado indicado e encerra esta execução da função.
                return (
                    // Compõe a operação com a expressão `<rect class="${classe}" ` +.
                    `<rect class="${classe}" ` +
                    // Compõe a operação com a expressão `x="${x}" ` +.
                    `x="${x}" ` +
                    // Compõe a operação com a expressão `y="${posicaoY(valor)}" ` +.
                    `y="${posicaoY(valor)}" ` +
                    // Compõe a operação com a expressão `width="${tamanhoBarra}" ` +.
                    `width="${tamanhoBarra}" ` +
                    // Compõe a operação com a expressão `height="${tamanho}" ` +.
                    `height="${tamanho}" ` +
                    // Compõe a operação com a expressão `rx="4" ` +.
                    `rx="4" ` +
                    // Compõe a operação com a expressão `style="animation-delay:${atraso}ms">` +.
                    `style="animation-delay:${atraso}ms">` +
                    // Compõe a operação com a expressão `</rect>` +.
                    `</rect>` +
                    // Compõe a operação com a expressão `<text class="val" ` +.
                    `<text class="val" ` +
                    // Compõe a operação com a expressão `x="${x + tamanhoBarra / 2}" ` +.
                    `x="${x + tamanhoBarra / 2}" ` +
                    // Compõe a operação com a expressão `y="${posicaoY(valor) - 6}" ` +.
                    `y="${posicaoY(valor) - 6}" ` +
                    // Compõe a operação com a expressão `text-anchor="middle">` +.
                    `text-anchor="middle">` +
                    // Compõe a operação com a expressão `${numero.format(valor)}` +.
                    `${numero.format(valor)}` +
                    // Compõe a operação com a expressão `</text>`.
                    `</text>`
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Retorna o resultado indicado e encerra esta execução da função.
            return (
                // Compõe a operação com a expressão `<g class="grupo">` +.
                `<g class="grupo">` +
                // Compõe a operação com a expressão `<title>` +.
                `<title>` +
                // Compõe a operação com a expressão `${escapar(nomeCompletoMes(item.mes))}: ` +.
                `${escapar(nomeCompletoMes(item.mes))}: ` +
                // Compõe a operação com a expressão `${numero.format(usuarios)} usuários e ` +.
                `${numero.format(usuarios)} usuários e ` +
                // Compõe a operação com a expressão `${numero.format(anuncios)} anúncios` +.
                `${numero.format(anuncios)} anúncios` +
                // Compõe a operação com a expressão `</title>` +.
                `</title>` +
                // Compõe a operação com a expressão `<rect class="col" ` +.
                `<rect class="col" ` +
                // Linha 1 do modelo. Compõe o conteúdo dinâmico com `x="${.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com margem.esquerda +.
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com tamanhoGrupo * indice +.
                // Linha 4 do modelo. Compõe o conteúdo dinâmico com 4.
                // Linha 5 do modelo. Compõe o conteúdo dinâmico com }" ` +.
                `x="${
                    margem.esquerda +
                    tamanhoGrupo * indice +
                    4
                }" ` +
                // Compõe a operação com a expressão `y="${margem.topo}" ` +.
                `y="${margem.topo}" ` +
                // Compõe a operação com a expressão `width="${tamanhoGrupo - 8}" ` +.
                `width="${tamanhoGrupo - 8}" ` +
                // Compõe a operação com a expressão `height="${alturaInterna}" ` +.
                `height="${alturaInterna}" ` +
                // Compõe a operação com a expressão `rx="10"></rect>` +.
                `rx="10"></rect>` +
                // Linha 1 do modelo. Compõe o conteúdo dinâmico com `${barra(.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com "barra-u",.
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com xUsuarios,.
                // Linha 4 do modelo. Compõe o conteúdo dinâmico com usuarios,.
                // Linha 5 do modelo. Compõe o conteúdo dinâmico com alturaUsuarios.
                // Linha 6 do modelo. Compõe o conteúdo dinâmico com )}` +.
                `${barra(
                    "barra-u",
                    xUsuarios,
                    usuarios,
                    alturaUsuarios
                )}` +
                // Linha 1 do modelo. Compõe o conteúdo dinâmico com `${barra(.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com "barra-a",.
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com xAnuncios,.
                // Linha 4 do modelo. Compõe o conteúdo dinâmico com anuncios,.
                // Linha 5 do modelo. Compõe o conteúdo dinâmico com alturaAnuncios.
                // Linha 6 do modelo. Compõe o conteúdo dinâmico com )}` +.
                `${barra(
                    "barra-a",
                    xAnuncios,
                    anuncios,
                    alturaAnuncios
                )}` +
                // Compõe a operação com a expressão `<text class="eixo-x" ` +.
                `<text class="eixo-x" ` +
                // Compõe a operação com a expressão `x="${centro}" ` +.
                `x="${centro}" ` +
                // Compõe a operação com a expressão `y="${altura - 12}" ` +.
                `y="${altura - 12}" ` +
                // Compõe a operação com a expressão `text-anchor="middle">` +.
                `text-anchor="middle">` +
                // Compõe a operação com a expressão `${escapar(rotuloMes(item.mes))}` +.
                `${escapar(rotuloMes(item.mes))}` +
                // Compõe a operação com a expressão `</text>` +.
                `</text>` +
                // Compõe a operação com a expressão `</g>`.
                `</g>`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Compõe a operação com a expressão }).join("");.
        }).join("");

        // Define totalUsuarios com o valor ou expressão indicada.
        const totalUsuarios = serie.reduce(
            // Define a função executada nesta operação.
            (soma, item) =>
                // Compõe a operação com a expressão soma +.
                soma +
                // Compõe a operação com a expressão (Number(item.usuarios) || 0),.
                (Number(item.usuarios) || 0),
            // Usa o valor de 0 na expressão em andamento.
            0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define totalAnuncios com o valor ou expressão indicada.
        const totalAnuncios = serie.reduce(
            // Define a função executada nesta operação.
            (soma, item) =>
                // Compõe a operação com a expressão soma +.
                soma +
                // Compõe a operação com a expressão (Number(item.anuncios) || 0),.
                (Number(item.anuncios) || 0),
            // Usa o valor de 0 na expressão em andamento.
            0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Atualiza a marcação HTML ou SVG exibida pelo elemento.
        alvo.innerHTML =
            // Compõe a operação com a expressão `<svg viewBox="0 0 ${largura} ${altura}" ` +.
            `<svg viewBox="0 0 ${largura} ${altura}" ` +
            // Compõe a operação com a expressão `role="img" ` +.
            `role="img" ` +
            // Compõe a operação com a expressão `aria-label="Crescimento mensal">` +.
            `aria-label="Crescimento mensal">` +
            // Compõe a operação com a expressão `${linhas}${grupos}` +.
            `${linhas}${grupos}` +
            // Compõe a operação com a expressão `</svg>` +.
            `</svg>` +
            // Compõe a operação com a expressão `<div class="grafico-resumo">` +.
            `<div class="grafico-resumo">` +
            // Compõe a operação com a expressão `<span><b>${numero.format(totalUsuarios)}</b> ` +.
            `<span><b>${numero.format(totalUsuarios)}</b> ` +
            // Compõe a operação com a expressão `novos usuários</span>` +.
            `novos usuários</span>` +
            // Compõe a operação com a expressão `<span><b>${numero.format(totalAnuncios)}</b> ` +.
            `<span><b>${numero.format(totalAnuncios)}</b> ` +
            // Compõe a operação com a expressão `novos anúncios</span>` +.
            `novos anúncios</span>` +
            // Compõe a operação com a expressão `<span>no período de 6 meses</span>` +.
            `<span>no período de 6 meses</span>` +
            // Compõe a operação com a expressão `</div>`;.
            `</div>`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Monta um atalho de pendência com contagem, descrição e nível visual.
    function criarPendencia({
        // Usa o valor de quantidade na expressão em andamento.
        quantidade,
        // Usa o valor de nivel na expressão em andamento.
        nivel,
        // Usa o valor de iconeId na expressão em andamento.
        iconeId,
        // Usa o valor de titulo na expressão em andamento.
        titulo,
        // Usa o valor de descricao na expressão em andamento.
        descricao,
        // Usa o valor de link na expressão em andamento.
        link
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }) {
        // Define total com o valor ou expressão indicada.
        const total =
            // Compõe a operação com a expressão Number(quantidade) || 0;.
            Number(quantidade) || 0;

        // Define classes com o valor ou expressão indicada.
        const classes = [
            // Usa o valor de nivel na expressão em andamento.
            nivel,
            // Compõe a operação com a expressão total === 0 ? "zerado" : "".
            total === 0 ? "zerado" : ""
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ]
            // Mantém os itens que atendem à condição indicada.
            .filter(Boolean)
            // Continua a expressão com o método ou propriedade indicado.
            .join(" ");

        // Retorna o resultado indicado e encerra esta execução da função.
        return (
            // Compõe a operação com a expressão `<a class="pend ${classes}" ` +.
            `<a class="pend ${classes}" ` +
            // Compõe a operação com a expressão `href="${escapar(link)}">` +.
            `href="${escapar(link)}">` +
            // Compõe a operação com a expressão `<span class="pend-icone">` +.
            `<span class="pend-icone">` +
            // Compõe a operação com a expressão `${icone(iconeId)}` +.
            `${icone(iconeId)}` +
            // Compõe a operação com a expressão `</span>` +.
            `</span>` +
            // Compõe a operação com a expressão `<span class="pend-txt">` +.
            `<span class="pend-txt">` +
            // Compõe a operação com a expressão `<strong>${escapar(titulo)}</strong>` +.
            `<strong>${escapar(titulo)}</strong>` +
            // Compõe a operação com a expressão `<small>${escapar(descricao)}</small>` +.
            `<small>${escapar(descricao)}</small>` +
            // Compõe a operação com a expressão `</span>` +.
            `</span>` +
            // Compõe a operação com a expressão `<span class="pend-n">` +.
            `<span class="pend-n">` +
            // Compõe a operação com a expressão `${numero.format(total)}` +.
            `${numero.format(total)}` +
            // Compõe a operação com a expressão `</span>` +.
            `</span>` +
            // Compõe a operação com a expressão `</a>`.
            `</a>`
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Agrupa as pendências e informações administrativas e atualiza seu contador.
    function renderizarPendencias(dados) {
        // Define alvo com o valor ou expressão indicada.
        const alvo = $("pendencias");

        // Verifica a condição antes de executar o bloco seguinte.
        if (!alvo) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define pendencias com o valor ou expressão indicada.
        const pendencias =
            // Compõe a operação com a expressão dados.pendencias || {};.
            dados.pendencias || {};

        // Define anuncios com o valor ou expressão indicada.
        const anuncios =
            // Compõe a operação com a expressão dados.anuncios || {};.
            dados.anuncios || {};

        // Define usuarios com o valor ou expressão indicada.
        const usuarios =
            // Compõe a operação com a expressão dados.usuarios || {};.
            dados.usuarios || {};

        // Define atencao com o valor ou expressão indicada.
        const atencao = [
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade quantidade com o valor indicado.
                quantidade:
                    // Compõe a operação com a expressão pendencias.denuncias_pendentes,.
                    pendencias.denuncias_pendentes,
                // Define a propriedade nivel com o valor indicado.
                nivel: "critico",
                // Define a propriedade iconeId com o valor indicado.
                iconeId: "i-flag",
                // Define a propriedade titulo com o valor indicado.
                titulo: "Denúncias pendentes",
                // Define a propriedade descricao com o valor indicado.
                descricao:
                    // Fornece o texto literal usado nesta operação.
                    "Anúncios denunciados por usuários",
                // Define a propriedade link com o valor indicado.
                link: "/pages/moderacao.html"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade quantidade com o valor indicado.
                quantidade:
                    // Compõe a operação com a expressão pendencias.empresas_pendentes,.
                    pendencias.empresas_pendentes,
                // Define a propriedade nivel com o valor indicado.
                nivel: "alerta",
                // Define a propriedade iconeId com o valor indicado.
                iconeId: "i-building",
                // Define a propriedade titulo com o valor indicado.
                titulo:
                    // Fornece o texto literal usado nesta operação.
                    "Empresas aguardando verificação",
                // Define a propriedade descricao com o valor indicado.
                descricao:
                    // Fornece o texto literal usado nesta operação.
                    "Aprove ou recuse os cadastros",
                // Define a propriedade link com o valor indicado.
                link: "/pages/moderacao.html"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade quantidade com o valor indicado.
                quantidade: anuncios.sem_foto,
                // Define a propriedade nivel com o valor indicado.
                nivel: "alerta",
                // Define a propriedade iconeId com o valor indicado.
                iconeId: "i-image",
                // Define a propriedade titulo com o valor indicado.
                titulo: "Anúncios sem foto",
                // Define a propriedade descricao com o valor indicado.
                descricao:
                    // Fornece o texto literal usado nesta operação.
                    "Anúncios sem imagem recebem menos contatos",
                // Define a propriedade link com o valor indicado.
                link: "/pages/moderacao.html"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Mantém os itens que atendem à condição indicada.
        ].filter(
            // Define a função executada nesta operação.
            (item) =>
                // Compõe a operação com a expressão Number(item.quantidade) > 0.
                Number(item.quantidade) > 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define informativos com o valor ou expressão indicada.
        const informativos = [
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade quantidade com o valor indicado.
                quantidade: usuarios.bloqueados,
                // Define a propriedade nivel com o valor indicado.
                nivel: "info",
                // Define a propriedade iconeId com o valor indicado.
                iconeId: "i-ban",
                // Define a propriedade titulo com o valor indicado.
                titulo: "Usuários bloqueados",
                // Define a propriedade descricao com o valor indicado.
                descricao:
                    // Fornece o texto literal usado nesta operação.
                    "Contas com acesso suspenso",
                // Define a propriedade link com o valor indicado.
                link: "/pages/usuarios.html"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade quantidade com o valor indicado.
                quantidade: usuarios.inativos,
                // Define a propriedade nivel com o valor indicado.
                nivel: "info",
                // Define a propriedade iconeId com o valor indicado.
                iconeId: "i-user",
                // Define a propriedade titulo com o valor indicado.
                titulo: "Contas inativas",
                // Define a propriedade descricao com o valor indicado.
                descricao:
                    // Fornece o texto literal usado nesta operação.
                    "Contas sem acesso recente",
                // Define a propriedade link com o valor indicado.
                link: "/pages/usuarios.html"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ];

        // Define totalAtencao com o valor ou expressão indicada.
        const totalAtencao = atencao.reduce(
            // Define a função executada nesta operação.
            (soma, item) =>
                // Compõe a operação com a expressão soma +.
                soma +
                // Compõe a operação com a expressão (Number(item.quantidade) || 0),.
                (Number(item.quantidade) || 0),
            // Usa o valor de 0 na expressão em andamento.
            0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define blocoAtencao com o valor ou expressão indicada.
        const blocoAtencao = atencao.length
            // Seleciona este resultado quando a condição é verdadeira.
            ? atencao
                // Transforma cada item usando a função indicada.
                .map(criarPendencia)
                // Continua a expressão com o método ou propriedade indicado.
                .join("")
            // Seleciona o resultado alternativo da condição.
            : (
                // Compõe a operação com a expressão `<div class="tudo-certo">` +.
                `<div class="tudo-certo">` +
                // Compõe a operação com a expressão `${icone("i-check")}` +.
                `${icone("i-check")}` +
                // Compõe a operação com a expressão `<span>` +.
                `<span>` +
                // Compõe a operação com a expressão `Tudo certo por aqui.<br>` +.
                `Tudo certo por aqui.<br>` +
                // Compõe a operação com a expressão `Nenhuma pendência para revisar.` +.
                `Nenhuma pendência para revisar.` +
                // Compõe a operação com a expressão `</span>` +.
                `</span>` +
                // Compõe a operação com a expressão `</div>`.
                `</div>`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Atualiza a marcação HTML ou SVG exibida pelo elemento.
        alvo.innerHTML =
            // Compõe a operação com a expressão `${blocoAtencao}` +.
            `${blocoAtencao}` +
            // Compõe a operação com a expressão `<div class="pend-titulo">` +.
            `<div class="pend-titulo">` +
            // Compõe a operação com a expressão `Informativo` +.
            `Informativo` +
            // Compõe a operação com a expressão `</div>` +.
            `</div>` +
            // Linha 1 do modelo. Compõe o conteúdo dinâmico com `${informativos.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com .map(criarPendencia).
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com .join("")}`;.
            `${informativos
                .map(criarPendencia)
                .join("")}`;

        // Define contador com o valor ou expressão indicada.
        const contador = $("contadorPend");

        // Verifica a condição antes de executar o bloco seguinte.
        if (contador) {
            // Atualiza o texto exibido pelo elemento.
            contador.textContent =
                // Compõe a operação com a expressão numero.format(totalAtencao);.
                numero.format(totalAtencao);

            // Consulta ou atualiza a visibilidade do elemento.
            contador.hidden =
                // Compõe a operação com a expressão totalAtencao === 0;.
                totalAtencao === 0;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão document.title =.
        document.title =
            // Linha 1 do modelo. Compõe o conteúdo dinâmico com `${.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com totalAtencao > 0.
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com ? `(${totalAtencao}) `.
            // Linha 4 do modelo. Compõe o conteúdo dinâmico com : "".
            // Linha 5 do modelo. Compõe o conteúdo dinâmico com }Painel Administrativo | MotorFlex`;.
            `${
                totalAtencao > 0
                    ? `(${totalAtencao}) `
                    : ""
            }Painel Administrativo | MotorFlex`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Monta o gráfico circular de contas por tipo e sua legenda.
    function renderizarDonut(usuarios) {
        // Define alvo com o valor ou expressão indicada.
        const alvo = $("donut");

        // Verifica a condição antes de executar o bloco seguinte.
        if (!alvo) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define tipos com o valor ou expressão indicada.
        const tipos = [
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade chave com o valor indicado.
                chave: "individual",
                // Define a propriedade nome com o valor indicado.
                nome: "Pessoa física",
                // Define a propriedade cor com o valor indicado.
                cor: "var(--ok)"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade chave com o valor indicado.
                chave: "empresa",
                // Define a propriedade nome com o valor indicado.
                nome: "Empresas",
                // Define a propriedade cor com o valor indicado.
                cor: "var(--purple)"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade chave com o valor indicado.
                chave: "admin",
                // Define a propriedade nome com o valor indicado.
                nome: "Administradores",
                // Define a propriedade cor com o valor indicado.
                cor: "var(--info)"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ];

        // Define valores com o valor ou expressão indicada.
        const valores = tipos.map(
            // Define a função executada nesta operação.
            (tipo) =>
                // Compõe a operação com a expressão Number(usuarios[tipo.chave]) || 0.
                Number(usuarios[tipo.chave]) || 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define total com o valor ou expressão indicada.
        const total = valores.reduce(
            // Define a função executada nesta operação.
            (soma, valor) => soma + valor,
            // Usa o valor de 0 na expressão em andamento.
            0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define raio com o valor ou expressão indicada.
        const raio = 52;
        // Define circunferencia com o valor ou expressão indicada.
        const circunferencia =
            // Compõe a operação com a expressão 2 * Math.PI * raio;.
            2 * Math.PI * raio;

        // Define ativos com o valor ou expressão indicada.
        const ativos = valores.filter(
            // Define a função executada nesta operação.
            (valor) => valor > 0
        // Compõe a operação com a expressão ).length;.
        ).length;

        // Inicializa acumulado com o valor ou expressão indicada.
        let acumulado = 0;
        // Define tamanhos com o valor ou expressão indicada.
        const tamanhos = [];

        // Define circulos com o valor ou expressão indicada.
        const circulos = tipos.map(
            // Define a função executada nesta operação.
            (tipo, indice) => {
                // Define tamanho com o valor ou expressão indicada.
                const tamanho = total
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? (
                        // Compõe a operação com a expressão valores[indice] /.
                        valores[indice] /
                        // Usa o valor de total na expressão em andamento.
                        total
                    // Compõe a operação com a expressão ) * circunferencia.
                    ) * circunferencia
                    // Seleciona o resultado alternativo da condição.
                    : 0;

                // Define visivel com o valor ou expressão indicada.
                const visivel = Math.max(
                    // Usa o valor de 0 na expressão em andamento.
                    0,
                    // Compõe a operação com a expressão tamanho -.
                    tamanho -
                    // Compõe a operação com a expressão (ativos > 1 ? 2 : 0).
                    (ativos > 1 ? 2 : 0)
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Compõe a operação com a expressão tamanhos.push(.
                tamanhos.push(
                    // Compõe a operação com a expressão `${visivel} ${circunferencia}`.
                    `${visivel} ${circunferencia}`
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Define circulo com o valor ou expressão indicada.
                const circulo =
                    // Compõe a operação com a expressão `<circle class="seg" ` +.
                    `<circle class="seg" ` +
                    // Compõe a operação com a expressão `cx="70" cy="70" ` +.
                    `cx="70" cy="70" ` +
                    // Compõe a operação com a expressão `r="${raio}" ` +.
                    `r="${raio}" ` +
                    // Compõe a operação com a expressão `stroke="${tipo.cor}" ` +.
                    `stroke="${tipo.cor}" ` +
                    // Compõe a operação com a expressão `style="` +.
                    `style="` +
                    // Compõe a operação com a expressão `stroke-dasharray:0 ${circunferencia};` +.
                    `stroke-dasharray:0 ${circunferencia};` +
                    // Compõe a operação com a expressão `stroke-dashoffset:${-acumulado}">` +.
                    `stroke-dashoffset:${-acumulado}">` +
                    // Compõe a operação com a expressão `</circle>`;.
                    `</circle>`;

                // Compõe a operação com a expressão acumulado += tamanho;.
                acumulado += tamanho;

                // Retorna o resultado indicado e encerra esta execução da função.
                return circulo;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Compõe a operação com a expressão ).join("");.
        ).join("");

        // Define legenda com o valor ou expressão indicada.
        const legenda = tipos.map(
            // Define a função executada nesta operação.
            (tipo, indice) => {
                // Define porcentagem com o valor ou expressão indicada.
                const porcentagem = total
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? Math.round(
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        (
                            // Compõe a operação com a expressão valores[indice] /.
                            valores[indice] /
                            // Usa o valor de total na expressão em andamento.
                            total
                        // Compõe a operação com a expressão ) * 100.
                        ) * 100
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                    // Seleciona o resultado alternativo da condição.
                    : 0;

                // Retorna o resultado indicado e encerra esta execução da função.
                return (
                    // Compõe a operação com a expressão `<div>` +.
                    `<div>` +
                    // Compõe a operação com a expressão `<i style="background:${tipo.cor}"></i>` +.
                    `<i style="background:${tipo.cor}"></i>` +
                    // Compõe a operação com a expressão `${escapar(tipo.nome)}` +.
                    `${escapar(tipo.nome)}` +
                    // Compõe a operação com a expressão `<b>${numero.format(valores[indice])}</b>` +.
                    `<b>${numero.format(valores[indice])}</b>` +
                    // Compõe a operação com a expressão `<small>${porcentagem}%</small>` +.
                    `<small>${porcentagem}%</small>` +
                    // Compõe a operação com a expressão `</div>`.
                    `</div>`
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Compõe a operação com a expressão ).join("");.
        ).join("");

        // Atualiza a marcação HTML ou SVG exibida pelo elemento.
        alvo.innerHTML =
            // Compõe a operação com a expressão `<div class="donut">` +.
            `<div class="donut">` +
            // Compõe a operação com a expressão `<svg viewBox="0 0 140 140" ` +.
            `<svg viewBox="0 0 140 140" ` +
            // Compõe a operação com a expressão `role="img" ` +.
            `role="img" ` +
            // Compõe a operação com a expressão `aria-label="Contas por tipo">` +.
            `aria-label="Contas por tipo">` +
            // Compõe a operação com a expressão `<circle class="fundo" ` +.
            `<circle class="fundo" ` +
            // Compõe a operação com a expressão `cx="70" cy="70" r="${raio}">` +.
            `cx="70" cy="70" r="${raio}">` +
            // Compõe a operação com a expressão `</circle>` +.
            `</circle>` +
            // Compõe a operação com a expressão `${circulos}` +.
            `${circulos}` +
            // Compõe a operação com a expressão `</svg>` +.
            `</svg>` +
            // Compõe a operação com a expressão `<div class="donut-centro">` +.
            `<div class="donut-centro">` +
            // Compõe a operação com a expressão `<strong>${numero.format(total)}</strong>` +.
            `<strong>${numero.format(total)}</strong>` +
            // Compõe a operação com a expressão `<small>contas</small>` +.
            `<small>contas</small>` +
            // Compõe a operação com a expressão `</div>` +.
            `</div>` +
            // Compõe a operação com a expressão `</div>` +.
            `</div>` +
            // Compõe a operação com a expressão `<div class="donut-leg">` +.
            `<div class="donut-leg">` +
            // Compõe a operação com a expressão `${legenda}` +.
            `${legenda}` +
            // Compõe a operação com a expressão `</div>`;.
            `</div>`;

        // Agenda a atualização visual para o próximo quadro do navegador.
        requestAnimationFrame(() => {
            // Agenda a atualização visual para o próximo quadro do navegador.
            requestAnimationFrame(() => {
                // Usa o valor de alvo na expressão em andamento.
                alvo
                    // Continua a expressão com o método ou propriedade indicado.
                    .querySelectorAll(".seg")
                    // Executa a função indicada para cada item da coleção.
                    .forEach((circulo, indice) => {
                        // Compõe a operação com a expressão circulo.style.strokeDasharray =.
                        circulo.style.strokeDasharray =
                            // Compõe a operação com a expressão tamanhos[indice];.
                            tamanhos[indice];
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Converte o tipo de conta para um rótulo legível.
    function rotuloTipo(tipo) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return ({
            // Define a propriedade individual com o valor indicado.
            individual: "Pessoa física",
            // Define a propriedade empresa com o valor indicado.
            empresa: "Empresa",
            // Define a propriedade admin com o valor indicado.
            admin: "Admin"
        // Compõe a operação com a expressão })[normalizar(tipo)] || tipo || "—";.
        })[normalizar(tipo)] || tipo || "—";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Monta o selo de status ou tipo da conta.
    function criarSelo(usuario) {
        // Define status com o valor ou expressão indicada.
        const status = normalizar(usuario.status);
        // Define tipo com o valor ou expressão indicada.
        const tipo = normalizar(usuario.tipo);

        // Verifica a condição antes de executar o bloco seguinte.
        if (status === "bloqueado") {
            // Retorna o resultado indicado e encerra esta execução da função.
            return (
                // Compõe a operação com a expressão `<span class="badge bloqueado">` +.
                `<span class="badge bloqueado">` +
                // Compõe a operação com a expressão `Bloqueado` +.
                `Bloqueado` +
                // Compõe a operação com a expressão `</span>`.
                `</span>`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            [
                // Fornece o texto literal usado nesta operação.
                "inativo",
                // Fornece o texto literal usado nesta operação.
                "inactive_warning",
                // Fornece o texto literal usado nesta operação.
                "inactive_expired"
            // Compõe a operação com a expressão ].includes(status).
            ].includes(status)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return (
                // Compõe a operação com a expressão `<span class="badge inativo">` +.
                `<span class="badge inativo">` +
                // Compõe a operação com a expressão `Inativo` +.
                `Inativo` +
                // Compõe a operação com a expressão `</span>`.
                `</span>`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna o resultado indicado e encerra esta execução da função.
        return (
            // Compõe a operação com a expressão `<span class="badge ${escapar(tipo)}">` +.
            `<span class="badge ${escapar(tipo)}">` +
            // Compõe a operação com a expressão `${escapar(rotuloTipo(tipo))}` +.
            `${escapar(rotuloTipo(tipo))}` +
            // Compõe a operação com a expressão `</span>`.
            `</span>`
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Configura a apresentação alternativa quando uma foto falha ao carregar.
    function tratarImagens(container) {
        // Usa o valor de container na expressão em andamento.
        container
            // Continua a expressão com o método ou propriedade indicado.
            .querySelectorAll("img[data-fb]")
            // Executa a função indicada para cada item da coleção.
            .forEach((imagem) => {
                // Registra a função que responderá ao evento indicado.
                imagem.addEventListener(
                    // Fornece o texto literal usado nesta operação.
                    "error",
                    // Define a função executada nesta operação.
                    () => {
                        // Verifica a condição antes de executar o bloco seguinte.
                        if (
                            // Compõe a operação com a expressão imagem.dataset.fb ===.
                            imagem.dataset.fb ===
                            // Fornece o texto literal usado nesta operação.
                            "thumb"
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        ) {
                            // Define vazio com o valor ou expressão indicada.
                            const vazio =
                                // Compõe a operação com a expressão document.createElement(.
                                document.createElement(
                                    // Fornece o texto literal usado nesta operação.
                                    "span"
                                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                                );

                            // Compõe a operação com a expressão vazio.className =.
                            vazio.className =
                                // Fornece o texto literal usado nesta operação.
                                "thumb vazia";

                            // Atualiza a marcação HTML ou SVG exibida pelo elemento.
                            vazio.innerHTML =
                                // Compõe a operação com a expressão icone("i-image");.
                                icone("i-image");

                            // Compõe a operação com a expressão imagem.replaceWith(vazio);.
                            imagem.replaceWith(vazio);
                        // Executa o caminho alternativo da condição anterior.
                        } else {
                            // Compõe a operação com a expressão imagem.remove();.
                            imagem.remove();
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        }
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    },
                    // Compõe a operação com a expressão { once: true }.
                    { once: true }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Monta a lista de usuários recentes com avatar, selo e data.
    function renderizarUsuarios(lista) {
        // Define alvo com o valor ou expressão indicada.
        const alvo = $("listaUsuarios");

        // Verifica a condição antes de executar o bloco seguinte.
        if (!alvo) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (!lista.length) {
            // Atualiza a marcação HTML ou SVG exibida pelo elemento.
            alvo.innerHTML =
                // Compõe a operação com a expressão `<div class="vazio-lista">` +.
                `<div class="vazio-lista">` +
                // Compõe a operação com a expressão `Nenhum usuário cadastrado ainda.` +.
                `Nenhum usuário cadastrado ainda.` +
                // Compõe a operação com a expressão `</div>`;.
                `</div>`;

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Atualiza a marcação HTML ou SVG exibida pelo elemento.
        alvo.innerHTML = lista.map((usuario) => {
            // Define nome com o valor ou expressão indicada.
            const nome =
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Compõe a operação com a expressão usuario.nome,.
                    usuario.nome,
                    // Compõe a operação com a expressão usuario.sobrenome.
                    usuario.sobrenome
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
                    // Mantém os itens que atendem à condição indicada.
                    .filter(Boolean)
                    // Continua a expressão com o método ou propriedade indicado.
                    .join(" ") ||
                // Fornece o texto literal usado nesta operação.
                "Sem nome";

            // Define email com o valor ou expressão indicada.
            const email =
                // Compõe a operação com a expressão usuario.email || "Sem e-mail";.
                usuario.email || "Sem e-mail";

            // Define foto com o valor ou expressão indicada.
            const foto = normalizarFoto(
                // Compõe a operação com a expressão usuario.foto_perfil ||.
                usuario.foto_perfil ||
                // Compõe a operação com a expressão usuario.foto_url ||.
                usuario.foto_url ||
                // Compõe a operação com a expressão usuario.fotoUrl.
                usuario.fotoUrl
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Retorna o resultado indicado e encerra esta execução da função.
            return (
                // Compõe a operação com a expressão `<div class="item">` +.
                `<div class="item">` +
                // Compõe a operação com a expressão `<span class="av" ` +.
                `<span class="av" ` +
                // Compõe a operação com a expressão `style="background:${corDoNome(nome)}">` +.
                `style="background:${corDoNome(nome)}">` +
                // Compõe a operação com a expressão `${escapar(iniciais(nome))}` +.
                `${escapar(iniciais(nome))}` +
                // Linha 1 do modelo. Compõe o conteúdo dinâmico com `${.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com foto.
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com ? (.
                // Linha 4 do modelo. Compõe o conteúdo dinâmico com `<img src="${escapar(foto)}" ` +.
                // Linha 5 do modelo. Compõe o conteúdo dinâmico com `alt="" loading="lazy" ` +.
                // Linha 6 do modelo. Compõe o conteúdo dinâmico com `data-fb="av">`.
                // Linha 7 do modelo. Compõe o conteúdo dinâmico com ).
                // Linha 8 do modelo. Compõe o conteúdo dinâmico com : "".
                // Linha 9 do modelo. Compõe o conteúdo dinâmico com }` +.
                `${
                    foto
                        ? (
                            `<img src="${escapar(foto)}" ` +
                            `alt="" loading="lazy" ` +
                            `data-fb="av">`
                        )
                        : ""
                }` +
                // Compõe a operação com a expressão `</span>` +.
                `</span>` +
                // Compõe a operação com a expressão `<div class="item-info">` +.
                `<div class="item-info">` +
                // Compõe a operação com a expressão `<strong>${escapar(nome)}</strong>` +.
                `<strong>${escapar(nome)}</strong>` +
                // Compõe a operação com a expressão `<small>${escapar(email)}</small>` +.
                `<small>${escapar(email)}</small>` +
                // Compõe a operação com a expressão `</div>` +.
                `</div>` +
                // Compõe a operação com a expressão `<div class="item-meta">` +.
                `<div class="item-meta">` +
                // Compõe a operação com a expressão `${criarSelo(usuario)}` +.
                `${criarSelo(usuario)}` +
                // Linha 1 do modelo. Compõe o conteúdo dinâmico com `<span>${escapar(.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com formatarTempo(usuario.criado_em).
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com )}</span>` +.
                `<span>${escapar(
                    formatarTempo(usuario.criado_em)
                )}</span>` +
                // Compõe a operação com a expressão `</div>` +.
                `</div>` +
                // Compõe a operação com a expressão `</div>`.
                `</div>`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Compõe a operação com a expressão }).join("");.
        }).join("");

        // Compõe a operação com a expressão tratarImagens(alvo);.
        tratarImagens(alvo);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Monta a lista de anúncios recentes com miniatura, preço e visualizações.
    function renderizarAnuncios(lista) {
        // Define alvo com o valor ou expressão indicada.
        const alvo = $("listaAnuncios");

        // Verifica a condição antes de executar o bloco seguinte.
        if (!alvo) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (!lista.length) {
            // Atualiza a marcação HTML ou SVG exibida pelo elemento.
            alvo.innerHTML =
                // Compõe a operação com a expressão `<div class="vazio-lista">` +.
                `<div class="vazio-lista">` +
                // Compõe a operação com a expressão `Nenhum anúncio cadastrado ainda.` +.
                `Nenhum anúncio cadastrado ainda.` +
                // Compõe a operação com a expressão `</div>`;.
                `</div>`;

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Atualiza a marcação HTML ou SVG exibida pelo elemento.
        alvo.innerHTML = lista.map((veiculo) => {
            // Define titulo com o valor ou expressão indicada.
            const titulo =
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Compõe a operação com a expressão veiculo.marca,.
                    veiculo.marca,
                    // Compõe a operação com a expressão veiculo.modelo.
                    veiculo.modelo
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
                    // Mantém os itens que atendem à condição indicada.
                    .filter(Boolean)
                    // Continua a expressão com o método ou propriedade indicado.
                    .join(" ") ||
                // Fornece o texto literal usado nesta operação.
                "Veículo";

            // Define ano com o valor ou expressão indicada.
            const ano =
                // Compõe a operação com a expressão veiculo.ano_modelo ||.
                veiculo.ano_modelo ||
                // Compõe a operação com a expressão veiculo.ano_fabricacao;.
                veiculo.ano_fabricacao;

            // Define dono com o valor ou expressão indicada.
            const dono =
                // Compõe a operação com a expressão veiculo.dono ||.
                veiculo.dono ||
                // Compõe a operação com a expressão veiculo.nome_dono;.
                veiculo.nome_dono;

            // Define detalhe com o valor ou expressão indicada.
            const detalhe = [
                // Usa o valor de ano na expressão em andamento.
                ano,
                // Usa o valor de dono na expressão em andamento.
                dono
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ]
                // Mantém os itens que atendem à condição indicada.
                .filter(Boolean)
                // Continua a expressão com o método ou propriedade indicado.
                .join(" • ");

            // Define foto com o valor ou expressão indicada.
            const foto = normalizarFoto(
                // Compõe a operação com a expressão veiculo.imagem ||.
                veiculo.imagem ||
                // Compõe a operação com a expressão veiculo.imagem_url ||.
                veiculo.imagem_url ||
                // Compõe a operação com a expressão veiculo.foto.
                veiculo.foto
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define miniatura com o valor ou expressão indicada.
            const miniatura = foto
                // Seleciona este resultado quando a condição é verdadeira.
                ? (
                    // Compõe a operação com a expressão `<img class="thumb" ` +.
                    `<img class="thumb" ` +
                    // Compõe a operação com a expressão `src="${escapar(foto)}" ` +.
                    `src="${escapar(foto)}" ` +
                    // Compõe a operação com a expressão `alt="" loading="lazy" ` +.
                    `alt="" loading="lazy" ` +
                    // Compõe a operação com a expressão `data-fb="thumb">`.
                    `data-fb="thumb">`
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
                // Seleciona o resultado alternativo da condição.
                : (
                    // Compõe a operação com a expressão `<span class="thumb vazia">` +.
                    `<span class="thumb vazia">` +
                    // Compõe a operação com a expressão `${icone("i-image")}` +.
                    `${icone("i-image")}` +
                    // Compõe a operação com a expressão `</span>`.
                    `</span>`
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Define id com o valor ou expressão indicada.
            const id = encodeURIComponent(
                // Compõe a operação com a expressão veiculo.id.
                veiculo.id
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Retorna o resultado indicado e encerra esta execução da função.
            return (
                // Compõe a operação com a expressão `<a class="item" ` +.
                `<a class="item" ` +
                // Compõe a operação com a expressão `href="/pages/detalhes-veiculo.html?id=${id}" ` +.
                `href="/pages/detalhes-veiculo.html?id=${id}" ` +
                // Compõe a operação com a expressão `title="Abrir anúncio">` +.
                `title="Abrir anúncio">` +
                // Compõe a operação com a expressão `${miniatura}` +.
                `${miniatura}` +
                // Compõe a operação com a expressão `<div class="item-info">` +.
                `<div class="item-info">` +
                // Compõe a operação com a expressão `<strong>${escapar(titulo)}</strong>` +.
                `<strong>${escapar(titulo)}</strong>` +
                // Compõe a operação com a expressão `<small>${escapar(detalhe || "—")}</small>` +.
                `<small>${escapar(detalhe || "—")}</small>` +
                // Compõe a operação com a expressão `</div>` +.
                `</div>` +
                // Compõe a operação com a expressão `<div class="item-meta">` +.
                `<div class="item-meta">` +
                // Linha 1 do modelo. Compõe o conteúdo dinâmico com `<b>${escapar(.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com formatarDinheiro(veiculo.preco).
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com )}</b>` +.
                `<b>${escapar(
                    formatarDinheiro(veiculo.preco)
                )}</b>` +
                // Compõe a operação com a expressão `<span>` +.
                `<span>` +
                // Linha 1 do modelo. Compõe o conteúdo dinâmico com `${numero.format(.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com Number(veiculo.visualizacoes) || 0.
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com )} vis. · ` +.
                `${numero.format(
                    Number(veiculo.visualizacoes) || 0
                )} vis. · ` +
                // Linha 1 do modelo. Compõe o conteúdo dinâmico com `${escapar(.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com formatarTempo(veiculo.criado_em).
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com )}` +.
                `${escapar(
                    formatarTempo(veiculo.criado_em)
                )}` +
                // Compõe a operação com a expressão `</span>` +.
                `</span>` +
                // Compõe a operação com a expressão `</div>` +.
                `</div>` +
                // Compõe a operação com a expressão `</a>`.
                `</a>`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Compõe a operação com a expressão }).join("");.
        }).join("");

        // Compõe a operação com a expressão tratarImagens(alvo);.
        tratarImagens(alvo);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Confere a conta administrativa e inicializa os componentes e os dados do painel.
    function iniciar() {
        // Define usuario com o valor ou expressão indicada.
        const usuario = lerUsuario();

        // Verifica a condição antes de executar o bloco seguinte.
        if (!usuario) {
            // Abre o destino substituindo a entrada atual no histórico.
            window.location.replace(LOGIN_URL);
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (!usuarioEhAdmin(usuario)) {
            // Abre o destino substituindo a entrada atual no histórico.
            window.location.replace(
                // Compõe a operação com a expressão rotaDoUsuario(usuario).
                rotaDoUsuario(usuario)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão preencherCabecalho(usuario);.
        preencherCabecalho(usuario);
        // Executa configurarTema para atualizar esta etapa do painel.
        configurarTema();
        // Executa configurarMenuUsuario para atualizar esta etapa do painel.
        configurarMenuUsuario();
        // Executa configurarSaida para atualizar esta etapa do painel.
        configurarSaida();
        // Executa configurarPaleta para atualizar esta etapa do painel.
        configurarPaleta();
        // Executa configurarAtualizacao para atualizar esta etapa do painel.
        configurarAtualizacao();
        // Executa configurarEventosGlobais para atualizar esta etapa do painel.
        configurarEventosGlobais();

        // Executa atualizarPainel para atualizar esta etapa do painel.
        atualizarPainel();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar o bloco seguinte.
    if (document.readyState === "loading") {
        // Registra a função que responderá ao evento indicado.
        document.addEventListener(
            // Fornece o texto literal usado nesta operação.
            "DOMContentLoaded",
            // Usa o valor de iniciar na expressão em andamento.
            iniciar,
            // Compõe a operação com a expressão { once: true }.
            { once: true }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Executa o caminho alternativo da condição anterior.
    } else {
        // Executa iniciar para atualizar esta etapa do painel.
        iniciar();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha e executa imediatamente a função principal do arquivo.
})();