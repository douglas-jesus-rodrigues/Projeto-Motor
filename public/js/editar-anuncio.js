// Ativa o modo estrito do JavaScript.
"use strict";

/* ==========================================================================
   MOTORFLEX — EDITAR ANÚNCIO
   Envia PUT multipart para /api/veiculos/:id.
   A identidade do proprietário vem exclusivamente do token.
   ========================================================================== */

// Inicia a função que isola as variáveis e funções deste arquivo.
(() => {
    // Define LOGIN com o valor ou expressão indicada.
    const LOGIN =
        // Fornece o texto literal utilizado nesta operação.
        "/pages/login.html";

    // Define LISTA com o valor ou expressão indicada.
    const LISTA =
        // Fornece o texto literal utilizado nesta operação.
        "/pages/meus-anuncios.html";

    // Define MAX_FOTO_BYTES com o valor ou expressão indicada.
    const MAX_FOTO_BYTES =
        // Compõe a operação com a expressão 5 * 1024 * 1024;.
        5 * 1024 * 1024;

    // Define FOTO_MAX_LADO com o valor ou expressão indicada.
    const FOTO_MAX_LADO =
        // Usa o valor de 1600 na expressão em andamento.
        1600;

    // Define a função executada nesta operação.
    const $ = (id) =>
        // Localiza o elemento pelo identificador informado.
        document.getElementById(id);

    // Define ANO_MAX com o valor ou expressão indicada.
    const ANO_MAX =
        // Compõe a operação com a expressão new Date().getFullYear() + 1;.
        new Date().getFullYear() + 1;

    // Define CAMPOS com o valor ou expressão indicada.
    const CAMPOS = [
        // Fornece o texto literal utilizado nesta operação.
        "marca",
        // Fornece o texto literal utilizado nesta operação.
        "modelo",
        // Fornece o texto literal utilizado nesta operação.
        "versao",
        // Fornece o texto literal utilizado nesta operação.
        "ano_fabricacao",
        // Fornece o texto literal utilizado nesta operação.
        "ano_modelo",
        // Fornece o texto literal utilizado nesta operação.
        "combustivel",
        // Fornece o texto literal utilizado nesta operação.
        "cambio",
        // Fornece o texto literal utilizado nesta operação.
        "carroceria",
        // Fornece o texto literal utilizado nesta operação.
        "portas",
        // Fornece o texto literal utilizado nesta operação.
        "cor",
        // Fornece o texto literal utilizado nesta operação.
        "quilometragem",
        // Fornece o texto literal utilizado nesta operação.
        "preco",
        // Fornece o texto literal utilizado nesta operação.
        "descricao"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ];

    // Inicializa me com o valor ou expressão indicada.
    let me = null;
    // Inicializa veiculoId com o valor ou expressão indicada.
    let veiculoId = null;

    // Inicializa original com o valor ou expressão indicada.
    let original = "";
    // Inicializa fotoOriginal com o valor ou expressão indicada.
    let fotoOriginal = "";
    // Inicializa fotoArquivo com o valor ou expressão indicada.
    let fotoArquivo = null;
    // Inicializa fotoBlobUrl com o valor ou expressão indicada.
    let fotoBlobUrl = "";

    // Inicializa salvando com o valor ou expressão indicada.
    let salvando = false;
    // Inicializa salvo com o valor ou expressão indicada.
    let salvo = false;

    // ==========================================
    // SESSÃO
    // ==========================================

    // Procura os dados da conta nos armazenamentos local e de sessão e normaliza o tipo do usuário.
    function lerUsuario() {
        // Inicia a repetição sobre a coleção indicada.
        for (
            // Define storage com o valor ou expressão indicada.
            const storage
            // Compõe a operação com a expressão of [localStorage, sessionStorage].
            of [localStorage, sessionStorage]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Inicia a repetição sobre a coleção indicada.
            for (
                // Define chave com o valor ou expressão indicada.
                const chave
                // Compõe a operação com a expressão of ["usuario", "usuario_logado"].
                of ["usuario", "usuario_logado"]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Inicia o trecho cujas falhas serão tratadas no catch.
                try {
                    // Define valor com o valor ou expressão indicada.
                    const valor =
                        // Lê o valor da chave indicada no armazenamento do navegador.
                        storage.getItem(chave);

                    // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
                    if (!valor) continue;

                    // Define dados com o valor ou expressão indicada.
                    const dados =
                        // Interpreta o texto salvo como um valor JavaScript.
                        JSON.parse(valor);

                    // Define usuario com o valor ou expressão indicada.
                    const usuario =
                        // Usa o valor de dados na expressão em andamento.
                        dados
                        // Exige também que a expressão seguinte seja verdadeira.
                        && typeof dados.usuario
                            // Compõe a operação com a expressão === "object".
                            === "object"
                            // Seleciona este resultado quando a condição é verdadeira.
                            ? dados.usuario
                            // Seleciona o resultado alternativo quando a condição é falsa.
                            : dados;

                    // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
                    if (
                        // Usa o valor de usuario na expressão em andamento.
                        usuario
                        // Exige também que a expressão seguinte seja verdadeira.
                        && usuario.id != null
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ) {
                        // Retorna a expressão indicada e encerra esta execução da função.
                        return {
                            // Continua a expressão acessando usuario.
                            ...usuario,

                            // Define o valor da propriedade tipo.
                            tipo: String(
                                // Compõe a operação com a expressão usuario.tipo.
                                usuario.tipo
                                // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                                || "individual"
                            // Compõe a operação com a expressão ).toLowerCase().
                            ).toLowerCase()
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        };
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Trata uma falha lançada pela operação anterior.
                } catch {
                    // Tenta a próxima chave.
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna a expressão indicada e encerra esta execução da função.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Obtém o token salvo no navegador para autenticar as requisições.
    function token() {
        // Retorna a expressão indicada e encerra esta execução da função.
        return localStorage.getItem("token")
            // Lê o valor da chave indicada no armazenamento do navegador.
            || sessionStorage.getItem("token");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Monta o cabeçalho Authorization quando há um token disponível.
    function authHeaders() {
        // Define tokenAtual com o valor ou expressão indicada.
        const tokenAtual = token();

        // Retorna a expressão indicada e encerra esta execução da função.
        return tokenAtual
            // Seleciona este resultado quando a condição é verdadeira.
            ? {
                // Define o valor da propriedade Authorization.
                Authorization:
                    // Compõe a operação com a expressão `Bearer ${tokenAtual}`.
                    `Bearer ${tokenAtual}`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
            // Seleciona o resultado alternativo quando a condição é falsa.
            : {};
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Remove as chaves do usuário e do token dos dois armazenamentos.
    function limparSessao() {
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        [
            // Usa o valor de localStorage na expressão em andamento.
            localStorage,
            // Usa o valor de sessionStorage na expressão em andamento.
            sessionStorage
        // Executa a função indicada para cada item da lista.
        ].forEach((storage) => {
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            [
                // Fornece o texto literal utilizado nesta operação.
                "usuario",
                // Fornece o texto literal utilizado nesta operação.
                "usuario_logado",
                // Fornece o texto literal utilizado nesta operação.
                "token"
            // Executa a função indicada para cada item da lista.
            ].forEach((chave) => {
                // Remove a chave indicada do armazenamento do navegador.
                storage.removeItem(chave);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Limpa a sessão, avisa o usuário e agenda o redirecionamento para o login.
    function sessaoExpirada() {
        // Compõe a operação com a expressão limparSessao();.
        limparSessao();

        // Compõe a operação com a expressão toast(.
        toast(
            // Fornece o texto literal utilizado nesta operação.
            "Sua sessão expirou. Entre novamente.",
            // Fornece o texto literal utilizado nesta operação.
            "erro"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Agenda a função para depois do intervalo indicado em milissegundos.
        setTimeout(() => {
            // Substitui os trechos de texto que correspondem ao padrão indicado.
            window.location.replace(
                // Usa o valor de LOGIN na expressão em andamento.
                LOGIN
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Compõe a operação com a expressão }, 1400);.
        }, 1400);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ==========================================
    // AVISOS
    // ==========================================

    // Cria um aviso temporário com animações de entrada e saída.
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

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (!area) {
            // Compõe a operação com a expressão console.log(mensagem);.
            console.log(mensagem);
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define elemento com o valor ou expressão indicada.
        const elemento =
            // Cria um elemento HTML do tipo informado.
            document.createElement("div");

        // Compõe a operação com a expressão elemento.className =.
        elemento.className =
            // Linha 1 do modelo. Compõe o conteúdo dinâmico com `toast ${.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com tipo === "erro".
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com ? "erro".
            // Linha 4 do modelo. Compõe o conteúdo dinâmico com : "".
            // Linha 5 do modelo. Compõe o conteúdo dinâmico com }`;.
            `toast ${
                tipo === "erro"
                    ? "erro"
                    : ""
            }`;

        // Lê ou atualiza o texto exibido pelo elemento.
        elemento.textContent =
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            (
                // Compõe a operação com a expressão tipo === "erro".
                tipo === "erro"
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? "⚠️ "
                    // Seleciona o resultado alternativo quando a condição é falsa.
                    : "✨ "
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
            // Compõe a operação com a expressão + mensagem;.
            + mensagem;

        // Compõe a operação com a expressão area.appendChild(.
        area.appendChild(
            // Usa o valor de elemento na expressão em andamento.
            elemento
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Agenda a atualização visual para o próximo quadro do navegador.
        requestAnimationFrame(() => {
            // Acessa as classes CSS que controlam o estado visual do elemento.
            elemento.classList.add(
                // Fornece o texto literal utilizado nesta operação.
                "on"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Agenda a função para depois do intervalo indicado em milissegundos.
        setTimeout(() => {
            // Acessa as classes CSS que controlam o estado visual do elemento.
            elemento.classList.remove(
                // Fornece o texto literal utilizado nesta operação.
                "on"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Agenda a função para depois do intervalo indicado em milissegundos.
            setTimeout(() => {
                // Compõe a operação com a expressão elemento.remove();.
                elemento.remove();
            // Compõe a operação com a expressão }, 300);.
            }, 300);
        // Compõe a operação com a expressão }, 3600);.
        }, 3600);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ==========================================
    // FUNÇÕES AUXILIARES
    // ==========================================

    // Remove todos os caracteres que não são dígitos.
    function soDigitos(valorRecebido) {
        // Retorna a expressão indicada e encerra esta execução da função.
        return String(
            // Compõe a operação com a expressão valorRecebido ?? "".
            valorRecebido ?? ""
        // Substitui os trechos de texto que correspondem ao padrão indicado.
        ).replace(/\D/g, "");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Insere pontos para separar os milhares do valor informado.
    function milhar(numero) {
        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (
            // Compõe a operação com a expressão numero === "".
            numero === ""
            // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
            || numero == null
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Retorna a expressão indicada e encerra esta execução da função.
            return "";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna a expressão indicada e encerra esta execução da função.
        return String(numero).replace(
            // Compõe a operação com a expressão /\B(?=(\d{3})+(?!\d))/g,.
            /\B(?=(\d{3})+(?!\d))/g,
            // Fornece o texto literal utilizado nesta operação.
            "."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Lê o valor do campo e remove os espaços externos.
    function valor(id) {
        // Retorna a expressão indicada e encerra esta execução da função.
        return (
            // Compõe a operação com a expressão $(id)?.value ?? "".
            $(id)?.value ?? ""
        // Remove os espaços no início e no final do texto.
        ).trim();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Formata um valor em reais sem casas decimais.
    function brl(numero) {
        // Retorna a expressão indicada e encerra esta execução da função.
        return "R$ "
            // Compõe a operação com a expressão + Number(.
            + Number(
                // Compõe a operação com a expressão numero || 0.
                numero || 0
            // Compõe a operação com a expressão ).toLocaleString(.
            ).toLocaleString(
                // Fornece o texto literal utilizado nesta operação.
                "pt-BR",
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {
                    // Define o valor da propriedade maximumFractionDigits.
                    maximumFractionDigits: 0
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Mantém os endereços de foto reconhecidos ou acrescenta o diretório de uploads.
    function urlFoto(foto) {
        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (!foto) return "";

        // Retorna a expressão indicada e encerra esta execução da função.
        return /^(\/|https?:)/.test(
            // Usa o valor de foto na expressão em andamento.
            foto
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
            // Seleciona este resultado quando a condição é verdadeira.
            ? foto
            // Seleciona o resultado alternativo quando a condição é falsa.
            : `/uploads/${foto}`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Seleciona o valor recebido e cria uma opção se ele ainda não estiver na lista.
    function setSelect(
        // Usa o valor de id na expressão em andamento.
        id,
        // Usa o valor de valorRecebido na expressão em andamento.
        valorRecebido
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Define elemento com o valor ou expressão indicada.
        const elemento =
            // Compõe a operação com a expressão $(id);.
            $(id);

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (
            // Compõe a operação com a expressão !elemento.
            !elemento
            // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
            || valorRecebido == null
            // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
            || valorRecebido === ""
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define existe com o valor ou expressão indicada.
        const existe =
            // Compõe a operação com a expressão [...elemento.options].some(.
            [...elemento.options].some(
                // Define a função executada nesta operação.
                (opcao) => {
                    // Retorna a expressão indicada e encerra esta execução da função.
                    return opcao.value
                        // Compõe a operação com a expressão === String(.
                        === String(
                            // Usa o valor de valorRecebido na expressão em andamento.
                            valorRecebido
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (!existe) {
            // Define opcao com o valor ou expressão indicada.
            const opcao =
                // Cria um elemento HTML do tipo informado.
                document.createElement(
                    // Fornece o texto literal utilizado nesta operação.
                    "option"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Compõe a operação com a expressão opcao.value =.
            opcao.value =
                // Compõe a operação com a expressão String(valorRecebido);.
                String(valorRecebido);

            // Lê ou atualiza o texto exibido pelo elemento.
            opcao.textContent =
                // Compõe a operação com a expressão String(valorRecebido);.
                String(valorRecebido);

            // Compõe a operação com a expressão elemento.appendChild(.
            elemento.appendChild(
                // Usa o valor de opcao na expressão em andamento.
                opcao
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão elemento.value =.
        elemento.value =
            // Compõe a operação com a expressão String(valorRecebido);.
            String(valorRecebido);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Serializa os valores atuais dos campos para comparar as alterações.
    function snapshot() {
        // Retorna a expressão indicada e encerra esta execução da função.
        return JSON.stringify(
            // Compõe a operação com a expressão CAMPOS.map(valor).
            CAMPOS.map(valor)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Confere se os campos diferem dos valores carregados ou se há uma nova foto.
    function sujo() {
        // Retorna a expressão indicada e encerra esta execução da função.
        return (
            // Compõe a operação com a expressão snapshot() !== original.
            snapshot() !== original
            // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
            || Boolean(fotoArquivo)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Atualiza o aviso visual de alterações pendentes.
    function atualizarEstado() {
        // Define estado com o valor ou expressão indicada.
        const estado =
            // Compõe a operação com a expressão $("estadoSalvo");.
            $("estadoSalvo");

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (!estado) return;

        // Define alterado com o valor ou expressão indicada.
        const alterado =
            // Compõe a operação com a expressão sujo();.
            sujo();

        // Lê ou atualiza o texto exibido pelo elemento.
        estado.textContent =
            // Usa o valor de alterado na expressão em andamento.
            alterado
                // Seleciona este resultado quando a condição é verdadeira.
                ? "Alterações não salvas"
                // Seleciona o resultado alternativo quando a condição é falsa.
                : "Sem alterações";

        // Acessa as classes CSS que controlam o estado visual do elemento.
        estado.classList.toggle(
            // Fornece o texto literal utilizado nesta operação.
            "sujo",
            // Usa o valor de alterado na expressão em andamento.
            alterado
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Recria o resumo do anúncio com os valores atuais do formulário.
    function atualizarResumo() {
        // Define titulo com o valor ou expressão indicada.
        const titulo =
            // Compõe a operação com a expressão `${valor("marca")} ${valor("modelo")}`.
            `${valor("marca")} ${valor("modelo")}`
                // Remove os espaços no início e no final do texto.
                .trim();

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if ($("resumoTitulo")) {
            // Lê ou atualiza o texto exibido pelo elemento.
            $("resumoTitulo").textContent =
                // Compõe a operação com a expressão titulo || "—";.
                titulo || "—";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if ($("resumoVersao")) {
            // Lê ou atualiza o texto exibido pelo elemento.
            $("resumoVersao").textContent =
                // Compõe a operação com a expressão valor("versao");.
                valor("versao");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if ($("resumoPreco")) {
            // Lê ou atualiza o texto exibido pelo elemento.
            $("resumoPreco").textContent =
                // Compõe a operação com a expressão brl(.
                brl(
                    // Compõe a operação com a expressão soDigitos(.
                    soDigitos(
                        // Compõe a operação com a expressão valor("preco").
                        valor("preco")
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define chips com o valor ou expressão indicada.
        const chips = [];

        // Define anoFabricacao com o valor ou expressão indicada.
        const anoFabricacao =
            // Compõe a operação com a expressão valor("ano_fabricacao");.
            valor("ano_fabricacao");

        // Define anoModelo com o valor ou expressão indicada.
        const anoModelo =
            // Compõe a operação com a expressão valor("ano_modelo");.
            valor("ano_modelo");

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (anoFabricacao) {
            // Compõe a operação com a expressão chips.push(.
            chips.push(
                // Usa o valor de anoModelo na expressão em andamento.
                anoModelo
                // Exige também que a expressão seguinte seja verdadeira.
                && anoModelo !== anoFabricacao
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? `${anoFabricacao}/${anoModelo}`
                    // Seleciona o resultado alternativo quando a condição é falsa.
                    : anoFabricacao
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define quilometragem com o valor ou expressão indicada.
        const quilometragem =
            // Compõe a operação com a expressão soDigitos(.
            soDigitos(
                // Compõe a operação com a expressão valor("quilometragem").
                valor("quilometragem")
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (quilometragem) {
            // Compõe a operação com a expressão chips.push(.
            chips.push(
                // Compõe a operação com a expressão `${milhar(quilometragem)} km`.
                `${milhar(quilometragem)} km`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define combustivel com o valor ou expressão indicada.
        const combustivel =
            // Compõe a operação com a expressão $("combustivel").
            $("combustivel")
                // Seleciona este resultado quando a condição é verdadeira.
                ?.selectedOptions?.[0];

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (
            // Usa o valor de combustivel na expressão em andamento.
            combustivel
            // Exige também que a expressão seguinte seja verdadeira.
            && combustivel.value
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão chips.push(.
            chips.push(
                // Lê ou atualiza o texto exibido pelo elemento.
                combustivel.textContent
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define cambio com o valor ou expressão indicada.
        const cambio =
            // Compõe a operação com a expressão $("cambio").
            $("cambio")
                // Seleciona este resultado quando a condição é verdadeira.
                ?.selectedOptions?.[0];

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (
            // Usa o valor de cambio na expressão em andamento.
            cambio
            // Exige também que a expressão seguinte seja verdadeira.
            && cambio.value
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão chips.push(.
            chips.push(
                // Lê ou atualiza o texto exibido pelo elemento.
                cambio.textContent
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (valor("carroceria")) {
            // Compõe a operação com a expressão chips.push(.
            chips.push(
                // Compõe a operação com a expressão valor("carroceria").
                valor("carroceria")
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (valor("cor")) {
            // Compõe a operação com a expressão chips.push(.
            chips.push(
                // Compõe a operação com a expressão valor("cor").
                valor("cor")
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define resumoChips com o valor ou expressão indicada.
        const resumoChips =
            // Compõe a operação com a expressão $("resumoChips");.
            $("resumoChips");

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (!resumoChips) return;

        // Atualiza a marcação HTML do elemento.
        resumoChips.innerHTML = "";

        // Executa a função indicada para cada item da lista.
        chips.forEach((texto) => {
            // Define elemento com o valor ou expressão indicada.
            const elemento =
                // Cria um elemento HTML do tipo informado.
                document.createElement(
                    // Fornece o texto literal utilizado nesta operação.
                    "span"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Compõe a operação com a expressão elemento.className =.
            elemento.className =
                // Fornece o texto literal utilizado nesta operação.
                "chip";

            // Lê ou atualiza o texto exibido pelo elemento.
            elemento.textContent =
                // Usa o valor de texto na expressão em andamento.
                texto;

            // Compõe a operação com a expressão resumoChips.appendChild(.
            resumoChips.appendChild(
                // Usa o valor de elemento na expressão em andamento.
                elemento
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ==========================================
    // VALIDAÇÃO
    // ==========================================

    // Atualiza a marcação de campo inválido e sua mensagem de erro.
    function erro(
        // Usa o valor de id na expressão em andamento.
        id,
        // Usa o valor de mensagem na expressão em andamento.
        mensagem
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Define campo com o valor ou expressão indicada.
        const campo =
            // Compõe a operação com a expressão $(id);.
            $(id);

        // Define grupo com o valor ou expressão indicada.
        const grupo =
            // Compõe a operação com a expressão campo?.closest(.
            campo?.closest(
                // Fornece o texto literal utilizado nesta operação.
                ".input-group"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (!grupo) return;

        // Acessa as classes CSS que controlam o estado visual do elemento.
        grupo.classList.toggle(
            // Fornece o texto literal utilizado nesta operação.
            "invalido",
            // Compõe a operação com a expressão Boolean(mensagem).
            Boolean(mensagem)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Usa o valor de grupo na expressão em andamento.
        grupo
            // Continua a expressão acessando querySelector(.
            .querySelector(
                // Fornece o texto literal utilizado nesta operação.
                ".msg-erro"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
            // Seleciona este resultado quando a condição é verdadeira.
            ?.remove();

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (mensagem) {
            // Define paragrafo com o valor ou expressão indicada.
            const paragrafo =
                // Cria um elemento HTML do tipo informado.
                document.createElement(
                    // Fornece o texto literal utilizado nesta operação.
                    "p"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Compõe a operação com a expressão paragrafo.className =.
            paragrafo.className =
                // Fornece o texto literal utilizado nesta operação.
                "msg-erro";

            // Lê ou atualiza o texto exibido pelo elemento.
            paragrafo.textContent =
                // Usa o valor de mensagem na expressão em andamento.
                mensagem;

            // Compõe a operação com a expressão grupo.appendChild(.
            grupo.appendChild(
                // Usa o valor de paragrafo na expressão em andamento.
                paragrafo
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Confere os campos obrigatórios e os limites de ano e preço antes do envio.
    function validar() {
        // Define erros com o valor ou expressão indicada.
        const erros = {};

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (!valor("marca")) {
            // Compõe a operação com a expressão erros.marca =.
            erros.marca =
                // Fornece o texto literal utilizado nesta operação.
                "Informe a marca.";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (!valor("modelo")) {
            // Compõe a operação com a expressão erros.modelo =.
            erros.modelo =
                // Fornece o texto literal utilizado nesta operação.
                "Informe o modelo.";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define anoFabricacao com o valor ou expressão indicada.
        const anoFabricacao =
            // Compõe a operação com a expressão Number(.
            Number(
                // Compõe a operação com a expressão valor(.
                valor(
                    // Fornece o texto literal utilizado nesta operação.
                    "ano_fabricacao"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define anoModelo com o valor ou expressão indicada.
        const anoModelo =
            // Compõe a operação com a expressão Number(.
            Number(
                // Compõe a operação com a expressão valor(.
                valor(
                    // Fornece o texto literal utilizado nesta operação.
                    "ano_modelo"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (
            // Compõe a operação com a expressão !anoFabricacao.
            !anoFabricacao
            // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
            || anoFabricacao < 1900
            // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
            || anoFabricacao > ANO_MAX
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão erros.ano_fabricacao =.
            erros.ano_fabricacao =
                // Compõe a operação com a expressão `Ano entre 1900 e ${ANO_MAX}.`;.
                `Ano entre 1900 e ${ANO_MAX}.`;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (
            // Compõe a operação com a expressão !anoModelo.
            !anoModelo
            // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
            || anoModelo < 1900
            // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
            || anoModelo > ANO_MAX + 1
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão erros.ano_modelo =.
            erros.ano_modelo =
                // Compõe a operação com a expressão `Ano entre 1900 e ${ANO_MAX + 1}.`;.
                `Ano entre 1900 e ${ANO_MAX + 1}.`;
        // Executa o ramo alternativo da condição anterior.
        } else if (
            // Usa o valor de anoFabricacao na expressão em andamento.
            anoFabricacao
            // Exige também que a expressão seguinte seja verdadeira.
            && (
                // Compõe a operação com a expressão anoModelo < anoFabricacao.
                anoModelo < anoFabricacao
                // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                || anoModelo
                    // Compõe a operação com a expressão > anoFabricacao + 1.
                    > anoFabricacao + 1
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão erros.ano_modelo =.
            erros.ano_modelo =
                // Fornece o texto literal utilizado nesta operação.
                "O ano do modelo deve ser igual ou até um ano maior que o de fabricação.";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (!valor("combustivel")) {
            // Compõe a operação com a expressão erros.combustivel =.
            erros.combustivel =
                // Fornece o texto literal utilizado nesta operação.
                "Selecione o combustível.";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (!valor("cambio")) {
            // Compõe a operação com a expressão erros.cambio =.
            erros.cambio =
                // Fornece o texto literal utilizado nesta operação.
                "Selecione o câmbio.";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (
            // Compõe a operação com a expressão !Number(.
            !Number(
                // Compõe a operação com a expressão soDigitos(.
                soDigitos(
                    // Compõe a operação com a expressão valor("preco").
                    valor("preco")
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão erros.preco =.
            erros.preco =
                // Fornece o texto literal utilizado nesta operação.
                "Informe um valor maior que zero.";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Executa a função indicada para cada item da lista.
        CAMPOS.forEach((id) => {
            // Compõe a operação com a expressão erro(.
            erro(
                // Usa o valor de id na expressão em andamento.
                id,
                // Compõe a operação com a expressão erros[id].
                erros[id]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Define primeiro com o valor ou expressão indicada.
        const primeiro =
            // Compõe a operação com a expressão Object.keys(erros)[0];.
            Object.keys(erros)[0];

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (primeiro) {
            // Move o foco de teclado para o campo indicado.
            $(primeiro)?.focus();

            // Compõe a operação com a expressão $(primeiro)?.scrollIntoView({.
            $(primeiro)?.scrollIntoView({
                // Define o valor da propriedade block.
                block: "center",
                // Define o valor da propriedade behavior.
                behavior: "smooth"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna a expressão indicada e encerra esta execução da função.
        return !primeiro;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ==========================================
    // MÁSCARAS DOS CAMPOS
    // ==========================================

    // Registra a formatação dos campos e os controles que aumentam ou diminuem valores.
    function mascaras() {
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        [
            // Fornece o texto literal utilizado nesta operação.
            "ano_fabricacao",
            // Fornece o texto literal utilizado nesta operação.
            "ano_modelo"
        // Executa a função indicada para cada item da lista.
        ].forEach((id) => {
            // Registra a função que responderá ao evento informado.
            $(id)?.addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "input",
                // Define a função executada nesta operação.
                (evento) => {
                    // Compõe a operação com a expressão evento.target.value =.
                    evento.target.value =
                        // Compõe a operação com a expressão soDigitos(.
                        soDigitos(
                            // Compõe a operação com a expressão evento.target.value.
                            evento.target.value
                        // Compõe a operação com a expressão ).slice(0, 4);.
                        ).slice(0, 4);
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        [
            // Fornece o texto literal utilizado nesta operação.
            "preco",
            // Fornece o texto literal utilizado nesta operação.
            "quilometragem"
        // Executa a função indicada para cada item da lista.
        ].forEach((id) => {
            // Registra a função que responderá ao evento informado.
            $(id)?.addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "input",
                // Define a função executada nesta operação.
                (evento) => {
                    // Define digitos com o valor ou expressão indicada.
                    const digitos =
                        // Compõe a operação com a expressão soDigitos(.
                        soDigitos(
                            // Compõe a operação com a expressão evento.target.value.
                            evento.target.value
                        // Substitui os trechos de texto que correspondem ao padrão indicado.
                        ).replace(
                            // Compõe a operação com a expressão /^0+(?=\d)/,.
                            /^0+(?=\d)/,
                            // Fornece o texto literal utilizado nesta operação.
                            ""
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );

                    // Compõe a operação com a expressão evento.target.value =.
                    evento.target.value =
                        // Compõe a operação com a expressão milhar(digitos);.
                        milhar(digitos);
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Registra a função que responderá ao evento informado.
        $("descricao")?.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "input",
            // Define a função executada nesta operação.
            () => {
                // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
                if (
                    // Compõe a operação com a expressão $("contadorDescricao").
                    $("contadorDescricao")
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Compõe a operação com a expressão $("contadorDescricao").
                    $("contadorDescricao")
                        // Lê ou atualiza o texto exibido pelo elemento.
                        .textContent =
                        // Linha 1 do modelo. Compõe o conteúdo dinâmico com `${.
                        // Linha 2 do modelo. Compõe o conteúdo dinâmico com $("descricao").
                        // Linha 3 do modelo. Compõe o conteúdo dinâmico com .value.
                        // Linha 4 do modelo. Compõe o conteúdo dinâmico com .length.
                        // Linha 5 do modelo. Compõe o conteúdo dinâmico com } / 1000`;.
                        `${
                            $("descricao")
                                .value
                                .length
                        } / 1000`;
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define formulario com o valor ou expressão indicada.
        const formulario =
            // Compõe a operação com a expressão $("form-editar-anuncio");.
            $("form-editar-anuncio");

        // Inicia a repetição sobre a coleção indicada.
        formulario?.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "click",
            // Define a função executada nesta operação.
            (evento) => {
                // Define botao com o valor ou expressão indicada.
                const botao =
                    // Compõe a operação com a expressão evento.target.closest(.
                    evento.target.closest(
                        // Fornece o texto literal utilizado nesta operação.
                        ".btn-step"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
                if (!botao) return;

                // Define input com o valor ou expressão indicada.
                const input =
                    // Compõe a operação com a expressão $(botao.dataset.alvo);.
                    $(botao.dataset.alvo);

                // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
                if (!input) return;

                // Define passo com o valor ou expressão indicada.
                const passo =
                    // Compõe a operação com a expressão Number(.
                    Number(
                        // Compõe a operação com a expressão botao.dataset.passo.
                        botao.dataset.passo
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Define minimo com o valor ou expressão indicada.
                const minimo =
                    // Compõe a operação com a expressão Number(.
                    Number(
                        // Compõe a operação com a expressão botao.dataset.min.
                        botao.dataset.min
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Define base com o valor ou expressão indicada.
                const base =
                    // Compõe a operação com a expressão Number(.
                    Number(
                        // Compõe a operação com a expressão soDigitos(.
                        soDigitos(
                            // Compõe a operação com a expressão input.value.
                            input.value
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        )
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                    // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                    || (
                        // Compõe a operação com a expressão minimo === 1900.
                        minimo === 1900
                            // Seleciona este resultado quando a condição é verdadeira.
                            ? new Date()
                                // Continua a expressão acessando getFullYear().
                                .getFullYear()
                            // Seleciona o resultado alternativo quando a condição é falsa.
                            : 0
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Define maximo com o valor ou expressão indicada.
                const maximo =
                    // Compõe a operação com a expressão botao.dataset.alvo.
                    botao.dataset.alvo
                        // Continua a expressão acessando startsWith("ano").
                        .startsWith("ano")
                        // Seleciona este resultado quando a condição é verdadeira.
                        ? ANO_MAX + 1
                        // Seleciona o resultado alternativo quando a condição é falsa.
                        : Infinity;

                // Define novo com o valor ou expressão indicada.
                const novo =
                    // Escolhe o menor valor para respeitar o limite máximo.
                    Math.min(
                        // Usa o valor de maximo na expressão em andamento.
                        maximo,
                        // Escolhe o maior valor entre as alternativas indicadas.
                        Math.max(
                            // Usa o valor de minimo na expressão em andamento.
                            minimo,
                            // Compõe a operação com a expressão base + passo.
                            base + passo
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        )
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Compõe a operação com a expressão input.value =.
                input.value =
                    // Compõe a operação com a expressão botao.dataset.alvo.
                    botao.dataset.alvo
                        // Compõe a operação com a expressão === "quilometragem".
                        === "quilometragem"
                        // Seleciona este resultado quando a condição é verdadeira.
                        ? milhar(novo)
                        // Seleciona o resultado alternativo quando a condição é falsa.
                        : String(novo);

                // Compõe a operação com a expressão input.dispatchEvent(.
                input.dispatchEvent(
                    // Compõe a operação com a expressão new Event(.
                    new Event(
                        // Fornece o texto literal utilizado nesta operação.
                        "input",
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        {
                            // Define o valor da propriedade bubbles.
                            bubbles: true
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        }
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ==========================================
    // DADOS AUXILIARES
    // ==========================================

    // Carrega em paralelo as opções de combustível e câmbio.
    async function carregarOpcoes() {
        // Consulta a API e preenche a lista de seleção indicada.
        async function preencher(
            // Usa o valor de url na expressão em andamento.
            url,
            // Usa o valor de id na expressão em andamento.
            id,
            // Usa o valor de rotulo na expressão em andamento.
            rotulo
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Define select com o valor ou expressão indicada.
            const select =
                // Compõe a operação com a expressão $(id);.
                $(id);

            // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
            if (!select) return;

            // Inicia o trecho cujas falhas serão tratadas no catch.
            try {
                // Define resposta com o valor ou expressão indicada.
                const resposta =
                    // Inicia a requisição HTTP ao endereço informado.
                    await fetch(url);

                // Define dados com o valor ou expressão indicada.
                const dados =
                    // Aguarda a conclusão da operação assíncrona indicada.
                    await resposta
                        // Continua a expressão acessando json().
                        .json()
                        // Trata uma falha lançada pela operação anterior.
                        .catch(() => ({}));

                // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
                if (!resposta.ok) {
                    // Lança o erro indicado para o tratamento de falhas.
                    throw new Error(
                        // Compõe a operação com a expressão dados.mensagem.
                        dados.mensagem
                        // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                        || `Erro ${resposta.status}`
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Define lista com o valor ou expressão indicada.
                const lista =
                    // Compõe a operação com a expressão Array.isArray(dados).
                    Array.isArray(dados)
                        // Seleciona este resultado quando a condição é verdadeira.
                        ? dados
                        // Seleciona o resultado alternativo quando a condição é falsa.
                        : dados.combustiveis
                            // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                            || dados.cambios
                            // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                            || dados.dados
                            // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                            || [];

                // Atualiza a marcação HTML do elemento.
                select.innerHTML = "";

                // Define primeiraOpcao com o valor ou expressão indicada.
                const primeiraOpcao =
                    // Cria um elemento HTML do tipo informado.
                    document.createElement(
                        // Fornece o texto literal utilizado nesta operação.
                        "option"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Compõe a operação com a expressão primeiraOpcao.value = "";.
                primeiraOpcao.value = "";
                // Lê ou atualiza o texto exibido pelo elemento.
                primeiraOpcao.textContent =
                    // Usa o valor de rotulo na expressão em andamento.
                    rotulo;

                // Compõe a operação com a expressão select.appendChild(.
                select.appendChild(
                    // Usa o valor de primeiraOpcao na expressão em andamento.
                    primeiraOpcao
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Executa a função indicada para cada item da lista.
                lista.forEach((opcao) => {
                    // Define elemento com o valor ou expressão indicada.
                    const elemento =
                        // Cria um elemento HTML do tipo informado.
                        document.createElement(
                            // Fornece o texto literal utilizado nesta operação.
                            "option"
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );

                    // Compõe a operação com a expressão elemento.value =.
                    elemento.value =
                        // Compõe a operação com a expressão opcao.id;.
                        opcao.id;

                    // Lê ou atualiza o texto exibido pelo elemento.
                    elemento.textContent =
                        // Compõe a operação com a expressão opcao.nome;.
                        opcao.nome;

                    // Compõe a operação com a expressão select.appendChild(.
                    select.appendChild(
                        // Usa o valor de elemento na expressão em andamento.
                        elemento
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Trata uma falha lançada pela operação anterior.
            } catch (erroCarregamento) {
                // Compõe a operação com a expressão console.error(.
                console.error(
                    // Fornece o texto literal utilizado nesta operação.
                    "Erro ao carregar:",
                    // Usa o valor de url na expressão em andamento.
                    url,
                    // Usa o valor de erroCarregamento na expressão em andamento.
                    erroCarregamento
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Atualiza a marcação HTML do elemento.
                select.innerHTML =
                    // Fornece o texto literal utilizado nesta operação.
                    '<option value="">Erro ao carregar</option>';
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Aguarda a conclusão conjunta das operações assíncronas listadas.
        await Promise.all([
            // Compõe a operação com a expressão preencher(.
            preencher(
                // Fornece o texto literal utilizado nesta operação.
                "/api/combustiveis",
                // Fornece o texto literal utilizado nesta operação.
                "combustivel",
                // Fornece o texto literal utilizado nesta operação.
                "Selecione o combustível..."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ),

            // Compõe a operação com a expressão preencher(.
            preencher(
                // Fornece o texto literal utilizado nesta operação.
                "/api/cambios",
                // Fornece o texto literal utilizado nesta operação.
                "cambio",
                // Fornece o texto literal utilizado nesta operação.
                "Selecione o câmbio..."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ]);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ==========================================
    // VEÍCULO
    // ==========================================

    // Atualiza a prévia da foto e os controles relacionados à imagem.
    function mostrarFoto(
        // Usa o valor de src na expressão em andamento.
        src,
        // Usa o valor de nova na expressão em andamento.
        nova
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Define imagem com o valor ou expressão indicada.
        const imagem =
            // Compõe a operação com a expressão $("fotoPreview");.
            $("fotoPreview");

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (imagem) {
            // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
            if (src) {
                // Define o endereço da imagem exibida.
                imagem.src = src;
                // Define se o elemento deve ficar oculto.
                imagem.hidden = false;
            // Executa o ramo alternativo da condição anterior.
            } else {
                // Compõe a operação com a expressão imagem.removeAttribute(.
                imagem.removeAttribute(
                    // Fornece o texto literal utilizado nesta operação.
                    "src"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Define se o elemento deve ficar oculto.
                imagem.hidden = true;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if ($("fotoVazia")) {
            // Define se o elemento deve ficar oculto.
            $("fotoVazia").hidden =
                // Compõe a operação com a expressão Boolean(src);.
                Boolean(src);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if ($("fotoBadge")) {
            // Define se o elemento deve ficar oculto.
            $("fotoBadge").hidden =
                // Compõe a operação com a expressão !nova;.
                !nova;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if ($("btnDesfazerFoto")) {
            // Define se o elemento deve ficar oculto.
            $("btnDesfazerFoto").hidden =
                // Compõe a operação com a expressão !nova;.
                !nova;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if ($("btnTrocarFoto")) {
            // Lê ou atualiza o texto exibido pelo elemento.
            $("btnTrocarFoto").textContent =
                // Usa o valor de src na expressão em andamento.
                src
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? "Trocar foto"
                    // Seleciona o resultado alternativo quando a condição é falsa.
                    : "Adicionar foto";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Consulta o anúncio, confere a permissão exibida pela interface e preenche o formulário.
    async function carregarVeiculo() {
        // Inicia o trecho cujas falhas serão tratadas no catch.
        try {
            // Define resposta com o valor ou expressão indicada.
            const resposta =
                // Inicia a requisição HTTP ao endereço informado.
                await fetch(
                    // Linha 1 do modelo. Compõe o conteúdo dinâmico com `/api/veiculos/${.
                    // Linha 2 do modelo. Compõe o conteúdo dinâmico com encodeURIComponent(.
                    // Linha 3 do modelo. Compõe o conteúdo dinâmico com veiculoId.
                    // Linha 4 do modelo. Compõe o conteúdo dinâmico com ).
                    // Linha 5 do modelo. Compõe o conteúdo dinâmico com }`,.
                    `/api/veiculos/${
                        encodeURIComponent(
                            veiculoId
                        )
                    }`,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    {
                        // Define o valor da propriedade headers.
                        headers:
                            // Compõe a operação com a expressão authHeaders().
                            authHeaders()
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Define dados com o valor ou expressão indicada.
            const dados =
                // Aguarda a conclusão da operação assíncrona indicada.
                await resposta
                    // Continua a expressão acessando json().
                    .json()
                    // Trata uma falha lançada pela operação anterior.
                    .catch(() => ({}));

            // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
            if (
                // Compõe a operação com a expressão resposta.status === 401.
                resposta.status === 401
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Compõe a operação com a expressão sessaoExpirada();.
                sessaoExpirada();
                // Retorna a expressão indicada e encerra esta execução da função.
                return false;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define veiculo com o valor ou expressão indicada.
            const veiculo =
                // Compõe a operação com a expressão dados.veiculo || null;.
                dados.veiculo || null;

            // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
            if (
                // Compõe a operação com a expressão !resposta.ok.
                !resposta.ok
                // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                || !veiculo
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Lança o erro indicado para o tratamento de falhas.
                throw new Error(
                    // Compõe a operação com a expressão dados.mensagem.
                    dados.mensagem
                    // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                    || "Veículo não encontrado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            /*
             * Esta verificação melhora a experiência,
             * mas a autorização real também é feita
             * pelo backend usando o token.
             */
            // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
            if (
                // Compõe a operação com a expressão veiculo.usuario_id != null.
                veiculo.usuario_id != null
                // Exige também que a expressão seguinte seja verdadeira.
                && String(
                    // Compõe a operação com a expressão veiculo.usuario_id.
                    veiculo.usuario_id
                // Compõe a operação com a expressão ) !== String(me.id).
                ) !== String(me.id)
                // Exige também que a expressão seguinte seja verdadeira.
                && me.tipo !== "admin"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Compõe a operação com a expressão toast(.
                toast(
                    // Fornece o texto literal utilizado nesta operação.
                    "Você não tem permissão para editar este anúncio.",
                    // Fornece o texto literal utilizado nesta operação.
                    "erro"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Agenda a função para depois do intervalo indicado em milissegundos.
                setTimeout(() => {
                    // Substitui os trechos de texto que correspondem ao padrão indicado.
                    window.location.replace(
                        // Usa o valor de LISTA na expressão em andamento.
                        LISTA
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Compõe a operação com a expressão }, 1500);.
                }, 1500);

                // Retorna a expressão indicada e encerra esta execução da função.
                return false;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão $("veiculo-id").value =.
            $("veiculo-id").value =
                // Compõe a operação com a expressão veiculo.id;.
                veiculo.id;

            // Compõe a operação com a expressão $("marca").value =.
            $("marca").value =
                // Compõe a operação com a expressão veiculo.marca.
                veiculo.marca
                // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                || veiculo.marca_nome
                // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                || "";

            // Compõe a operação com a expressão $("modelo").value =.
            $("modelo").value =
                // Compõe a operação com a expressão veiculo.modelo.
                veiculo.modelo
                // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                || veiculo.modelo_nome
                // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                || "";

            // Compõe a operação com a expressão $("versao").value =.
            $("versao").value =
                // Compõe a operação com a expressão veiculo.versao || "";.
                veiculo.versao || "";

            // Compõe a operação com a expressão $("ano_fabricacao").value =.
            $("ano_fabricacao").value =
                // Compõe a operação com a expressão veiculo.ano_fabricacao.
                veiculo.ano_fabricacao
                // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                || veiculo.ano
                // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                || "";

            // Compõe a operação com a expressão $("ano_modelo").value =.
            $("ano_modelo").value =
                // Compõe a operação com a expressão veiculo.ano_modelo.
                veiculo.ano_modelo
                // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                || "";

            // Compõe a operação com a expressão $("quilometragem").value =.
            $("quilometragem").value =
                // Compõe a operação com a expressão milhar(.
                milhar(
                    // Compõe a operação com a expressão veiculo.quilometragem.
                    veiculo.quilometragem
                    // Usa o próximo valor se o anterior for null ou undefined.
                    ?? ""
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Compõe a operação com a expressão $("preco").value =.
            $("preco").value =
                // Compõe a operação com a expressão milhar(.
                milhar(
                    // Compõe a operação com a expressão Math.round(.
                    Math.round(
                        // Compõe a operação com a expressão Number(.
                        Number(
                            // Compõe a operação com a expressão veiculo.preco.
                            veiculo.preco
                        // Compõe a operação com a expressão ) || 0.
                        ) || 0
                    // Compõe a operação com a expressão ) || "".
                    ) || ""
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Compõe a operação com a expressão $("cor").value =.
            $("cor").value =
                // Compõe a operação com a expressão veiculo.cor || "";.
                veiculo.cor || "";

            // Compõe a operação com a expressão $("descricao").value =.
            $("descricao").value =
                // Compõe a operação com a expressão veiculo.descricao || "";.
                veiculo.descricao || "";

            // Compõe a operação com a expressão setSelect(.
            setSelect(
                // Fornece o texto literal utilizado nesta operação.
                "combustivel",
                // Compõe a operação com a expressão veiculo.tipo_combustivel_id.
                veiculo.tipo_combustivel_id
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão setSelect(.
            setSelect(
                // Fornece o texto literal utilizado nesta operação.
                "cambio",
                // Compõe a operação com a expressão veiculo.tipo_transmissao_id.
                veiculo.tipo_transmissao_id
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão setSelect(.
            setSelect(
                // Fornece o texto literal utilizado nesta operação.
                "carroceria",
                // Compõe a operação com a expressão veiculo.carroceria.
                veiculo.carroceria
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão setSelect(.
            setSelect(
                // Fornece o texto literal utilizado nesta operação.
                "portas",
                // Compõe a operação com a expressão veiculo.portas.
                veiculo.portas
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão fotoOriginal =.
            fotoOriginal =
                // Compõe a operação com a expressão urlFoto(.
                urlFoto(
                    // Compõe a operação com a expressão veiculo.imagem.
                    veiculo.imagem
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Compõe a operação com a expressão mostrarFoto(.
            mostrarFoto(
                // Usa o valor de fotoOriginal na expressão em andamento.
                fotoOriginal,
                // Usa o valor de false na expressão em andamento.
                false
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
            if (
                // Compõe a operação com a expressão $("contadorDescricao").
                $("contadorDescricao")
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Compõe a operação com a expressão $("contadorDescricao").
                $("contadorDescricao")
                    // Lê ou atualiza o texto exibido pelo elemento.
                    .textContent =
                    // Linha 1 do modelo. Compõe o conteúdo dinâmico com `${.
                    // Linha 2 do modelo. Compõe o conteúdo dinâmico com $("descricao").
                    // Linha 3 do modelo. Compõe o conteúdo dinâmico com .value.
                    // Linha 4 do modelo. Compõe o conteúdo dinâmico com .length.
                    // Linha 5 do modelo. Compõe o conteúdo dinâmico com } / 1000`;.
                    `${
                        $("descricao")
                            .value
                            .length
                    } / 1000`;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Retorna a expressão indicada e encerra esta execução da função.
            return true;
        // Trata uma falha lançada pela operação anterior.
        } catch (erroCarregamento) {
            // Compõe a operação com a expressão console.error(.
            console.error(
                // Fornece o texto literal utilizado nesta operação.
                "Erro ao carregar veículo:",
                // Usa o valor de erroCarregamento na expressão em andamento.
                erroCarregamento
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão toast(.
            toast(
                // Compõe a operação com a expressão erroCarregamento.message.
                erroCarregamento.message
                // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                || "Erro ao carregar o anúncio.",
                // Fornece o texto literal utilizado nesta operação.
                "erro"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Agenda a função para depois do intervalo indicado em milissegundos.
            setTimeout(() => {
                // Substitui os trechos de texto que correspondem ao padrão indicado.
                window.location.replace(
                    // Usa o valor de LISTA na expressão em andamento.
                    LISTA
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Compõe a operação com a expressão }, 1800);.
            }, 1800);

            // Retorna a expressão indicada e encerra esta execução da função.
            return false;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ==========================================
    // IMAGEM DO VEÍCULO
    // ==========================================

    // Redimensiona a foto quando necessário e tenta gerar um arquivo JPEG para envio.
    function comprimir(file) {
        // Retorna a expressão indicada e encerra esta execução da função.
        return new Promise((resolve) => {
            // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
            if (
                // Compõe a operação com a expressão file.size < 700 * 1024.
                file.size < 700 * 1024
                // Exige também que a expressão seguinte seja verdadeira.
                && /jpe?g|webp/.test(
                    // Compõe a operação com a expressão file.type.
                    file.type
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Conclui a promessa com o arquivo indicado.
                resolve(file);
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define url com o valor ou expressão indicada.
            const url =
                // Cria um endereço temporário para acessar o arquivo no navegador.
                URL.createObjectURL(file);

            // Define imagem com o valor ou expressão indicada.
            const imagem =
                // Compõe a operação com a expressão new Image();.
                new Image();

            // Define a função executada nesta operação.
            imagem.onload = () => {
                // Define escala com o valor ou expressão indicada.
                const escala =
                    // Escolhe o menor valor para respeitar o limite máximo.
                    Math.min(
                        // Usa o valor de 1 na expressão em andamento.
                        1,
                        // Usa o valor de FOTO_MAX_LADO na expressão em andamento.
                        FOTO_MAX_LADO
                        // Escolhe o maior valor entre as alternativas indicadas.
                        / Math.max(
                            // Compõe a operação com a expressão imagem.width,.
                            imagem.width,
                            // Compõe a operação com a expressão imagem.height.
                            imagem.height
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        )
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Define canvas com o valor ou expressão indicada.
                const canvas =
                    // Cria um elemento HTML do tipo informado.
                    document.createElement(
                        // Fornece o texto literal utilizado nesta operação.
                        "canvas"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Compõe a operação com a expressão canvas.width =.
                canvas.width =
                    // Compõe a operação com a expressão Math.round(.
                    Math.round(
                        // Compõe a operação com a expressão imagem.width.
                        imagem.width
                        // Compõe a operação com a expressão * escala.
                        * escala
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Compõe a operação com a expressão canvas.height =.
                canvas.height =
                    // Compõe a operação com a expressão Math.round(.
                    Math.round(
                        // Compõe a operação com a expressão imagem.height.
                        imagem.height
                        // Compõe a operação com a expressão * escala.
                        * escala
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Define contexto com o valor ou expressão indicada.
                const contexto =
                    // Compõe a operação com a expressão canvas.getContext(.
                    canvas.getContext(
                        // Fornece o texto literal utilizado nesta operação.
                        "2d"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Compõe a operação com a expressão contexto.fillStyle =.
                contexto.fillStyle =
                    // Fornece o texto literal utilizado nesta operação.
                    "#ffffff";

                // Compõe a operação com a expressão contexto.fillRect(.
                contexto.fillRect(
                    // Usa o valor de 0 na expressão em andamento.
                    0,
                    // Usa o valor de 0 na expressão em andamento.
                    0,
                    // Compõe a operação com a expressão canvas.width,.
                    canvas.width,
                    // Compõe a operação com a expressão canvas.height.
                    canvas.height
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Desenha a imagem no canvas com as dimensões calculadas.
                contexto.drawImage(
                    // Usa o valor de imagem na expressão em andamento.
                    imagem,
                    // Usa o valor de 0 na expressão em andamento.
                    0,
                    // Usa o valor de 0 na expressão em andamento.
                    0,
                    // Compõe a operação com a expressão canvas.width,.
                    canvas.width,
                    // Compõe a operação com a expressão canvas.height.
                    canvas.height
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Libera os recursos associados ao endereço temporário da foto.
                URL.revokeObjectURL(
                    // Usa o valor de url na expressão em andamento.
                    url
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Solicita a conversão do canvas em um arquivo binário de imagem.
                canvas.toBlob(
                    // Define a função executada nesta operação.
                    (blob) => {
                        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
                        if (!blob) {
                            // Conclui a promessa com o arquivo indicado.
                            resolve(file);
                            // Encerra esta execução da função sem retornar um valor.
                            return;
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        }

                        // Define nome com o valor ou expressão indicada.
                        const nome =
                            // Substitui os trechos de texto que correspondem ao padrão indicado.
                            file.name.replace(
                                // Compõe a operação com a expressão /\.\w+$/,.
                                /\.\w+$/,
                                // Fornece o texto literal utilizado nesta operação.
                                ""
                            // Compõe a operação com a expressão ) + ".jpg";.
                            ) + ".jpg";

                        // Conclui a promessa com o arquivo indicado.
                        resolve(
                            // Compõe a operação com a expressão new File(.
                            new File(
                                // Compõe a operação com a expressão [blob],.
                                [blob],
                                // Usa o valor de nome na expressão em andamento.
                                nome,
                                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                                {
                                    // Define o valor da propriedade type.
                                    type:
                                        // Fornece o texto literal utilizado nesta operação.
                                        "image/jpeg"
                                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                                }
                            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                            )
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    },
                    // Fornece o texto literal utilizado nesta operação.
                    "image/jpeg",
                    // Compõe a operação com a expressão 0.86.
                    0.86
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            };

            // Define a função executada nesta operação.
            imagem.onerror = () => {
                // Libera os recursos associados ao endereço temporário da foto.
                URL.revokeObjectURL(
                    // Usa o valor de url na expressão em andamento.
                    url
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Conclui a promessa com o arquivo indicado.
                resolve(file);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            };

            // Define o endereço da imagem exibida.
            imagem.src = url;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Valida o formato, prepara o arquivo e exibe a nova foto selecionada.
    async function escolherFoto(file) {
        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (!file) return;

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (
            // Compõe a operação com a expressão !/^image\/(jpeg|png|webp)$/.test(.
            !/^image\/(jpeg|png|webp)$/.test(
                // Compõe a operação com a expressão file.type.
                file.type
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão toast(.
            toast(
                // Fornece o texto literal utilizado nesta operação.
                "Use uma imagem JPG, PNG ou WebP.",
                // Fornece o texto literal utilizado nesta operação.
                "erro"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define arquivoPronto com o valor ou expressão indicada.
        const arquivoPronto =
            // Aguarda a conclusão da operação assíncrona indicada.
            await comprimir(file);

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (
            // Compõe a operação com a expressão arquivoPronto.size.
            arquivoPronto.size
            // Compõe a operação com a expressão > MAX_FOTO_BYTES.
            > MAX_FOTO_BYTES
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão toast(.
            toast(
                // Fornece o texto literal utilizado nesta operação.
                "A imagem continua acima de 5 MB. Escolha outra.",
                // Fornece o texto literal utilizado nesta operação.
                "erro"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (fotoBlobUrl) {
            // Libera os recursos associados ao endereço temporário da foto.
            URL.revokeObjectURL(
                // Solicita a conversão do canvas em um arquivo binário de imagem.
                fotoBlobUrl
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão fotoArquivo =.
        fotoArquivo =
            // Usa o valor de arquivoPronto na expressão em andamento.
            arquivoPronto;

        // Solicita a conversão do canvas em um arquivo binário de imagem.
        fotoBlobUrl =
            // Cria um endereço temporário para acessar o arquivo no navegador.
            URL.createObjectURL(
                // Usa o valor de arquivoPronto na expressão em andamento.
                arquivoPronto
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Compõe a operação com a expressão mostrarFoto(.
        mostrarFoto(
            // Solicita a conversão do canvas em um arquivo binário de imagem.
            fotoBlobUrl,
            // Usa o valor de true na expressão em andamento.
            true
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão atualizarEstado();.
        atualizarEstado();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Descarta a nova foto e restaura a imagem original do anúncio.
    function desfazerFoto() {
        // Compõe a operação com a expressão fotoArquivo = null;.
        fotoArquivo = null;

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (fotoBlobUrl) {
            // Libera os recursos associados ao endereço temporário da foto.
            URL.revokeObjectURL(
                // Solicita a conversão do canvas em um arquivo binário de imagem.
                fotoBlobUrl
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Solicita a conversão do canvas em um arquivo binário de imagem.
            fotoBlobUrl = "";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if ($("inputFoto")) {
            // Compõe a operação com a expressão $("inputFoto").value = "";.
            $("inputFoto").value = "";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão mostrarFoto(.
        mostrarFoto(
            // Usa o valor de fotoOriginal na expressão em andamento.
            fotoOriginal,
            // Usa o valor de false na expressão em andamento.
            false
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão atualizarEstado();.
        atualizarEstado();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Configura a escolha de foto por clique, teclado ou arrastar e soltar.
    function eventosFoto() {
        // Define dropzone com o valor ou expressão indicada.
        const dropzone =
            // Compõe a operação com a expressão $("dropzone");.
            $("dropzone");

        // Define input com o valor ou expressão indicada.
        const input =
            // Compõe a operação com a expressão $("inputFoto");.
            $("inputFoto");

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (!dropzone || !input) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define abrir com o valor ou expressão indicada.
        const abrir = () => {
            // Compõe a operação com a expressão input.click();.
            input.click();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Registra a função que responderá ao evento informado.
        dropzone.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "click",
            // Usa o valor de abrir na expressão em andamento.
            abrir
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Registra a função que responderá ao evento informado.
        dropzone.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "keydown",
            // Define a função executada nesta operação.
            (evento) => {
                // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
                if (
                    // Compõe a operação com a expressão evento.key === "Enter".
                    evento.key === "Enter"
                    // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                    || evento.key === " "
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Impede a ação padrão do navegador para este evento.
                    evento.preventDefault();
                    // Compõe a operação com a expressão abrir();.
                    abrir();
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão $("btnTrocarFoto").
        $("btnTrocarFoto")
            // Registra a função que responderá ao evento informado.
            ?.addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "click",
                // Define a função executada nesta operação.
                (evento) => {
                    /*
                     * Evita o clique subir até a
                     * dropzone e abrir duas vezes.
                     */
                    // Impede que o clique alcance os elementos ancestrais.
                    evento.stopPropagation();
                    // Compõe a operação com a expressão abrir();.
                    abrir();
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Compõe a operação com a expressão $("btnDesfazerFoto").
        $("btnDesfazerFoto")
            // Registra a função que responderá ao evento informado.
            ?.addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "click",
                // Define a função executada nesta operação.
                (evento) => {
                    // Impede que o clique alcance os elementos ancestrais.
                    evento.stopPropagation();
                    // Compõe a operação com a expressão desfazerFoto();.
                    desfazerFoto();
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Registra a função que responderá ao evento informado.
        input.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "change",
            // Define a função executada nesta operação.
            () => {
                // Compõe a operação com a expressão escolherFoto(.
                escolherFoto(
                    // Compõe a operação com a expressão input.files?.[0].
                    input.files?.[0]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        [
            // Fornece o texto literal utilizado nesta operação.
            "dragenter",
            // Fornece o texto literal utilizado nesta operação.
            "dragover"
        // Executa a função indicada para cada item da lista.
        ].forEach((eventoNome) => {
            // Registra a função que responderá ao evento informado.
            dropzone.addEventListener(
                // Usa o valor de eventoNome na expressão em andamento.
                eventoNome,
                // Define a função executada nesta operação.
                (evento) => {
                    // Impede a ação padrão do navegador para este evento.
                    evento.preventDefault();

                    // Acessa as classes CSS que controlam o estado visual do elemento.
                    dropzone.classList.add(
                        // Fornece o texto literal utilizado nesta operação.
                        "arrastando"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        [
            // Fornece o texto literal utilizado nesta operação.
            "dragleave",
            // Fornece o texto literal utilizado nesta operação.
            "drop"
        // Executa a função indicada para cada item da lista.
        ].forEach((eventoNome) => {
            // Registra a função que responderá ao evento informado.
            dropzone.addEventListener(
                // Usa o valor de eventoNome na expressão em andamento.
                eventoNome,
                // Define a função executada nesta operação.
                (evento) => {
                    // Impede a ação padrão do navegador para este evento.
                    evento.preventDefault();

                    // Acessa as classes CSS que controlam o estado visual do elemento.
                    dropzone.classList.remove(
                        // Fornece o texto literal utilizado nesta operação.
                        "arrastando"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Registra a função que responderá ao evento informado.
        dropzone.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "drop",
            // Define a função executada nesta operação.
            (evento) => {
                // Compõe a operação com a expressão escolherFoto(.
                escolherFoto(
                    // Compõe a operação com a expressão evento.dataTransfer.
                    evento.dataTransfer
                        // Seleciona este resultado quando a condição é verdadeira.
                        ?.files?.[0]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ==========================================
    // SALVAR ALTERAÇÕES
    // ==========================================

    // Atualiza o bloqueio, o indicador e o texto do botão de salvar.
    function configurarBotao(
        // Usa o valor de carregando na expressão em andamento.
        carregando
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Define botao com o valor ou expressão indicada.
        const botao =
            // Compõe a operação com a expressão $("btnSalvar");.
            $("btnSalvar");

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (!botao) return;

        // Define se o botão pode receber interação.
        botao.disabled =
            // Usa o valor de carregando na expressão em andamento.
            carregando;

        // Define spinner com o valor ou expressão indicada.
        const spinner =
            // Compõe a operação com a expressão botao.querySelector(.
            botao.querySelector(
                // Fornece o texto literal utilizado nesta operação.
                ".spinner"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (spinner) {
            // Define se o elemento deve ficar oculto.
            spinner.hidden =
                // Compõe a operação com a expressão !carregando;.
                !carregando;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define texto com o valor ou expressão indicada.
        const texto =
            // Compõe a operação com a expressão botao.querySelector(.
            botao.querySelector(
                // Fornece o texto literal utilizado nesta operação.
                ".txt"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (texto) {
            // Lê ou atualiza o texto exibido pelo elemento.
            texto.textContent =
                // Usa o valor de carregando na expressão em andamento.
                carregando
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? "Salvando..."
                    // Seleciona o resultado alternativo quando a condição é falsa.
                    : "Salvar alterações";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Valida a sessão e os campos e envia as alterações do anúncio à API.
    async function salvar() {
        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (salvando) return;

        // Define usuarioAtual com o valor ou expressão indicada.
        const usuarioAtual =
            // Compõe a operação com a expressão lerUsuario();.
            lerUsuario();

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (
            // Compõe a operação com a expressão !usuarioAtual.
            !usuarioAtual
            // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
            || !token()
            // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
            || String(
                // Compõe a operação com a expressão usuarioAtual.id.
                usuarioAtual.id
            // Compõe a operação com a expressão ) !== String(me.id).
            ) !== String(me.id)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão sessaoExpirada();.
            sessaoExpirada();
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (!validar()) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão salvando = true;.
        salvando = true;

        // Compõe a operação com a expressão configurarBotao(.
        configurarBotao(
            // Usa o valor de true na expressão em andamento.
            true
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define formData com o valor ou expressão indicada.
        const formData =
            // Compõe a operação com a expressão new FormData();.
            new FormData();

        /*
         * usuario_id não é enviado.
         * O backend obtém o proprietário
         * exclusivamente pelo token.
         */
        // Inicia a repetição sobre a coleção indicada.
        formData.append(
            // Fornece o texto literal utilizado nesta operação.
            "marca",
            // Compõe a operação com a expressão valor("marca").
            valor("marca")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicia a repetição sobre a coleção indicada.
        formData.append(
            // Fornece o texto literal utilizado nesta operação.
            "modelo",
            // Compõe a operação com a expressão valor("modelo").
            valor("modelo")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicia a repetição sobre a coleção indicada.
        formData.append(
            // Fornece o texto literal utilizado nesta operação.
            "versao",
            // Compõe a operação com a expressão valor("versao").
            valor("versao")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicia a repetição sobre a coleção indicada.
        formData.append(
            // Fornece o texto literal utilizado nesta operação.
            "ano_fabricacao",
            // Compõe a operação com a expressão valor("ano_fabricacao").
            valor("ano_fabricacao")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicia a repetição sobre a coleção indicada.
        formData.append(
            // Fornece o texto literal utilizado nesta operação.
            "ano_modelo",
            // Compõe a operação com a expressão valor("ano_modelo").
            valor("ano_modelo")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicia a repetição sobre a coleção indicada.
        formData.append(
            // Fornece o texto literal utilizado nesta operação.
            "combustivel",
            // Compõe a operação com a expressão valor("combustivel").
            valor("combustivel")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicia a repetição sobre a coleção indicada.
        formData.append(
            // Fornece o texto literal utilizado nesta operação.
            "cambio",
            // Compõe a operação com a expressão valor("cambio").
            valor("cambio")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicia a repetição sobre a coleção indicada.
        formData.append(
            // Fornece o texto literal utilizado nesta operação.
            "carroceria",
            // Compõe a operação com a expressão valor("carroceria").
            valor("carroceria")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicia a repetição sobre a coleção indicada.
        formData.append(
            // Fornece o texto literal utilizado nesta operação.
            "portas",
            // Compõe a operação com a expressão valor("portas").
            valor("portas")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicia a repetição sobre a coleção indicada.
        formData.append(
            // Fornece o texto literal utilizado nesta operação.
            "cor",
            // Compõe a operação com a expressão valor("cor").
            valor("cor")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicia a repetição sobre a coleção indicada.
        formData.append(
            // Fornece o texto literal utilizado nesta operação.
            "quilometragem",
            // Compõe a operação com a expressão soDigitos(.
            soDigitos(
                // Compõe a operação com a expressão valor("quilometragem").
                valor("quilometragem")
            // Compõe a operação com a expressão ) || "0".
            ) || "0"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicia a repetição sobre a coleção indicada.
        formData.append(
            // Fornece o texto literal utilizado nesta operação.
            "preco",
            // Compõe a operação com a expressão soDigitos(.
            soDigitos(
                // Compõe a operação com a expressão valor("preco").
                valor("preco")
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicia a repetição sobre a coleção indicada.
        formData.append(
            // Fornece o texto literal utilizado nesta operação.
            "descricao",
            // Compõe a operação com a expressão valor("descricao").
            valor("descricao")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
        if (fotoArquivo) {
            // Inicia a repetição sobre a coleção indicada.
            formData.append(
                // Fornece o texto literal utilizado nesta operação.
                "imagem",
                // Usa o valor de fotoArquivo na expressão em andamento.
                fotoArquivo,
                // Compõe a operação com a expressão fotoArquivo.name.
                fotoArquivo.name
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia o trecho cujas falhas serão tratadas no catch.
        try {
            // Define resposta com o valor ou expressão indicada.
            const resposta =
                // Inicia a requisição HTTP ao endereço informado.
                await fetch(
                    // Linha 1 do modelo. Compõe o conteúdo dinâmico com `/api/veiculos/${.
                    // Linha 2 do modelo. Compõe o conteúdo dinâmico com encodeURIComponent(.
                    // Linha 3 do modelo. Compõe o conteúdo dinâmico com veiculoId.
                    // Linha 4 do modelo. Compõe o conteúdo dinâmico com ).
                    // Linha 5 do modelo. Compõe o conteúdo dinâmico com }`,.
                    `/api/veiculos/${
                        encodeURIComponent(
                            veiculoId
                        )
                    }`,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    {
                        // Define o valor da propriedade method.
                        method: "PUT",

                        /*
                         * Não definir Content-Type.
                         * O navegador gera o multipart.
                         */
                        // Define o valor da propriedade headers.
                        headers:
                            // Compõe a operação com a expressão authHeaders(),.
                            authHeaders(),

                        // Define o valor da propriedade body.
                        body: formData
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Define dados com o valor ou expressão indicada.
            const dados =
                // Aguarda a conclusão da operação assíncrona indicada.
                await resposta
                    // Continua a expressão acessando json().
                    .json()
                    // Trata uma falha lançada pela operação anterior.
                    .catch(() => ({}));

            // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
            if (
                // Compõe a operação com a expressão resposta.status === 401.
                resposta.status === 401
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Compõe a operação com a expressão sessaoExpirada();.
                sessaoExpirada();
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            /*
             * 403 não encerra a sessão.
             * Apenas informa que o usuário
             * não é proprietário/admin.
             */
            // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
            if (
                // Compõe a operação com a expressão !resposta.ok.
                !resposta.ok
                // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                || dados.sucesso === false
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Lança o erro indicado para o tratamento de falhas.
                throw new Error(
                    // Compõe a operação com a expressão dados.mensagem.
                    dados.mensagem
                    // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                    || dados.erro
                    // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                    || "Erro ao atualizar o anúncio."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão salvo = true;.
            salvo = true;

            // Compõe a operação com a expressão toast(.
            toast(
                // Compõe a operação com a expressão dados.mensagem.
                dados.mensagem
                // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                || "Anúncio atualizado com sucesso!"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Agenda a função para depois do intervalo indicado em milissegundos.
            setTimeout(() => {
                // Atualiza a navegação do navegador para o destino indicado.
                window.location.href =
                    // Usa o valor de LISTA na expressão em andamento.
                    LISTA;
            // Compõe a operação com a expressão }, 1200);.
            }, 1200);
        // Trata uma falha lançada pela operação anterior.
        } catch (erroSalvar) {
            // Compõe a operação com a expressão console.error(.
            console.error(
                // Fornece o texto literal utilizado nesta operação.
                "Erro ao salvar:",
                // Usa o valor de erroSalvar na expressão em andamento.
                erroSalvar
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão toast(.
            toast(
                // Compõe a operação com a expressão erroSalvar.message.
                erroSalvar.message
                // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                || "Erro de conexão.",
                // Fornece o texto literal utilizado nesta operação.
                "erro"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão configurarBotao(.
            configurarBotao(
                // Usa o valor de false na expressão em andamento.
                false
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Executa a finalização após o sucesso ou a falha da operação.
        } finally {
            // Compõe a operação com a expressão salvando = false;.
            salvando = false;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ==========================================
    // INICIALIZAÇÃO
    // ==========================================

    // Registra a função que responderá ao evento informado.
    document.addEventListener(
        // Fornece o texto literal utilizado nesta operação.
        "DOMContentLoaded",
        // Define a função executada nesta operação.
        async () => {
            // Compõe a operação com a expressão me = lerUsuario();.
            me = lerUsuario();

            // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
            if (
                // Compõe a operação com a expressão !me.
                !me
                // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                || !token()
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Compõe a operação com a expressão limparSessao();.
                limparSessao();

                // Substitui os trechos de texto que correspondem ao padrão indicado.
                window.location.replace(
                    // Usa o valor de LOGIN na expressão em andamento.
                    LOGIN
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão veiculoId =.
            veiculoId =
                // Compõe a operação com a expressão new URLSearchParams(.
                new URLSearchParams(
                    // Atualiza a navegação do navegador para o destino indicado.
                    window.location.search
                // Compõe a operação com a expressão ).get("id");.
                ).get("id");

            // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
            if (!veiculoId) {
                // Compõe a operação com a expressão toast(.
                toast(
                    // Fornece o texto literal utilizado nesta operação.
                    "ID do veículo não encontrado!",
                    // Fornece o texto literal utilizado nesta operação.
                    "erro"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Agenda a função para depois do intervalo indicado em milissegundos.
                setTimeout(() => {
                    // Substitui os trechos de texto que correspondem ao padrão indicado.
                    window.location.replace(
                        // Usa o valor de LISTA na expressão em andamento.
                        LISTA
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Compõe a operação com a expressão }, 1500);.
                }, 1500);

                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão mascaras();.
            mascaras();
            // Compõe a operação com a expressão eventosFoto();.
            eventosFoto();

            // Aguarda a conclusão da operação assíncrona indicada.
            await carregarOpcoes();

            // Define carregado com o valor ou expressão indicada.
            const carregado =
                // Aguarda a conclusão da operação assíncrona indicada.
                await carregarVeiculo();

            // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
            if (!carregado) {
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão original =.
            original =
                // Compõe a operação com a expressão snapshot();.
                snapshot();

            // Compõe a operação com a expressão atualizarResumo();.
            atualizarResumo();
            // Compõe a operação com a expressão atualizarEstado();.
            atualizarEstado();

            // Compõe a operação com a expressão $("form-editar-anuncio").
            $("form-editar-anuncio")
                // Acessa as classes CSS que controlam o estado visual do elemento.
                ?.classList.remove(
                    // Fornece o texto literal utilizado nesta operação.
                    "carregando"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Define formulario com o valor ou expressão indicada.
            const formulario =
                // Compõe a operação com a expressão $("form-editar-anuncio");.
                $("form-editar-anuncio");

            // Inicia a repetição sobre a coleção indicada.
            formulario?.addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "input",
                // Define a função executada nesta operação.
                (evento) => {
                    // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
                    if (
                        // Compõe a operação com a expressão evento.target.closest(.
                        evento.target.closest(
                            // Fornece o texto literal utilizado nesta operação.
                            ".input-group.invalido"
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        )
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ) {
                        // Compõe a operação com a expressão erro(.
                        erro(
                            // Compõe a operação com a expressão evento.target.id,.
                            evento.target.id,
                            // Fornece o texto literal utilizado nesta operação.
                            ""
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }

                    // Compõe a operação com a expressão atualizarResumo();.
                    atualizarResumo();
                    // Compõe a operação com a expressão atualizarEstado();.
                    atualizarEstado();
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Inicia a repetição sobre a coleção indicada.
            formulario?.addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "change",
                // Define a função executada nesta operação.
                () => {
                    // Compõe a operação com a expressão atualizarResumo();.
                    atualizarResumo();
                    // Compõe a operação com a expressão atualizarEstado();.
                    atualizarEstado();
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Inicia a repetição sobre a coleção indicada.
            formulario?.addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "submit",
                // Define a função executada nesta operação.
                (evento) => {
                    // Impede a ação padrão do navegador para este evento.
                    evento.preventDefault();
                    // Compõe a operação com a expressão salvar();.
                    salvar();
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Registra a função que responderá ao evento informado.
            document.addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "keydown",
                // Define a função executada nesta operação.
                (evento) => {
                    // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
                    if (
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        (
                            // Compõe a operação com a expressão evento.ctrlKey.
                            evento.ctrlKey
                            // Usa a alternativa seguinte se o valor anterior for falso ou vazio.
                            || evento.metaKey
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        )
                        // Exige também que a expressão seguinte seja verdadeira.
                        && evento.key
                            // Continua a expressão acessando toLowerCase().
                            .toLowerCase()
                            // Compõe a operação com a expressão === "s".
                            === "s"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ) {
                        // Impede a ação padrão do navegador para este evento.
                        evento.preventDefault();

                        // Inicia a repetição sobre a coleção indicada.
                        formulario
                            // Seleciona este resultado quando a condição é verdadeira.
                            ?.requestSubmit();
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Registra a função que responderá ao evento informado.
            window.addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "beforeunload",
                // Define a função executada nesta operação.
                (evento) => {
                    // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
                    if (
                        // Compõe a operação com a expressão !salvo.
                        !salvo
                        // Exige também que a expressão seguinte seja verdadeira.
                        && sujo()
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ) {
                        // Impede a ação padrão do navegador para este evento.
                        evento.preventDefault();

                        // Compõe a operação com a expressão evento.returnValue =.
                        evento.returnValue =
                            // Fornece o texto literal utilizado nesta operação.
                            "";
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define sair com o valor ou expressão indicada.
            const sair =
                // Define a função executada nesta operação.
                (evento) => {
                    // Verifica a condição indicada antes de executar o bloco ou a instrução seguinte.
                    if (
                        // Compõe a operação com a expressão sujo().
                        sujo()
                        // Exige também que a expressão seguinte seja verdadeira.
                        && !window.confirm(
                            // Fornece o texto literal utilizado nesta operação.
                            "Você tem alterações não salvas. Deseja sair mesmo assim?"
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        )
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ) {
                        // Impede a ação padrão do navegador para este evento.
                        evento.preventDefault();
                    // Executa o ramo alternativo da condição anterior.
                    } else {
                        // Compõe a operação com a expressão salvo = true;.
                        salvo = true;
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                };

            // Compõe a operação com a expressão $("btnCancelar").
            $("btnCancelar")
                // Registra a função que responderá ao evento informado.
                ?.addEventListener(
                    // Fornece o texto literal utilizado nesta operação.
                    "click",
                    // Usa o valor de sair na expressão em andamento.
                    sair
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Compõe a operação com a expressão $("linkVoltar").
            $("linkVoltar")
                // Registra a função que responderá ao evento informado.
                ?.addEventListener(
                    // Fornece o texto literal utilizado nesta operação.
                    "click",
                    // Usa o valor de sair na expressão em andamento.
                    sair
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha e executa imediatamente a função que contém o código da página.
})();