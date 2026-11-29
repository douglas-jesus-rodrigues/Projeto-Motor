// Ativa o modo estrito do JavaScript para detectar operações inválidas.
"use strict";

// Registra uma função para responder ao evento informado a seguir.
document.addEventListener(
    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
    "DOMContentLoaded",
    // Define a função de retorno usada nesta operação.
    () => {
        // Define a função de retorno usada nesta operação.
        const $ = (id) =>
            // Localiza na página o elemento com o identificador informado.
            document.getElementById(id);

        // Define FALLBACK_IMAGE com o valor ou expressão a seguir.
        const FALLBACK_IMAGE =
            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
            "/imagens/sem-foto.jpg";

        // Define PAGE_SIZE com o valor ou expressão a seguir.
        const PAGE_SIZE = 9;

        // Inicializa veiculos com o valor ou expressão a seguir.
        let veiculos = [];
        // Inicializa resultados com o valor ou expressão a seguir.
        let resultados = [];
        // Inicializa limiteVisivel com o valor ou expressão a seguir.
        let limiteVisivel =
            // Usa o valor de PAGE_SIZE na expressão em andamento.
            PAGE_SIZE;

        // Inicializa modoLista com o valor ou expressão a seguir.
        let modoLista = false;
        // Inicializa debounceBusca com o valor ou expressão a seguir.
        let debounceBusca = null;

        // ======================================
        // SEGURANÇA E UTILITÁRIOS
        // ======================================

        // Converte caracteres especiais em entidades HTML antes de inserir valores na página.
        function escapeHTML(valor) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return String(
                // Compõe a expressão em andamento com valor ?? "".
                valor ?? ""
            // Substitui os trechos que correspondem ao padrão informado.
            ).replace(
                // Fornece a expressão regular usada para reconhecer ou remover caracteres.
                /[&<>"']/g,
                // Define a função de retorno usada nesta operação.
                (caractere) => ({
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "&": "&amp;",
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "<": "&lt;",
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    ">": "&gt;",
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    '"': "&quot;",
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "'": "&#39;"
                // Compõe a expressão em andamento com })[caractere].
                })[caractere]
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Remove acentos, espaços externos e diferenças entre maiúsculas e minúsculas para comparar textos.
        function normalizarTexto(
            // Usa o valor de valor na expressão em andamento.
            valor
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        ) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return String(
                // Compõe a expressão em andamento com valor ?? "".
                valor ?? ""
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            )
                // Acessa o membro normalize do valor da linha anterior.
                .normalize("NFD")
                // Substitui os trechos que correspondem ao padrão informado.
                .replace(
                    // Fornece a expressão regular usada para reconhecer ou remover caracteres.
                    /[\u0300-\u036f]/g,
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    ""
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
                // Acessa o membro toLowerCase do valor da linha anterior.
                .toLowerCase()
                // Remove espaços no início e no final do texto.
                .trim();
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Seleciona um endereço de imagem aceito ou a imagem padrão do catálogo.
        function imagemSegura(
            // Usa o valor de valor na expressão em andamento.
            valor
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        ) {
            // Define src com o valor ou expressão a seguir.
            const src =
                // Compõe a expressão em andamento com String(.
                String(
                    // Compõe a expressão em andamento com valor || "".
                    valor || ""
                // Remove espaços no início e no final do texto.
                ).trim();

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (!src) {
                // Retorna o resultado indicado e encerra esta execução da função.
                return FALLBACK_IMAGE;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (
                // Compõe a expressão em andamento com src.startsWith("/").
                src.startsWith("/")
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            ) {
                // Retorna o resultado indicado e encerra esta execução da função.
                return src;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            /*
             * URLs do Cloudinary e outros
             * serviços externos HTTPS.
             */
            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (
                // Fornece a expressão regular usada para reconhecer ou remover caracteres.
                /^https:\/\//i.test(
                    // Usa o valor de src na expressão em andamento.
                    src
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            ) {
                // Retorna o resultado indicado e encerra esta execução da função.
                return src;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            /*
             * Compatibilidade com fotos
             * antigas salvas pelo nome.
             */
            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (
                // Fornece a expressão regular usada para reconhecer ou remover caracteres.
                /^[\w().\-\s]+\.(jpe?g|png|webp)$/i
                    // Acessa o membro test do valor da linha anterior.
                    .test(src)
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            ) {
                // Linha 1 do modelo. Compõe o texto dinâmico ou HTML do modelo com return `/uploads/${.
                // Linha 2 do modelo. Compõe o texto dinâmico ou HTML do modelo com encodeURIComponent(src).
                // Linha 3 do modelo. Compõe o texto dinâmico ou HTML do modelo com .replace(.
                // Linha 4 do modelo. Compõe o texto dinâmico ou HTML do modelo com /%2F/gi,.
                // Linha 5 do modelo. Compõe o texto dinâmico ou HTML do modelo com "/".
                // Linha 6 do modelo. Compõe o texto dinâmico ou HTML do modelo com ).
                // Linha 7 do modelo. Compõe o texto dinâmico ou HTML do modelo com }`;.
                return `/uploads/${
                    encodeURIComponent(src)
                        .replace(
                            /%2F/gi,
                            "/"
                        )
                }`;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Retorna o resultado indicado e encerra esta execução da função.
            return FALLBACK_IMAGE;
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Formata um número como preço em reais.
        function formatarMoeda(
            // Usa o valor de valor na expressão em andamento.
            valor
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        ) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return (
                // Compõe a expressão em andamento com Number(valor) || 0.
                Number(valor) || 0
            // Compõe a expressão em andamento com ).toLocaleString(.
            ).toLocaleString(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "pt-BR",
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                {
                    // Define o valor da propriedade style.
                    style: "currency",
                    // Define o valor da propriedade currency.
                    currency: "BRL",
                    // Define o valor da propriedade maximumFractionDigits.
                    maximumFractionDigits:
                        // Fornece o valor numérico usado nesta operação.
                        0
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Formata a quilometragem com separadores brasileiros e a unidade km.
        function formatarKm(
            // Usa o valor de valor na expressão em andamento.
            valor
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        ) {
            // Linha 1 do modelo. Compõe o texto dinâmico ou HTML do modelo com return `${.
            // Linha 2 do modelo. Compõe o texto dinâmico ou HTML do modelo com (.
            // Linha 3 do modelo. Compõe o texto dinâmico ou HTML do modelo com Number(valor) || 0.
            // Linha 4 do modelo. Compõe o texto dinâmico ou HTML do modelo com ).toLocaleString(.
            // Linha 5 do modelo. Compõe o texto dinâmico ou HTML do modelo com "pt-BR".
            // Linha 6 do modelo. Compõe o texto dinâmico ou HTML do modelo com ).
            // Linha 7 do modelo. Compõe o texto dinâmico ou HTML do modelo com } km`;.
            return `${
                (
                    Number(valor) || 0
                ).toLocaleString(
                    "pt-BR"
                )
            } km`;
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Lê um dado do armazenamento e retorna o valor padrão se a leitura ou conversão falhar.
        function lerJSON(
            // Usa o valor de storage na expressão em andamento.
            storage,
            // Usa o valor de chave na expressão em andamento.
            chave,
            // Compõe a expressão em andamento com padrao = null.
            padrao = null
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        ) {
            // Inicia uma operação cujas falhas serão tratadas pelo catch.
            try {
                // Define valor com o valor ou expressão a seguir.
                const valor =
                    // Lê o valor salvo na chave informada do armazenamento.
                    storage.getItem(
                        // Usa o valor de chave na expressão em andamento.
                        chave
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );

                // Retorna o resultado indicado e encerra esta execução da função.
                return valor
                    // Converte o texto JSON em um valor JavaScript.
                    ? JSON.parse(valor)
                    // Seleciona o valor alternativo quando a condição é falsa.
                    : padrao;
            // Trata uma falha ocorrida durante a operação anterior.
            } catch {
                // Retorna o resultado indicado e encerra esta execução da função.
                return padrao;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Procura o usuário salvo nas duas formas de armazenamento usadas pela aplicação.
        function obterUsuario() {
            // Inicia a repetição sobre os itens indicados a seguir.
            for (
                // Define storage com o valor ou expressão a seguir.
                const storage
                // Compõe a expressão em andamento com of [.
                of [
                    // Usa o valor de localStorage na expressão em andamento.
                    localStorage,
                    // Usa o valor de sessionStorage na expressão em andamento.
                    sessionStorage
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                ]
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            ) {
                // Inicia a repetição sobre os itens indicados a seguir.
                for (
                    // Define chave com o valor ou expressão a seguir.
                    const chave
                    // Compõe a expressão em andamento com of [.
                    of [
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "usuario",
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "usuario_logado"
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ]
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                ) {
                    // Define usuario com o valor ou expressão a seguir.
                    const usuario =
                        // Compõe a expressão em andamento com lerJSON(.
                        lerJSON(
                            // Usa o valor de storage na expressão em andamento.
                            storage,
                            // Usa o valor de chave na expressão em andamento.
                            chave
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (
                        // Usa o valor de usuario na expressão em andamento.
                        usuario
                        // Exige também que a condição seguinte seja verdadeira.
                        && typeof usuario
                            // Compõe a expressão em andamento com === "object".
                            === "object"
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ) {
                        // Retorna o resultado indicado e encerra esta execução da função.
                        return usuario;
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Retorna o resultado indicado e encerra esta execução da função.
            return null;
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Busca o token usado para autenticar as requisições.
        function obterToken() {
            // Retorna o resultado indicado e encerra esta execução da função.
            return (
                // Usa o valor de localStorage na expressão em andamento.
                localStorage
                    // Lê o valor salvo na chave informada do armazenamento.
                    .getItem("token")
                // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                || sessionStorage
                    // Lê o valor salvo na chave informada do armazenamento.
                    .getItem("token")
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Remove os dados locais da sessão dos dois armazenamentos.
        function limparSessao() {
            // Inicia a repetição sobre os itens indicados a seguir.
            for (
                // Define storage com o valor ou expressão a seguir.
                const storage
                // Compõe a expressão em andamento com of [.
                of [
                    // Usa o valor de localStorage na expressão em andamento.
                    localStorage,
                    // Usa o valor de sessionStorage na expressão em andamento.
                    sessionStorage
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                ]
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            ) {
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                [
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "usuario",
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "usuario_logado",
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "token"
                // Executa a função indicada para cada item da coleção.
                ].forEach(
                    // Define a função de retorno usada nesta operação.
                    (chave) => {
                        // Usa o valor de storage na expressão em andamento.
                        storage
                            // Remove a chave informada do armazenamento do navegador.
                            .removeItem(
                                // Usa o valor de chave na expressão em andamento.
                                chave
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            );
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Escolhe o painel de destino conforme o tipo ou cargo do usuário.
        function rotaPainel(
            // Usa o valor de usuario na expressão em andamento.
            usuario
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        ) {
            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (!usuario) {
                // Retorna o resultado indicado e encerra esta execução da função.
                return "/pages/login.html";
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (
                // Compõe a expressão em andamento com usuario.tipo.
                usuario.tipo
                // Compõe a expressão em andamento com === "empresa".
                === "empresa"
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            ) {
                // Retorna o resultado indicado e encerra esta execução da função.
                return "/pages/painel-empresa.html";
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                [
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "admin",
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "super_admin"
                // Verifica se o texto ou coleção contém o valor indicado.
                ].includes(
                    // Compõe a expressão em andamento com usuario.tipo.
                    usuario.tipo
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
                // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                || usuario.cargo
                    // Compõe a expressão em andamento com === "admin".
                    === "admin"
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            ) {
                // Retorna o resultado indicado e encerra esta execução da função.
                return "/pages/painel-admin.html";
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Retorna o resultado indicado e encerra esta execução da função.
            return "/pages/painel-cliente.html";
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Define usuarioAtual com o valor ou expressão a seguir.
        const usuarioAtual =
            // Executa obterUsuario para atualizar esta etapa da interface.
            obterUsuario();

        // Verifica a condição para decidir se o bloco seguinte deve executar.
        if ($("btnPainel")) {
            // Localiza na página o elemento com o identificador informado.
            $("btnPainel").href =
                // Compõe a expressão em andamento com rotaPainel(.
                rotaPainel(
                    // Usa o valor de usuarioAtual na expressão em andamento.
                    usuarioAtual
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // ======================================
        // NOTIFICAÇÕES
        // ======================================

        // Cria uma mensagem temporária na interface.
        function mostrarToast(
            // Usa o valor de mensagem na expressão em andamento.
            mensagem,
            // Compõe a expressão em andamento com tipo = "info".
            tipo = "info"
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        ) {
            // Define container com o valor ou expressão a seguir.
            const container =
                // Localiza na página o elemento com o identificador informado.
                $("toastContainer");

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (!container) return;

            // Define toast com o valor ou expressão a seguir.
            const toast =
                // Compõe a expressão em andamento com document.createElement(.
                document.createElement(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "div"
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );

            // Compõe a expressão em andamento com toast.className =.
            toast.className =
                // Compõe a expressão em andamento com `toast ${tipo}`;.
                `toast ${tipo}`;

            // Acessa ou define o texto exibido pelo elemento.
            toast.textContent =
                // Usa o valor de mensagem na expressão em andamento.
                mensagem;

            // Compõe a expressão em andamento com container.appendChild(.
            container.appendChild(
                // Usa o valor de toast na expressão em andamento.
                toast
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

            // Compõe a expressão em andamento com window.setTimeout(.
            window.setTimeout(
                // Define a função de retorno usada nesta operação.
                () => {
                    // Compõe a expressão em andamento com toast.remove();.
                    toast.remove();
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                },
                // Fornece o valor numérico usado nesta operação.
                4200
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Mostra uma mensagem e agenda a abertura da tela de login.
        function pedirLogin(
            // Usa o valor de mensagem na expressão em andamento.
            mensagem
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        ) {
            // Compõe a expressão em andamento com mostrarToast(.
            mostrarToast(
                // Usa o valor de mensagem na expressão em andamento.
                mensagem,
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "erro"
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

            // Compõe a expressão em andamento com window.setTimeout(.
            window.setTimeout(
                // Define a função de retorno usada nesta operação.
                () => {
                    // Compõe a expressão em andamento com window.location.href =.
                    window.location.href =
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "/pages/login.html";
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                },
                // Fornece o valor numérico usado nesta operação.
                1600
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // ======================================
        // NAVEGAÇÃO
        // ======================================

        // Define navLinks com o valor ou expressão a seguir.
        const navLinks = [
            // Acessa o membro document do valor da linha anterior.
            ...document
                // Seleciona todos os elementos correspondentes ao seletor.
                .querySelectorAll(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    ".nav-link"
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        ];

        // Define paginas com o valor ou expressão a seguir.
        const paginas = [
            // Acessa o membro document do valor da linha anterior.
            ...document
                // Seleciona todos os elementos correspondentes ao seletor.
                .querySelectorAll(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    ".page-tab"
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        ];

        // Seleciona a seção visível e atualiza os links de navegação.
        function ativarAba(id) {
            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (
                // Compõe a expressão em andamento com id === "tab-cadastrar".
                id === "tab-cadastrar"
                // Exige também que a condição seguinte seja verdadeira.
                && (
                    // Compõe a expressão em andamento com !obterUsuario()?.id.
                    !obterUsuario()?.id
                    // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                    || !obterToken()
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            ) {
                // Compõe a expressão em andamento com pedirLogin(.
                pedirLogin(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "Entre na sua conta para publicar um veículo."
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );

                // Retorna o resultado indicado e encerra esta execução da função.
                return;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (!$(id)) return;

            // Executa a função indicada para cada item da coleção.
            paginas.forEach(
                // Define a função de retorno usada nesta operação.
                (pagina) => {
                    // Compõe a expressão em andamento com pagina.classList.
                    pagina.classList
                        // Acessa o membro toggle do valor da linha anterior.
                        .toggle(
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "active",
                            // Compõe a expressão em andamento com pagina.id.
                            pagina.id
                                // Compõe a expressão em andamento com === id.
                                === id
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

            // Executa a função indicada para cada item da coleção.
            navLinks.forEach(
                // Define a função de retorno usada nesta operação.
                (link) => {
                    // Define ativa com o valor ou expressão a seguir.
                    const ativa =
                        // Compõe a expressão em andamento com link.dataset.tab.
                        link.dataset.tab
                            // Compõe a expressão em andamento com === id;.
                            === id;

                    // Compõe a expressão em andamento com link.classList.
                    link.classList
                        // Acessa o membro toggle do valor da linha anterior.
                        .toggle(
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "active",
                            // Usa o valor de ativa na expressão em andamento.
                            ativa
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (ativa) {
                        // Define um atributo do elemento com o nome e valor indicados.
                        link.setAttribute(
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "aria-current",
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "page"
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );
                    // Executa o caminho alternativo quando a condição anterior não é atendida.
                    } else {
                        // Remove do elemento o atributo informado.
                        link.removeAttribute(
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "aria-current"
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if ($("liveRegion")) {
                // Localiza na página o elemento com o identificador informado.
                $("liveRegion")
                    // Acessa ou define o texto exibido pelo elemento.
                    .textContent =
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "Seção alterada.";
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Compõe a expressão em andamento com window.scrollTo({.
            window.scrollTo({
                // Define o valor da propriedade top.
                top: 0,
                // Define o valor da propriedade behavior.
                behavior: "smooth"
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            });
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Executa a função indicada para cada item da coleção.
        navLinks.forEach(
            // Define a função de retorno usada nesta operação.
            (link) => {
                // Registra uma função para responder ao evento informado a seguir.
                link.addEventListener(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "click",
                    // Define a função de retorno usada nesta operação.
                    (evento) => {
                        // Usa o valor de evento na expressão em andamento.
                        evento
                            // Impede o comportamento padrão do navegador para este evento.
                            .preventDefault();

                        // Compõe a expressão em andamento com ativarAba(.
                        ativarAba(
                            // Compõe a expressão em andamento com link.dataset.tab.
                            link.dataset.tab
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        );

        // Define abaUrl com o valor ou expressão a seguir.
        const abaUrl =
            // Compõe a expressão em andamento com new URLSearchParams(.
            new URLSearchParams(
                // Compõe a expressão em andamento com window.location.search.
                window.location.search
            // Compõe a expressão em andamento com ).get("tab");.
            ).get("tab");

        // Verifica a condição para decidir se o bloco seguinte deve executar.
        if (
            // Usa o valor de abaUrl na expressão em andamento.
            abaUrl
            // Exige também que a condição seguinte seja verdadeira.
            && /^[a-z-]+$/i.test(
                // Usa o valor de abaUrl na expressão em andamento.
                abaUrl
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            )
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        ) {
            // Compõe a expressão em andamento com ativarAba(.
            ativarAba(
                // Compõe a expressão em andamento com abaUrl.startsWith(.
                abaUrl.startsWith(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "tab-"
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
                    // Seleciona o valor deste ramo quando a condição é verdadeira.
                    ? abaUrl
                    // Seleciona o valor alternativo quando a condição é falsa.
                    : `tab-${abaUrl}`
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // ======================================
        // DADOS DOS VEÍCULOS
        // ======================================

        // Define COMBUSTIVEIS com o valor ou expressão a seguir.
        const COMBUSTIVEIS = {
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
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        };

        // Define CAMBIOS com o valor ou expressão a seguir.
        const CAMBIOS = {
            // Define o valor da propriedade 1.
            1: "Manual",
            // Define o valor da propriedade 2.
            2: "Automático",
            // Define o valor da propriedade 3.
            3: "Semi-automático"
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        };

        // Obtém um texto preenchido que não seja composto apenas por números.
        function textoValido(
            // Usa o valor de valor na expressão em andamento.
            valor
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        ) {
            // Define texto com o valor ou expressão a seguir.
            const texto =
                // Compõe a expressão em andamento com String(.
                String(
                    // Compõe a expressão em andamento com valor ?? "".
                    valor ?? ""
                // Remove espaços no início e no final do texto.
                ).trim();

            // Retorna o resultado indicado e encerra esta execução da função.
            return (
                // Usa o valor de texto na expressão em andamento.
                texto
                // Exige também que a condição seguinte seja verdadeira.
                && !/^\d+$/.test(
                    // Usa o valor de texto na expressão em andamento.
                    texto
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            )
                // Seleciona o valor deste ramo quando a condição é verdadeira.
                ? texto
                // Seleciona o valor alternativo quando a condição é falsa.
                : "";
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Converte os campos recebidos da API para o formato usado pelos cartões e filtros.
        function normalizarVeiculo(
            // Usa o valor de item na expressão em andamento.
            item,
            // Usa o valor de indice na expressão em andamento.
            indice
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        ) {
            // Define marca com o valor ou expressão a seguir.
            const marca =
                // Compõe a expressão em andamento com textoValido(.
                textoValido(
                    // Compõe a expressão em andamento com item.marca_nome.
                    item.marca_nome
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
                // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                || textoValido(
                    // Compõe a expressão em andamento com item.marca.
                    item.marca
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
                // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                || "Marca";

            // Define modelo com o valor ou expressão a seguir.
            const modelo =
                // Compõe a expressão em andamento com textoValido(.
                textoValido(
                    // Compõe a expressão em andamento com item.modelo_nome.
                    item.modelo_nome
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
                // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                || textoValido(
                    // Compõe a expressão em andamento com item.modelo.
                    item.modelo
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
                // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                || "Modelo";

            // Define combustivel com o valor ou expressão a seguir.
            const combustivel =
                // Compõe a expressão em andamento com textoValido(.
                textoValido(
                    // Usa o valor de item na expressão em andamento.
                    item
                        // Acessa o membro combustivel_nome do valor da linha anterior.
                        .combustivel_nome
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
                // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                || textoValido(
                    // Compõe a expressão em andamento com item.combustivel.
                    item.combustivel
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
                // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                || COMBUSTIVEIS[
                    // Usa o valor de item na expressão em andamento.
                    item
                        // Acessa o membro tipo_combustivel_id do valor da linha anterior.
                        .tipo_combustivel_id
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                ]
                // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                || "Não informado";

            // Define cambio com o valor ou expressão a seguir.
            const cambio =
                // Compõe a expressão em andamento com textoValido(.
                textoValido(
                    // Compõe a expressão em andamento com item.cambio_nome.
                    item.cambio_nome
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
                // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                || textoValido(
                    // Compõe a expressão em andamento com item.cambio.
                    item.cambio
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
                // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                || textoValido(
                    // Compõe a expressão em andamento com item.transmissao.
                    item.transmissao
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
                // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                || CAMBIOS[
                    // Usa o valor de item na expressão em andamento.
                    item
                        // Acessa o membro tipo_transmissao_id do valor da linha anterior.
                        .tipo_transmissao_id
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                ]
                // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                || "Não informado";

            // Retorna o resultado indicado e encerra esta execução da função.
            return {
                // Define o valor da propriedade id.
                id:
                    // Compõe a expressão em andamento com Number(item.id).
                    Number(item.id)
                    // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                    || indice + 1,

                // Usa o valor de marca na expressão em andamento.
                marca,
                // Usa o valor de modelo na expressão em andamento.
                modelo,

                // Define o valor da propriedade nome.
                nome:
                    // Compõe a expressão em andamento com `${marca} ${modelo}`.
                    `${marca} ${modelo}`
                        // Remove espaços no início e no final do texto.
                        .trim(),

                // Define o valor da propriedade versao.
                versao:
                    // Compõe a expressão em andamento com textoValido(.
                    textoValido(
                        // Compõe a expressão em andamento com item.versao.
                        item.versao
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ),

                // Define o valor da propriedade ano.
                ano:
                    // Compõe a expressão em andamento com Number(.
                    Number(
                        // Compõe a expressão em andamento com item.ano_modelo.
                        item.ano_modelo
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    )
                    // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                    || Number(
                        // Compõe a expressão em andamento com item.ano.
                        item.ano
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    )
                    // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                    || 0,

                // Define o valor da propriedade anoFabricacao.
                anoFabricacao:
                    // Compõe a expressão em andamento com Number(.
                    Number(
                        // Usa o valor de item na expressão em andamento.
                        item
                            // Acessa o membro ano_fabricacao do valor da linha anterior.
                            .ano_fabricacao
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    )
                    // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                    || Number(
                        // Compõe a expressão em andamento com item.ano_modelo.
                        item.ano_modelo
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    )
                    // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                    || 0,

                // Define o valor da propriedade preco.
                preco:
                    // Compõe a expressão em andamento com Number(.
                    Number(
                        // Compõe a expressão em andamento com item.preco.
                        item.preco
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    )
                    // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                    || 0,

                // Define o valor da propriedade quilometragem.
                quilometragem:
                    // Compõe a expressão em andamento com Number(.
                    Number(
                        // Usa o valor de item na expressão em andamento.
                        item
                            // Acessa o membro quilometragem do valor da linha anterior.
                            .quilometragem
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    )
                    // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                    || 0,

                // Usa o valor de combustivel na expressão em andamento.
                combustivel,
                // Usa o valor de cambio na expressão em andamento.
                cambio,

                // Define o valor da propriedade carroceria.
                carroceria:
                    // Compõe a expressão em andamento com textoValido(.
                    textoValido(
                        // Compõe a expressão em andamento com item.carroceria.
                        item.carroceria
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    )
                    // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                    || textoValido(
                        // Compõe a expressão em andamento com item.categoria.
                        item.categoria
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    )
                    // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                    || "Outro",

                // Define o valor da propriedade cor.
                cor:
                    // Compõe a expressão em andamento com textoValido(.
                    textoValido(
                        // Compõe a expressão em andamento com item.cor.
                        item.cor
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ),

                // Define o valor da propriedade imagem.
                imagem:
                    // Compõe a expressão em andamento com imagemSegura(.
                    imagemSegura(
                        // Compõe a expressão em andamento com item.imagem.
                        item.imagem
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ),

                // Define o valor da propriedade destaque.
                destaque:
                    // Compõe a expressão em andamento com Boolean(.
                    Boolean(
                        // Usa o valor de item na expressão em andamento.
                        item
                            // Acessa o membro destaque_principal do valor da linha anterior.
                            .destaque_principal
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    )
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            };
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // ======================================
        // CARREGAR CATÁLOGO
        // ======================================

        // Consulta os veículos na API e atualiza o catálogo ou apresenta a falha.
        async function carregarCatalogo() {
            // Define grid com o valor ou expressão a seguir.
            const grid =
                // Localiza na página o elemento com o identificador informado.
                $("carsGrid");

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (!grid) return;

            // Define um atributo do elemento com o nome e valor indicados.
            grid.setAttribute(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "aria-busy",
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "true"
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

            // Linha 1 do modelo. Compõe o texto dinâmico ou HTML do modelo com grid.innerHTML = `.
            // Linha 2 do modelo. Compõe a marcação HTML do modelo com <div class="loading-state">.
            // Linha 3 do modelo. Compõe a marcação HTML do modelo com <div>.
            // Linha 4 do modelo. Compõe a marcação HTML do modelo com <i class="fa-solid fa-circle-notch fa-spin"></i>.
            // Linha 5 do modelo. Compõe o texto dinâmico ou HTML do modelo com Carregando veículos....
            // Linha 6 do modelo. Compõe a marcação HTML do modelo com </div>.
            // Linha 7 do modelo. Compõe a marcação HTML do modelo com </div>.
            // Linha 8 do modelo. Compõe o texto dinâmico ou HTML do modelo com `;.
            grid.innerHTML = `
                <div class="loading-state">
                    <div>
                        <i class="fa-solid fa-circle-notch fa-spin"></i>
                        Carregando veículos...
                    </div>
                </div>
            `;

            // Inicia uma operação cujas falhas serão tratadas pelo catch.
            try {
                // Define resposta com o valor ou expressão a seguir.
                const resposta =
                    // Inicia a requisição HTTP ao endereço informado.
                    await fetch(
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "/api/veiculos?pagina=1&limite=50",
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        {
                            // Define o valor da propriedade headers.
                            headers: {
                                // Define o valor da propriedade Accept.
                                Accept:
                                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                                    "application/json"
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            }
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        }
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );

                // Define dados com o valor ou expressão a seguir.
                const dados =
                    // Aguarda a conclusão da operação assíncrona antes de continuar.
                    await resposta
                        // Acessa o membro json do valor da linha anterior.
                        .json()
                        // Trata uma falha ocorrida durante a operação anterior.
                        .catch(
                            // Define a função de retorno usada nesta operação.
                            () => ({})
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                // Verifica a condição para decidir se o bloco seguinte deve executar.
                if (
                    // Compõe a expressão em andamento com !resposta.ok.
                    !resposta.ok
                    // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                    || dados.sucesso
                        // Compõe a expressão em andamento com === false.
                        === false
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                ) {
                    // Lança um erro para interromper a operação e acionar o tratamento de falhas.
                    throw new Error(
                        // Compõe a expressão em andamento com dados.mensagem.
                        dados.mensagem
                        // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                        || `Erro HTTP ${resposta.status}`
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }

                // Compõe a expressão em andamento com veiculos =.
                veiculos =
                    // Compõe a expressão em andamento com Array.isArray(.
                    Array.isArray(
                        // Compõe a expressão em andamento com dados.veiculos.
                        dados.veiculos
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    )
                        // Seleciona o valor deste ramo quando a condição é verdadeira.
                        ? dados
                            // Acessa o membro veiculos do valor da linha anterior.
                            .veiculos
                            // Transforma cada item usando a função indicada.
                            .map(
                                // Usa o valor de normalizarVeiculo na expressão em andamento.
                                normalizarVeiculo
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            )
                        // Seleciona o valor alternativo quando a condição é falsa.
                        : [];

                // Compõe a expressão em andamento com aplicarFiltros({.
                aplicarFiltros({
                    // Define o valor da propriedade resetarLimite.
                    resetarLimite:
                        // Fornece o valor lógico que ativa ou desativa esta condição.
                        true
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                });
            // Trata uma falha ocorrida durante a operação anterior.
            } catch (erro) {
                // Compõe a expressão em andamento com console.error(.
                console.error(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "Erro ao carregar catálogo:",
                    // Usa o valor de erro na expressão em andamento.
                    erro
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );

                // Compõe a expressão em andamento com veiculos = [];.
                veiculos = [];
                // Compõe a expressão em andamento com resultados = [];.
                resultados = [];

                // Executa renderizarResultados para atualizar esta etapa da interface.
                renderizarResultados();

                // Compõe a expressão em andamento com mostrarToast(.
                mostrarToast(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "Não foi possível carregar os veículos.",
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "erro"
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );
            // Executa a finalização tanto em caso de sucesso quanto de falha.
            } finally {
                // Define um atributo do elemento com o nome e valor indicados.
                grid.setAttribute(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "aria-busy",
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "false"
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // ======================================
        // CAMPOS DE FILTRO
        // ======================================

        // Define camposFiltro com o valor ou expressão a seguir.
        const camposFiltro = {
            // Define o valor da propriedade busca.
            busca:
                // Localiza na página o elemento com o identificador informado.
                $("filtroBusca"),

            // Define o valor da propriedade precoMin.
            precoMin:
                // Localiza na página o elemento com o identificador informado.
                $("filtroPrecoMin"),

            // Define o valor da propriedade precoMax.
            precoMax:
                // Localiza na página o elemento com o identificador informado.
                $("filtroPrecoMax"),

            // Define o valor da propriedade anoMin.
            anoMin:
                // Localiza na página o elemento com o identificador informado.
                $("filtroAnoMin"),

            // Define o valor da propriedade anoMax.
            anoMax:
                // Localiza na página o elemento com o identificador informado.
                $("filtroAnoMax"),

            // Define o valor da propriedade combustivel.
            combustivel:
                // Localiza na página o elemento com o identificador informado.
                $("filtroCombustivel"),

            // Define o valor da propriedade cambio.
            cambio:
                // Localiza na página o elemento com o identificador informado.
                $("filtroCambio"),

            // Define o valor da propriedade carroceria.
            carroceria:
                // Localiza na página o elemento com o identificador informado.
                $("filtroCarroceria"),

            // Define o valor da propriedade ordenacao.
            ordenacao:
                // Localiza na página o elemento com o identificador informado.
                $("filtroOrdenacao")
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        };

        // Lê um campo numérico e retorna null quando ele estiver vazio ou inválido.
        function numeroCampo(
            // Usa o valor de campo na expressão em andamento.
            campo
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        ) {
            // Define valor com o valor ou expressão a seguir.
            const valor =
                // Compõe a expressão em andamento com String(.
                String(
                    // Compõe a expressão em andamento com campo?.value || "".
                    campo?.value || ""
                // Remove espaços no início e no final do texto.
                ).trim();

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (!valor) {
                // Retorna o resultado indicado e encerra esta execução da função.
                return null;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Define numero com o valor ou expressão a seguir.
            const numero =
                // Compõe a expressão em andamento com Number(valor);.
                Number(valor);

            // Retorna o resultado indicado e encerra esta execução da função.
            return Number
                // Acessa o membro isFinite do valor da linha anterior.
                .isFinite(numero)
                    // Seleciona o valor deste ramo quando a condição é verdadeira.
                    ? numero
                    // Seleciona o valor alternativo quando a condição é falsa.
                    : null;
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Reúne os valores atuais dos campos de filtro.
        function estadoFiltros() {
            // Retorna o resultado indicado e encerra esta execução da função.
            return {
                // Define o valor da propriedade busca.
                busca:
                    // Compõe a expressão em andamento com normalizarTexto(.
                    normalizarTexto(
                        // Usa o valor de camposFiltro na expressão em andamento.
                        camposFiltro
                            // Acessa o membro busca do valor da linha anterior.
                            .busca
                            // Seleciona o valor deste ramo quando a condição é verdadeira.
                            ?.value
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ),

                // Define o valor da propriedade precoMin.
                precoMin:
                    // Compõe a expressão em andamento com numeroCampo(.
                    numeroCampo(
                        // Usa o valor de camposFiltro na expressão em andamento.
                        camposFiltro
                            // Acessa o membro precoMin do valor da linha anterior.
                            .precoMin
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ),

                // Define o valor da propriedade precoMax.
                precoMax:
                    // Compõe a expressão em andamento com numeroCampo(.
                    numeroCampo(
                        // Usa o valor de camposFiltro na expressão em andamento.
                        camposFiltro
                            // Acessa o membro precoMax do valor da linha anterior.
                            .precoMax
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ),

                // Define o valor da propriedade anoMin.
                anoMin:
                    // Compõe a expressão em andamento com numeroCampo(.
                    numeroCampo(
                        // Usa o valor de camposFiltro na expressão em andamento.
                        camposFiltro
                            // Acessa o membro anoMin do valor da linha anterior.
                            .anoMin
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ),

                // Define o valor da propriedade anoMax.
                anoMax:
                    // Compõe a expressão em andamento com numeroCampo(.
                    numeroCampo(
                        // Usa o valor de camposFiltro na expressão em andamento.
                        camposFiltro
                            // Acessa o membro anoMax do valor da linha anterior.
                            .anoMax
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ),

                // Define o valor da propriedade combustivel.
                combustivel:
                    // Compõe a expressão em andamento com normalizarTexto(.
                    normalizarTexto(
                        // Usa o valor de camposFiltro na expressão em andamento.
                        camposFiltro
                            // Acessa o membro combustivel do valor da linha anterior.
                            .combustivel
                            // Seleciona o valor deste ramo quando a condição é verdadeira.
                            ?.value
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ),

                // Define o valor da propriedade cambio.
                cambio:
                    // Compõe a expressão em andamento com normalizarTexto(.
                    normalizarTexto(
                        // Usa o valor de camposFiltro na expressão em andamento.
                        camposFiltro
                            // Acessa o membro cambio do valor da linha anterior.
                            .cambio
                            // Seleciona o valor deste ramo quando a condição é verdadeira.
                            ?.value
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ),

                // Define o valor da propriedade carroceria.
                carroceria:
                    // Compõe a expressão em andamento com normalizarTexto(.
                    normalizarTexto(
                        // Usa o valor de camposFiltro na expressão em andamento.
                        camposFiltro
                            // Acessa o membro carroceria do valor da linha anterior.
                            .carroceria
                            // Seleciona o valor deste ramo quando a condição é verdadeira.
                            ?.value
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ),

                // Define o valor da propriedade ordenacao.
                ordenacao:
                    // Usa o valor de camposFiltro na expressão em andamento.
                    camposFiltro
                        // Acessa o membro ordenacao do valor da linha anterior.
                        .ordenacao
                        // Seleciona o valor deste ramo quando a condição é verdadeira.
                        ?.value
                    // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                    || "recentes"
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            };
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // ======================================
        // BUSCA E ORDENAÇÃO
        // ======================================

        // Filtra e ordena os veículos e atualiza as áreas do catálogo.
        function aplicarFiltros({
            // Compõe a expressão em andamento com resetarLimite = false.
            resetarLimite = false
        // Compõe a expressão em andamento com } = {}) {.
        } = {}) {
            // Define filtros com o valor ou expressão a seguir.
            const filtros =
                // Executa estadoFiltros para atualizar esta etapa da interface.
                estadoFiltros();

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (resetarLimite) {
                // Compõe a expressão em andamento com limiteVisivel =.
                limiteVisivel =
                    // Usa o valor de PAGE_SIZE na expressão em andamento.
                    PAGE_SIZE;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Compõe a expressão em andamento com resultados =.
            resultados =
                // Seleciona os itens que atendem à condição da função seguinte.
                veiculos.filter(
                    // Define a função de retorno usada nesta operação.
                    (veiculo) => {
                        // Define textoBusca com o valor ou expressão a seguir.
                        const textoBusca =
                            // Compõe a expressão em andamento com normalizarTexto(.
                            normalizarTexto(
                                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                                [
                                    // Usa o valor de veiculo na expressão em andamento.
                                    veiculo
                                        // Acessa o membro marca do valor da linha anterior.
                                        .marca,
                                    // Usa o valor de veiculo na expressão em andamento.
                                    veiculo
                                        // Acessa o membro modelo do valor da linha anterior.
                                        .modelo,
                                    // Usa o valor de veiculo na expressão em andamento.
                                    veiculo
                                        // Acessa o membro versao do valor da linha anterior.
                                        .versao,
                                    // Usa o valor de veiculo na expressão em andamento.
                                    veiculo
                                        // Acessa o membro carroceria do valor da linha anterior.
                                        .carroceria,
                                    // Usa o valor de veiculo na expressão em andamento.
                                    veiculo
                                        // Acessa o membro combustivel do valor da linha anterior.
                                        .combustivel,
                                    // Usa o valor de veiculo na expressão em andamento.
                                    veiculo
                                        // Acessa o membro cambio do valor da linha anterior.
                                        .cambio,
                                    // Usa o valor de veiculo na expressão em andamento.
                                    veiculo
                                        // Acessa o membro cor do valor da linha anterior.
                                        .cor,
                                    // Usa o valor de veiculo na expressão em andamento.
                                    veiculo
                                        // Acessa o membro ano do valor da linha anterior.
                                        .ano
                                // Compõe a expressão em andamento com ].join(" ").
                                ].join(" ")
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            );

                        // Define busca com o valor ou expressão a seguir.
                        const busca =
                            // Compõe a expressão em andamento com !filtros.busca.
                            !filtros.busca
                            // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                            || textoBusca
                                // Verifica se o texto ou coleção contém o valor indicado.
                                .includes(
                                    // Usa o valor de filtros na expressão em andamento.
                                    filtros
                                        // Acessa o membro busca do valor da linha anterior.
                                        .busca
                                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                                );

                        // Define precoMin com o valor ou expressão a seguir.
                        const precoMin =
                            // Compõe a expressão em andamento com filtros.precoMin.
                            filtros.precoMin
                                // Compõe a expressão em andamento com === null.
                                === null
                            // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                            || veiculo.preco
                                // Compõe a expressão em andamento com >= filtros.
                                >= filtros
                                    // Acessa o membro precoMin do valor da linha anterior.
                                    .precoMin;

                        // Define precoMax com o valor ou expressão a seguir.
                        const precoMax =
                            // Compõe a expressão em andamento com filtros.precoMax.
                            filtros.precoMax
                                // Compõe a expressão em andamento com === null.
                                === null
                            // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                            || veiculo.preco
                                // Compõe a expressão em andamento com <= filtros.
                                <= filtros
                                    // Acessa o membro precoMax do valor da linha anterior.
                                    .precoMax;

                        // Define anoMin com o valor ou expressão a seguir.
                        const anoMin =
                            // Compõe a expressão em andamento com filtros.anoMin.
                            filtros.anoMin
                                // Compõe a expressão em andamento com === null.
                                === null
                            // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                            || veiculo.ano
                                // Compõe a expressão em andamento com >= filtros.
                                >= filtros
                                    // Acessa o membro anoMin do valor da linha anterior.
                                    .anoMin;

                        // Define anoMax com o valor ou expressão a seguir.
                        const anoMax =
                            // Compõe a expressão em andamento com filtros.anoMax.
                            filtros.anoMax
                                // Compõe a expressão em andamento com === null.
                                === null
                            // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                            || veiculo.ano
                                // Compõe a expressão em andamento com <= filtros.
                                <= filtros
                                    // Acessa o membro anoMax do valor da linha anterior.
                                    .anoMax;

                        // Define combustivel com o valor ou expressão a seguir.
                        const combustivel =
                            // Compõe a expressão em andamento com !filtros.
                            !filtros
                                // Acessa o membro combustivel do valor da linha anterior.
                                .combustivel
                            // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                            || normalizarTexto(
                                // Usa o valor de veiculo na expressão em andamento.
                                veiculo
                                    // Acessa o membro combustivel do valor da linha anterior.
                                    .combustivel
                            // Compõe a expressão em andamento com ) === filtros.
                            ) === filtros
                                // Acessa o membro combustivel do valor da linha anterior.
                                .combustivel;

                        // Define cambio com o valor ou expressão a seguir.
                        const cambio =
                            // Compõe a expressão em andamento com !filtros.cambio.
                            !filtros.cambio
                            // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                            || normalizarTexto(
                                // Usa o valor de veiculo na expressão em andamento.
                                veiculo
                                    // Acessa o membro cambio do valor da linha anterior.
                                    .cambio
                            // Verifica se o texto ou coleção contém o valor indicado.
                            ).includes(
                                // Usa o valor de filtros na expressão em andamento.
                                filtros
                                    // Acessa o membro cambio do valor da linha anterior.
                                    .cambio
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            );

                        // Define carroceria com o valor ou expressão a seguir.
                        const carroceria =
                            // Compõe a expressão em andamento com !filtros.
                            !filtros
                                // Acessa o membro carroceria do valor da linha anterior.
                                .carroceria
                            // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                            || normalizarTexto(
                                // Usa o valor de veiculo na expressão em andamento.
                                veiculo
                                    // Acessa o membro carroceria do valor da linha anterior.
                                    .carroceria
                            // Compõe a expressão em andamento com ) === filtros.
                            ) === filtros
                                // Acessa o membro carroceria do valor da linha anterior.
                                .carroceria;

                        // Retorna o resultado indicado e encerra esta execução da função.
                        return (
                            // Usa o valor de busca na expressão em andamento.
                            busca
                            // Exige também que a condição seguinte seja verdadeira.
                            && precoMin
                            // Exige também que a condição seguinte seja verdadeira.
                            && precoMax
                            // Exige também que a condição seguinte seja verdadeira.
                            && anoMin
                            // Exige também que a condição seguinte seja verdadeira.
                            && anoMax
                            // Exige também que a condição seguinte seja verdadeira.
                            && combustivel
                            // Exige também que a condição seguinte seja verdadeira.
                            && cambio
                            // Exige também que a condição seguinte seja verdadeira.
                            && carroceria
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );

            // Define ordenacoes com o valor ou expressão a seguir.
            const ordenacoes = {
                // Define o valor da propriedade recentes.
                recentes:
                    // Define a função de retorno usada nesta operação.
                    (a, b) =>
                        // Compõe a expressão em andamento com b.id - a.id,.
                        b.id - a.id,

                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "menor-preco":
                    // Define a função de retorno usada nesta operação.
                    (a, b) =>
                        // Compõe a expressão em andamento com a.preco.
                        a.preco
                        // Compõe a expressão em andamento com - b.preco,.
                        - b.preco,

                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "maior-preco":
                    // Define a função de retorno usada nesta operação.
                    (a, b) =>
                        // Compõe a expressão em andamento com b.preco.
                        b.preco
                        // Compõe a expressão em andamento com - a.preco,.
                        - a.preco,

                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "mais-novos":
                    // Define a função de retorno usada nesta operação.
                    (a, b) =>
                        // Compõe a expressão em andamento com b.ano.
                        b.ano
                        // Compõe a expressão em andamento com - a.ano.
                        - a.ano
                        // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                        || b.id
                        // Compõe a expressão em andamento com - a.id,.
                        - a.id,

                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "menor-km":
                    // Define a função de retorno usada nesta operação.
                    (a, b) =>
                        // Compõe a expressão em andamento com a.quilometragem.
                        a.quilometragem
                        // Compõe a expressão em andamento com - b.
                        - b
                            // Acessa o membro quilometragem do valor da linha anterior.
                            .quilometragem
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            };

            // Compõe a expressão em andamento com resultados.sort(.
            resultados.sort(
                // Compõe a expressão em andamento com ordenacoes[.
                ordenacoes[
                    // Compõe a expressão em andamento com filtros.ordenacao.
                    filtros.ordenacao
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                ]
                // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                || ordenacoes.recentes
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

            // Executa renderizarResultados para atualizar esta etapa da interface.
            renderizarResultados();
            // Executa renderizarChips para atualizar esta etapa da interface.
            renderizarChips();

            // Compõe a expressão em andamento com renderizarDestaque(.
            renderizarDestaque(
                // Compõe a expressão em andamento com resultados[0].
                resultados[0]
                // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                || veiculos[0]
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

            // Executa renderizarOfertas para atualizar esta etapa da interface.
            renderizarOfertas();
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Aguarda uma pausa na digitação antes de aplicar os filtros.
        function agendarBusca() {
            // Compõe a expressão em andamento com window.clearTimeout(.
            window.clearTimeout(
                // Usa o valor de debounceBusca na expressão em andamento.
                debounceBusca
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

            // Compõe a expressão em andamento com debounceBusca =.
            debounceBusca =
                // Compõe a expressão em andamento com window.setTimeout(.
                window.setTimeout(
                    // Define a função de retorno usada nesta operação.
                    () => {
                        // Compõe a expressão em andamento com aplicarFiltros({.
                        aplicarFiltros({
                            // Define o valor da propriedade resetarLimite.
                            resetarLimite:
                                // Fornece o valor lógico que ativa ou desativa esta condição.
                                true
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        });
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    },
                    // Fornece o valor numérico usado nesta operação.
                    220
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // ======================================
        // EVENTOS DOS FILTROS
        // ======================================

        // Localiza na página o elemento com o identificador informado.
        $("formFiltro")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "submit",
                // Define a função de retorno usada nesta operação.
                (evento) => {
                    // Usa o valor de evento na expressão em andamento.
                    evento
                        // Impede o comportamento padrão do navegador para este evento.
                        .preventDefault();

                    // Compõe a expressão em andamento com aplicarFiltros({.
                    aplicarFiltros({
                        // Define o valor da propriedade resetarLimite.
                        resetarLimite:
                            // Fornece o valor lógico que ativa ou desativa esta condição.
                            true
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    });

                    // Executa fecharFiltrosMobile para atualizar esta etapa da interface.
                    fecharFiltrosMobile();
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // Localiza na página o elemento com o identificador informado.
        $("formFiltro")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "reset",
                // Define a função de retorno usada nesta operação.
                () => {
                    // Compõe a expressão em andamento com window.setTimeout(.
                    window.setTimeout(
                        // Define a função de retorno usada nesta operação.
                        () => {
                            // Compõe a expressão em andamento com aplicarFiltros({.
                            aplicarFiltros({
                                // Define o valor da propriedade resetarLimite.
                                resetarLimite:
                                    // Fornece o valor lógico que ativa ou desativa esta condição.
                                    true
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            });
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        },
                        // Fornece o valor numérico usado nesta operação.
                        0
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // Usa o valor de camposFiltro na expressão em andamento.
        camposFiltro
            // Acessa o membro busca do valor da linha anterior.
            .busca
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "input",
                // Usa o valor de agendarBusca na expressão em andamento.
                agendarBusca
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        [
            // Compõe a expressão em andamento com camposFiltro.precoMin,.
            camposFiltro.precoMin,
            // Compõe a expressão em andamento com camposFiltro.precoMax,.
            camposFiltro.precoMax,
            // Compõe a expressão em andamento com camposFiltro.anoMin,.
            camposFiltro.anoMin,
            // Compõe a expressão em andamento com camposFiltro.anoMax.
            camposFiltro.anoMax
        // Executa a função indicada para cada item da coleção.
        ].forEach(
            // Define a função de retorno usada nesta operação.
            (campo) => {
                // Usa o valor de campo na expressão em andamento.
                campo
                    // Registra uma função para responder ao evento informado a seguir.
                    ?.addEventListener(
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "input",
                        // Usa o valor de agendarBusca na expressão em andamento.
                        agendarBusca
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        );

        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        [
            // Compõe a expressão em andamento com camposFiltro.combustivel,.
            camposFiltro.combustivel,
            // Compõe a expressão em andamento com camposFiltro.cambio,.
            camposFiltro.cambio,
            // Compõe a expressão em andamento com camposFiltro.carroceria,.
            camposFiltro.carroceria,
            // Compõe a expressão em andamento com camposFiltro.ordenacao.
            camposFiltro.ordenacao
        // Executa a função indicada para cada item da coleção.
        ].forEach(
            // Define a função de retorno usada nesta operação.
            (campo) => {
                // Usa o valor de campo na expressão em andamento.
                campo
                    // Registra uma função para responder ao evento informado a seguir.
                    ?.addEventListener(
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "change",
                        // Define a função de retorno usada nesta operação.
                        () => {
                            // Compõe a expressão em andamento com aplicarFiltros({.
                            aplicarFiltros({
                                // Define o valor da propriedade resetarLimite.
                                resetarLimite:
                                    // Fornece o valor lógico que ativa ou desativa esta condição.
                                    true
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            });
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        }
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        );

        // Localiza na página o elemento com o identificador informado.
        $("btnBuscaHero")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "click",
                // Define a função de retorno usada nesta operação.
                () => {
                    // Compõe a expressão em andamento com aplicarFiltros({.
                    aplicarFiltros({
                        // Define o valor da propriedade resetarLimite.
                        resetarLimite:
                            // Fornece o valor lógico que ativa ou desativa esta condição.
                            true
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    });

                    // Localiza na página o elemento com o identificador informado.
                    $("carsGrid")
                        // Seleciona o valor deste ramo quando a condição é verdadeira.
                        ?.scrollIntoView({
                            // Define o valor da propriedade behavior.
                            behavior:
                                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                                "smooth",
                            // Define o valor da propriedade block.
                            block:
                                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                                "start"
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        });
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // Usa o valor de document na expressão em andamento.
        document
            // Seleciona todos os elementos correspondentes ao seletor.
            .querySelectorAll(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "[data-busca-rapida]"
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            )
            // Executa a função indicada para cada item da coleção.
            .forEach(
                // Define a função de retorno usada nesta operação.
                (botao) => {
                    // Usa o valor de botao na expressão em andamento.
                    botao
                        // Registra uma função para responder ao evento informado a seguir.
                        .addEventListener(
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "click",
                            // Define a função de retorno usada nesta operação.
                            () => {
                                // Usa o valor de camposFiltro na expressão em andamento.
                                camposFiltro
                                    // Acessa o membro busca do valor da linha anterior.
                                    .busca
                                    // Acessa o membro value = do valor da linha anterior.
                                    .value =
                                    // Usa o valor de botao na expressão em andamento.
                                    botao
                                        // Acessa o membro dataset do valor da linha anterior.
                                        .dataset
                                        // Acessa o membro buscaRapida do valor da linha anterior.
                                        .buscaRapida
                                    // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                                    || "";

                                // Compõe a expressão em andamento com aplicarFiltros({.
                                aplicarFiltros({
                                    // Define o valor da propriedade resetarLimite.
                                    resetarLimite:
                                        // Fornece o valor lógico que ativa ou desativa esta condição.
                                        true
                                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                                });

                                // Localiza na página o elemento com o identificador informado.
                                $("carsGrid")
                                    // Seleciona o valor deste ramo quando a condição é verdadeira.
                                    ?.scrollIntoView({
                                        // Define o valor da propriedade behavior.
                                        behavior:
                                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                                            "smooth",
                                        // Define o valor da propriedade block.
                                        block:
                                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                                            "start"
                                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                                    });
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            }
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // ======================================
        // FILTROS ATIVOS
        // ======================================

        // Monta a relação dos filtros preenchidos para exibição na interface.
        function filtrosAtivos() {
            // Define itens com o valor ou expressão a seguir.
            const itens = [];

            // Acrescenta uma descrição de filtro à lista quando aplicável.
            function adicionar(
                // Usa o valor de id na expressão em andamento.
                id,
                // Usa o valor de rotulo na expressão em andamento.
                rotulo,
                // Usa o valor de valor na expressão em andamento.
                valor
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            ) {
                // Verifica a condição para decidir se o bloco seguinte deve executar.
                if (
                    // Compõe a expressão em andamento com valor !== null.
                    valor !== null
                    // Exige também que a condição seguinte seja verdadeira.
                    && valor !== ""
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                ) {
                    // Compõe a expressão em andamento com itens.push({.
                    itens.push({
                        // Usa o valor de id na expressão em andamento.
                        id,
                        // Usa o valor de rotulo na expressão em andamento.
                        rotulo,
                        // Usa o valor de valor na expressão em andamento.
                        valor
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    });
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Compõe a expressão em andamento com adicionar(.
            adicionar(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "filtroBusca",
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "Busca",
                // Usa o valor de camposFiltro na expressão em andamento.
                camposFiltro
                    // Acessa o membro busca do valor da linha anterior.
                    .busca
                    // Seleciona o valor deste ramo quando a condição é verdadeira.
                    ?.value
                    // Remove espaços no início e no final do texto.
                    .trim()
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

            // Compõe a expressão em andamento com adicionar(.
            adicionar(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "filtroPrecoMin",
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "Preço desde",
                // Compõe a expressão em andamento com numeroCampo(.
                numeroCampo(
                    // Usa o valor de camposFiltro na expressão em andamento.
                    camposFiltro
                        // Acessa o membro precoMin do valor da linha anterior.
                        .precoMin
                // Compõe a expressão em andamento com ) === null.
                ) === null
                    // Seleciona o valor deste ramo quando a condição é verdadeira.
                    ? ""
                    // Seleciona o valor alternativo quando a condição é falsa.
                    : formatarMoeda(
                        // Compõe a expressão em andamento com numeroCampo(.
                        numeroCampo(
                            // Usa o valor de camposFiltro na expressão em andamento.
                            camposFiltro
                                // Acessa o membro precoMin do valor da linha anterior.
                                .precoMin
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        )
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    )
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

            // Compõe a expressão em andamento com adicionar(.
            adicionar(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "filtroPrecoMax",
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "Preço até",
                // Compõe a expressão em andamento com numeroCampo(.
                numeroCampo(
                    // Usa o valor de camposFiltro na expressão em andamento.
                    camposFiltro
                        // Acessa o membro precoMax do valor da linha anterior.
                        .precoMax
                // Compõe a expressão em andamento com ) === null.
                ) === null
                    // Seleciona o valor deste ramo quando a condição é verdadeira.
                    ? ""
                    // Seleciona o valor alternativo quando a condição é falsa.
                    : formatarMoeda(
                        // Compõe a expressão em andamento com numeroCampo(.
                        numeroCampo(
                            // Usa o valor de camposFiltro na expressão em andamento.
                            camposFiltro
                                // Acessa o membro precoMax do valor da linha anterior.
                                .precoMax
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        )
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    )
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

            // Compõe a expressão em andamento com adicionar(.
            adicionar(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "filtroAnoMin",
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "Ano desde",
                // Usa o valor de camposFiltro na expressão em andamento.
                camposFiltro
                    // Acessa o membro anoMin do valor da linha anterior.
                    .anoMin
                    // Seleciona o valor deste ramo quando a condição é verdadeira.
                    ?.value
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

            // Compõe a expressão em andamento com adicionar(.
            adicionar(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "filtroAnoMax",
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "Ano até",
                // Usa o valor de camposFiltro na expressão em andamento.
                camposFiltro
                    // Acessa o membro anoMax do valor da linha anterior.
                    .anoMax
                    // Seleciona o valor deste ramo quando a condição é verdadeira.
                    ?.value
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

            // Compõe a expressão em andamento com adicionar(.
            adicionar(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "filtroCombustivel",
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "Combustível",
                // Usa o valor de camposFiltro na expressão em andamento.
                camposFiltro
                    // Acessa o membro combustivel do valor da linha anterior.
                    .combustivel
                    // Seleciona o valor deste ramo quando a condição é verdadeira.
                    ?.value
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

            // Compõe a expressão em andamento com adicionar(.
            adicionar(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "filtroCambio",
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "Câmbio",
                // Usa o valor de camposFiltro na expressão em andamento.
                camposFiltro
                    // Acessa o membro cambio do valor da linha anterior.
                    .cambio
                    // Seleciona o valor deste ramo quando a condição é verdadeira.
                    ?.value
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

            // Compõe a expressão em andamento com adicionar(.
            adicionar(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "filtroCarroceria",
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "Carroceria",
                // Usa o valor de camposFiltro na expressão em andamento.
                camposFiltro
                    // Acessa o membro carroceria do valor da linha anterior.
                    .carroceria
                    // Seleciona o valor deste ramo quando a condição é verdadeira.
                    ?.value
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

            // Retorna o resultado indicado e encerra esta execução da função.
            return itens;
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Exibe os filtros ativos como etiquetas que podem ser removidas.
        function renderizarChips() {
            // Define container com o valor ou expressão a seguir.
            const container =
                // Localiza na página o elemento com o identificador informado.
                $("chipsFiltros");

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (!container) return;

            // Define ativos com o valor ou expressão a seguir.
            const ativos =
                // Executa filtrosAtivos para atualizar esta etapa da interface.
                filtrosAtivos();

            // Define o conteúdo HTML que será exibido dentro do elemento.
            container.innerHTML =
                // Transforma cada item usando a função indicada.
                ativos.map(
                    // Linha 1 do modelo. Compõe o texto dinâmico ou HTML do modelo com (item) => `.
                    // Linha 2 do modelo. Compõe a marcação HTML do modelo com <span class="filter-chip">.
                    // Linha 3 do modelo. Compõe o texto dinâmico ou HTML do modelo com ${escapeHTML(.
                    // Linha 4 do modelo. Compõe o texto dinâmico ou HTML do modelo com item.rotulo.
                    // Linha 5 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}:.
                    // Linha 6 do modelo. Compõe o texto dinâmico ou HTML do modelo com ${escapeHTML(.
                    // Linha 7 do modelo. Compõe o texto dinâmico ou HTML do modelo com item.valor.
                    // Linha 8 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}.
                    // Linha 9 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
                    // Linha 10 do modelo. Compõe a marcação HTML do modelo com <button.
                    // Linha 11 do modelo. Compõe o texto dinâmico ou HTML do modelo com type="button".
                    // Linha 12 do modelo. Compõe o texto dinâmico ou HTML do modelo com data-remover-filtro="${escapeHTML(.
                    // Linha 13 do modelo. Compõe o texto dinâmico ou HTML do modelo com item.id.
                    // Linha 14 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}".
                    // Linha 15 do modelo. Compõe o texto dinâmico ou HTML do modelo com aria-label="Remover filtro ${escapeHTML(.
                    // Linha 16 do modelo. Compõe o texto dinâmico ou HTML do modelo com item.rotulo.
                    // Linha 17 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}".
                    // Linha 18 do modelo. Compõe o texto dinâmico ou HTML do modelo com >.
                    // Linha 19 do modelo. Compõe a marcação HTML do modelo com <i class="fa-solid fa-xmark"></i>.
                    // Linha 20 do modelo. Compõe a marcação HTML do modelo com </button>.
                    // Linha 21 do modelo. Compõe a marcação HTML do modelo com </span>.
                    // Linha 22 do modelo. Compõe o texto dinâmico ou HTML do modelo com `.
                    (item) => `
                        <span class="filter-chip">
                            ${escapeHTML(
                                item.rotulo
                            )}:
                            ${escapeHTML(
                                item.valor
                            )}

                            <button
                                type="button"
                                data-remover-filtro="${escapeHTML(
                                    item.id
                                )}"
                                aria-label="Remover filtro ${escapeHTML(
                                    item.rotulo
                                )}"
                            >
                                <i class="fa-solid fa-xmark"></i>
                            </button>
                        </span>
                    `
                // Compõe a expressão em andamento com ).join("");.
                ).join("");

            // Define badge com o valor ou expressão a seguir.
            const badge =
                // Localiza na página o elemento com o identificador informado.
                $("filterBadge");

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (badge) {
                // Acessa ou define o texto exibido pelo elemento.
                badge.textContent =
                    // Compõe a expressão em andamento com String(.
                    String(
                        // Compõe a expressão em andamento com ativos.length.
                        ativos.length
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );

                // Compõe a expressão em andamento com badge.hidden =.
                badge.hidden =
                    // Compõe a expressão em andamento com ativos.length.
                    ativos.length
                    // Compõe a expressão em andamento com === 0;.
                    === 0;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Localiza na página o elemento com o identificador informado.
        $("chipsFiltros")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "click",
                // Define a função de retorno usada nesta operação.
                (evento) => {
                    // Define botao com o valor ou expressão a seguir.
                    const botao =
                        // Compõe a expressão em andamento com evento.target.
                        evento.target
                            // Acessa o membro closest do valor da linha anterior.
                            .closest(
                                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                                "[data-remover-filtro]"
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            );

                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (!botao) return;

                    // Define campo com o valor ou expressão a seguir.
                    const campo =
                        // Localiza na página o elemento com o identificador informado.
                        $(
                            // Compõe a expressão em andamento com botao.dataset.
                            botao.dataset
                                // Acessa o membro removerFiltro do valor da linha anterior.
                                .removerFiltro
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (campo) {
                        // Compõe a expressão em andamento com campo.value = "";.
                        campo.value = "";
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }

                    // Compõe a expressão em andamento com aplicarFiltros({.
                    aplicarFiltros({
                        // Define o valor da propriedade resetarLimite.
                        resetarLimite:
                            // Fornece o valor lógico que ativa ou desativa esta condição.
                            true
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    });
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // ======================================
        // FAVORITOS
        // ======================================

        // Obtém a lista de veículos favoritos salva no navegador.
        function favoritosAtuais() {
            // Define favoritos com o valor ou expressão a seguir.
            const favoritos =
                // Compõe a expressão em andamento com lerJSON(.
                lerJSON(
                    // Usa o valor de localStorage na expressão em andamento.
                    localStorage,
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "favoritos_veiculos",
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    []
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );

            // Retorna o resultado indicado e encerra esta execução da função.
            return Array
                // Acessa o membro isArray do valor da linha anterior.
                .isArray(favoritos)
                    // Seleciona o valor deste ramo quando a condição é verdadeira.
                    ? favoritos
                        // Transforma cada item usando a função indicada.
                        .map(Number)
                    // Seleciona o valor alternativo quando a condição é falsa.
                    : [];
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // ======================================
        // TEMPLATE DOS VEÍCULOS
        // ======================================

        // Monta o HTML de um cartão de veículo.
        function templateCard(
            // Usa o valor de veiculo na expressão em andamento.
            veiculo,
            // Usa o valor de favoritos na expressão em andamento.
            favoritos
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        ) {
            // Define favorito com o valor ou expressão a seguir.
            const favorito =
                // Verifica se o texto ou coleção contém o valor indicado.
                favoritos.includes(
                    // Compõe a expressão em andamento com veiculo.id.
                    veiculo.id
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );

            // Linha 1 do modelo. Compõe o texto dinâmico ou HTML do modelo com return `.
            // Linha 2 do modelo. Compõe a marcação HTML do modelo com <article.
            // Linha 3 do modelo. Compõe o texto dinâmico ou HTML do modelo com class="vehicle-card".
            // Linha 4 do modelo. Compõe o texto dinâmico ou HTML do modelo com data-id="${veiculo.id}".
            // Linha 5 do modelo. Compõe o texto dinâmico ou HTML do modelo com >.
            // Linha 6 do modelo. Compõe a marcação HTML do modelo com <div class="vehicle-media">.
            // Linha 7 do modelo. Compõe a marcação HTML do modelo com <img.
            // Linha 8 do modelo. Compõe o texto dinâmico ou HTML do modelo com src="${escapeHTML(.
            // Linha 9 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.imagem.
            // Linha 10 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}".
            // Linha 11 do modelo. Compõe o texto dinâmico ou HTML do modelo com alt="${escapeHTML(.
            // Linha 12 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.nome.
            // Linha 13 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}".
            // Linha 14 do modelo. Compõe o texto dinâmico ou HTML do modelo com loading="lazy".
            // Linha 15 do modelo. Compõe o texto dinâmico ou HTML do modelo com onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'".
            // Linha 16 do modelo. Compõe o texto dinâmico ou HTML do modelo com >.
            // Linha 17 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
            // Linha 18 do modelo. Compõe a marcação HTML do modelo com <span class="vehicle-year">.
            // Linha 19 do modelo. Compõe o texto dinâmico ou HTML do modelo com ${escapeHTML(.
            // Linha 20 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.ano.
            // Linha 21 do modelo. Compõe o texto dinâmico ou HTML do modelo com || "Ano n/i".
            // Linha 22 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}.
            // Linha 23 do modelo. Compõe a marcação HTML do modelo com </span>.
            // Linha 24 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
            // Linha 25 do modelo. Compõe a marcação HTML do modelo com <button.
            // Linha 26 do modelo. Compõe o texto dinâmico ou HTML do modelo com type="button".
            // Linha 27 do modelo. Compõe o texto dinâmico ou HTML do modelo com class="favorite-button ${.
            // Linha 28 do modelo. Compõe o texto dinâmico ou HTML do modelo com favorito.
            // Linha 29 do modelo. Compõe o texto dinâmico ou HTML do modelo com ? "is-favorite".
            // Linha 30 do modelo. Compõe o texto dinâmico ou HTML do modelo com : "".
            // Linha 31 do modelo. Compõe o texto dinâmico ou HTML do modelo com }".
            // Linha 32 do modelo. Compõe o texto dinâmico ou HTML do modelo com data-favorito="${veiculo.id}".
            // Linha 33 do modelo. Compõe o texto dinâmico ou HTML do modelo com aria-pressed="${favorito}".
            // Linha 34 do modelo. Compõe o texto dinâmico ou HTML do modelo com aria-label="${.
            // Linha 35 do modelo. Compõe o texto dinâmico ou HTML do modelo com favorito.
            // Linha 36 do modelo. Compõe o texto dinâmico ou HTML do modelo com ? "Remover dos favoritos".
            // Linha 37 do modelo. Compõe o texto dinâmico ou HTML do modelo com : "Adicionar aos favoritos".
            // Linha 38 do modelo. Compõe o texto dinâmico ou HTML do modelo com }".
            // Linha 39 do modelo. Compõe o texto dinâmico ou HTML do modelo com >.
            // Linha 40 do modelo. Compõe a marcação HTML do modelo com <i.
            // Linha 41 do modelo. Compõe o texto dinâmico ou HTML do modelo com class="${.
            // Linha 42 do modelo. Compõe o texto dinâmico ou HTML do modelo com favorito.
            // Linha 43 do modelo. Compõe o texto dinâmico ou HTML do modelo com ? "fa-solid".
            // Linha 44 do modelo. Compõe o texto dinâmico ou HTML do modelo com : "fa-regular".
            // Linha 45 do modelo. Compõe o texto dinâmico ou HTML do modelo com } fa-heart".
            // Linha 46 do modelo. Compõe a marcação HTML do modelo com ></i>.
            // Linha 47 do modelo. Compõe a marcação HTML do modelo com </button>.
            // Linha 48 do modelo. Compõe a marcação HTML do modelo com </div>.
            // Linha 49 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
            // Linha 50 do modelo. Compõe a marcação HTML do modelo com <div class="vehicle-body">.
            // Linha 51 do modelo. Compõe a marcação HTML do modelo com <span class="vehicle-category">.
            // Linha 52 do modelo. Compõe o texto dinâmico ou HTML do modelo com ${escapeHTML(.
            // Linha 53 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.
            // Linha 54 do modelo. Compõe o texto dinâmico ou HTML do modelo com .carroceria.
            // Linha 55 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}.
            // Linha 56 do modelo. Compõe a marcação HTML do modelo com </span>.
            // Linha 57 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
            // Linha 58 do modelo. Compõe a marcação HTML do modelo com <h3>.
            // Linha 59 do modelo. Compõe o texto dinâmico ou HTML do modelo com ${escapeHTML(.
            // Linha 60 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.nome.
            // Linha 61 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}.
            // Linha 62 do modelo. Compõe a marcação HTML do modelo com </h3>.
            // Linha 63 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
            // Linha 64 do modelo. Compõe a marcação HTML do modelo com <p class="vehicle-version">.
            // Linha 65 do modelo. Compõe o texto dinâmico ou HTML do modelo com ${escapeHTML(.
            // Linha 66 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.versao.
            // Linha 67 do modelo. Compõe o texto dinâmico ou HTML do modelo com || "Versão não informada".
            // Linha 68 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}.
            // Linha 69 do modelo. Compõe a marcação HTML do modelo com </p>.
            // Linha 70 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
            // Linha 71 do modelo. Compõe a marcação HTML do modelo com <div class="vehicle-specs">.
            // Linha 72 do modelo. Compõe a marcação HTML do modelo com <span>.
            // Linha 73 do modelo. Compõe a marcação HTML do modelo com <i class="fa-solid fa-road"></i>.
            // Linha 74 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
            // Linha 75 do modelo. Compõe o texto dinâmico ou HTML do modelo com ${escapeHTML(.
            // Linha 76 do modelo. Compõe o texto dinâmico ou HTML do modelo com formatarKm(.
            // Linha 77 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.
            // Linha 78 do modelo. Compõe o texto dinâmico ou HTML do modelo com .quilometragem.
            // Linha 79 do modelo. Compõe o texto dinâmico ou HTML do modelo com ).
            // Linha 80 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}.
            // Linha 81 do modelo. Compõe a marcação HTML do modelo com </span>.
            // Linha 82 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
            // Linha 83 do modelo. Compõe a marcação HTML do modelo com <span>.
            // Linha 84 do modelo. Compõe a marcação HTML do modelo com <i class="fa-solid fa-gas-pump"></i>.
            // Linha 85 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
            // Linha 86 do modelo. Compõe o texto dinâmico ou HTML do modelo com ${escapeHTML(.
            // Linha 87 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.
            // Linha 88 do modelo. Compõe o texto dinâmico ou HTML do modelo com .combustivel.
            // Linha 89 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}.
            // Linha 90 do modelo. Compõe a marcação HTML do modelo com </span>.
            // Linha 91 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
            // Linha 92 do modelo. Compõe a marcação HTML do modelo com <span>.
            // Linha 93 do modelo. Compõe a marcação HTML do modelo com <i class="fa-solid fa-gears"></i>.
            // Linha 94 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
            // Linha 95 do modelo. Compõe o texto dinâmico ou HTML do modelo com ${escapeHTML(.
            // Linha 96 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.
            // Linha 97 do modelo. Compõe o texto dinâmico ou HTML do modelo com .cambio.
            // Linha 98 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}.
            // Linha 99 do modelo. Compõe a marcação HTML do modelo com </span>.
            // Linha 100 do modelo. Compõe a marcação HTML do modelo com </div>.
            // Linha 101 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
            // Linha 102 do modelo. Compõe a marcação HTML do modelo com <div class="vehicle-footer">.
            // Linha 103 do modelo. Compõe a marcação HTML do modelo com <div class="vehicle-price">.
            // Linha 104 do modelo. Compõe a marcação HTML do modelo com <small>.
            // Linha 105 do modelo. Compõe o texto dinâmico ou HTML do modelo com Preço.
            // Linha 106 do modelo. Compõe a marcação HTML do modelo com </small>.
            // Linha 107 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
            // Linha 108 do modelo. Compõe a marcação HTML do modelo com <strong>.
            // Linha 109 do modelo. Compõe o texto dinâmico ou HTML do modelo com ${formatarMoeda(.
            // Linha 110 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.
            // Linha 111 do modelo. Compõe o texto dinâmico ou HTML do modelo com .preco.
            // Linha 112 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}.
            // Linha 113 do modelo. Compõe a marcação HTML do modelo com </strong>.
            // Linha 114 do modelo. Compõe a marcação HTML do modelo com </div>.
            // Linha 115 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
            // Linha 116 do modelo. Compõe a marcação HTML do modelo com <a.
            // Linha 117 do modelo. Compõe o texto dinâmico ou HTML do modelo com class="details-link".
            // Linha 118 do modelo. Compõe o texto dinâmico ou HTML do modelo com href="/pages/detalhes-veiculo.html?id=${.
            // Linha 119 do modelo. Compõe o texto dinâmico ou HTML do modelo com encodeURIComponent(.
            // Linha 120 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.id.
            // Linha 121 do modelo. Compõe o texto dinâmico ou HTML do modelo com ).
            // Linha 122 do modelo. Compõe o texto dinâmico ou HTML do modelo com }".
            // Linha 123 do modelo. Compõe o texto dinâmico ou HTML do modelo com aria-label="Ver detalhes de ${escapeHTML(.
            // Linha 124 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.nome.
            // Linha 125 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}".
            // Linha 126 do modelo. Compõe o texto dinâmico ou HTML do modelo com >.
            // Linha 127 do modelo. Compõe a marcação HTML do modelo com <i class="fa-solid fa-arrow-up-right-from-square"></i>.
            // Linha 128 do modelo. Compõe a marcação HTML do modelo com </a>.
            // Linha 129 do modelo. Compõe a marcação HTML do modelo com </div>.
            // Linha 130 do modelo. Compõe a marcação HTML do modelo com </div>.
            // Linha 131 do modelo. Compõe a marcação HTML do modelo com </article>.
            // Linha 132 do modelo. Compõe o texto dinâmico ou HTML do modelo com `;.
            return `
                <article
                    class="vehicle-card"
                    data-id="${veiculo.id}"
                >
                    <div class="vehicle-media">
                        <img
                            src="${escapeHTML(
                                veiculo.imagem
                            )}"
                            alt="${escapeHTML(
                                veiculo.nome
                            )}"
                            loading="lazy"
                            onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'"
                        >

                        <span class="vehicle-year">
                            ${escapeHTML(
                                veiculo.ano
                                || "Ano n/i"
                            )}
                        </span>

                        <button
                            type="button"
                            class="favorite-button ${
                                favorito
                                    ? "is-favorite"
                                    : ""
                            }"
                            data-favorito="${veiculo.id}"
                            aria-pressed="${favorito}"
                            aria-label="${
                                favorito
                                    ? "Remover dos favoritos"
                                    : "Adicionar aos favoritos"
                            }"
                        >
                            <i
                                class="${
                                    favorito
                                        ? "fa-solid"
                                        : "fa-regular"
                                } fa-heart"
                            ></i>
                        </button>
                    </div>

                    <div class="vehicle-body">
                        <span class="vehicle-category">
                            ${escapeHTML(
                                veiculo
                                    .carroceria
                            )}
                        </span>

                        <h3>
                            ${escapeHTML(
                                veiculo.nome
                            )}
                        </h3>

                        <p class="vehicle-version">
                            ${escapeHTML(
                                veiculo.versao
                                || "Versão não informada"
                            )}
                        </p>

                        <div class="vehicle-specs">
                            <span>
                                <i class="fa-solid fa-road"></i>

                                ${escapeHTML(
                                    formatarKm(
                                        veiculo
                                            .quilometragem
                                    )
                                )}
                            </span>

                            <span>
                                <i class="fa-solid fa-gas-pump"></i>

                                ${escapeHTML(
                                    veiculo
                                        .combustivel
                                )}
                            </span>

                            <span>
                                <i class="fa-solid fa-gears"></i>

                                ${escapeHTML(
                                    veiculo
                                        .cambio
                                )}
                            </span>
                        </div>

                        <div class="vehicle-footer">
                            <div class="vehicle-price">
                                <small>
                                    Preço
                                </small>

                                <strong>
                                    ${formatarMoeda(
                                        veiculo
                                            .preco
                                    )}
                                </strong>
                            </div>

                            <a
                                class="details-link"
                                href="/pages/detalhes-veiculo.html?id=${
                                    encodeURIComponent(
                                        veiculo.id
                                    )
                                }"
                                aria-label="Ver detalhes de ${escapeHTML(
                                    veiculo.nome
                                )}"
                            >
                                <i class="fa-solid fa-arrow-up-right-from-square"></i>
                            </a>
                        </div>
                    </div>
                </article>
            `;
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // ======================================
        // RENDERIZAR RESULTADOS
        // ======================================

        // Atualiza os cartões, contadores e controles dos resultados.
        function renderizarResultados() {
            // Define grid com o valor ou expressão a seguir.
            const grid =
                // Localiza na página o elemento com o identificador informado.
                $("carsGrid");

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (!grid) return;

            // Define quantidade com o valor ou expressão a seguir.
            const quantidade =
                // Compõe a expressão em andamento com resultados.length;.
                resultados.length;

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if ($("resultCount")) {
                // Localiza na página o elemento com o identificador informado.
                $("resultCount")
                    // Acessa ou define o texto exibido pelo elemento.
                    .textContent =
                    // Linha 1 do modelo. Compõe o texto dinâmico ou HTML do modelo com `${quantidade} veículo${.
                    // Linha 2 do modelo. Compõe o texto dinâmico ou HTML do modelo com quantidade === 1.
                    // Linha 3 do modelo. Compõe o texto dinâmico ou HTML do modelo com ? "".
                    // Linha 4 do modelo. Compõe o texto dinâmico ou HTML do modelo com : "s".
                    // Linha 5 do modelo. Compõe o texto dinâmico ou HTML do modelo com } encontrado${.
                    // Linha 6 do modelo. Compõe o texto dinâmico ou HTML do modelo com quantidade === 1.
                    // Linha 7 do modelo. Compõe o texto dinâmico ou HTML do modelo com ? "".
                    // Linha 8 do modelo. Compõe o texto dinâmico ou HTML do modelo com : "s".
                    // Linha 9 do modelo. Compõe o texto dinâmico ou HTML do modelo com }`;.
                    `${quantidade} veículo${
                        quantidade === 1
                            ? ""
                            : "s"
                    } encontrado${
                        quantidade === 1
                            ? ""
                            : "s"
                    }`;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if ($("searchContext")) {
                // Localiza na página o elemento com o identificador informado.
                $("searchContext")
                    // Acessa ou define o texto exibido pelo elemento.
                    .textContent =
                    // Usa o valor de quantidade na expressão em andamento.
                    quantidade
                        // Linha 1 do modelo. Compõe o texto dinâmico ou HTML do modelo com ? `${.
                        // Linha 2 do modelo. Compõe o texto dinâmico ou HTML do modelo com Math.min(.
                        // Linha 3 do modelo. Compõe o texto dinâmico ou HTML do modelo com limiteVisivel,.
                        // Linha 4 do modelo. Compõe o texto dinâmico ou HTML do modelo com quantidade.
                        // Linha 5 do modelo. Compõe o texto dinâmico ou HTML do modelo com ).
                        // Linha 6 do modelo. Compõe o texto dinâmico ou HTML do modelo com } de ${quantidade} exibidos`.
                        ? `${
                            Math.min(
                                limiteVisivel,
                                quantidade
                            )
                        } de ${quantidade} exibidos`
                        // Seleciona o valor alternativo quando a condição é falsa.
                        : "Nenhum resultado com os filtros atuais";
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Compõe a expressão em andamento com grid.classList.toggle(.
            grid.classList.toggle(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "list-view",
                // Usa o valor de modoLista na expressão em andamento.
                modoLista
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (!quantidade) {
                // Linha 1 do modelo. Compõe o texto dinâmico ou HTML do modelo com grid.innerHTML = `.
                // Linha 2 do modelo. Compõe a marcação HTML do modelo com <div class="empty-state">.
                // Linha 3 do modelo. Compõe a marcação HTML do modelo com <div>.
                // Linha 4 do modelo. Compõe a marcação HTML do modelo com <i class="fa-solid fa-car-side"></i>.
                // Linha 5 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
                // Linha 6 do modelo. Compõe a marcação HTML do modelo com <h3>.
                // Linha 7 do modelo. Compõe o texto dinâmico ou HTML do modelo com Nenhum resultado.
                // Linha 8 do modelo. Compõe a marcação HTML do modelo com </h3>.
                // Linha 9 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
                // Linha 10 do modelo. Compõe a marcação HTML do modelo com <p>.
                // Linha 11 do modelo. Compõe o texto dinâmico ou HTML do modelo com Nenhum veículo corresponde.
                // Linha 12 do modelo. Compõe o texto dinâmico ou HTML do modelo com aos filtros selecionados..
                // Linha 13 do modelo. Compõe a marcação HTML do modelo com </p>.
                // Linha 14 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
                // Linha 15 do modelo. Compõe a marcação HTML do modelo com <button.
                // Linha 16 do modelo. Compõe o texto dinâmico ou HTML do modelo com type="button".
                // Linha 17 do modelo. Compõe o texto dinâmico ou HTML do modelo com class="btn-ghost".
                // Linha 18 do modelo. Compõe o texto dinâmico ou HTML do modelo com data-limpar-tudo.
                // Linha 19 do modelo. Compõe o texto dinâmico ou HTML do modelo com >.
                // Linha 20 do modelo. Compõe o texto dinâmico ou HTML do modelo com Limpar filtros.
                // Linha 21 do modelo. Compõe a marcação HTML do modelo com </button>.
                // Linha 22 do modelo. Compõe a marcação HTML do modelo com </div>.
                // Linha 23 do modelo. Compõe a marcação HTML do modelo com </div>.
                // Linha 24 do modelo. Compõe o texto dinâmico ou HTML do modelo com `;.
                grid.innerHTML = `
                    <div class="empty-state">
                        <div>
                            <i class="fa-solid fa-car-side"></i>

                            <h3>
                                Nenhum resultado
                            </h3>

                            <p>
                                Nenhum veículo corresponde
                                aos filtros selecionados.
                            </p>

                            <button
                                type="button"
                                class="btn-ghost"
                                data-limpar-tudo
                            >
                                Limpar filtros
                            </button>
                        </div>
                    </div>
                `;

                // Verifica a condição para decidir se o bloco seguinte deve executar.
                if ($("btnMostrarMais")) {
                    // Localiza na página o elemento com o identificador informado.
                    $("btnMostrarMais")
                        // Acessa o membro hidden = true do valor da linha anterior.
                        .hidden = true;
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }

                // Retorna o resultado indicado e encerra esta execução da função.
                return;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Define favoritos com o valor ou expressão a seguir.
            const favoritos =
                // Compõe a expressão em andamento com obterUsuario()?.id.
                obterUsuario()?.id
                    // Seleciona o valor deste ramo quando a condição é verdadeira.
                    ? favoritosAtuais()
                    // Seleciona o valor alternativo quando a condição é falsa.
                    : [];

            // Define o conteúdo HTML que será exibido dentro do elemento.
            grid.innerHTML =
                // Usa o valor de resultados na expressão em andamento.
                resultados
                    // Acessa o membro slice do valor da linha anterior.
                    .slice(
                        // Fornece o valor numérico usado nesta operação.
                        0,
                        // Usa o valor de limiteVisivel na expressão em andamento.
                        limiteVisivel
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    )
                    // Transforma cada item usando a função indicada.
                    .map(
                        // Define a função de retorno usada nesta operação.
                        (veiculo) => {
                            // Retorna o resultado indicado e encerra esta execução da função.
                            return templateCard(
                                // Usa o valor de veiculo na expressão em andamento.
                                veiculo,
                                // Usa o valor de favoritos na expressão em andamento.
                                favoritos
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            );
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        }
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    )
                    // Acessa o membro join do valor da linha anterior.
                    .join("");

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if ($("btnMostrarMais")) {
                // Localiza na página o elemento com o identificador informado.
                $("btnMostrarMais")
                    // Acessa o membro hidden = do valor da linha anterior.
                    .hidden =
                    // Usa o valor de limiteVisivel na expressão em andamento.
                    limiteVisivel
                    // Compõe a expressão em andamento com >= resultados.length;.
                    >= resultados.length;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Localiza na página o elemento com o identificador informado.
        $("carsGrid")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "click",
                // Define a função de retorno usada nesta operação.
                (evento) => {
                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (
                        // Compõe a expressão em andamento com evento.target.
                        evento.target
                            // Acessa o membro closest do valor da linha anterior.
                            .closest(
                                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                                "[data-limpar-tudo]"
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            )
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ) {
                        // Localiza na página o elemento com o identificador informado.
                        $("formFiltro")
                            // Seleciona o valor deste ramo quando a condição é verdadeira.
                            ?.reset();

                        // Verifica a condição para decidir se o bloco seguinte deve executar.
                        if (
                            // Usa o valor de camposFiltro na expressão em andamento.
                            camposFiltro
                                // Acessa o membro busca do valor da linha anterior.
                                .busca
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        ) {
                            // Usa o valor de camposFiltro na expressão em andamento.
                            camposFiltro
                                // Acessa o membro busca do valor da linha anterior.
                                .busca
                                // Acessa o membro value = "" do valor da linha anterior.
                                .value = "";
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        }

                        // Compõe a expressão em andamento com aplicarFiltros({.
                        aplicarFiltros({
                            // Define o valor da propriedade resetarLimite.
                            resetarLimite:
                                // Fornece o valor lógico que ativa ou desativa esta condição.
                                true
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        });

                        // Retorna o resultado indicado e encerra esta execução da função.
                        return;
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }

                    // Define botao com o valor ou expressão a seguir.
                    const botao =
                        // Compõe a expressão em andamento com evento.target.
                        evento.target
                            // Acessa o membro closest do valor da linha anterior.
                            .closest(
                                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                                "[data-favorito]"
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            );

                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (!botao) return;

                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (
                        // Compõe a expressão em andamento com !obterUsuario()?.id.
                        !obterUsuario()?.id
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ) {
                        // Compõe a expressão em andamento com pedirLogin(.
                        pedirLogin(
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "Entre na sua conta para favoritar veículos."
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                        // Retorna o resultado indicado e encerra esta execução da função.
                        return;
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }

                    // Define id com o valor ou expressão a seguir.
                    const id =
                        // Compõe a expressão em andamento com Number(.
                        Number(
                            // Compõe a expressão em andamento com botao.dataset.
                            botao.dataset
                                // Acessa o membro favorito do valor da linha anterior.
                                .favorito
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                    // Inicializa favoritos com o valor ou expressão a seguir.
                    let favoritos =
                        // Executa favoritosAtuais para atualizar esta etapa da interface.
                        favoritosAtuais();

                    // Define remover com o valor ou expressão a seguir.
                    const remover =
                        // Verifica se o texto ou coleção contém o valor indicado.
                        favoritos.includes(
                            // Usa o valor de id na expressão em andamento.
                            id
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                    // Compõe a expressão em andamento com favoritos =.
                    favoritos =
                        // Usa o valor de remover na expressão em andamento.
                        remover
                            // Seleciona o valor deste ramo quando a condição é verdadeira.
                            ? favoritos
                                // Seleciona os itens que atendem à condição da função seguinte.
                                .filter(
                                    // Define a função de retorno usada nesta operação.
                                    (item) => {
                                        // Retorna o resultado indicado e encerra esta execução da função.
                                        return item
                                            // Compõe a expressão em andamento com !== id;.
                                            !== id;
                                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                                    }
                                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                                )
                            // Seleciona o valor alternativo quando a condição é falsa.
                            : [
                                // Acessa o membro favoritos do valor da linha anterior.
                                ...favoritos,
                                // Usa o valor de id na expressão em andamento.
                                id
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            ];

                    // Salva o valor na chave informada do armazenamento.
                    localStorage.setItem(
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "favoritos_veiculos",
                        // Converte os dados para texto JSON.
                        JSON.stringify(
                            // Usa o valor de favoritos na expressão em andamento.
                            favoritos
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        )
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );

                    // Compõe a expressão em andamento com botao.classList.
                    botao.classList
                        // Acessa o membro toggle do valor da linha anterior.
                        .toggle(
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "is-favorite",
                            // Compõe a expressão em andamento com !remover.
                            !remover
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                    // Define um atributo do elemento com o nome e valor indicados.
                    botao.setAttribute(
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "aria-pressed",
                        // Compõe a expressão em andamento com String(.
                        String(
                            // Compõe a expressão em andamento com !remover.
                            !remover
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        )
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );

                    // Define icone com o valor ou expressão a seguir.
                    const icone =
                        // Compõe a expressão em andamento com botao.querySelector(.
                        botao.querySelector(
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "i"
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (icone) {
                        // Compõe a expressão em andamento com icone.className =.
                        icone.className =
                            // Linha 1 do modelo. Compõe o texto dinâmico ou HTML do modelo com `${.
                            // Linha 2 do modelo. Compõe o texto dinâmico ou HTML do modelo com remover.
                            // Linha 3 do modelo. Compõe o texto dinâmico ou HTML do modelo com ? "fa-regular".
                            // Linha 4 do modelo. Compõe o texto dinâmico ou HTML do modelo com : "fa-solid".
                            // Linha 5 do modelo. Compõe o texto dinâmico ou HTML do modelo com } fa-heart`;.
                            `${
                                remover
                                    ? "fa-regular"
                                    : "fa-solid"
                            } fa-heart`;
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // Localiza na página o elemento com o identificador informado.
        $("btnMostrarMais")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "click",
                // Define a função de retorno usada nesta operação.
                () => {
                    // Compõe a expressão em andamento com limiteVisivel +=.
                    limiteVisivel +=
                        // Usa o valor de PAGE_SIZE na expressão em andamento.
                        PAGE_SIZE;

                    // Executa renderizarResultados para atualizar esta etapa da interface.
                    renderizarResultados();
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // ======================================
        // VEÍCULO EM DESTAQUE
        // ======================================

        // Preenche a área do veículo em destaque.
        function renderizarDestaque(
            // Usa o valor de veiculo na expressão em andamento.
            veiculo
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        ) {
            // Define container com o valor ou expressão a seguir.
            const container =
                // Localiza na página o elemento com o identificador informado.
                $("featuredCar");

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (!container) return;

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (!veiculo) {
                // Linha 1 do modelo. Compõe o texto dinâmico ou HTML do modelo com container.innerHTML = `.
                // Linha 2 do modelo. Compõe a marcação HTML do modelo com <div class="featured-placeholder">.
                // Linha 3 do modelo. Compõe o texto dinâmico ou HTML do modelo com Nenhum veículo disponível..
                // Linha 4 do modelo. Compõe a marcação HTML do modelo com </div>.
                // Linha 5 do modelo. Compõe o texto dinâmico ou HTML do modelo com `;.
                container.innerHTML = `
                    <div class="featured-placeholder">
                        Nenhum veículo disponível.
                    </div>
                `;

                // Compõe a expressão em andamento com container.onclick =.
                container.onclick =
                    // Usa o valor de null na expressão em andamento.
                    null;

                // Compõe a expressão em andamento com container.style.cursor =.
                container.style.cursor =
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "default";

                // Retorna o resultado indicado e encerra esta execução da função.
                return;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Linha 1 do modelo. Compõe o texto dinâmico ou HTML do modelo com container.innerHTML = `.
            // Linha 2 do modelo. Compõe a marcação HTML do modelo com <img.
            // Linha 3 do modelo. Compõe o texto dinâmico ou HTML do modelo com src="${escapeHTML(.
            // Linha 4 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.imagem.
            // Linha 5 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}".
            // Linha 6 do modelo. Compõe o texto dinâmico ou HTML do modelo com alt="${escapeHTML(.
            // Linha 7 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.nome.
            // Linha 8 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}".
            // Linha 9 do modelo. Compõe o texto dinâmico ou HTML do modelo com onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'".
            // Linha 10 do modelo. Compõe o texto dinâmico ou HTML do modelo com >.
            // Linha 11 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
            // Linha 12 do modelo. Compõe a marcação HTML do modelo com <div class="featured-info">.
            // Linha 13 do modelo. Compõe a marcação HTML do modelo com <div>.
            // Linha 14 do modelo. Compõe a marcação HTML do modelo com <span class="featured-kicker">.
            // Linha 15 do modelo. Compõe o texto dinâmico ou HTML do modelo com ${escapeHTML(.
            // Linha 16 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.ano.
            // Linha 17 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}.
            // Linha 18 do modelo. Compõe o texto dinâmico ou HTML do modelo com ·.
            // Linha 19 do modelo. Compõe o texto dinâmico ou HTML do modelo com ${escapeHTML(.
            // Linha 20 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.
            // Linha 21 do modelo. Compõe o texto dinâmico ou HTML do modelo com .carroceria.
            // Linha 22 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}.
            // Linha 23 do modelo. Compõe a marcação HTML do modelo com </span>.
            // Linha 24 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
            // Linha 25 do modelo. Compõe a marcação HTML do modelo com <strong class="featured-name">.
            // Linha 26 do modelo. Compõe o texto dinâmico ou HTML do modelo com ${escapeHTML(.
            // Linha 27 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.nome.
            // Linha 28 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}.
            // Linha 29 do modelo. Compõe a marcação HTML do modelo com </strong>.
            // Linha 30 do modelo. Compõe a marcação HTML do modelo com </div>.
            // Linha 31 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
            // Linha 32 do modelo. Compõe a marcação HTML do modelo com <span class="price">.
            // Linha 33 do modelo. Compõe o texto dinâmico ou HTML do modelo com ${formatarMoeda(.
            // Linha 34 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.preco.
            // Linha 35 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}.
            // Linha 36 do modelo. Compõe a marcação HTML do modelo com </span>.
            // Linha 37 do modelo. Compõe a marcação HTML do modelo com </div>.
            // Linha 38 do modelo. Compõe o texto dinâmico ou HTML do modelo com `;.
            container.innerHTML = `
                <img
                    src="${escapeHTML(
                        veiculo.imagem
                    )}"
                    alt="${escapeHTML(
                        veiculo.nome
                    )}"
                    onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'"
                >

                <div class="featured-info">
                    <div>
                        <span class="featured-kicker">
                            ${escapeHTML(
                                veiculo.ano
                            )}
                            ·
                            ${escapeHTML(
                                veiculo
                                    .carroceria
                            )}
                        </span>

                        <strong class="featured-name">
                            ${escapeHTML(
                                veiculo.nome
                            )}
                        </strong>
                    </div>

                    <span class="price">
                        ${formatarMoeda(
                            veiculo.preco
                        )}
                    </span>
                </div>
            `;

            // Define a função de retorno usada nesta operação.
            container.onclick = () => {
                // Compõe a expressão em andamento com window.location.href =.
                window.location.href =
                    // Linha 1 do modelo. Compõe o texto dinâmico ou HTML do modelo com `/pages/detalhes-veiculo.html?id=${.
                    // Linha 2 do modelo. Compõe o texto dinâmico ou HTML do modelo com encodeURIComponent(.
                    // Linha 3 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.id.
                    // Linha 4 do modelo. Compõe o texto dinâmico ou HTML do modelo com ).
                    // Linha 5 do modelo. Compõe o texto dinâmico ou HTML do modelo com }`;.
                    `/pages/detalhes-veiculo.html?id=${
                        encodeURIComponent(
                            veiculo.id
                        )
                    }`;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            };

            // Compõe a expressão em andamento com container.style.cursor =.
            container.style.cursor =
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "pointer";
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // ======================================
        // OFERTAS
        // ======================================

        // Monta os cartões da seção de ofertas.
        function renderizarOfertas() {
            // Define container com o valor ou expressão a seguir.
            const container =
                // Localiza na página o elemento com o identificador informado.
                $("topDeals");

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (!container) return;

            // Define ofertas com o valor ou expressão a seguir.
            const ofertas = [
                // Acessa o membro veiculos do valor da linha anterior.
                ...veiculos
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            ]
                // Seleciona os itens que atendem à condição da função seguinte.
                .filter(
                    // Define a função de retorno usada nesta operação.
                    (veiculo) => {
                        // Retorna o resultado indicado e encerra esta execução da função.
                        return veiculo.preco
                            // Compõe a expressão em andamento com > 0;.
                            > 0;
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
                // Acessa o membro sort do valor da linha anterior.
                .sort(
                    // Define a função de retorno usada nesta operação.
                    (a, b) => {
                        // Retorna o resultado indicado e encerra esta execução da função.
                        return a.preco
                            // Compõe a expressão em andamento com - b.preco;.
                            - b.preco;
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                )
                // Acessa o membro slice do valor da linha anterior.
                .slice(0, 4);

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (!ofertas.length) {
                // Define o conteúdo HTML que será exibido dentro do elemento.
                container.innerHTML =
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "";

                // Retorna o resultado indicado e encerra esta execução da função.
                return;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Define o conteúdo HTML que será exibido dentro do elemento.
            container.innerHTML =
                // Transforma cada item usando a função indicada.
                ofertas.map(
                    // Linha 1 do modelo. Compõe o texto dinâmico ou HTML do modelo com (veiculo) => `.
                    // Linha 2 do modelo. Compõe a marcação HTML do modelo com <a.
                    // Linha 3 do modelo. Compõe o texto dinâmico ou HTML do modelo com class="deal-item".
                    // Linha 4 do modelo. Compõe o texto dinâmico ou HTML do modelo com href="/pages/detalhes-veiculo.html?id=${.
                    // Linha 5 do modelo. Compõe o texto dinâmico ou HTML do modelo com encodeURIComponent(.
                    // Linha 6 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.id.
                    // Linha 7 do modelo. Compõe o texto dinâmico ou HTML do modelo com ).
                    // Linha 8 do modelo. Compõe o texto dinâmico ou HTML do modelo com }".
                    // Linha 9 do modelo. Compõe o texto dinâmico ou HTML do modelo com >.
                    // Linha 10 do modelo. Compõe a marcação HTML do modelo com <img.
                    // Linha 11 do modelo. Compõe o texto dinâmico ou HTML do modelo com src="${escapeHTML(.
                    // Linha 12 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.
                    // Linha 13 do modelo. Compõe o texto dinâmico ou HTML do modelo com .imagem.
                    // Linha 14 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}".
                    // Linha 15 do modelo. Compõe o texto dinâmico ou HTML do modelo com alt="${escapeHTML(.
                    // Linha 16 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.
                    // Linha 17 do modelo. Compõe o texto dinâmico ou HTML do modelo com .nome.
                    // Linha 18 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}".
                    // Linha 19 do modelo. Compõe o texto dinâmico ou HTML do modelo com loading="lazy".
                    // Linha 20 do modelo. Compõe o texto dinâmico ou HTML do modelo com onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'".
                    // Linha 21 do modelo. Compõe o texto dinâmico ou HTML do modelo com >.
                    // Linha 22 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
                    // Linha 23 do modelo. Compõe a marcação HTML do modelo com <div>.
                    // Linha 24 do modelo. Compõe a marcação HTML do modelo com <div class="deal-title">.
                    // Linha 25 do modelo. Compõe o texto dinâmico ou HTML do modelo com ${escapeHTML(.
                    // Linha 26 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.
                    // Linha 27 do modelo. Compõe o texto dinâmico ou HTML do modelo com .nome.
                    // Linha 28 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}.
                    // Linha 29 do modelo. Compõe a marcação HTML do modelo com </div>.
                    // Linha 30 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
                    // Linha 31 do modelo. Compõe a marcação HTML do modelo com <div class="deal-meta">.
                    // Linha 32 do modelo. Compõe o texto dinâmico ou HTML do modelo com ${escapeHTML(.
                    // Linha 33 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.
                    // Linha 34 do modelo. Compõe o texto dinâmico ou HTML do modelo com .ano.
                    // Linha 35 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}.
                    // Linha 36 do modelo. Compõe o texto dinâmico ou HTML do modelo com ·.
                    // Linha 37 do modelo. Compõe o texto dinâmico ou HTML do modelo com ${escapeHTML(.
                    // Linha 38 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.
                    // Linha 39 do modelo. Compõe o texto dinâmico ou HTML do modelo com .carroceria.
                    // Linha 40 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}.
                    // Linha 41 do modelo. Compõe a marcação HTML do modelo com </div>.
                    // Linha 42 do modelo. Compõe o texto dinâmico ou HTML do modelo com .
                    // Linha 43 do modelo. Compõe a marcação HTML do modelo com <div class="deal-price">.
                    // Linha 44 do modelo. Compõe o texto dinâmico ou HTML do modelo com ${formatarMoeda(.
                    // Linha 45 do modelo. Compõe o texto dinâmico ou HTML do modelo com veiculo.
                    // Linha 46 do modelo. Compõe o texto dinâmico ou HTML do modelo com .preco.
                    // Linha 47 do modelo. Compõe o texto dinâmico ou HTML do modelo com )}.
                    // Linha 48 do modelo. Compõe a marcação HTML do modelo com </div>.
                    // Linha 49 do modelo. Compõe a marcação HTML do modelo com </div>.
                    // Linha 50 do modelo. Compõe a marcação HTML do modelo com </a>.
                    // Linha 51 do modelo. Compõe o texto dinâmico ou HTML do modelo com `.
                    (veiculo) => `
                        <a
                            class="deal-item"
                            href="/pages/detalhes-veiculo.html?id=${
                                encodeURIComponent(
                                    veiculo.id
                                )
                            }"
                        >
                            <img
                                src="${escapeHTML(
                                    veiculo
                                        .imagem
                                )}"
                                alt="${escapeHTML(
                                    veiculo
                                        .nome
                                )}"
                                loading="lazy"
                                onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'"
                            >

                            <div>
                                <div class="deal-title">
                                    ${escapeHTML(
                                        veiculo
                                            .nome
                                    )}
                                </div>

                                <div class="deal-meta">
                                    ${escapeHTML(
                                        veiculo
                                            .ano
                                    )}
                                    ·
                                    ${escapeHTML(
                                        veiculo
                                            .carroceria
                                    )}
                                </div>

                                <div class="deal-price">
                                    ${formatarMoeda(
                                        veiculo
                                            .preco
                                    )}
                                </div>
                            </div>
                        </a>
                    `
                // Compõe a expressão em andamento com ).join("");.
                ).join("");
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // ======================================
        // VISUALIZAÇÃO GRADE / LISTA
        // ======================================

        // Alterna a apresentação dos veículos entre grade e lista.
        function alterarVisualizacao(
            // Usa o valor de lista na expressão em andamento.
            lista
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        ) {
            // Compõe a expressão em andamento com modoLista = lista;.
            modoLista = lista;

            // Localiza na página o elemento com o identificador informado.
            $("btnGrade")
                // Seleciona o valor deste ramo quando a condição é verdadeira.
                ?.classList.toggle(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "active",
                    // Compõe a expressão em andamento com !lista.
                    !lista
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );

            // Localiza na página o elemento com o identificador informado.
            $("btnLista")
                // Seleciona o valor deste ramo quando a condição é verdadeira.
                ?.classList.toggle(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "active",
                    // Usa o valor de lista na expressão em andamento.
                    lista
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );

            // Localiza na página o elemento com o identificador informado.
            $("btnGrade")
                // Define um atributo do elemento com o nome e valor indicados.
                ?.setAttribute(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "aria-pressed",
                    // Compõe a expressão em andamento com String(!lista).
                    String(!lista)
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );

            // Localiza na página o elemento com o identificador informado.
            $("btnLista")
                // Define um atributo do elemento com o nome e valor indicados.
                ?.setAttribute(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "aria-pressed",
                    // Compõe a expressão em andamento com String(lista).
                    String(lista)
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );

            // Executa renderizarResultados para atualizar esta etapa da interface.
            renderizarResultados();
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Localiza na página o elemento com o identificador informado.
        $("btnGrade")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "click",
                // Define a função de retorno usada nesta operação.
                () => {
                    // Compõe a expressão em andamento com alterarVisualizacao(.
                    alterarVisualizacao(
                        // Fornece o valor lógico que ativa ou desativa esta condição.
                        false
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // Localiza na página o elemento com o identificador informado.
        $("btnLista")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "click",
                // Define a função de retorno usada nesta operação.
                () => {
                    // Compõe a expressão em andamento com alterarVisualizacao(.
                    alterarVisualizacao(
                        // Fornece o valor lógico que ativa ou desativa esta condição.
                        true
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // ======================================
        // FILTROS NO CELULAR
        // ======================================

        // Abre o painel de filtros na visualização para celular.
        function abrirFiltrosMobile() {
            // Localiza na página o elemento com o identificador informado.
            $("painelFiltros")
                // Seleciona o valor deste ramo quando a condição é verdadeira.
                ?.classList.add(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "open"
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if ($("filterOverlay")) {
                // Localiza na página o elemento com o identificador informado.
                $("filterOverlay")
                    // Acessa o membro hidden = false do valor da linha anterior.
                    .hidden = false;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Localiza na página o elemento com o identificador informado.
            $("btnAbrirFiltros")
                // Define um atributo do elemento com o nome e valor indicados.
                ?.setAttribute(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "aria-expanded",
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "true"
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );

            // Compõe a expressão em andamento com document.body.
            document.body
                // Acessa o membro classList.add do valor da linha anterior.
                .classList.add(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "filters-open"
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Fecha o painel de filtros na visualização para celular.
        function fecharFiltrosMobile() {
            // Localiza na página o elemento com o identificador informado.
            $("painelFiltros")
                // Seleciona o valor deste ramo quando a condição é verdadeira.
                ?.classList.remove(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "open"
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if ($("filterOverlay")) {
                // Localiza na página o elemento com o identificador informado.
                $("filterOverlay")
                    // Acessa o membro hidden = true do valor da linha anterior.
                    .hidden = true;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Localiza na página o elemento com o identificador informado.
            $("btnAbrirFiltros")
                // Define um atributo do elemento com o nome e valor indicados.
                ?.setAttribute(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "aria-expanded",
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "false"
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );

            // Compõe a expressão em andamento com document.body.
            document.body
                // Acessa o membro classList.remove do valor da linha anterior.
                .classList.remove(
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "filters-open"
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Localiza na página o elemento com o identificador informado.
        $("btnAbrirFiltros")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "click",
                // Usa o valor de abrirFiltrosMobile na expressão em andamento.
                abrirFiltrosMobile
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // Localiza na página o elemento com o identificador informado.
        $("btnFecharFiltros")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "click",
                // Usa o valor de fecharFiltrosMobile na expressão em andamento.
                fecharFiltrosMobile
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // Localiza na página o elemento com o identificador informado.
        $("filterOverlay")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "click",
                // Usa o valor de fecharFiltrosMobile na expressão em andamento.
                fecharFiltrosMobile
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // ======================================
        // IMAGEM DO ANÚNCIO
        // ======================================

        // Define inputImagem com o valor ou expressão a seguir.
        const inputImagem =
            // Localiza na página o elemento com o identificador informado.
            $("imagem");

        // Inicializa previewObjectUrl com o valor ou expressão a seguir.
        let previewObjectUrl =
            // Usa o valor de null na expressão em andamento.
            null;

        // Libera a URL temporária e limpa os controles de pré-visualização da foto.
        function limparImagem() {
            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (previewObjectUrl) {
                // Compõe a expressão em andamento com URL.revokeObjectURL(.
                URL.revokeObjectURL(
                    // Usa o valor de previewObjectUrl na expressão em andamento.
                    previewObjectUrl
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                );
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Compõe a expressão em andamento com previewObjectUrl =.
            previewObjectUrl =
                // Usa o valor de null na expressão em andamento.
                null;

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (inputImagem) {
                // Compõe a expressão em andamento com inputImagem.value =.
                inputImagem.value =
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "";
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (
                // Localiza na página o elemento com o identificador informado.
                $("nomeArquivoSelecionado")
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            ) {
                // Localiza na página o elemento com o identificador informado.
                $("nomeArquivoSelecionado")
                    // Acessa ou define o texto exibido pelo elemento.
                    .textContent =
                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                    "Selecionar imagem";
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (
                // Localiza na página o elemento com o identificador informado.
                $("miniaturaPreview")
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            ) {
                // Localiza na página o elemento com o identificador informado.
                $("miniaturaPreview")
                    // Acessa o membro src = "" do valor da linha anterior.
                    .src = "";

                // Localiza na página o elemento com o identificador informado.
                $("miniaturaPreview")
                    // Acessa o membro hidden = true do valor da linha anterior.
                    .hidden = true;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (
                // Localiza na página o elemento com o identificador informado.
                $("imgPreviewModal")
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            ) {
                // Localiza na página o elemento com o identificador informado.
                $("imgPreviewModal")
                    // Acessa o membro src = "" do valor da linha anterior.
                    .src = "";
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if ($("btnVerFoto")) {
                // Localiza na página o elemento com o identificador informado.
                $("btnVerFoto")
                    // Acessa o membro disabled = true do valor da linha anterior.
                    .disabled = true;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if ($("erroImagem")) {
                // Localiza na página o elemento com o identificador informado.
                $("erroImagem")
                    // Acessa ou define o texto exibido pelo elemento.
                    .textContent = "";
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Usa o valor de inputImagem na expressão em andamento.
        inputImagem
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "change",
                // Define a função de retorno usada nesta operação.
                () => {
                    // Define arquivo com o valor ou expressão a seguir.
                    const arquivo =
                        // Usa o valor de inputImagem na expressão em andamento.
                        inputImagem
                            // Acessa o membro files?.[0] do valor da linha anterior.
                            .files?.[0];

                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (!arquivo) {
                        // Executa limparImagem para atualizar esta etapa da interface.
                        limparImagem();
                        // Retorna o resultado indicado e encerra esta execução da função.
                        return;
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }

                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (
                        // Compõe a expressão em andamento com ![.
                        ![
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "image/jpeg",
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "image/png",
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "image/webp"
                        // Verifica se o texto ou coleção contém o valor indicado.
                        ].includes(
                            // Compõe a expressão em andamento com arquivo.type.
                            arquivo.type
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        )
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ) {
                        // Executa limparImagem para atualizar esta etapa da interface.
                        limparImagem();

                        // Localiza na página o elemento com o identificador informado.
                        $("erroImagem")
                            // Acessa ou define o texto exibido pelo elemento.
                            .textContent =
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "Use uma imagem JPG, PNG ou WebP.";

                        // Retorna o resultado indicado e encerra esta execução da função.
                        return;
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }

                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (
                        // Compõe a expressão em andamento com arquivo.size.
                        arquivo.size
                        // Compõe a expressão em andamento com > 5.
                        > 5
                        // Compõe a expressão em andamento com * 1024.
                        * 1024
                        // Compõe a expressão em andamento com * 1024.
                        * 1024
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ) {
                        // Executa limparImagem para atualizar esta etapa da interface.
                        limparImagem();

                        // Localiza na página o elemento com o identificador informado.
                        $("erroImagem")
                            // Acessa ou define o texto exibido pelo elemento.
                            .textContent =
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "A imagem deve ter no máximo 5 MB.";

                        // Retorna o resultado indicado e encerra esta execução da função.
                        return;
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }

                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (
                        // Usa o valor de previewObjectUrl na expressão em andamento.
                        previewObjectUrl
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ) {
                        // Compõe a expressão em andamento com URL.revokeObjectURL(.
                        URL.revokeObjectURL(
                            // Usa o valor de previewObjectUrl na expressão em andamento.
                            previewObjectUrl
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }

                    // Compõe a expressão em andamento com previewObjectUrl =.
                    previewObjectUrl =
                        // Compõe a expressão em andamento com URL.createObjectURL(.
                        URL.createObjectURL(
                            // Usa o valor de arquivo na expressão em andamento.
                            arquivo
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                    // Localiza na página o elemento com o identificador informado.
                    $("nomeArquivoSelecionado")
                        // Acessa ou define o texto exibido pelo elemento.
                        .textContent =
                        // Compõe a expressão em andamento com arquivo.name.
                        arquivo.name
                            // Acessa o membro slice do valor da linha anterior.
                            .slice(
                                // Fornece o valor numérico usado nesta operação.
                                0,
                                // Fornece o valor numérico usado nesta operação.
                                42
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            );

                    // Localiza na página o elemento com o identificador informado.
                    $("miniaturaPreview")
                        // Acessa o membro src = do valor da linha anterior.
                        .src =
                        // Usa o valor de previewObjectUrl na expressão em andamento.
                        previewObjectUrl;

                    // Localiza na página o elemento com o identificador informado.
                    $("miniaturaPreview")
                        // Acessa o membro hidden = do valor da linha anterior.
                        .hidden =
                        // Fornece o valor lógico que ativa ou desativa esta condição.
                        false;

                    // Localiza na página o elemento com o identificador informado.
                    $("imgPreviewModal")
                        // Acessa o membro src = do valor da linha anterior.
                        .src =
                        // Usa o valor de previewObjectUrl na expressão em andamento.
                        previewObjectUrl;

                    // Localiza na página o elemento com o identificador informado.
                    $("btnVerFoto")
                        // Acessa o membro disabled = do valor da linha anterior.
                        .disabled =
                        // Fornece o valor lógico que ativa ou desativa esta condição.
                        false;

                    // Localiza na página o elemento com o identificador informado.
                    $("erroImagem")
                        // Acessa ou define o texto exibido pelo elemento.
                        .textContent =
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "";
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // Localiza na página o elemento com o identificador informado.
        $("btnVerFoto")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "click",
                // Define a função de retorno usada nesta operação.
                () => {
                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (
                        // Compõe a expressão em andamento com !$(.
                        !$(
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "imgPreviewModal"
                        // Compõe a expressão em andamento com )?.src.
                        )?.src
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ) {
                        // Retorna o resultado indicado e encerra esta execução da função.
                        return;
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }

                    // Localiza na página o elemento com o identificador informado.
                    $("modalVisualizarFoto")
                        // Acessa o membro hidden = do valor da linha anterior.
                        .hidden =
                        // Fornece o valor lógico que ativa ou desativa esta condição.
                        false;

                    // Localiza na página o elemento com o identificador informado.
                    $("btnFecharModal")
                        // Seleciona o valor deste ramo quando a condição é verdadeira.
                        ?.focus();
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // Oculta a janela de visualização da foto.
        function fecharModal() {
            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (
                // Localiza na página o elemento com o identificador informado.
                $("modalVisualizarFoto")
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            ) {
                // Localiza na página o elemento com o identificador informado.
                $("modalVisualizarFoto")
                    // Acessa o membro hidden = do valor da linha anterior.
                    .hidden =
                    // Fornece o valor lógico que ativa ou desativa esta condição.
                    true;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // Localiza na página o elemento com o identificador informado.
        $("btnFecharModal")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "click",
                // Usa o valor de fecharModal na expressão em andamento.
                fecharModal
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // Localiza na página o elemento com o identificador informado.
        $("modalVisualizarFoto")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "click",
                // Define a função de retorno usada nesta operação.
                (evento) => {
                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (
                        // Compõe a expressão em andamento com evento.target.
                        evento.target
                        // Compõe a expressão em andamento com === $(.
                        === $(
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "modalVisualizarFoto"
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        )
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ) {
                        // Executa fecharModal para atualizar esta etapa da interface.
                        fecharModal();
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // Registra uma função para responder ao evento informado a seguir.
        document.addEventListener(
            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
            "keydown",
            // Define a função de retorno usada nesta operação.
            (evento) => {
                // Verifica a condição para decidir se o bloco seguinte deve executar.
                if (
                    // Compõe a expressão em andamento com evento.key.
                    evento.key
                    // Compõe a expressão em andamento com === "Escape".
                    === "Escape"
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                ) {
                    // Executa fecharModal para atualizar esta etapa da interface.
                    fecharModal();
                    // Executa fecharFiltrosMobile para atualizar esta etapa da interface.
                    fecharFiltrosMobile();
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        );

        // ======================================
        // MÁSCARA DO PREÇO
        // ======================================

        // Define precoInput com o valor ou expressão a seguir.
        const precoInput =
            // Localiza na página o elemento com o identificador informado.
            $("preco");

        // Usa o valor de precoInput na expressão em andamento.
        precoInput
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "input",
                // Define a função de retorno usada nesta operação.
                () => {
                    // Define digitos com o valor ou expressão a seguir.
                    const digitos =
                        // Usa o valor de precoInput na expressão em andamento.
                        precoInput
                            // Acessa o membro value do valor da linha anterior.
                            .value
                            // Substitui os trechos que correspondem ao padrão informado.
                            .replace(
                                // Fornece a expressão regular usada para reconhecer ou remover caracteres.
                                /\D/g,
                                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                                ""
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            )
                            // Acessa o membro slice do valor da linha anterior.
                            .slice(
                                // Fornece o valor numérico usado nesta operação.
                                0,
                                // Fornece o valor numérico usado nesta operação.
                                8
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            );

                    // Compõe a expressão em andamento com precoInput.value =.
                    precoInput.value =
                        // Usa o valor de digitos na expressão em andamento.
                        digitos
                            // Seleciona o valor deste ramo quando a condição é verdadeira.
                            ? Number(
                                // Usa o valor de digitos na expressão em andamento.
                                digitos
                            // Compõe a expressão em andamento com ).toLocaleString(.
                            ).toLocaleString(
                                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                                "pt-BR"
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            )
                            // Seleciona o valor alternativo quando a condição é falsa.
                            : "";
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // Atualiza a mensagem e o estado de validação de um campo.
        function definirErro(
            // Usa o valor de campo na expressão em andamento.
            campo,
            // Usa o valor de erroId na expressão em andamento.
            erroId,
            // Usa o valor de mensagem na expressão em andamento.
            mensagem
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        ) {
            // Define elementoErro com o valor ou expressão a seguir.
            const elementoErro =
                // Localiza na página o elemento com o identificador informado.
                $(erroId);

            // Verifica a condição para decidir se o bloco seguinte deve executar.
            if (elementoErro) {
                // Usa o valor de elementoErro na expressão em andamento.
                elementoErro
                    // Acessa ou define o texto exibido pelo elemento.
                    .textContent =
                    // Usa o valor de mensagem na expressão em andamento.
                    mensagem;
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }

            // Define um atributo do elemento com o nome e valor indicados.
            campo?.setAttribute(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "aria-invalid",
                // Usa o valor de mensagem na expressão em andamento.
                mensagem
                    // Seleciona o valor deste ramo quando a condição é verdadeira.
                    ? "true"
                    // Seleciona o valor alternativo quando a condição é falsa.
                    : "false"
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        }

        // ======================================
        // PUBLICAR VEÍCULO
        // ======================================

        // Localiza na página o elemento com o identificador informado.
        $("formAnuncio")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "submit",
                // Define a função de retorno usada nesta operação.
                async (evento) => {
                    // Usa o valor de evento na expressão em andamento.
                    evento
                        // Impede o comportamento padrão do navegador para este evento.
                        .preventDefault();

                    // Define usuario com o valor ou expressão a seguir.
                    const usuario =
                        // Executa obterUsuario para atualizar esta etapa da interface.
                        obterUsuario();

                    // Define token com o valor ou expressão a seguir.
                    const token =
                        // Executa obterToken para atualizar esta etapa da interface.
                        obterToken();

                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (
                        // Compõe a expressão em andamento com !usuario?.id.
                        !usuario?.id
                        // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                        || !token
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ) {
                        // Compõe a expressão em andamento com pedirLogin(.
                        pedirLogin(
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "Entre na sua conta para publicar um veículo."
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                        // Retorna o resultado indicado e encerra esta execução da função.
                        return;
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }

                    // Define marca com o valor ou expressão a seguir.
                    const marca =
                        // Localiza na página o elemento com o identificador informado.
                        $("marca");

                    // Define modelo com o valor ou expressão a seguir.
                    const modelo =
                        // Localiza na página o elemento com o identificador informado.
                        $("modelo");

                    // Define anoFab com o valor ou expressão a seguir.
                    const anoFab =
                        // Localiza na página o elemento com o identificador informado.
                        $("anoFabricacao");

                    // Define anoModelo com o valor ou expressão a seguir.
                    const anoModelo =
                        // Localiza na página o elemento com o identificador informado.
                        $("anoModelo");

                    // Define preco com o valor ou expressão a seguir.
                    const preco =
                        // Compõe a expressão em andamento com Number(.
                        Number(
                            // Usa o valor de precoInput na expressão em andamento.
                            precoInput
                                // Acessa o membro value do valor da linha anterior.
                                .value
                                // Substitui os trechos que correspondem ao padrão informado.
                                .replace(
                                    // Fornece a expressão regular usada para reconhecer ou remover caracteres.
                                    /\D/g,
                                    // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                                    ""
                                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                                )
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                    // Define anoAtual com o valor ou expressão a seguir.
                    const anoAtual =
                        // Compõe a expressão em andamento com new Date().
                        new Date()
                            // Acessa o membro getFullYear do valor da linha anterior.
                            .getFullYear()
                        // Compõe a expressão em andamento com + 1;.
                        + 1;

                    // Inicializa valido com o valor ou expressão a seguir.
                    let valido =
                        // Fornece o valor lógico que ativa ou desativa esta condição.
                        true;

                    // Compõe a expressão em andamento com definirErro(.
                    definirErro(
                        // Usa o valor de marca na expressão em andamento.
                        marca,
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "erroMarca",
                        // Compõe a expressão em andamento com marca.value.
                        marca.value
                            // Remove espaços no início e no final do texto.
                            .trim()
                            // Seleciona o valor deste ramo quando a condição é verdadeira.
                            ? ""
                            // Seleciona o valor alternativo quando a condição é falsa.
                            : "Digite a marca."
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );

                    // Compõe a expressão em andamento com definirErro(.
                    definirErro(
                        // Usa o valor de modelo na expressão em andamento.
                        modelo,
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "erroModelo",
                        // Compõe a expressão em andamento com modelo.value.
                        modelo.value
                            // Remove espaços no início e no final do texto.
                            .trim()
                            // Seleciona o valor deste ramo quando a condição é verdadeira.
                            ? ""
                            // Seleciona o valor alternativo quando a condição é falsa.
                            : "Digite o modelo."
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );

                    // Compõe a expressão em andamento com definirErro(.
                    definirErro(
                        // Usa o valor de anoFab na expressão em andamento.
                        anoFab,
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "erroAnoFabricacao",
                        // Compõe a expressão em andamento com Number(.
                        Number(
                            // Compõe a expressão em andamento com anoFab.value.
                            anoFab.value
                        // Compõe a expressão em andamento com ) >= 1950.
                        ) >= 1950
                        // Exige também que a condição seguinte seja verdadeira.
                        && Number(
                            // Compõe a expressão em andamento com anoFab.value.
                            anoFab.value
                        // Compõe a expressão em andamento com ) <= anoAtual.
                        ) <= anoAtual
                            // Seleciona o valor deste ramo quando a condição é verdadeira.
                            ? ""
                            // Seleciona o valor alternativo quando a condição é falsa.
                            : `Use um ano entre 1950 e ${anoAtual}.`
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );

                    // Compõe a expressão em andamento com definirErro(.
                    definirErro(
                        // Usa o valor de anoModelo na expressão em andamento.
                        anoModelo,
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "erroAnoModelo",
                        // Compõe a expressão em andamento com Number(.
                        Number(
                            // Compõe a expressão em andamento com anoModelo.value.
                            anoModelo.value
                        // Compõe a expressão em andamento com ) >= 1950.
                        ) >= 1950
                        // Exige também que a condição seguinte seja verdadeira.
                        && Number(
                            // Compõe a expressão em andamento com anoModelo.value.
                            anoModelo.value
                        // Compõe a expressão em andamento com ) <= anoAtual.
                        ) <= anoAtual
                            // Seleciona o valor deste ramo quando a condição é verdadeira.
                            ? ""
                            // Seleciona o valor alternativo quando a condição é falsa.
                            : `Use um ano entre 1950 e ${anoAtual}.`
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );

                    // Compõe a expressão em andamento com definirErro(.
                    definirErro(
                        // Usa o valor de precoInput na expressão em andamento.
                        precoInput,
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "erroPreco",
                        // Compõe a expressão em andamento com preco > 0.
                        preco > 0
                        // Exige também que a condição seguinte seja verdadeira.
                        && preco
                            // Compõe a expressão em andamento com <= 10000000.
                            <= 10000000
                            // Seleciona o valor deste ramo quando a condição é verdadeira.
                            ? ""
                            // Seleciona o valor alternativo quando a condição é falsa.
                            : "Informe um preço válido de até R$ 10 milhões."
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );

                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    [
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "erroMarca",
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "erroModelo",
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "erroAnoFabricacao",
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "erroAnoModelo",
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "erroPreco"
                    // Executa a função indicada para cada item da coleção.
                    ].forEach(
                        // Define a função de retorno usada nesta operação.
                        (id) => {
                            // Verifica a condição para decidir se o bloco seguinte deve executar.
                            if (
                                // Localiza na página o elemento com o identificador informado.
                                $(id)
                                    // Acessa ou define o texto exibido pelo elemento.
                                    ?.textContent
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            ) {
                                // Compõe a expressão em andamento com valido =.
                                valido =
                                    // Fornece o valor lógico que ativa ou desativa esta condição.
                                    false;
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            }
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        }
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );

                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (!valido) {
                        // Compõe a expressão em andamento com mostrarToast(.
                        mostrarToast(
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "Revise os campos destacados.",
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "erro"
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                        // Retorna o resultado indicado e encerra esta execução da função.
                        return;
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }

                    // Define formData com o valor ou expressão a seguir.
                    const formData =
                        // Compõe a expressão em andamento com new FormData();.
                        new FormData();

                    // Define valores com o valor ou expressão a seguir.
                    const valores = {
                        // Define o valor da propriedade marca.
                        marca:
                            // Compõe a expressão em andamento com marca.value.
                            marca.value
                                // Remove espaços no início e no final do texto.
                                .trim(),

                        // Define o valor da propriedade modelo.
                        modelo:
                            // Compõe a expressão em andamento com modelo.value.
                            modelo.value
                                // Remove espaços no início e no final do texto.
                                .trim(),

                        // Define o valor da propriedade versao.
                        versao:
                            // Localiza na página o elemento com o identificador informado.
                            $("versao")
                                // Acessa o membro value do valor da linha anterior.
                                .value
                                // Remove espaços no início e no final do texto.
                                .trim(),

                        // Usa o valor de preco na expressão em andamento.
                        preco,

                        // Define o valor da propriedade ano_fabricacao.
                        ano_fabricacao:
                            // Compõe a expressão em andamento com Number(.
                            Number(
                                // Usa o valor de anoFab na expressão em andamento.
                                anoFab
                                    // Acessa o membro value do valor da linha anterior.
                                    .value
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            ),

                        // Define o valor da propriedade ano_modelo.
                        ano_modelo:
                            // Compõe a expressão em andamento com Number(.
                            Number(
                                // Usa o valor de anoModelo na expressão em andamento.
                                anoModelo
                                    // Acessa o membro value do valor da linha anterior.
                                    .value
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            ),

                        // Define o valor da propriedade quilometragem.
                        quilometragem:
                            // Compõe a expressão em andamento com Number(.
                            Number(
                                // Localiza na página o elemento com o identificador informado.
                                $("quilometragem")
                                    // Acessa o membro value do valor da linha anterior.
                                    .value
                            // Compõe a expressão em andamento com ) || 0,.
                            ) || 0,

                        // Define o valor da propriedade combustivel.
                        combustivel:
                            // Localiza na página o elemento com o identificador informado.
                            $("combustivel")
                                // Acessa o membro value do valor da linha anterior.
                                .value,

                        // Define o valor da propriedade cambio.
                        cambio:
                            // Localiza na página o elemento com o identificador informado.
                            $("cambio")
                                // Acessa o membro value do valor da linha anterior.
                                .value,

                        // Define o valor da propriedade cor.
                        cor:
                            // Localiza na página o elemento com o identificador informado.
                            $("cor")
                                // Acessa o membro value do valor da linha anterior.
                                .value
                                // Remove espaços no início e no final do texto.
                                .trim(),

                        // Define o valor da propriedade portas.
                        portas:
                            // Compõe a expressão em andamento com Number(.
                            Number(
                                // Localiza na página o elemento com o identificador informado.
                                $("portas")
                                    // Acessa o membro value do valor da linha anterior.
                                    .value
                            // Compõe a expressão em andamento com ) || 2,.
                            ) || 2,

                        // Define o valor da propriedade carroceria.
                        carroceria:
                            // Localiza na página o elemento com o identificador informado.
                            $("carroceria")
                                // Acessa o membro value do valor da linha anterior.
                                .value,

                        // Define o valor da propriedade descricao.
                        descricao:
                            // Localiza na página o elemento com o identificador informado.
                            $("descricao")
                                // Acessa o membro value do valor da linha anterior.
                                .value
                                // Remove espaços no início e no final do texto.
                                .trim()
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    };

                    // Compõe a expressão em andamento com Object.entries(.
                    Object.entries(
                        // Usa o valor de valores na expressão em andamento.
                        valores
                    // Executa a função indicada para cada item da coleção.
                    ).forEach(
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        ([
                            // Usa o valor de chave na expressão em andamento.
                            chave,
                            // Usa o valor de valor na expressão em andamento.
                            valor
                        // Define a função de retorno usada nesta operação.
                        ]) => {
                            // Compõe a expressão em andamento com formData.append(.
                            formData.append(
                                // Usa o valor de chave na expressão em andamento.
                                chave,
                                // Compõe a expressão em andamento com String(valor).
                                String(valor)
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            );
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        }
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );

                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (
                        // Usa o valor de inputImagem na expressão em andamento.
                        inputImagem
                            // Seleciona o valor deste ramo quando a condição é verdadeira.
                            ?.files?.[0]
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ) {
                        // Compõe a expressão em andamento com formData.append(.
                        formData.append(
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "imagem",
                            // Usa o valor de inputImagem na expressão em andamento.
                            inputImagem
                                // Acessa o membro files[0] do valor da linha anterior.
                                .files[0]
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }

                    // Define botao com o valor ou expressão a seguir.
                    const botao =
                        // Localiza na página o elemento com o identificador informado.
                        $("btnAnunciar");

                    // Compõe a expressão em andamento com botao.disabled =.
                    botao.disabled =
                        // Fornece o valor lógico que ativa ou desativa esta condição.
                        true;

                    // Acessa ou define o texto exibido pelo elemento.
                    botao.textContent =
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "Publicando...";

                    // Inicia uma operação cujas falhas serão tratadas pelo catch.
                    try {
                        // Define resposta com o valor ou expressão a seguir.
                        const resposta =
                            // Inicia a requisição HTTP ao endereço informado.
                            await fetch(
                                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                                "/api/veiculos",
                                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                                {
                                    // Define o valor da propriedade method.
                                    method:
                                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                                        "POST",

                                    // Define o valor da propriedade headers.
                                    headers: {
                                        // Define o valor da propriedade Authorization.
                                        Authorization:
                                            // Compõe a expressão em andamento com `Bearer ${token}`.
                                            `Bearer ${token}`
                                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                                    },

                                    // Define o valor da propriedade body.
                                    body:
                                        // Usa o valor de formData na expressão em andamento.
                                        formData
                                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                                }
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            );

                        // Define dados com o valor ou expressão a seguir.
                        const dados =
                            // Aguarda a conclusão da operação assíncrona antes de continuar.
                            await resposta
                                // Acessa o membro json do valor da linha anterior.
                                .json()
                                // Trata uma falha ocorrida durante a operação anterior.
                                .catch(
                                    // Define a função de retorno usada nesta operação.
                                    () => ({})
                                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                                );

                        // Verifica a condição para decidir se o bloco seguinte deve executar.
                        if (
                            // Compõe a expressão em andamento com resposta.status.
                            resposta.status
                            // Compõe a expressão em andamento com === 401.
                            === 401
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        ) {
                            // Executa limparSessao para atualizar esta etapa da interface.
                            limparSessao();

                            // Compõe a expressão em andamento com pedirLogin(.
                            pedirLogin(
                                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                                "Sua sessão expirou. Entre novamente."
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            );

                            // Retorna o resultado indicado e encerra esta execução da função.
                            return;
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        }

                        // Verifica a condição para decidir se o bloco seguinte deve executar.
                        if (
                            // Compõe a expressão em andamento com !resposta.ok.
                            !resposta.ok
                            // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                            || dados
                                // Acessa o membro sucesso do valor da linha anterior.
                                .sucesso
                                // Compõe a expressão em andamento com === false.
                                === false
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        ) {
                            // Lança um erro para interromper a operação e acionar o tratamento de falhas.
                            throw new Error(
                                // Usa o valor de dados na expressão em andamento.
                                dados
                                    // Acessa o membro mensagem do valor da linha anterior.
                                    .mensagem
                                // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                                || dados
                                    // Acessa o membro erro do valor da linha anterior.
                                    .erro
                                // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                                || "Não foi possível publicar."
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            );
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        }

                        // Compõe a expressão em andamento com mostrarToast(.
                        mostrarToast(
                            // Compõe a expressão em andamento com dados.mensagem.
                            dados.mensagem
                            // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                            || "Veículo publicado com sucesso!",
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "sucesso"
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                        // Localiza na página o elemento com o identificador informado.
                        $("formAnuncio")
                            // Acessa o membro reset do valor da linha anterior.
                            .reset();

                        // Executa limparImagem para atualizar esta etapa da interface.
                        limparImagem();

                        // Aguarda a conclusão da operação assíncrona antes de continuar.
                        await carregarCatalogo();

                        // Compõe a expressão em andamento com ativarAba(.
                        ativarAba(
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "tab-catalogo"
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );
                    // Trata uma falha ocorrida durante a operação anterior.
                    } catch (erro) {
                        // Compõe a expressão em andamento com console.error(.
                        console.error(
                            // Usa o valor de erro na expressão em andamento.
                            erro
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                        // Compõe a expressão em andamento com mostrarToast(.
                        mostrarToast(
                            // Compõe a expressão em andamento com erro.message.
                            erro.message
                            // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                            || "Erro ao publicar o anúncio.",
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "erro"
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );
                    // Executa a finalização tanto em caso de sucesso quanto de falha.
                    } finally {
                        // Compõe a expressão em andamento com botao.disabled =.
                        botao.disabled =
                            // Fornece o valor lógico que ativa ou desativa esta condição.
                            false;

                        // Acessa ou define o texto exibido pelo elemento.
                        botao.textContent =
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "Publicar anúncio";
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // ======================================
        // AVALIAÇÃO
        // ======================================

        // Localiza na página o elemento com o identificador informado.
        $("avaPlaca")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "input",
                // Define a função de retorno usada nesta operação.
                () => {
                    // Localiza na página o elemento com o identificador informado.
                    $("avaPlaca")
                        // Acessa o membro value = do valor da linha anterior.
                        .value =
                        // Localiza na página o elemento com o identificador informado.
                        $("avaPlaca")
                            // Acessa o membro value do valor da linha anterior.
                            .value
                            // Acessa o membro toUpperCase do valor da linha anterior.
                            .toUpperCase()
                            // Substitui os trechos que correspondem ao padrão informado.
                            .replace(
                                // Fornece a expressão regular usada para reconhecer ou remover caracteres.
                                /[^A-Z0-9]/g,
                                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                                ""
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            )
                            // Acessa o membro slice do valor da linha anterior.
                            .slice(
                                // Fornece o valor numérico usado nesta operação.
                                0,
                                // Fornece o valor numérico usado nesta operação.
                                7
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            );
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // Localiza na página o elemento com o identificador informado.
        $("avaTelefone")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "input",
                // Define a função de retorno usada nesta operação.
                () => {
                    // Define numeros com o valor ou expressão a seguir.
                    const numeros =
                        // Localiza na página o elemento com o identificador informado.
                        $("avaTelefone")
                            // Acessa o membro value do valor da linha anterior.
                            .value
                            // Substitui os trechos que correspondem ao padrão informado.
                            .replace(
                                // Fornece a expressão regular usada para reconhecer ou remover caracteres.
                                /\D/g,
                                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                                ""
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            )
                            // Acessa o membro slice do valor da linha anterior.
                            .slice(
                                // Fornece o valor numérico usado nesta operação.
                                0,
                                // Fornece o valor numérico usado nesta operação.
                                11
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            );

                    // Localiza na página o elemento com o identificador informado.
                    $("avaTelefone")
                        // Acessa o membro value = do valor da linha anterior.
                        .value =
                        // Compõe a expressão em andamento com numeros.length > 6.
                        numeros.length > 6
                            // Seleciona o valor deste ramo quando a condição é verdadeira.
                            ? `(${numeros.slice(0, 2)}) ${numeros.slice(2, 7)}-${numeros.slice(7)}`
                            // Seleciona o valor alternativo quando a condição é falsa.
                            : numeros.length > 2
                                // Seleciona o valor deste ramo quando a condição é verdadeira.
                                ? `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`
                                // Seleciona o valor alternativo quando a condição é falsa.
                                : numeros;
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // Localiza na página o elemento com o identificador informado.
        $("formAvaliacao")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "submit",
                // Define a função de retorno usada nesta operação.
                (evento) => {
                    // Usa o valor de evento na expressão em andamento.
                    evento
                        // Impede o comportamento padrão do navegador para este evento.
                        .preventDefault();

                    // Define nome com o valor ou expressão a seguir.
                    const nome =
                        // Localiza na página o elemento com o identificador informado.
                        $("avaNome");

                    // Define telefone com o valor ou expressão a seguir.
                    const telefone =
                        // Localiza na página o elemento com o identificador informado.
                        $("avaTelefone");

                    // Define placa com o valor ou expressão a seguir.
                    const placa =
                        // Localiza na página o elemento com o identificador informado.
                        $("avaPlaca");

                    // Define km com o valor ou expressão a seguir.
                    const km =
                        // Localiza na página o elemento com o identificador informado.
                        $("avaKm");

                    // Compõe a expressão em andamento com definirErro(.
                    definirErro(
                        // Usa o valor de nome na expressão em andamento.
                        nome,
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "erroAvaNome",
                        // Compõe a expressão em andamento com nome.value.
                        nome.value
                            // Remove espaços no início e no final do texto.
                            .trim()
                            // Acessa o membro length >= 3 do valor da linha anterior.
                            .length >= 3
                            // Seleciona o valor deste ramo quando a condição é verdadeira.
                            ? ""
                            // Seleciona o valor alternativo quando a condição é falsa.
                            : "Digite seu nome completo."
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );

                    // Compõe a expressão em andamento com definirErro(.
                    definirErro(
                        // Usa o valor de telefone na expressão em andamento.
                        telefone,
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "erroAvaTelefone",
                        // Usa o valor de telefone na expressão em andamento.
                        telefone
                            // Acessa o membro value do valor da linha anterior.
                            .value
                            // Substitui os trechos que correspondem ao padrão informado.
                            .replace(
                                // Fornece a expressão regular usada para reconhecer ou remover caracteres.
                                /\D/g,
                                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                                ""
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            )
                            // Acessa o membro length >= 10 do valor da linha anterior.
                            .length >= 10
                            // Seleciona o valor deste ramo quando a condição é verdadeira.
                            ? ""
                            // Seleciona o valor alternativo quando a condição é falsa.
                            : "Informe um telefone com DDD."
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );

                    // Compõe a expressão em andamento com definirErro(.
                    definirErro(
                        // Usa o valor de placa na expressão em andamento.
                        placa,
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "erroAvaPlaca",
                        // Fornece a expressão regular usada para reconhecer ou remover caracteres.
                        /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/
                            // Acessa o membro test do valor da linha anterior.
                            .test(
                                // Usa o valor de placa na expressão em andamento.
                                placa
                                    // Acessa o membro value do valor da linha anterior.
                                    .value
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            )
                            // Seleciona o valor deste ramo quando a condição é verdadeira.
                            ? ""
                            // Seleciona o valor alternativo quando a condição é falsa.
                            : "Informe uma placa válida."
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );

                    // Compõe a expressão em andamento com definirErro(.
                    definirErro(
                        // Usa o valor de km na expressão em andamento.
                        km,
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "erroAvaKm",
                        // Compõe a expressão em andamento com km.value !== "".
                        km.value !== ""
                        // Exige também que a condição seguinte seja verdadeira.
                        && Number(
                            // Compõe a expressão em andamento com km.value.
                            km.value
                        // Compõe a expressão em andamento com ) >= 0.
                        ) >= 0
                            // Seleciona o valor deste ramo quando a condição é verdadeira.
                            ? ""
                            // Seleciona o valor alternativo quando a condição é falsa.
                            : "Informe a quilometragem."
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );

                    // Define idsErros com o valor ou expressão a seguir.
                    const idsErros = [
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "erroAvaNome",
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "erroAvaTelefone",
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "erroAvaPlaca",
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "erroAvaKm"
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ];

                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (
                        // Compõe a expressão em andamento com idsErros.some(.
                        idsErros.some(
                            // Define a função de retorno usada nesta operação.
                            (id) => {
                                // Retorna o resultado indicado e encerra esta execução da função.
                                return Boolean(
                                    // Localiza na página o elemento com o identificador informado.
                                    $(id)
                                        // Acessa ou define o texto exibido pelo elemento.
                                        ?.textContent
                                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                                );
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            }
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        )
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ) {
                        // Compõe a expressão em andamento com mostrarToast(.
                        mostrarToast(
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "Revise os dados da avaliação.",
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "erro"
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                        // Retorna o resultado indicado e encerra esta execução da função.
                        return;
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }

                    // Compõe a expressão em andamento com mostrarToast(.
                    mostrarToast(
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "Solicitação enviada.",
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "sucesso"
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    );

                    // Usa o valor de evento na expressão em andamento.
                    evento
                        // Acessa o membro currentTarget do valor da linha anterior.
                        .currentTarget
                        // Acessa o membro reset do valor da linha anterior.
                        .reset();
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // ======================================
        // FINANCIAMENTO
        // ======================================

        // Define TAXAS com o valor ou expressão a seguir.
        const TAXAS = {
            // Define o valor da propriedade excelente.
            excelente:
                // Fornece o valor numérico usado nesta operação.
                0.0129,

            // Define o valor da propriedade bom.
            bom:
                // Fornece o valor numérico usado nesta operação.
                0.0159,

            // Define o valor da propriedade regular.
            regular:
                // Fornece o valor numérico usado nesta operação.
                0.0199
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        };

        // Localiza na página o elemento com o identificador informado.
        $("btnSimular")
            // Registra uma função para responder ao evento informado a seguir.
            ?.addEventListener(
                // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                "click",
                // Define a função de retorno usada nesta operação.
                () => {
                    // Define valor com o valor ou expressão a seguir.
                    const valor =
                        // Compõe a expressão em andamento com Number(.
                        Number(
                            // Localiza na página o elemento com o identificador informado.
                            $("finValor")
                                // Acessa o membro value do valor da linha anterior.
                                .value
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                    // Define entrada com o valor ou expressão a seguir.
                    const entrada =
                        // Compõe a expressão em andamento com Number(.
                        Number(
                            // Localiza na página o elemento com o identificador informado.
                            $("finEntrada")
                                // Acessa o membro value do valor da linha anterior.
                                .value
                        // Compõe a expressão em andamento com ) || 0;.
                        ) || 0;

                    // Define parcelas com o valor ou expressão a seguir.
                    const parcelas =
                        // Compõe a expressão em andamento com Number(.
                        Number(
                            // Localiza na página o elemento com o identificador informado.
                            $("finParcelas")
                                // Acessa o membro value do valor da linha anterior.
                                .value
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                    // Define taxa com o valor ou expressão a seguir.
                    const taxa =
                        // Compõe a expressão em andamento com TAXAS[.
                        TAXAS[
                            // Localiza na página o elemento com o identificador informado.
                            $("finScore")
                                // Acessa o membro value do valor da linha anterior.
                                .value
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        ]
                        // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                        || TAXAS.bom;

                    // Define erro com o valor ou expressão a seguir.
                    const erro =
                        // Localiza na página o elemento com o identificador informado.
                        $("erroFinanciamento");

                    // Define resultado com o valor ou expressão a seguir.
                    const resultado =
                        // Localiza na página o elemento com o identificador informado.
                        $("resultadoSimulacao");

                    // Acessa ou define o texto exibido pelo elemento.
                    erro.textContent =
                        // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                        "";

                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (
                        // Compõe a expressão em andamento com !valor.
                        !valor
                        // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                        || valor <= 0
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ) {
                        // Acessa ou define o texto exibido pelo elemento.
                        erro.textContent =
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "Informe o valor do veículo.";

                        // Compõe a expressão em andamento com resultado.hidden =.
                        resultado.hidden =
                            // Fornece o valor lógico que ativa ou desativa esta condição.
                            true;

                        // Retorna o resultado indicado e encerra esta execução da função.
                        return;
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }

                    // Verifica a condição para decidir se o bloco seguinte deve executar.
                    if (
                        // Compõe a expressão em andamento com entrada < 0.
                        entrada < 0
                        // Usa a alternativa seguinte quando o valor anterior é falso ou vazio.
                        || entrada
                            // Compõe a expressão em andamento com >= valor.
                            >= valor
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    ) {
                        // Acessa ou define o texto exibido pelo elemento.
                        erro.textContent =
                            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
                            "A entrada deve ser menor que o valor do veículo.";

                        // Compõe a expressão em andamento com resultado.hidden =.
                        resultado.hidden =
                            // Fornece o valor lógico que ativa ou desativa esta condição.
                            true;

                        // Retorna o resultado indicado e encerra esta execução da função.
                        return;
                    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                    }

                    // Define financiado com o valor ou expressão a seguir.
                    const financiado =
                        // Compõe a expressão em andamento com valor - entrada;.
                        valor - entrada;

                    // Define parcela com o valor ou expressão a seguir.
                    const parcela =
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        (
                            // Usa o valor de financiado na expressão em andamento.
                            financiado
                            // Compõe a expressão em andamento com * taxa.
                            * taxa
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        )
                        // Fornece a expressão regular usada para reconhecer ou remover caracteres.
                        / (
                            // Fornece o valor numérico usado nesta operação.
                            1
                            // Compõe a expressão em andamento com - Math.pow(.
                            - Math.pow(
                                // Compõe a expressão em andamento com 1 + taxa,.
                                1 + taxa,
                                // Compõe a expressão em andamento com -parcelas.
                                -parcelas
                            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                            )
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                    // Define total com o valor ou expressão a seguir.
                    const total =
                        // Usa o valor de parcela na expressão em andamento.
                        parcela
                        // Compõe a expressão em andamento com * parcelas.
                        * parcelas
                        // Compõe a expressão em andamento com + entrada;.
                        + entrada;

                    // Localiza na página o elemento com o identificador informado.
                    $("resFinanciado")
                        // Acessa ou define o texto exibido pelo elemento.
                        .textContent =
                        // Compõe a expressão em andamento com formatarMoeda(.
                        formatarMoeda(
                            // Usa o valor de financiado na expressão em andamento.
                            financiado
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                    // Localiza na página o elemento com o identificador informado.
                    $("resParcela")
                        // Acessa ou define o texto exibido pelo elemento.
                        .textContent =
                        // Linha 1 do modelo. Compõe o texto dinâmico ou HTML do modelo com `${.
                        // Linha 2 do modelo. Compõe o texto dinâmico ou HTML do modelo com formatarMoeda(.
                        // Linha 3 do modelo. Compõe o texto dinâmico ou HTML do modelo com parcela.
                        // Linha 4 do modelo. Compõe o texto dinâmico ou HTML do modelo com ).
                        // Linha 5 do modelo. Compõe o texto dinâmico ou HTML do modelo com } /mês`;.
                        `${
                            formatarMoeda(
                                parcela
                            )
                        } /mês`;

                    // Localiza na página o elemento com o identificador informado.
                    $("resTotal")
                        // Acessa ou define o texto exibido pelo elemento.
                        .textContent =
                        // Compõe a expressão em andamento com formatarMoeda(.
                        formatarMoeda(
                            // Usa o valor de total na expressão em andamento.
                            total
                        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                        );

                    // Localiza na página o elemento com o identificador informado.
                    $("resTaxa")
                        // Acessa ou define o texto exibido pelo elemento.
                        .textContent =
                        // Linha 1 do modelo. Compõe o texto dinâmico ou HTML do modelo com `${.
                        // Linha 2 do modelo. Compõe o texto dinâmico ou HTML do modelo com (.
                        // Linha 3 do modelo. Compõe o texto dinâmico ou HTML do modelo com taxa.
                        // Linha 4 do modelo. Compõe o texto dinâmico ou HTML do modelo com * 100.
                        // Linha 5 do modelo. Compõe o texto dinâmico ou HTML do modelo com ).
                        // Linha 6 do modelo. Compõe o texto dinâmico ou HTML do modelo com .toFixed(.
                        // Linha 7 do modelo. Compõe o texto dinâmico ou HTML do modelo com 2.
                        // Linha 8 do modelo. Compõe o texto dinâmico ou HTML do modelo com ).
                        // Linha 9 do modelo. Compõe o texto dinâmico ou HTML do modelo com .replace(.
                        // Linha 10 do modelo. Compõe o texto dinâmico ou HTML do modelo com ".",.
                        // Linha 11 do modelo. Compõe o texto dinâmico ou HTML do modelo com ",".
                        // Linha 12 do modelo. Compõe o texto dinâmico ou HTML do modelo com ).
                        // Linha 13 do modelo. Compõe o texto dinâmico ou HTML do modelo com }% a.m.`;.
                        `${
                            (
                                taxa
                                * 100
                            )
                                .toFixed(
                                    2
                                )
                                .replace(
                                    ".",
                                    ","
                                )
                        }% a.m.`;

                    // Compõe a expressão em andamento com resultado.hidden =.
                    resultado.hidden =
                        // Fornece o valor lógico que ativa ou desativa esta condição.
                        false;
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            );

        // ======================================
        // SINCRONIZAÇÃO DE FAVORITOS
        // ======================================

        // Registra uma função para responder ao evento informado a seguir.
        window.addEventListener(
            // Fornece o texto literal usado como argumento, chave ou valor nesta operação.
            "storage",
            // Define a função de retorno usada nesta operação.
            (evento) => {
                // Verifica a condição para decidir se o bloco seguinte deve executar.
                if (
                    // Compõe a expressão em andamento com evento.key.
                    evento.key
                    // Compõe a expressão em andamento com === "favoritos_veiculos".
                    === "favoritos_veiculos"
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                ) {
                    // Executa renderizarResultados para atualizar esta etapa da interface.
                    renderizarResultados();
                // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
                }
            // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
            }
        // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
        );

        // ======================================
        // INICIALIZAÇÃO
        // ======================================

        // Executa carregarCatalogo para atualizar esta etapa da interface.
        carregarCatalogo();
    // Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
    }
// Fecha ou delimita o bloco, os argumentos ou a estrutura iniciada acima.
);