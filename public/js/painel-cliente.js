// Ativa o modo estrito do JavaScript.
"use strict";

/* ==========================================================================
   MOTORFLEX — PAINEL DO CLIENTE
   ========================================================================== */

// Inicia a função que isola as variáveis e funções deste painel.
(() => {
    // Define LOGIN com o valor ou expressão indicada.
    const LOGIN = "/pages/login.html";

    // Define PAINEIS com o valor ou expressão indicada.
    const PAINEIS = {
        // Define a propriedade admin com o valor indicado.
        admin: "/pages/painel-admin.html",
        // Define a propriedade empresa com o valor indicado.
        empresa: "/pages/painel-empresa.html"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };

    // Define API_FAVORITOS com o valor ou expressão indicada.
    const API_FAVORITOS = null;

    // Define $ com o valor ou expressão indicada.
    const $ = (id) => document.getElementById(id);

    // Define esc com o valor ou expressão indicada.
    const esc = (valor) => String(valor ?? "").replace(
        // Compõe a operação com a expressão /[&<>'"]/g,.
        /[&<>'"]/g,
        // Define a função executada nesta operação.
        (caractere) => ({
            // Fornece o texto literal usado nesta operação.
            "&": "&amp;",
            // Fornece o texto literal usado nesta operação.
            "<": "&lt;",
            // Fornece o texto literal usado nesta operação.
            ">": "&gt;",
            // Fornece o texto literal usado nesta operação.
            "'": "&#39;",
            // Fornece o texto literal usado nesta operação.
            '"': "&quot;"
        // Compõe a operação com a expressão })[caractere].
        })[caractere]
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // ==========================================================
    // SESSÃO
    // ==========================================================

    // Procura os dados da conta e retorna também o armazenamento e a chave usados.
    function lerSessao() {
        // Percorre os itens indicados nesta repetição.
        for (const storage of [localStorage, sessionStorage]) {
            // Percorre os itens indicados nesta repetição.
            for (const chave of ["usuario", "usuario_logado"]) {
                // Define bruto com o valor ou expressão indicada.
                const bruto = storage.getItem(chave);

                // Verifica a condição antes de executar a ação ou o bloco indicado.
                if (!bruto) continue;

                // Inicia a operação cujas falhas serão tratadas no catch.
                try {
                    // Define dados com o valor ou expressão indicada.
                    const dados = JSON.parse(bruto);

                    // Verifica a condição antes de executar a ação ou o bloco indicado.
                    if (dados && typeof dados === "object") {
                        // Retorna o resultado indicado e encerra esta execução da função.
                        return { dados, storage, chave };
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Trata a falha ocorrida durante a operação anterior.
                } catch {
                    // Tenta a próxima chave.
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

    // Define sessao com o valor ou expressão indicada.
    const sessao = lerSessao();

    // Verifica a condição antes de executar a ação ou o bloco indicado.
    if (!sessao) {
        // Abre o destino substituindo a entrada atual no histórico.
        window.location.replace(LOGIN);
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define usuario com o valor ou expressão indicada.
    const usuario = sessao.dados;
    // Define uid com o valor ou expressão indicada.
    const uid = usuario.id ?? usuario._id;
    // Define tipo com o valor ou expressão indicada.
    const tipo = String(
        // Compõe a operação com a expressão usuario.tipo || "individual".
        usuario.tipo || "individual"
    // Compõe a operação com a expressão ).toLowerCase();.
    ).toLowerCase();

    // Verifica a condição antes de executar a ação ou o bloco indicado.
    if (PAINEIS[tipo]) {
        // Abre o destino substituindo a entrada atual no histórico.
        window.location.replace(PAINEIS[tipo]);
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Obtém o token salvo no armazenamento local ou de sessão.
    function obterToken() {
        // Retorna o resultado indicado e encerra esta execução da função.
        return localStorage.getItem("token")
            // Lê o valor salvo na chave indicada do armazenamento.
            || sessionStorage.getItem("token");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Monta o cabeçalho de autenticação quando há um token disponível.
    function authHeaders() {
        // Define token com o valor ou expressão indicada.
        const token = obterToken();

        // Retorna o resultado indicado e encerra esta execução da função.
        return token
            // Seleciona este resultado quando a condição é verdadeira.
            ? { Authorization: `Bearer ${token}` }
            // Seleciona o resultado alternativo da condição.
            : {};
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Atualiza os dados da conta na mesma chave e armazenamento da sessão encontrada.
    function salvarSessao() {
        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Grava os dados na chave indicada do armazenamento.
            sessao.storage.setItem(
                // Compõe a operação com a expressão sessao.chave,.
                sessao.chave,
                // Converte os dados da conta para o texto JSON salvo na sessão.
                JSON.stringify(usuario)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Trata a falha ocorrida durante a operação anterior.
        } catch {
            // Armazenamento cheio ou indisponível.
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Remove os dados de autenticação dos dois armazenamentos e abre o login.
    function encerrarSessao() {
        // Executa a função indicada para cada item da coleção.
        ["usuario", "usuario_logado", "token"].forEach((chave) => {
            // Remove a chave indicada do armazenamento.
            localStorage.removeItem(chave);
            // Remove a chave indicada do armazenamento.
            sessionStorage.removeItem(chave);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Abre o destino substituindo a entrada atual no histórico.
        window.location.replace(LOGIN);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco indicado.
    if (!obterToken()) {
        // Executa encerrarSessao para atualizar esta etapa do painel.
        encerrarSessao();
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Consulta a API com autenticação e trata respostas de erro e sessão expirada.
    async function get(url) {
        // Define resposta com o valor ou expressão indicada.
        const resposta = await fetch(url, {
            // Define a propriedade method com o valor indicado.
            method: "GET",
            // Define a propriedade headers com o valor indicado.
            headers: {
                // Define a propriedade Accept com o valor indicado.
                Accept: "application/json",
                // Continua a expressão com o método ou propriedade indicado.
                ...authHeaders()
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Define dados com o valor ou expressão indicada.
        const dados = await resposta
            // Continua a expressão com o método ou propriedade indicado.
            .json()
            // Trata a falha ocorrida durante a operação anterior.
            .catch(() => ({}));

        /*
         * Somente 401 representa sessão inválida.
         * Um erro 403 será exibido sem desconectar a conta.
         */
        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (resposta.status === 401) {
            // Executa encerrarSessao para atualizar esta etapa do painel.
            encerrarSessao();

            // Lança o erro indicado para o tratamento de falhas.
            throw new Error(
                // Fornece o texto literal usado nesta operação.
                "Sua sessão expirou. Entre novamente."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (!resposta.ok || dados.sucesso === false) {
            // Lança o erro indicado para o tratamento de falhas.
            throw new Error(
                // Compõe a operação com a expressão dados.mensagem.
                dados.mensagem
                // Compõe a operação com a expressão || `Erro HTTP ${resposta.status}`.
                || `Erro HTTP ${resposta.status}`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna o resultado indicado e encerra esta execução da função.
        return dados;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ==========================================================
    // AVISOS
    // ==========================================================

    // Exibe um aviso temporário com animações de entrada e saída.
    function toast(mensagem, tipoMensagem = "ok") {
        // Define area com o valor ou expressão indicada.
        const area = $("toastArea");

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (!area) {
            // Compõe a operação com a expressão console.log(mensagem);.
            console.log(mensagem);
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define elemento com o valor ou expressão indicada.
        const elemento = document.createElement("div");

        // Linha 1 do modelo. Compõe o conteúdo dinâmico com elemento.className = `toast ${.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com tipoMensagem === "erro" ? "erro" : "".
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com }`;.
        elemento.className = `toast ${
            tipoMensagem === "erro" ? "erro" : ""
        }`;

        // Consulta ou atualiza o texto exibido pelo elemento.
        elemento.textContent = mensagem;
        // Compõe a operação com a expressão area.appendChild(elemento);.
        area.appendChild(elemento);

        // Agenda a atualização visual para o próximo quadro do navegador.
        requestAnimationFrame(() => {
            // Adiciona a classe CSS para ativar o estado visual indicado.
            elemento.classList.add("on");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Agenda a execução da função após o intervalo em milissegundos.
        setTimeout(() => {
            // Remove a classe CSS associada ao estado visual indicado.
            elemento.classList.remove("on");

            // Agenda a execução da função após o intervalo em milissegundos.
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
    // MODAIS
    // ==========================================================

    // Define modais com o valor ou expressão indicada.
    const modais = [
        // Fornece o texto literal usado nesta operação.
        "modalSairContainer",
        // Fornece o texto literal usado nesta operação.
        "modalRemoverFoto",
        // Fornece o texto literal usado nesta operação.
        "modalRecorte"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ];

    // Exibe o modal indicado e ativa o bloqueio de rolagem.
    function abrirModal(id) {
        // Define modal com o valor ou expressão indicada.
        const modal = $(id);

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (!modal) return;

        // Adiciona a classe CSS para ativar o estado visual indicado.
        modal.classList.add("mostrar-modal");
        // Adiciona a classe CSS para ativar o estado visual indicado.
        document.body.classList.add("travado");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Fecha o modal e libera a rolagem quando todos os modais estão fechados.
    function fecharModal(id) {
        // Define modal com o valor ou expressão indicada.
        const modal = $(id);

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (!modal) return;

        // Remove a classe CSS associada ao estado visual indicado.
        modal.classList.remove("mostrar-modal");

        // Define existeModalAberto com o valor ou expressão indicada.
        const existeModalAberto = modais.some((modalId) => {
            // Retorna o resultado indicado e encerra esta execução da função.
            return $(modalId)?.classList.contains(
                // Fornece o texto literal usado nesta operação.
                "mostrar-modal"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (!existeModalAberto) {
            // Remove a classe CSS associada ao estado visual indicado.
            document.body.classList.remove("travado");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Executa a função indicada para cada item da coleção.
    modais.forEach((id) => {
        // Define modal com o valor ou expressão indicada.
        const modal = $(id);

        // Registra a função que responderá ao evento indicado.
        modal?.addEventListener("click", (evento) => {
            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if (
                // Compõe a operação com a expressão evento.target.id === id.
                evento.target.id === id
                // Compõe a operação com a expressão && id !== "modalRecorte".
                && id !== "modalRecorte"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Compõe a operação com a expressão fecharModal(id);.
                fecharModal(id);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Registra a função que responderá ao evento indicado.
    document.addEventListener("keydown", (evento) => {
        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (evento.key !== "Escape") return;

        // Executa a função indicada para cada item da coleção.
        modais.forEach((id) => {
            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if (
                // Compõe a operação com a expressão !$(id)?.classList.contains(.
                !$(id)?.classList.contains(
                    // Fornece o texto literal usado nesta operação.
                    "mostrar-modal"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if (id === "modalRecorte") {
                // Executa cancelarRecorte para atualizar esta etapa do painel.
                cancelarRecorte();
            // Executa o caminho alternativo da condição anterior.
            } else {
                // Compõe a operação com a expressão fecharModal(id);.
                fecharModal(id);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Executa fecharMenu para atualizar esta etapa do painel.
        fecharMenu();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // ==========================================================
    // FOTO E AVATAR
    // ==========================================================

    // Normaliza o caminho da foto acrescentando o diretório de uploads quando necessário.
    function imgSrc(caminho) {
        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (
            // Compõe a operação com a expressão typeof caminho !== "string".
            typeof caminho !== "string"
            // Compõe a operação com a expressão || !caminho.
            || !caminho
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return "";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (/^(\/|https?:|blob:|data:)/.test(caminho)) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return caminho;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna o resultado indicado e encerra esta execução da função.
        return `/uploads/${caminho}`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Monta o endereço do avatar gerado a partir do nome da conta.
    function avatarPadrao(nome) {
        // Linha 1 do modelo. Compõe o conteúdo dinâmico com return `https://ui-avatars.com/api/?name=${.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com encodeURIComponent(nome || "Cliente").
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com }&background=181824&color=ff1e27&size=150`;.
        return `https://ui-avatars.com/api/?name=${
            encodeURIComponent(nome || "Cliente")
        }&background=181824&color=ff1e27&size=150`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Atualiza as fotos do perfil e do cabeçalho e a opção de remoção.
    function definirFoto(url) {
        // Define src com o valor ou expressão indicada.
        const src =
            // Compõe a operação com a expressão imgSrc(url).
            imgSrc(url)
            // Compõe a operação com a expressão || avatarPadrao(usuario.nome);.
            || avatarPadrao(usuario.nome);

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if ($("imgPerfil")) {
            // Define o endereço da imagem que será carregada.
            $("imgPerfil").src = src;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if ($("miniAvatar")) {
            // Define o endereço da imagem que será carregada.
            $("miniAvatar").src = src;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if ($("btnRemoverFoto")) {
            // Compõe a operação com a expressão $("btnRemoverFoto").style.display =.
            $("btnRemoverFoto").style.display =
                // Compõe a operação com a expressão url ? "grid" : "none";.
                url ? "grid" : "none";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Executa a função indicada para cada item da coleção.
    ["imgPerfil", "miniAvatar"].forEach((id) => {
        // Registra a função que responderá ao evento indicado.
        $(id)?.addEventListener("error", (evento) => {
            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if (
                // Define o endereço da imagem que será carregada.
                !evento.target.src.includes(
                    // Fornece o texto literal usado nesta operação.
                    "ui-avatars.com"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Define o endereço da imagem que será carregada.
                evento.target.src =
                    // Compõe a operação com a expressão avatarPadrao(usuario.nome);.
                    avatarPadrao(usuario.nome);

                // Verifica a condição antes de executar a ação ou o bloco indicado.
                if (
                    // Compõe a operação com a expressão id === "imgPerfil".
                    id === "imgPerfil"
                    // Compõe a operação com a expressão && $("btnRemoverFoto").
                    && $("btnRemoverFoto")
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Compõe a operação com a expressão $("btnRemoverFoto").style.display =.
                    $("btnRemoverFoto").style.display =
                        // Fornece o texto literal usado nesta operação.
                        "none";
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // ==========================================================
    // CABEÇALHO E PERFIL
    // ==========================================================

    // Preenche o nome, a saudação, a foto e as informações de cadastro.
    function preencherPerfil() {
        // Define nome com o valor ou expressão indicada.
        const nome = String(
            // Compõe a operação com a expressão usuario.nome || "Cliente".
            usuario.nome || "Cliente"
        // Compõe a operação com a expressão ).trim();.
        ).trim();

        // Define sobrenome com o valor ou expressão indicada.
        const sobrenome = String(
            // Compõe a operação com a expressão usuario.sobrenome || "".
            usuario.sobrenome || ""
        // Compõe a operação com a expressão ).trim();.
        ).trim();

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if ($("nomeUsuario")) {
            // Consulta ou atualiza o texto exibido pelo elemento.
            $("nomeUsuario").textContent =
                // Compõe a operação com a expressão `${nome} ${sobrenome}`.trim();.
                `${nome} ${sobrenome}`.trim();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if ($("miniNome")) {
            // Consulta ou atualiza o texto exibido pelo elemento.
            $("miniNome").textContent =
                // Compõe a operação com a expressão nome.split(/\s+/)[0];.
                nome.split(/\s+/)[0];
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define hora com o valor ou expressão indicada.
        const hora = new Date().getHours();

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if ($("saudacao")) {
            // Consulta ou atualiza o texto exibido pelo elemento.
            $("saudacao").textContent =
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
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define criadoEm com o valor ou expressão indicada.
        const criadoEm = new Date(
            // Compõe a operação com a expressão usuario.criado_em.
            usuario.criado_em
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (
            // Compõe a operação com a expressão usuario.criado_em.
            usuario.criado_em
            // Compõe a operação com a expressão && !Number.isNaN(criadoEm.getTime()).
            && !Number.isNaN(criadoEm.getTime())
            // Compõe a operação com a expressão && $("tagDesde").
            && $("tagDesde")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Consulta ou atualiza o texto exibido pelo elemento.
            $("tagDesde").textContent =
                // Compõe a operação com a expressão `Membro desde ${criadoEm.getFullYear()}`;.
                `Membro desde ${criadoEm.getFullYear()}`;

            // Consulta ou atualiza a visibilidade do elemento.
            $("tagDesde").hidden = false;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão definirFoto(.
        definirFoto(
            // Compõe a operação com a expressão usuario.fotoUrl.
            usuario.fotoUrl
            // Compõe a operação com a expressão || usuario.foto_perfil.
            || usuario.foto_perfil
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Executa montarChecklist para atualizar esta etapa do painel.
        montarChecklist();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ==========================================================
    // MENU E LOGOUT
    // ==========================================================

    // Define btnConfig com o valor ou expressão indicada.
    const btnConfig = $("btnConfig");
    // Define menuConfig com o valor ou expressão indicada.
    const menuConfig = $("menuConfig");

    // Oculta o menu da conta e atualiza seu estado de acessibilidade.
    function fecharMenu() {
        // Remove a classe CSS associada ao estado visual indicado.
        menuConfig?.classList.remove("mostrar");

        // Atualiza o atributo indicado no elemento.
        btnConfig?.setAttribute(
            // Fornece o texto literal usado nesta operação.
            "aria-expanded",
            // Fornece o texto literal usado nesta operação.
            "false"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Registra a função que responderá ao evento indicado.
    btnConfig?.addEventListener("click", (evento) => {
        // Impede que o evento alcance os elementos ancestrais.
        evento.stopPropagation();

        // Define aberto com o valor ou expressão indicada.
        const aberto =
            // Compõe a operação com a expressão menuConfig?.classList.toggle("mostrar");.
            menuConfig?.classList.toggle("mostrar");

        // Atualiza o atributo indicado no elemento.
        btnConfig.setAttribute(
            // Fornece o texto literal usado nesta operação.
            "aria-expanded",
            // Compõe a operação com a expressão String(Boolean(aberto)).
            String(Boolean(aberto))
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Registra a função que responderá ao evento indicado.
    document.addEventListener("click", (evento) => {
        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (
            // Usa o valor de menuConfig na expressão em andamento.
            menuConfig
            // Compõe a operação com a expressão && btnConfig.
            && btnConfig
            // Compõe a operação com a expressão && !menuConfig.contains(evento.target).
            && !menuConfig.contains(evento.target)
            // Compõe a operação com a expressão && !btnConfig.contains(evento.target).
            && !btnConfig.contains(evento.target)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Executa fecharMenu para atualizar esta etapa do painel.
            fecharMenu();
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
            // Executa fecharMenu para atualizar esta etapa do painel.
            fecharMenu();
            // Compõe a operação com a expressão abrirModal("modalSairContainer");.
            abrirModal("modalSairContainer");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    $("btnCancelarSair")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        () => {
            // Compõe a operação com a expressão fecharModal("modalSairContainer");.
            fecharModal("modalSairContainer");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    $("btnSair")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Usa o valor de encerrarSessao na expressão em andamento.
        encerrarSessao
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // ==========================================================
    // FOTO: RECORTE E ENVIO
    // ==========================================================

    // Define inputFoto com o valor ou expressão indicada.
    const inputFoto = $("inputFotoPerfil");
    // Inicializa cropper com o valor ou expressão indicada.
    let cropper = null;

    // Fecha o recorte, destrói o editor e limpa o arquivo selecionado.
    function cancelarRecorte() {
        // Compõe a operação com a expressão fecharModal("modalRecorte");.
        fecharModal("modalRecorte");

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (cropper) {
            // Libera o editor de recorte e seus recursos.
            cropper.destroy();
            // Compõe a operação com a expressão cropper = null;.
            cropper = null;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (inputFoto) {
            // Compõe a operação com a expressão inputFoto.value = "";.
            inputFoto.value = "";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Registra a função que responderá ao evento indicado.
    inputFoto?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "change",
        // Define a função executada nesta operação.
        (evento) => {
            // Define arquivo com o valor ou expressão indicada.
            const arquivo =
                // Compõe a operação com a expressão evento.target.files?.[0];.
                evento.target.files?.[0];

            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if (!arquivo) return;

            // Define tiposPermitidos com o valor ou expressão indicada.
            const tiposPermitidos = [
                // Fornece o texto literal usado nesta operação.
                "image/jpeg",
                // Fornece o texto literal usado nesta operação.
                "image/png",
                // Fornece o texto literal usado nesta operação.
                "image/webp"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ];

            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if (
                // Compõe a operação com a expressão !tiposPermitidos.includes(.
                !tiposPermitidos.includes(
                    // Compõe a operação com a expressão arquivo.type.
                    arquivo.type
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Compõe a operação com a expressão toast(.
                toast(
                    // Fornece o texto literal usado nesta operação.
                    "Selecione uma imagem JPEG, PNG ou WEBP.",
                    // Fornece o texto literal usado nesta operação.
                    "erro"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Compõe a operação com a expressão inputFoto.value = "";.
                inputFoto.value = "";
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if (arquivo.size > 5 * 1024 * 1024) {
                // Compõe a operação com a expressão toast(.
                toast(
                    // Fornece o texto literal usado nesta operação.
                    "A foto deve ter no máximo 5 MB.",
                    // Fornece o texto literal usado nesta operação.
                    "erro"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Compõe a operação com a expressão inputFoto.value = "";.
                inputFoto.value = "";
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if (typeof Cropper === "undefined") {
                // Compõe a operação com a expressão toast(.
                toast(
                    // Fornece o texto literal usado nesta operação.
                    "O editor de imagem não carregou. Recarregue a página.",
                    // Fornece o texto literal usado nesta operação.
                    "erro"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Compõe a operação com a expressão inputFoto.value = "";.
                inputFoto.value = "";
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define leitor com o valor ou expressão indicada.
            const leitor = new FileReader();

            // Define a função executada nesta operação.
            leitor.onload = (eventoLeitura) => {
                // Define imagem com o valor ou expressão indicada.
                const imagem =
                    // Compõe a operação com a expressão $("imagemParaCortar");.
                    $("imagemParaCortar");

                // Verifica a condição antes de executar a ação ou o bloco indicado.
                if (!imagem) return;

                // Define o endereço da imagem que será carregada.
                imagem.src =
                    // Compõe a operação com a expressão eventoLeitura.target.result;.
                    eventoLeitura.target.result;

                // Compõe a operação com a expressão abrirModal("modalRecorte");.
                abrirModal("modalRecorte");

                // Verifica a condição antes de executar a ação ou o bloco indicado.
                if (cropper) {
                    // Libera o editor de recorte e seus recursos.
                    cropper.destroy();
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Compõe a operação com a expressão cropper = new Cropper(imagem, {.
                cropper = new Cropper(imagem, {
                    // Define a propriedade aspectRatio com o valor indicado.
                    aspectRatio: 1,
                    // Define a propriedade viewMode com o valor indicado.
                    viewMode: 1,
                    // Define a propriedade dragMode com o valor indicado.
                    dragMode: "move",
                    // Define a propriedade autoCropArea com o valor indicado.
                    autoCropArea: 0.8,
                    // Define a propriedade restore com o valor indicado.
                    restore: false,
                    // Define a propriedade guides com o valor indicado.
                    guides: true,
                    // Define a propriedade center com o valor indicado.
                    center: true,
                    // Define a propriedade highlight com o valor indicado.
                    highlight: false,
                    // Define a propriedade cropBoxMovable com o valor indicado.
                    cropBoxMovable: true,
                    // Define a propriedade cropBoxResizable com o valor indicado.
                    cropBoxResizable: true,
                    // Define a propriedade toggleDragModeOnDblclick com o valor indicado.
                    toggleDragModeOnDblclick: false,
                    // Define a propriedade minCropBoxWidth com o valor indicado.
                    minCropBoxWidth: 120,
                    // Define a propriedade minCropBoxHeight com o valor indicado.
                    minCropBoxHeight: 120
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            };

            // Define a função executada nesta operação.
            leitor.onerror = () => {
                // Compõe a operação com a expressão toast(.
                toast(
                    // Fornece o texto literal usado nesta operação.
                    "Não foi possível ler a imagem.",
                    // Fornece o texto literal usado nesta operação.
                    "erro"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Compõe a operação com a expressão inputFoto.value = "";.
                inputFoto.value = "";
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            };

            // Lê o arquivo selecionado como um endereço de imagem para o editor.
            leitor.readAsDataURL(arquivo);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    $("btnCancelarRecorte")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Usa o valor de cancelarRecorte na expressão em andamento.
        cancelarRecorte
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    $("btnConfirmarRecorte")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        () => {
            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if (!cropper) return;

            // Define botao com o valor ou expressão indicada.
            const botao =
                // Compõe a operação com a expressão $("btnConfirmarRecorte");.
                $("btnConfirmarRecorte");

            // Define textoOriginal com o valor ou expressão indicada.
            const textoOriginal =
                // Consulta ou atualiza o texto exibido pelo elemento.
                botao.textContent;

            // Define se o controle pode receber interação.
            botao.disabled = true;
            // Consulta ou atualiza o texto exibido pelo elemento.
            botao.textContent = "Salvando...";

            // Gera um canvas com a área recortada e as dimensões indicadas.
            cropper.getCroppedCanvas({
                // Define a propriedade width com o valor indicado.
                width: 400,
                // Define a propriedade height com o valor indicado.
                height: 400
            // Converte a imagem do canvas em dados binários para envio.
            }).toBlob(async (blob) => {
                // Verifica a condição antes de executar a ação ou o bloco indicado.
                if (!blob) {
                    // Compõe a operação com a expressão toast(.
                    toast(
                        // Fornece o texto literal usado nesta operação.
                        "Não foi possível processar a imagem.",
                        // Fornece o texto literal usado nesta operação.
                        "erro"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                    // Define se o controle pode receber interação.
                    botao.disabled = false;
                    // Consulta ou atualiza o texto exibido pelo elemento.
                    botao.textContent = textoOriginal;
                    // Encerra esta execução da função sem retornar um valor.
                    return;
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Compõe a operação com a expressão fecharModal("modalRecorte");.
                fecharModal("modalRecorte");

                // Define arquivo com o valor ou expressão indicada.
                const arquivo = new File(
                    // Compõe a operação com a expressão [blob],.
                    [blob],
                    // Fornece o texto literal usado nesta operação.
                    "foto-perfil.png",
                    // Compõe a operação com a expressão { type: "image/png" }.
                    { type: "image/png" }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Define previa com o valor ou expressão indicada.
                const previa =
                    // Cria um endereço temporário para mostrar a prévia da foto.
                    URL.createObjectURL(arquivo);

                // Define fotoAnterior com o valor ou expressão indicada.
                const fotoAnterior =
                    // Compõe a operação com a expressão usuario.fotoUrl.
                    usuario.fotoUrl
                    // Compõe a operação com a expressão || usuario.foto_perfil.
                    || usuario.foto_perfil
                    // Compõe a operação com a expressão || "";.
                    || "";

                // Compõe a operação com a expressão definirFoto(previa);.
                definirFoto(previa);

                // Define formData com o valor ou expressão indicada.
                const formData = new FormData();

                /*
                 * O ID não é enviado.
                 * O servidor identifica o usuário
                 * através do token.
                 */
                // Acrescenta a foto ao formulário multipart enviado à API.
                formData.append(
                    // Fornece o texto literal usado nesta operação.
                    "fotoPerfil",
                    // Usa o valor de arquivo na expressão em andamento.
                    arquivo
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Inicia a operação cujas falhas serão tratadas no catch.
                try {
                    // Define resposta com o valor ou expressão indicada.
                    const resposta = await fetch(
                        // Fornece o texto literal usado nesta operação.
                        "/api/usuarios/upload-foto",
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        {
                            // Define a propriedade method com o valor indicado.
                            method: "POST",

                            /*
                             * Não definir Content-Type.
                             * O navegador configura o
                             * multipart/form-data.
                             */
                            // Define a propriedade headers com o valor indicado.
                            headers: authHeaders(),
                            // Define a propriedade body com o valor indicado.
                            body: formData
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        }
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                    // Define dados com o valor ou expressão indicada.
                    const dados = await resposta
                        // Continua a expressão com o método ou propriedade indicado.
                        .json()
                        // Trata a falha ocorrida durante a operação anterior.
                        .catch(() => ({}));

                    /*
                     * Somente 401 encerra a sessão.
                     */
                    // Verifica a condição antes de executar a ação ou o bloco indicado.
                    if (resposta.status === 401) {
                        // Executa encerrarSessao para atualizar esta etapa do painel.
                        encerrarSessao();

                        // Lança o erro indicado para o tratamento de falhas.
                        throw new Error(
                            // Fornece o texto literal usado nesta operação.
                            "Sua sessão expirou. Entre novamente."
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }

                    // Verifica a condição antes de executar a ação ou o bloco indicado.
                    if (
                        // Compõe a operação com a expressão !resposta.ok.
                        !resposta.ok
                        // Compõe a operação com a expressão || dados.sucesso === false.
                        || dados.sucesso === false
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ) {
                        // Lança o erro indicado para o tratamento de falhas.
                        throw new Error(
                            // Compõe a operação com a expressão dados.mensagem.
                            dados.mensagem
                            // Compõe a operação com a expressão || dados.erro.
                            || dados.erro
                            // Compõe a operação com a expressão || `Erro ${resposta.status} ao salvar a imagem.`.
                            || `Erro ${resposta.status} ao salvar a imagem.`
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }

                    // Define novaFoto com o valor ou expressão indicada.
                    const novaFoto =
                        // Compõe a operação com a expressão dados.fotoUrl.
                        dados.fotoUrl
                        // Compõe a operação com a expressão || dados.foto_perfil.
                        || dados.foto_perfil
                        // Compõe a operação com a expressão || dados.url;.
                        || dados.url;

                    // Verifica a condição antes de executar a ação ou o bloco indicado.
                    if (!novaFoto) {
                        // Lança o erro indicado para o tratamento de falhas.
                        throw new Error(
                            // Fornece o texto literal usado nesta operação.
                            "O servidor não retornou o endereço da foto."
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }

                    // Compõe a operação com a expressão usuario.fotoUrl = novaFoto;.
                    usuario.fotoUrl = novaFoto;
                    // Compõe a operação com a expressão usuario.foto_perfil = novaFoto;.
                    usuario.foto_perfil = novaFoto;

                    // Executa salvarSessao para atualizar esta etapa do painel.
                    salvarSessao();
                    // Compõe a operação com a expressão definirFoto(novaFoto);.
                    definirFoto(novaFoto);
                    // Executa montarChecklist para atualizar esta etapa do painel.
                    montarChecklist();

                    // Compõe a operação com a expressão toast(.
                    toast(
                        // Fornece o texto literal usado nesta operação.
                        "✨ Foto de perfil atualizada!"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Trata a falha ocorrida durante a operação anterior.
                } catch (erro) {
                    // Registra os detalhes da falha no console.
                    console.error(
                        // Fornece o texto literal usado nesta operação.
                        "Falha no upload:",
                        // Usa o valor de erro na expressão em andamento.
                        erro
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                    // Compõe a operação com a expressão definirFoto(fotoAnterior);.
                    definirFoto(fotoAnterior);

                    // Compõe a operação com a expressão toast(.
                    toast(
                        // Compõe a operação com a expressão erro.message.
                        erro.message
                        // Compõe a operação com a expressão || "Não foi possível salvar a nova foto.",.
                        || "Não foi possível salvar a nova foto.",
                        // Fornece o texto literal usado nesta operação.
                        "erro"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Executa a finalização após sucesso ou falha.
                } finally {
                    // Libera os recursos do endereço temporário usado na prévia.
                    URL.revokeObjectURL(previa);

                    // Verifica a condição antes de executar a ação ou o bloco indicado.
                    if (cropper) {
                        // Libera o editor de recorte e seus recursos.
                        cropper.destroy();
                        // Compõe a operação com a expressão cropper = null;.
                        cropper = null;
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }

                    // Compõe a operação com a expressão inputFoto.value = "";.
                    inputFoto.value = "";
                    // Define se o controle pode receber interação.
                    botao.disabled = false;
                    // Consulta ou atualiza o texto exibido pelo elemento.
                    botao.textContent =
                        // Usa o valor de textoOriginal na expressão em andamento.
                        textoOriginal;
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Compõe a operação com a expressão }, "image/png");.
            }, "image/png");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // ==========================================================
    // FOTO: REMOVER
    // ==========================================================

    // Registra a função que responderá ao evento indicado.
    $("btnRemoverFoto")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        () => {
            // Compõe a operação com a expressão abrirModal("modalRemoverFoto");.
            abrirModal("modalRemoverFoto");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    $("btnNaoRemover")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        () => {
            // Compõe a operação com a expressão fecharModal("modalRemoverFoto");.
            fecharModal("modalRemoverFoto");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    $("btnSimRemover")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        async () => {
            // Define botao com o valor ou expressão indicada.
            const botao =
                // Compõe a operação com a expressão $("btnSimRemover");.
                $("btnSimRemover");

            // Define se o controle pode receber interação.
            botao.disabled = true;

            // Inicia a operação cujas falhas serão tratadas no catch.
            try {
                // Define resposta com o valor ou expressão indicada.
                const resposta = await fetch(
                    // Fornece o texto literal usado nesta operação.
                    "/api/usuarios/remover-foto",
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    {
                        // Define a propriedade method com o valor indicado.
                        method: "DELETE",
                        // Define a propriedade headers com o valor indicado.
                        headers: authHeaders()
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Define dados com o valor ou expressão indicada.
                const dados = await resposta
                    // Continua a expressão com o método ou propriedade indicado.
                    .json()
                    // Trata a falha ocorrida durante a operação anterior.
                    .catch(() => ({}));

                /*
                 * Somente 401 encerra a sessão.
                 * Um 403 exibirá o erro sem sair da conta.
                 */
                // Verifica a condição antes de executar a ação ou o bloco indicado.
                if (resposta.status === 401) {
                    // Executa encerrarSessao para atualizar esta etapa do painel.
                    encerrarSessao();

                    // Lança o erro indicado para o tratamento de falhas.
                    throw new Error(
                        // Fornece o texto literal usado nesta operação.
                        "Sua sessão expirou. Entre novamente."
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Verifica a condição antes de executar a ação ou o bloco indicado.
                if (
                    // Compõe a operação com a expressão !resposta.ok.
                    !resposta.ok
                    // Compõe a operação com a expressão || dados.sucesso === false.
                    || dados.sucesso === false
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Lança o erro indicado para o tratamento de falhas.
                    throw new Error(
                        // Compõe a operação com a expressão dados.mensagem.
                        dados.mensagem
                        // Compõe a operação com a expressão || dados.erro.
                        || dados.erro
                        // Compõe a operação com a expressão || `Não foi possível remover a foto. Erro ${resposta.status}.`.
                        || `Não foi possível remover a foto. Erro ${resposta.status}.`
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Compõe a operação com a expressão usuario.fotoUrl = null;.
                usuario.fotoUrl = null;
                // Compõe a operação com a expressão usuario.foto_perfil = null;.
                usuario.foto_perfil = null;

                // Executa salvarSessao para atualizar esta etapa do painel.
                salvarSessao();
                // Compõe a operação com a expressão definirFoto(null);.
                definirFoto(null);
                // Executa montarChecklist para atualizar esta etapa do painel.
                montarChecklist();

                // Compõe a operação com a expressão toast(.
                toast(
                    // Fornece o texto literal usado nesta operação.
                    "🗑️ Foto de perfil removida."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Trata a falha ocorrida durante a operação anterior.
            } catch (erro) {
                // Registra os detalhes da falha no console.
                console.error(
                    // Fornece o texto literal usado nesta operação.
                    "Erro ao remover foto:",
                    // Usa o valor de erro na expressão em andamento.
                    erro
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Compõe a operação com a expressão toast(.
                toast(
                    // Compõe a operação com a expressão erro.message.
                    erro.message
                    // Compõe a operação com a expressão || "Erro de conexão ao remover a foto.",.
                    || "Erro de conexão ao remover a foto.",
                    // Fornece o texto literal usado nesta operação.
                    "erro"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Executa a finalização após sucesso ou falha.
            } finally {
                // Define se o controle pode receber interação.
                botao.disabled = false;

                // Compõe a operação com a expressão fecharModal(.
                fecharModal(
                    // Fornece o texto literal usado nesta operação.
                    "modalRemoverFoto"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // ==========================================================
    // RESUMO
    // ==========================================================

    // Define estado com o valor ou expressão indicada.
    const estado = {
        // Define a propriedade anuncios com o valor indicado.
        anuncios: null,
        // Define a propriedade conversas com o valor indicado.
        conversas: null
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };

    // Define LIDAS_KEY com o valor ou expressão indicada.
    const LIDAS_KEY = `mf_lidas_${uid}`;
    // Inicializa lidas com o valor ou expressão indicada.
    let lidas = {};

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Compõe a operação com a expressão lidas = JSON.parse(.
        lidas = JSON.parse(
            // Lê o valor salvo na chave indicada do armazenamento.
            localStorage.getItem(LIDAS_KEY)
        // Compõe a operação com a expressão ) || {};.
        ) || {};
    // Trata a falha ocorrida durante a operação anterior.
    } catch {
        // Compõe a operação com a expressão lidas = {};.
        lidas = {};
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Prepara a animação do valor exibido no indicador.
    function animarNumero(elemento, alvo) {
        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (!elemento) return;

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (typeof alvo !== "number") {
            // Consulta ou atualiza o texto exibido pelo elemento.
            elemento.textContent = "—";
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define inicio com o valor ou expressão indicada.
        const inicio = performance.now();
        // Define duracao com o valor ou expressão indicada.
        const duracao = 700;

        // Calcula o valor intermediário e agenda o próximo quadro da animação numérica.
        function passo(tempo) {
            // Define progresso com o valor ou expressão indicada.
            const progresso = Math.min(
                // Usa o valor de 1 na expressão em andamento.
                1,
                // Compõe a operação com a expressão (tempo - inicio) / duracao.
                (tempo - inicio) / duracao
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Consulta ou atualiza o texto exibido pelo elemento.
            elemento.textContent = Math.round(
                // Compõe a operação com a expressão alvo * (.
                alvo * (
                    // Compõe a operação com a expressão 1 - Math.pow(.
                    1 - Math.pow(
                        // Compõe a operação com a expressão 1 - progresso,.
                        1 - progresso,
                        // Usa o valor de 3 na expressão em andamento.
                        3
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
            // Compõe a operação com a expressão ).toLocaleString("pt-BR");.
            ).toLocaleString("pt-BR");

            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if (progresso < 1) {
                // Agenda a atualização visual para o próximo quadro do navegador.
                requestAnimationFrame(passo);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Agenda a atualização visual para o próximo quadro do navegador.
        requestAnimationFrame(passo);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Localiza o indicador pelo nome e atualiza seu valor.
    function stat(nome, valor) {
        // Define elemento com o valor ou expressão indicada.
        const elemento =
            // Compõe a operação com a expressão document.querySelector(.
            document.querySelector(
                // Compõe a operação com a expressão `[data-stat="${nome}"]`.
                `[data-stat="${nome}"]`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Compõe a operação com a expressão animarNumero(elemento, valor);.
        animarNumero(elemento, valor);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Formata o valor monetário com o símbolo de reais.
    function brl(valor) {
        // Linha 1 do modelo. Compõe o conteúdo dinâmico com return `R$ ${Number(.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com valor || 0.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com ).toLocaleString(.
        // Linha 4 do modelo. Compõe o conteúdo dinâmico com "pt-BR",.
        // Linha 5 do modelo. Compõe o conteúdo dinâmico com { maximumFractionDigits: 0 }.
        // Linha 6 do modelo. Compõe o conteúdo dinâmico com )}`;.
        return `R$ ${Number(
            valor || 0
        ).toLocaleString(
            "pt-BR",
            { maximumFractionDigits: 0 }
        )}`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Monta uma mensagem de estado vazio com ícone e link opcional.
    function vazio(icone, texto, link) {
        // Linha 1 do modelo. Compõe o conteúdo dinâmico com return `.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com <div class="vazio">.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com <svg class="i">.
        // Linha 4 do modelo. Compõe o conteúdo dinâmico com <use href="#${icone}"></use>.
        // Linha 5 do modelo. Compõe o conteúdo dinâmico com </svg>.
        // Linha 6 do modelo. Compõe o conteúdo dinâmico com .
        // Linha 7 do modelo. Compõe o conteúdo dinâmico com ${texto}.
        // Linha 8 do modelo. Compõe o conteúdo dinâmico com .
        // Linha 9 do modelo. Compõe o conteúdo dinâmico com ${.
        // Linha 10 do modelo. Compõe o conteúdo dinâmico com link.
        // Linha 11 do modelo. Compõe o conteúdo dinâmico com ? `<br><a href="${link[0]}">${link[1]}</a>`.
        // Linha 12 do modelo. Compõe o conteúdo dinâmico com : "".
        // Linha 13 do modelo. Compõe o conteúdo dinâmico com }.
        // Linha 14 do modelo. Compõe o conteúdo dinâmico com </div>.
        // Linha 15 do modelo. Compõe o conteúdo dinâmico com `;.
        return `
            <div class="vazio">
                <svg class="i">
                    <use href="#${icone}"></use>
                </svg>

                ${texto}

                ${
                    link
                        ? `<br><a href="${link[0]}">${link[1]}</a>`
                        : ""
                }
            </div>
        `;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Monta a lista de anúncios do cliente com foto, dados e visualizações.
    function renderAnuncios(lista) {
        // Define elemento com o valor ou expressão indicada.
        const elemento = $("listaAnuncios");

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (!elemento) return;

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (!lista.length) {
            // Atualiza a marcação HTML exibida pelo elemento.
            elemento.innerHTML = vazio(
                // Fornece o texto literal usado nesta operação.
                "i-car",
                // Fornece o texto literal usado nesta operação.
                "Você ainda não anunciou nenhum veículo.",
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Fornece o texto literal usado nesta operação.
                    "/pages/catalogo.html?tab=cadastrar",
                    // Fornece o texto literal usado nesta operação.
                    "Anunciar meu primeiro carro"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Atualiza a marcação HTML exibida pelo elemento.
        elemento.innerHTML = [...lista]
            // Ordena os itens conforme os critérios indicados.
            .sort((a, b) => b.id - a.id)
            // Continua a expressão com o método ou propriedade indicado.
            .slice(0, 3)
            // Transforma os itens usando a função indicada.
            .map((veiculo) => {
                // Define foto com o valor ou expressão indicada.
                const foto =
                    // Compõe a operação com a expressão imgSrc(veiculo.imagem);.
                    imgSrc(veiculo.imagem);

                // Define ano com o valor ou expressão indicada.
                const ano =
                    // Compõe a operação com a expressão veiculo.ano_fabricacao.
                    veiculo.ano_fabricacao
                    // Compõe a operação com a expressão && veiculo.ano_modelo.
                    && veiculo.ano_modelo
                        // Seleciona este resultado quando a condição é verdadeira.
                        ? `${veiculo.ano_fabricacao}/${veiculo.ano_modelo}`
                        // Seleciona o resultado alternativo da condição.
                        : veiculo.ano_fabricacao || "";

                // Linha 1 do modelo. Compõe o conteúdo dinâmico com return `.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com <a.
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com class="item".
                // Linha 4 do modelo. Compõe o conteúdo dinâmico com href="/pages/editar-anuncio.html?id=${.
                // Linha 5 do modelo. Compõe o conteúdo dinâmico com encodeURIComponent(.
                // Linha 6 do modelo. Compõe o conteúdo dinâmico com veiculo.id.
                // Linha 7 do modelo. Compõe o conteúdo dinâmico com ).
                // Linha 8 do modelo. Compõe o conteúdo dinâmico com }".
                // Linha 9 do modelo. Compõe o conteúdo dinâmico com >.
                // Linha 10 do modelo. Compõe o conteúdo dinâmico com ${.
                // Linha 11 do modelo. Compõe o conteúdo dinâmico com foto.
                // Linha 12 do modelo. Compõe o conteúdo dinâmico com ? `.
                // Linha 13 do modelo. Compõe o conteúdo dinâmico com <img.
                // Linha 14 do modelo. Compõe o conteúdo dinâmico com class="item-foto".
                // Linha 15 do modelo. Compõe o conteúdo dinâmico com src="${esc(foto)}".
                // Linha 16 do modelo. Compõe o conteúdo dinâmico com alt="".
                // Linha 17 do modelo. Compõe o conteúdo dinâmico com loading="lazy".
                // Linha 18 do modelo. Compõe o conteúdo dinâmico com >.
                // Linha 19 do modelo. Compõe o conteúdo dinâmico com `.
                // Linha 20 do modelo. Compõe o conteúdo dinâmico com : `.
                // Linha 21 do modelo. Compõe o conteúdo dinâmico com <span class="item-foto vazia">.
                // Linha 22 do modelo. Compõe o conteúdo dinâmico com <svg class="i">.
                // Linha 23 do modelo. Compõe o conteúdo dinâmico com <use href="#i-car"></use>.
                // Linha 24 do modelo. Compõe o conteúdo dinâmico com </svg>.
                // Linha 25 do modelo. Compõe o conteúdo dinâmico com </span>.
                // Linha 26 do modelo. Compõe o conteúdo dinâmico com `.
                // Linha 27 do modelo. Compõe o conteúdo dinâmico com }.
                // Linha 28 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 29 do modelo. Compõe o conteúdo dinâmico com <div class="item-info">.
                // Linha 30 do modelo. Compõe o conteúdo dinâmico com <h4>.
                // Linha 31 do modelo. Compõe o conteúdo dinâmico com ${esc(veiculo.marca)}.
                // Linha 32 do modelo. Compõe o conteúdo dinâmico com ${esc(veiculo.modelo)}.
                // Linha 33 do modelo. Compõe o conteúdo dinâmico com </h4>.
                // Linha 34 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 35 do modelo. Compõe o conteúdo dinâmico com <p>.
                // Linha 36 do modelo. Compõe o conteúdo dinâmico com ${esc(.
                // Linha 37 do modelo. Compõe o conteúdo dinâmico com [.
                // Linha 38 do modelo. Compõe o conteúdo dinâmico com veiculo.versao,.
                // Linha 39 do modelo. Compõe o conteúdo dinâmico com ano.
                // Linha 40 do modelo. Compõe o conteúdo dinâmico com ].
                // Linha 41 do modelo. Compõe o conteúdo dinâmico com .filter(Boolean).
                // Linha 42 do modelo. Compõe o conteúdo dinâmico com .join(" · ").
                // Linha 43 do modelo. Compõe o conteúdo dinâmico com )}.
                // Linha 44 do modelo. Compõe o conteúdo dinâmico com </p>.
                // Linha 45 do modelo. Compõe o conteúdo dinâmico com </div>.
                // Linha 46 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 47 do modelo. Compõe o conteúdo dinâmico com <div class="item-meta">.
                // Linha 48 do modelo. Compõe o conteúdo dinâmico com <strong>.
                // Linha 49 do modelo. Compõe o conteúdo dinâmico com ${brl(veiculo.preco)}.
                // Linha 50 do modelo. Compõe o conteúdo dinâmico com </strong>.
                // Linha 51 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 52 do modelo. Compõe o conteúdo dinâmico com <span class="views">.
                // Linha 53 do modelo. Compõe o conteúdo dinâmico com <svg class="i">.
                // Linha 54 do modelo. Compõe o conteúdo dinâmico com <use href="#i-eye"></use>.
                // Linha 55 do modelo. Compõe o conteúdo dinâmico com </svg>.
                // Linha 56 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 57 do modelo. Compõe o conteúdo dinâmico com ${Number(.
                // Linha 58 do modelo. Compõe o conteúdo dinâmico com veiculo.total_visualizacoes.
                // Linha 59 do modelo. Compõe o conteúdo dinâmico com || 0.
                // Linha 60 do modelo. Compõe o conteúdo dinâmico com )}.
                // Linha 61 do modelo. Compõe o conteúdo dinâmico com </span>.
                // Linha 62 do modelo. Compõe o conteúdo dinâmico com </div>.
                // Linha 63 do modelo. Compõe o conteúdo dinâmico com </a>.
                // Linha 64 do modelo. Compõe o conteúdo dinâmico com `;.
                return `
                    <a
                        class="item"
                        href="/pages/editar-anuncio.html?id=${
                            encodeURIComponent(
                                veiculo.id
                            )
                        }"
                    >
                        ${
                            foto
                                ? `
                                    <img
                                        class="item-foto"
                                        src="${esc(foto)}"
                                        alt=""
                                        loading="lazy"
                                    >
                                `
                                : `
                                    <span class="item-foto vazia">
                                        <svg class="i">
                                            <use href="#i-car"></use>
                                        </svg>
                                    </span>
                                `
                        }

                        <div class="item-info">
                            <h4>
                                ${esc(veiculo.marca)}
                                ${esc(veiculo.modelo)}
                            </h4>

                            <p>
                                ${esc(
                                    [
                                        veiculo.versao,
                                        ano
                                    ]
                                        .filter(Boolean)
                                        .join(" · ")
                                )}
                            </p>
                        </div>

                        <div class="item-meta">
                            <strong>
                                ${brl(veiculo.preco)}
                            </strong>

                            <span class="views">
                                <svg class="i">
                                    <use href="#i-eye"></use>
                                </svg>

                                ${Number(
                                    veiculo.total_visualizacoes
                                    || 0
                                )}
                            </span>
                        </div>
                    </a>
                `;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            })
            // Continua a expressão com o método ou propriedade indicado.
            .join("");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Obtém ou estima a quantidade de mensagens não lidas de uma conversa.
    function naoLidas(conversa) {
        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (conversa.nao_lidas != null) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return Number(
                // Compõe a operação com a expressão conversa.nao_lidas.
                conversa.nao_lidas
            // Compõe a operação com a expressão ) || 0;.
            ) || 0;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (
            // Compõe a operação com a expressão conversa.ultimo_remetente_id != null.
            conversa.ultimo_remetente_id != null
            // Compõe a operação com a expressão && String(.
            && String(
                // Compõe a operação com a expressão conversa.ultimo_remetente_id.
                conversa.ultimo_remetente_id
            // Compõe a operação com a expressão ) === String(uid).
            ) === String(uid)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return 0;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define ultimaLida com o valor ou expressão indicada.
        const ultimaLida =
            // Compõe a operação com a expressão lidas[conversa.id];.
            lidas[conversa.id];

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (ultimaLida == null) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return 0;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define total com o valor ou expressão indicada.
        const total = Number(
            // Compõe a operação com a expressão conversa.total_mensagens.
            conversa.total_mensagens
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (
            // Compõe a operação com a expressão !Number.isNaN(total).
            !Number.isNaN(total)
            // Compõe a operação com a expressão && !Number.isNaN(.
            && !Number.isNaN(
                // Compõe a operação com a expressão Number(ultimaLida).
                Number(ultimaLida)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return Math.max(
                // Usa o valor de 0 na expressão em andamento.
                0,
                // Compõe a operação com a expressão total - Number(ultimaLida).
                total - Number(ultimaLida)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna o resultado indicado e encerra esta execução da função.
        return String(ultimaLida) !== String(
            // Compõe a operação com a expressão conversa.total_mensagens.
            conversa.total_mensagens
            // Seleciona este resultado quando a condição é verdadeira.
            ?? conversa.ultima_mensagem
            // Seleciona este resultado quando a condição é verdadeira.
            ?? ""
        // Compõe a operação com a expressão ) ? 1 : 0;.
        ) ? 1 : 0;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Exibe a hora das mensagens de hoje, Ontem ou uma data curta.
    function horaCurta(valor) {
        // Define data com o valor ou expressão indicada.
        const data = new Date(valor);

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (Number.isNaN(data.getTime())) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return "";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define hoje com o valor ou expressão indicada.
        const hoje = new Date();

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (
            // Compõe a operação com a expressão data.toDateString().
            data.toDateString()
            // Compõe a operação com a expressão === hoje.toDateString().
            === hoje.toDateString()
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return data.toLocaleTimeString(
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
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define ontem com o valor ou expressão indicada.
        const ontem =
            // Compõe a operação com a expressão new Date(Date.now() - 86400000);.
            new Date(Date.now() - 86400000);

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (
            // Compõe a operação com a expressão data.toDateString().
            data.toDateString()
            // Compõe a operação com a expressão === ontem.toDateString().
            === ontem.toDateString()
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return "Ontem";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna o resultado indicado e encerra esta execução da função.
        return data.toLocaleDateString(
            // Fornece o texto literal usado nesta operação.
            "pt-BR",
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade day com o valor indicado.
                day: "2-digit",
                // Define a propriedade month com o valor indicado.
                month: "2-digit"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Monta o avatar da conversa com iniciais, cor e foto opcional.
    function avatarConversa(nome, foto) {
        // Define nomeSeguro com o valor ou expressão indicada.
        const nomeSeguro =
            // Compõe a operação com a expressão String(nome || "?").trim();.
            String(nome || "?").trim();

        // Define partes com o valor ou expressão indicada.
        const partes =
            // Compõe a operação com a expressão nomeSeguro.split(/\s+/);.
            nomeSeguro.split(/\s+/);

        // Inicializa cor com o valor ou expressão indicada.
        let cor = 0;

        // Percorre os itens indicados nesta repetição.
        for (const caractere of nomeSeguro) {
            // Compõe a operação com a expressão cor = (.
            cor = (
                // Compõe a operação com a expressão cor * 31.
                cor * 31
                // Compõe a operação com a expressão + caractere.charCodeAt(0).
                + caractere.charCodeAt(0)
            // Compõe a operação com a expressão ) % 360;.
            ) % 360;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define src com o valor ou expressão indicada.
        const src = imgSrc(foto);

        // Define iniciais com o valor ou expressão indicada.
        const iniciais = (
            // Compõe a operação com a expressão (partes[0]?.[0] || "?").
            (partes[0]?.[0] || "?")
            // Compõe a operação com a expressão + (partes[1]?.[0] || "").
            + (partes[1]?.[0] || "")
        // Compõe a operação com a expressão ).toUpperCase();.
        ).toUpperCase();

        // Linha 1 do modelo. Compõe o conteúdo dinâmico com return `.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com <span.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com class="av".
        // Linha 4 do modelo. Compõe o conteúdo dinâmico com style=".
        // Linha 5 do modelo. Compõe o conteúdo dinâmico com background:.
        // Linha 6 do modelo. Compõe o conteúdo dinâmico com linear-gradient(.
        // Linha 7 do modelo. Compõe o conteúdo dinâmico com 135deg,.
        // Linha 8 do modelo. Compõe o conteúdo dinâmico com hsl(${cor} 45% 28%),.
        // Linha 9 do modelo. Compõe o conteúdo dinâmico com hsl(${(cor + 40) % 360} 50% 20%).
        // Linha 10 do modelo. Compõe o conteúdo dinâmico com );.
        // Linha 11 do modelo. Compõe o conteúdo dinâmico com ".
        // Linha 12 do modelo. Compõe o conteúdo dinâmico com >.
        // Linha 13 do modelo. Compõe o conteúdo dinâmico com ${esc(iniciais)}.
        // Linha 14 do modelo. Compõe o conteúdo dinâmico com .
        // Linha 15 do modelo. Compõe o conteúdo dinâmico com ${.
        // Linha 16 do modelo. Compõe o conteúdo dinâmico com src.
        // Linha 17 do modelo. Compõe o conteúdo dinâmico com ? `.
        // Linha 18 do modelo. Compõe o conteúdo dinâmico com <img.
        // Linha 19 do modelo. Compõe o conteúdo dinâmico com src="${esc(src)}".
        // Linha 20 do modelo. Compõe o conteúdo dinâmico com alt="".
        // Linha 21 do modelo. Compõe o conteúdo dinâmico com loading="lazy".
        // Linha 22 do modelo. Compõe o conteúdo dinâmico com onerror="this.remove()".
        // Linha 23 do modelo. Compõe o conteúdo dinâmico com >.
        // Linha 24 do modelo. Compõe o conteúdo dinâmico com `.
        // Linha 25 do modelo. Compõe o conteúdo dinâmico com : "".
        // Linha 26 do modelo. Compõe o conteúdo dinâmico com }.
        // Linha 27 do modelo. Compõe o conteúdo dinâmico com </span>.
        // Linha 28 do modelo. Compõe o conteúdo dinâmico com `;.
        return `
            <span
                class="av"
                style="
                    background:
                    linear-gradient(
                        135deg,
                        hsl(${cor} 45% 28%),
                        hsl(${(cor + 40) % 360} 50% 20%)
                    );
                "
            >
                ${esc(iniciais)}

                ${
                    src
                        ? `
                            <img
                                src="${esc(src)}"
                                alt=""
                                loading="lazy"
                                onerror="this.remove()"
                            >
                        `
                        : ""
                }
            </span>
        `;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Ordena as conversas e apresenta até quatro itens com seus contadores.
    function renderConversas(lista) {
        // Define elemento com o valor ou expressão indicada.
        const elemento =
            // Compõe a operação com a expressão $("listaConversas");.
            $("listaConversas");

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (!elemento) return;

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (!lista.length) {
            // Atualiza a marcação HTML exibida pelo elemento.
            elemento.innerHTML = vazio(
                // Fornece o texto literal usado nesta operação.
                "i-chat",
                // Fornece o texto literal usado nesta operação.
                "Nenhuma conversa por enquanto.<br>Fale com um vendedor pelo anúncio.",
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Fornece o texto literal usado nesta operação.
                    "/pages/catalogo.html",
                    // Fornece o texto literal usado nesta operação.
                    "Explorar catálogo"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define ordenadas com o valor ou expressão indicada.
        const ordenadas = [...lista]
            // Ordena os itens conforme os critérios indicados.
            .sort((a, b) => {
                // Define dataB com o valor ou expressão indicada.
                const dataB =
                    // Compõe a operação com a expressão new Date(.
                    new Date(
                        // Compõe a operação com a expressão b.ultimo_envio.
                        b.ultimo_envio
                    // Compõe a operação com a expressão ).getTime() || 0;.
                    ).getTime() || 0;

                // Define dataA com o valor ou expressão indicada.
                const dataA =
                    // Compõe a operação com a expressão new Date(.
                    new Date(
                        // Compõe a operação com a expressão a.ultimo_envio.
                        a.ultimo_envio
                    // Compõe a operação com a expressão ).getTime() || 0;.
                    ).getTime() || 0;

                // Retorna o resultado indicado e encerra esta execução da função.
                return dataB - dataA;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            })
            // Continua a expressão com o método ou propriedade indicado.
            .slice(0, 4);

        // Atualiza a marcação HTML exibida pelo elemento.
        elemento.innerHTML = ordenadas
            // Transforma os itens usando a função indicada.
            .map((conversa) => {
                // Define quantidadeNaoLidas com o valor ou expressão indicada.
                const quantidadeNaoLidas =
                    // Compõe a operação com a expressão naoLidas(conversa);.
                    naoLidas(conversa);

                // Linha 1 do modelo. Compõe o conteúdo dinâmico com return `.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com <a.
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com class="item ${.
                // Linha 4 do modelo. Compõe o conteúdo dinâmico com quantidadeNaoLidas.
                // Linha 5 do modelo. Compõe o conteúdo dinâmico com ? "tem-nova".
                // Linha 6 do modelo. Compõe o conteúdo dinâmico com : "".
                // Linha 7 do modelo. Compõe o conteúdo dinâmico com }".
                // Linha 8 do modelo. Compõe o conteúdo dinâmico com href="/pages/mensagens.html?conversa=${.
                // Linha 9 do modelo. Compõe o conteúdo dinâmico com encodeURIComponent(.
                // Linha 10 do modelo. Compõe o conteúdo dinâmico com conversa.id.
                // Linha 11 do modelo. Compõe o conteúdo dinâmico com ).
                // Linha 12 do modelo. Compõe o conteúdo dinâmico com }".
                // Linha 13 do modelo. Compõe o conteúdo dinâmico com >.
                // Linha 14 do modelo. Compõe o conteúdo dinâmico com ${avatarConversa(.
                // Linha 15 do modelo. Compõe o conteúdo dinâmico com conversa.outro_usuario_nome,.
                // Linha 16 do modelo. Compõe o conteúdo dinâmico com conversa.outro_usuario_foto.
                // Linha 17 do modelo. Compõe o conteúdo dinâmico com )}.
                // Linha 18 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 19 do modelo. Compõe o conteúdo dinâmico com <div class="item-info">.
                // Linha 20 do modelo. Compõe o conteúdo dinâmico com <h4>.
                // Linha 21 do modelo. Compõe o conteúdo dinâmico com ${esc(.
                // Linha 22 do modelo. Compõe o conteúdo dinâmico com conversa.outro_usuario_nome.
                // Linha 23 do modelo. Compõe o conteúdo dinâmico com || "Usuário".
                // Linha 24 do modelo. Compõe o conteúdo dinâmico com )}.
                // Linha 25 do modelo. Compõe o conteúdo dinâmico com </h4>.
                // Linha 26 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 27 do modelo. Compõe o conteúdo dinâmico com <p>.
                // Linha 28 do modelo. Compõe o conteúdo dinâmico com ${esc(.
                // Linha 29 do modelo. Compõe o conteúdo dinâmico com conversa.ultima_mensagem.
                // Linha 30 do modelo. Compõe o conteúdo dinâmico com || "Inicie a conversa...".
                // Linha 31 do modelo. Compõe o conteúdo dinâmico com )}.
                // Linha 32 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 33 do modelo. Compõe o conteúdo dinâmico com ${.
                // Linha 34 do modelo. Compõe o conteúdo dinâmico com conversa.veiculo_nome.
                // Linha 35 do modelo. Compõe o conteúdo dinâmico com ? ` · ${esc(.
                // Linha 36 do modelo. Compõe o conteúdo dinâmico com conversa.veiculo_nome.
                // Linha 37 do modelo. Compõe o conteúdo dinâmico com )}`.
                // Linha 38 do modelo. Compõe o conteúdo dinâmico com : "".
                // Linha 39 do modelo. Compõe o conteúdo dinâmico com }.
                // Linha 40 do modelo. Compõe o conteúdo dinâmico com </p>.
                // Linha 41 do modelo. Compõe o conteúdo dinâmico com </div>.
                // Linha 42 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 43 do modelo. Compõe o conteúdo dinâmico com <div class="item-meta">.
                // Linha 44 do modelo. Compõe o conteúdo dinâmico com <span>.
                // Linha 45 do modelo. Compõe o conteúdo dinâmico com ${esc(.
                // Linha 46 do modelo. Compõe o conteúdo dinâmico com horaCurta(.
                // Linha 47 do modelo. Compõe o conteúdo dinâmico com conversa.ultimo_envio.
                // Linha 48 do modelo. Compõe o conteúdo dinâmico com ).
                // Linha 49 do modelo. Compõe o conteúdo dinâmico com )}.
                // Linha 50 do modelo. Compõe o conteúdo dinâmico com </span>.
                // Linha 51 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 52 do modelo. Compõe o conteúdo dinâmico com ${.
                // Linha 53 do modelo. Compõe o conteúdo dinâmico com quantidadeNaoLidas.
                // Linha 54 do modelo. Compõe o conteúdo dinâmico com ? `.
                // Linha 55 do modelo. Compõe o conteúdo dinâmico com <span class="nova-badge">.
                // Linha 56 do modelo. Compõe o conteúdo dinâmico com ${.
                // Linha 57 do modelo. Compõe o conteúdo dinâmico com quantidadeNaoLidas > 99.
                // Linha 58 do modelo. Compõe o conteúdo dinâmico com ? "99+".
                // Linha 59 do modelo. Compõe o conteúdo dinâmico com : quantidadeNaoLidas.
                // Linha 60 do modelo. Compõe o conteúdo dinâmico com }.
                // Linha 61 do modelo. Compõe o conteúdo dinâmico com </span>.
                // Linha 62 do modelo. Compõe o conteúdo dinâmico com `.
                // Linha 63 do modelo. Compõe o conteúdo dinâmico com : "".
                // Linha 64 do modelo. Compõe o conteúdo dinâmico com }.
                // Linha 65 do modelo. Compõe o conteúdo dinâmico com </div>.
                // Linha 66 do modelo. Compõe o conteúdo dinâmico com </a>.
                // Linha 67 do modelo. Compõe o conteúdo dinâmico com `;.
                return `
                    <a
                        class="item ${
                            quantidadeNaoLidas
                                ? "tem-nova"
                                : ""
                        }"
                        href="/pages/mensagens.html?conversa=${
                            encodeURIComponent(
                                conversa.id
                            )
                        }"
                    >
                        ${avatarConversa(
                            conversa.outro_usuario_nome,
                            conversa.outro_usuario_foto
                        )}

                        <div class="item-info">
                            <h4>
                                ${esc(
                                    conversa.outro_usuario_nome
                                    || "Usuário"
                                )}
                            </h4>

                            <p>
                                ${esc(
                                    conversa.ultima_mensagem
                                    || "Inicie a conversa..."
                                )}

                                ${
                                    conversa.veiculo_nome
                                        ? ` · ${esc(
                                            conversa.veiculo_nome
                                        )}`
                                        : ""
                                }
                            </p>
                        </div>

                        <div class="item-meta">
                            <span>
                                ${esc(
                                    horaCurta(
                                        conversa.ultimo_envio
                                    )
                                )}
                            </span>

                            ${
                                quantidadeNaoLidas
                                    ? `
                                        <span class="nova-badge">
                                            ${
                                                quantidadeNaoLidas > 99
                                                    ? "99+"
                                                    : quantidadeNaoLidas
                                            }
                                        </span>
                                    `
                                    : ""
                            }
                        </div>
                    </a>
                `;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            })
            // Continua a expressão com o método ou propriedade indicado.
            .join("");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Consulta anúncios, conversas e favoritos e atualiza cada área conforme seu resultado.
    async function carregarResumo() {
        // Define resultados com o valor ou expressão indicada.
        const resultados =
            // Aguarda todas as consultas e preserva o resultado individual de sucesso ou falha.
            await Promise.allSettled([
                // Compõe a operação com a expressão get(.
                get(
                    // Linha 1 do modelo. Compõe o conteúdo dinâmico com `/api/veiculos/usuario/${.
                    // Linha 2 do modelo. Compõe o conteúdo dinâmico com encodeURIComponent(uid).
                    // Linha 3 do modelo. Compõe o conteúdo dinâmico com }`.
                    `/api/veiculos/usuario/${
                        encodeURIComponent(uid)
                    }`
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ),

                // Compõe a operação com a expressão get(.
                get(
                    // Linha 1 do modelo. Compõe o conteúdo dinâmico com `/api/mensagens/conversas?usuarioId=${.
                    // Linha 2 do modelo. Compõe o conteúdo dinâmico com encodeURIComponent(uid).
                    // Linha 3 do modelo. Compõe o conteúdo dinâmico com }`.
                    `/api/mensagens/conversas?usuarioId=${
                        encodeURIComponent(uid)
                    }`
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ),

                // Usa o valor de API_FAVORITOS na expressão em andamento.
                API_FAVORITOS
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? get(
                        // Usa o valor de API_FAVORITOS na expressão em andamento.
                        API_FAVORITOS
                        // Compõe a operação com a expressão + encodeURIComponent(uid).
                        + encodeURIComponent(uid)
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                    // Seleciona o resultado alternativo da condição.
                    : Promise.reject(
                        // Compõe a operação com a expressão new Error(.
                        new Error(
                            // Fornece o texto literal usado nesta operação.
                            "API de favoritos indisponível"
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        )
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ]);

        // Compõe a operação com a expressão const [.
        const [
            // Usa o valor de resultadoVeiculos na expressão em andamento.
            resultadoVeiculos,
            // Usa o valor de resultadoConversas na expressão em andamento.
            resultadoConversas,
            // Usa o valor de resultadoFavoritos na expressão em andamento.
            resultadoFavoritos
        // Compõe a operação com a expressão ] = resultados;.
        ] = resultados;

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (
            // Compõe a operação com a expressão resultadoVeiculos.status.
            resultadoVeiculos.status
            // Compõe a operação com a expressão === "fulfilled".
            === "fulfilled"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Define lista com o valor ou expressão indicada.
            const lista = Array.isArray(
                // Compõe a operação com a expressão resultadoVeiculos.value.veiculos.
                resultadoVeiculos.value.veiculos
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
                // Seleciona este resultado quando a condição é verdadeira.
                ? resultadoVeiculos.value.veiculos
                // Seleciona o resultado alternativo da condição.
                : [];

            // Compõe a operação com a expressão estado.anuncios = lista;.
            estado.anuncios = lista;

            // Compõe a operação com a expressão stat("anuncios", lista.length);.
            stat("anuncios", lista.length);

            // Compõe a operação com a expressão stat(.
            stat(
                // Fornece o texto literal usado nesta operação.
                "views",
                // Acumula os valores da coleção usando a função indicada.
                lista.reduce(
                    // Define a função executada nesta operação.
                    (total, item) =>
                        // Usa o valor de total na expressão em andamento.
                        total
                        // Compõe a operação com a expressão + Number(.
                        + Number(
                            // Compõe a operação com a expressão item.total_visualizacoes.
                            item.total_visualizacoes
                            // Compõe a operação com a expressão || 0.
                            || 0
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        ),
                    // Usa o valor de 0 na expressão em andamento.
                    0
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão renderAnuncios(lista);.
            renderAnuncios(lista);
        // Executa o caminho alternativo da condição anterior.
        } else {
            // Compõe a operação com a expressão stat("anuncios");.
            stat("anuncios");
            // Compõe a operação com a expressão stat("views");.
            stat("views");

            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if ($("listaAnuncios")) {
                // Atualiza a marcação HTML exibida pelo elemento.
                $("listaAnuncios").innerHTML =
                    // Compõe a operação com a expressão vazio(.
                    vazio(
                        // Fornece o texto literal usado nesta operação.
                        "i-alert",
                        // Fornece o texto literal usado nesta operação.
                        "Não foi possível carregar seus anúncios."
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (
            // Compõe a operação com a expressão resultadoConversas.status.
            resultadoConversas.status
            // Compõe a operação com a expressão === "fulfilled".
            === "fulfilled"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Define lista com o valor ou expressão indicada.
            const lista = Array.isArray(
                // Compõe a operação com a expressão resultadoConversas.value.conversas.
                resultadoConversas.value.conversas
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
                // Seleciona este resultado quando a condição é verdadeira.
                ? resultadoConversas.value.conversas
                // Seleciona o resultado alternativo da condição.
                : [];

            // Compõe a operação com a expressão estado.conversas = lista;.
            estado.conversas = lista;

            // Define totalNaoLidas com o valor ou expressão indicada.
            const totalNaoLidas = lista.reduce(
                // Define a função executada nesta operação.
                (total, conversa) =>
                    // Compõe a operação com a expressão total + naoLidas(conversa),.
                    total + naoLidas(conversa),
                // Usa o valor de 0 na expressão em andamento.
                0
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão stat(.
            stat(
                // Fornece o texto literal usado nesta operação.
                "naolidas",
                // Usa o valor de totalNaoLidas na expressão em andamento.
                totalNaoLidas
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if ($("pontoMsg")) {
                // Consulta ou atualiza a visibilidade do elemento.
                $("pontoMsg").hidden =
                    // Compõe a operação com a expressão !totalNaoLidas;.
                    !totalNaoLidas;

                // Consulta ou atualiza o texto exibido pelo elemento.
                $("pontoMsg").textContent =
                    // Compõe a operação com a expressão totalNaoLidas > 99.
                    totalNaoLidas > 99
                        // Seleciona este resultado quando a condição é verdadeira.
                        ? "99+"
                        // Seleciona o resultado alternativo da condição.
                        : totalNaoLidas;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão renderConversas(lista);.
            renderConversas(lista);
        // Executa o caminho alternativo da condição anterior.
        } else {
            // Compõe a operação com a expressão stat("naolidas");.
            stat("naolidas");

            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if ($("listaConversas")) {
                // Atualiza a marcação HTML exibida pelo elemento.
                $("listaConversas").innerHTML =
                    // Compõe a operação com a expressão vazio(.
                    vazio(
                        // Fornece o texto literal usado nesta operação.
                        "i-alert",
                        // Fornece o texto literal usado nesta operação.
                        "Não foi possível carregar suas conversas."
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (
            // Compõe a operação com a expressão resultadoFavoritos.status.
            resultadoFavoritos.status
            // Compõe a operação com a expressão === "fulfilled".
            === "fulfilled"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Define dados com o valor ou expressão indicada.
            const dados =
                // Compõe a operação com a expressão resultadoFavoritos.value;.
                resultadoFavoritos.value;

            // Define lista com o valor ou expressão indicada.
            const lista =
                // Compõe a operação com a expressão Array.isArray(dados).
                Array.isArray(dados)
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? dados
                    // Seleciona o resultado alternativo da condição.
                    : dados.favoritos
                        // Compõe a operação com a expressão || dados.dados.
                        || dados.dados
                        // Compõe a operação com a expressão || [];.
                        || [];

            // Compõe a operação com a expressão stat(.
            stat(
                // Fornece o texto literal usado nesta operação.
                "favoritos",
                // Compõe a operação com a expressão lista.length.
                lista.length
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Executa o caminho alternativo da condição anterior.
        } else {
            // Compõe a operação com a expressão stat("favoritos");.
            stat("favoritos");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Executa montarChecklist para atualizar esta etapa do painel.
        montarChecklist();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ==========================================================
    // CHECKLIST DO PERFIL
    // ==========================================================

    // Calcula o progresso do perfil e monta as ações concluídas e pendentes.
    function montarChecklist() {
        // Define itens com o valor ou expressão indicada.
        const itens = [
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade ok com o valor indicado.
                ok: Boolean(
                    // Compõe a operação com a expressão usuario.fotoUrl.
                    usuario.fotoUrl
                    // Compõe a operação com a expressão || usuario.foto_perfil.
                    || usuario.foto_perfil
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ),
                // Define a propriedade txt com o valor indicado.
                txt: "Adicionar foto de perfil",
                // Define a propriedade acao com o valor indicado.
                acao: "foto"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade ok com o valor indicado.
                ok: Boolean(
                    // Compõe a operação com a expressão String(.
                    String(
                        // Compõe a operação com a expressão usuario.telefone || "".
                        usuario.telefone || ""
                    // Compõe a operação com a expressão ).trim().
                    ).trim()
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ),
                // Define a propriedade txt com o valor indicado.
                txt: "Cadastrar telefone de contato",
                // Define a propriedade href com o valor indicado.
                href: "/pages/perfil.html"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade ok com o valor indicado.
                ok: Boolean(
                    // Compõe a operação com a expressão estado.anuncios.
                    estado.anuncios
                    // Compõe a operação com a expressão && estado.anuncios.length.
                    && estado.anuncios.length
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ),
                // Define a propriedade txt com o valor indicado.
                txt: "Publicar o primeiro anúncio",
                // Define a propriedade href com o valor indicado.
                href: "/pages/catalogo.html?tab=cadastrar"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade ok com o valor indicado.
                ok: Boolean(
                    // Compõe a operação com a expressão estado.conversas.
                    estado.conversas
                    // Compõe a operação com a expressão && estado.conversas.length.
                    && estado.conversas.length
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ),
                // Define a propriedade txt com o valor indicado.
                txt: "Iniciar uma conversa",
                // Define a propriedade href com o valor indicado.
                href: "/pages/catalogo.html"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ];

        // Define concluidos com o valor ou expressão indicada.
        const concluidos =
            // Mantém os itens que atendem à condição indicada.
            itens.filter(
                // Define a função executada nesta operação.
                (item) => item.ok
            // Compõe a operação com a expressão ).length;.
            ).length;

        // Define percentual com o valor ou expressão indicada.
        const percentual = Math.round(
            // Compõe a operação com a expressão (concluidos / itens.length) * 100.
            (concluidos / itens.length) * 100
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if ($("percentual")) {
            // Consulta ou atualiza o texto exibido pelo elemento.
            $("percentual").textContent =
                // Compõe a operação com a expressão `${percentual}%`;.
                `${percentual}%`;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if ($("barraProgresso")) {
            // Compõe a operação com a expressão $("barraProgresso").style.width =.
            $("barraProgresso").style.width =
                // Compõe a operação com a expressão `${percentual}%`;.
                `${percentual}%`;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco indicado.
        if (!$("checklist")) return;

        // Atualiza a marcação HTML exibida pelo elemento.
        $("checklist").innerHTML = itens
            // Transforma os itens usando a função indicada.
            .map((item) => {
                // Linha 1 do modelo. Compõe o conteúdo dinâmico com const marca = `.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com <span class="check">.
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com <svg class="i">.
                // Linha 4 do modelo. Compõe o conteúdo dinâmico com <use href="#i-check"></use>.
                // Linha 5 do modelo. Compõe o conteúdo dinâmico com </svg>.
                // Linha 6 do modelo. Compõe o conteúdo dinâmico com </span>.
                // Linha 7 do modelo. Compõe o conteúdo dinâmico com `;.
                const marca = `
                    <span class="check">
                        <svg class="i">
                            <use href="#i-check"></use>
                        </svg>
                    </span>
                `;

                // Define corpo com o valor ou expressão indicada.
                const corpo = item.ok
                    // Linha 1 do modelo. Compõe o conteúdo dinâmico com ? `.
                    // Linha 2 do modelo. Compõe o conteúdo dinâmico com <span>.
                    // Linha 3 do modelo. Compõe o conteúdo dinâmico com ${marca}.
                    // Linha 4 do modelo. Compõe o conteúdo dinâmico com ${esc(item.txt)}.
                    // Linha 5 do modelo. Compõe o conteúdo dinâmico com </span>.
                    // Linha 6 do modelo. Compõe o conteúdo dinâmico com `.
                    ? `
                        <span>
                            ${marca}
                            ${esc(item.txt)}
                        </span>
                    `
                    // Linha 1 do modelo. Compõe o conteúdo dinâmico com : `.
                    // Linha 2 do modelo. Compõe o conteúdo dinâmico com <a.
                    // Linha 3 do modelo. Compõe o conteúdo dinâmico com href="${item.href || "#"}".
                    // Linha 4 do modelo. Compõe o conteúdo dinâmico com ${.
                    // Linha 5 do modelo. Compõe o conteúdo dinâmico com item.acao.
                    // Linha 6 do modelo. Compõe o conteúdo dinâmico com ? `data-acao="${item.acao}"`.
                    // Linha 7 do modelo. Compõe o conteúdo dinâmico com : "".
                    // Linha 8 do modelo. Compõe o conteúdo dinâmico com }.
                    // Linha 9 do modelo. Compõe o conteúdo dinâmico com >.
                    // Linha 10 do modelo. Compõe o conteúdo dinâmico com ${marca}.
                    // Linha 11 do modelo. Compõe o conteúdo dinâmico com ${esc(item.txt)}.
                    // Linha 12 do modelo. Compõe o conteúdo dinâmico com </a>.
                    // Linha 13 do modelo. Compõe o conteúdo dinâmico com `;.
                    : `
                        <a
                            href="${item.href || "#"}"
                            ${
                                item.acao
                                    ? `data-acao="${item.acao}"`
                                    : ""
                            }
                        >
                            ${marca}
                            ${esc(item.txt)}
                        </a>
                    `;

                // Linha 1 do modelo. Compõe o conteúdo dinâmico com return `.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com <li class="${.
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com item.ok ? "feito" : "".
                // Linha 4 do modelo. Compõe o conteúdo dinâmico com }">.
                // Linha 5 do modelo. Compõe o conteúdo dinâmico com ${corpo}.
                // Linha 6 do modelo. Compõe o conteúdo dinâmico com </li>.
                // Linha 7 do modelo. Compõe o conteúdo dinâmico com `;.
                return `
                    <li class="${
                        item.ok ? "feito" : ""
                    }">
                        ${corpo}
                    </li>
                `;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            })
            // Continua a expressão com o método ou propriedade indicado.
            .join("");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Registra a função que responderá ao evento indicado.
    $("checklist")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        (evento) => {
            // Define linkFoto com o valor ou expressão indicada.
            const linkFoto =
                // Compõe a operação com a expressão evento.target.closest(.
                evento.target.closest(
                    // Fornece o texto literal usado nesta operação.
                    '[data-acao="foto"]'
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if (!linkFoto) return;

            // Impede a ação padrão do navegador para este evento.
            evento.preventDefault();
            // Compõe a operação com a expressão inputFoto?.click();.
            inputFoto?.click();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // ==========================================================
    // SINCRONIZAÇÃO COM O SERVIDOR
    // ==========================================================

    // Consulta o perfil atual, remove campos sensíveis e atualiza a sessão e a interface.
    async function sincronizarConta() {
        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Define dados com o valor ou expressão indicada.
            const dados = await get(
                // Fornece o texto literal usado nesta operação.
                "/api/perfil/meu-perfil"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if (!dados.usuario) return;

            // Compõe a operação com a expressão const {.
            const {
                // Usa o valor de senha na expressão em andamento.
                senha,
                // Usa o valor de token_verificacao na expressão em andamento.
                token_verificacao,
                // Usa o valor de token_recuperacao na expressão em andamento.
                token_recuperacao,
                // Usa o valor de token_expiracao na expressão em andamento.
                token_expiracao,
                // Continua a expressão com o método ou propriedade indicado.
                ...dadosAtualizados
            // Compõe a operação com a expressão } = dados.usuario;.
            } = dados.usuario;

            // Compõe a operação com a expressão Object.assign(.
            Object.assign(
                // Usa o valor de usuario na expressão em andamento.
                usuario,
                // Usa o valor de dadosAtualizados na expressão em andamento.
                dadosAtualizados
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Remove do objeto da sessão o campo senha.
            delete usuario.senha;
            // Remove do objeto da sessão o campo token_verificacao.
            delete usuario.token_verificacao;
            // Remove do objeto da sessão o campo token_recuperacao.
            delete usuario.token_recuperacao;
            // Remove do objeto da sessão o campo token_expiracao.
            delete usuario.token_expiracao;

            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if (
                // Compõe a operação com a expressão dadosAtualizados.foto_perfil.
                dadosAtualizados.foto_perfil
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Compõe a operação com a expressão usuario.fotoUrl =.
                usuario.fotoUrl =
                    // Compõe a operação com a expressão dadosAtualizados.foto_perfil;.
                    dadosAtualizados.foto_perfil;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Executa salvarSessao para atualizar esta etapa do painel.
            salvarSessao();
            // Executa preencherPerfil para atualizar esta etapa do painel.
            preencherPerfil();
        // Trata a falha ocorrida durante a operação anterior.
        } catch (erro) {
            // Registra os detalhes da falha no console.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "Não foi possível sincronizar o perfil:",
                // Usa o valor de erro na expressão em andamento.
                erro
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ==========================================================
    // SINCRONIZAÇÃO ENTRE ABAS
    // ==========================================================

    // Registra a função que responderá ao evento indicado.
    window.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "storage",
        // Define a função executada nesta operação.
        (evento) => {
            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if (
                // Compõe a operação com a expressão evento.key !== "usuario".
                evento.key !== "usuario"
                // Compõe a operação com a expressão && evento.key !== "usuario_logado".
                && evento.key !== "usuario_logado"
                // Compõe a operação com a expressão && evento.key !== null.
                && evento.key !== null
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define novaSessao com o valor ou expressão indicada.
            const novaSessao =
                // Executa lerSessao para atualizar esta etapa do painel.
                lerSessao();

            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if (!novaSessao) {
                // Abre o destino substituindo a entrada atual no histórico.
                window.location.replace(LOGIN);
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define novoUsuarioId com o valor ou expressão indicada.
            const novoUsuarioId =
                // Compõe a operação com a expressão novaSessao.dados.id.
                novaSessao.dados.id
                // Seleciona este resultado quando a condição é verdadeira.
                ?? novaSessao.dados._id;

            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if (
                // Compõe a operação com a expressão String(novoUsuarioId).
                String(novoUsuarioId)
                // Compõe a operação com a expressão !== String(uid).
                !== String(uid)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Recarrega a página para refletir a conta atual.
                window.location.reload();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    document.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "visibilitychange",
        // Define a função executada nesta operação.
        () => {
            // Verifica a condição antes de executar a ação ou o bloco indicado.
            if (!document.hidden) {
                // Executa carregarResumo para atualizar esta etapa do painel.
                carregarResumo();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // ==========================================================
    // INICIALIZAÇÃO
    // ==========================================================

    // Executa preencherPerfil para atualizar esta etapa do painel.
    preencherPerfil();
    // Executa carregarResumo para atualizar esta etapa do painel.
    carregarResumo();
    // Executa sincronizarConta para atualizar esta etapa do painel.
    sincronizarConta();
// Fecha e executa imediatamente a função principal do arquivo.
})();