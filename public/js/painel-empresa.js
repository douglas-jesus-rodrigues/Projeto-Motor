// Ativa o modo estrito do JavaScript.
"use strict";

// Registra a função que responderá ao evento indicado.
document.addEventListener("DOMContentLoaded", () => {
    // Define LOGIN_URL com o valor ou expressão indicada.
    const LOGIN_URL = "/pages/login.html";
    // Define PAINEL_CLIENTE_URL com o valor ou expressão indicada.
    const PAINEL_CLIENTE_URL = "/pages/painel-cliente.html";
    // Define MAX_FOTO_BYTES com o valor ou expressão indicada.
    const MAX_FOTO_BYTES = 5 * 1024 * 1024;
    // Define TIPOS_FOTO com o valor ou expressão indicada.
    const TIPOS_FOTO = new Set(["image/jpeg", "image/png", "image/webp"]);
    // Define $ com o valor ou expressão indicada.
    const $ = (id) => document.getElementById(id);

    // Inicializa sessaoExpirando com o valor ou expressão indicada.
    let sessaoExpirando = false;
    // Inicializa modalAtivo com o valor ou expressão indicada.
    let modalAtivo = null;
    // Inicializa resolverConfirmacao com o valor ou expressão indicada.
    let resolverConfirmacao = null;
    // Inicializa focoAnterior com o valor ou expressão indicada.
    let focoAnterior = null;
    // Inicializa cropper com o valor ou expressão indicada.
    let cropper = null;
    // Inicializa enviandoFoto com o valor ou expressão indicada.
    let enviandoFoto = false;
    // Inicializa fotoAtual com o valor ou expressão indicada.
    let fotoAtual = "";
    // Inicializa arquivoFotoSelecionado com o valor ou expressão indicada.
    let arquivoFotoSelecionado = null;

    // ======================================================
    // SESSÃO
    // ======================================================

    // Procura a conta salva e retorna seus dados, a chave e o armazenamento usados.
    function obterSessao() {
        // Percorre os itens da coleção indicada.
        for (const storage of [localStorage, sessionStorage]) {
            // Percorre os itens da coleção indicada.
            for (const chave of ["usuario", "usuario_logado"]) {
                // Define valor com o valor ou expressão indicada.
                const valor = storage.getItem(chave);

                // Verifica a condição antes de executar a ação ou o bloco seguinte.
                if (!valor) continue;

                // Inicia a operação cujas falhas serão tratadas no catch.
                try {
                    // Define dados com o valor ou expressão indicada.
                    const dados = JSON.parse(valor);

                    // Verifica a condição antes de executar a ação ou o bloco seguinte.
                    if (dados && typeof dados === "object") {
                        // Retorna o resultado indicado e encerra esta execução da função.
                        return { dados, storage, chave };
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Trata uma falha ocorrida na operação anterior.
                } catch {
                    // Remove a chave indicada do armazenamento.
                    storage.removeItem(chave);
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
    const sessao = obterSessao();

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!sessao) {
        // Abre o destino substituindo a entrada atual no histórico.
        window.location.replace(LOGIN_URL);
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define usuario com o valor ou expressão indicada.
    const usuario = sessao.dados;

    // Define usuarioId com o valor ou expressão indicada.
    const usuarioId = Number(
        // Compõe a operação com a expressão usuario.id ??.
        usuario.id ??
        // Compõe a operação com a expressão usuario._id ??.
        usuario._id ??
        // Compõe a operação com a expressão usuario.usuario_id.
        usuario.usuario_id
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Define tipoUsuario com o valor ou expressão indicada.
    const tipoUsuario = String(usuario.tipo || "")
        // Continua a expressão com o método ou propriedade indicado.
        .trim()
        // Continua a expressão com o método ou propriedade indicado.
        .toLowerCase();

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        // Abre o destino substituindo a entrada atual no histórico.
        window.location.replace(LOGIN_URL);
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!["empresa", "admin", "super_admin"].includes(tipoUsuario)) {
        // Abre o destino substituindo a entrada atual no histórico.
        window.location.replace(PAINEL_CLIENTE_URL);
        // Encerra esta execução da função sem retornar um valor.
        return;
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
        // Percorre os itens da coleção indicada.
        for (const storage of [localStorage, sessionStorage]) {
            // Percorre os itens da coleção indicada.
            for (const chave of ["usuario", "usuario_logado", "token"]) {
                // Remove a chave indicada do armazenamento.
                storage.removeItem(chave);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Atualiza a conta na mesma chave e armazenamento da sessão encontrada.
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
        // Trata uma falha ocorrida na operação anterior.
        } catch (erro) {
            // Registra no console a mensagem e os detalhes indicados.
            console.warn(
                // Fornece o texto literal usado nesta operação.
                "Não foi possível atualizar a sessão local:",
                // Usa o valor de erro na expressão em andamento.
                erro
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ======================================================
    // AVISOS
    // ======================================================

    // Exibe um aviso temporário com ícone e atributos de acessibilidade.
    function toast(mensagem, tipo = "ok") {
        // Define area com o valor ou expressão indicada.
        const area = $("toastArea");

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!area) {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (tipo === "erro") {
                // Registra no console a mensagem e os detalhes indicados.
                console.error(mensagem);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define elemento com o valor ou expressão indicada.
        const elemento = document.createElement("div");
        // Define icone com o valor ou expressão indicada.
        const icone = document.createElement("i");
        // Define texto com o valor ou expressão indicada.
        const texto = document.createElement("span");

        // Compõe a operação com a expressão elemento.className = `toast toast--${tipo}`;.
        elemento.className = `toast toast--${tipo}`;
        // Define o atributo indicado no elemento.
        elemento.setAttribute(
            // Fornece o texto literal usado nesta operação.
            "role",
            // Compõe a operação com a expressão tipo === "erro" ? "alert" : "status".
            tipo === "erro" ? "alert" : "status"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Linha 1 do modelo. Compõe o texto dinâmico com icone.className = `fa-solid ${.
        // Linha 2 do modelo. Compõe o texto dinâmico com tipo === "erro".
        // Linha 3 do modelo. Compõe o texto dinâmico com ? "fa-circle-exclamation".
        // Linha 4 do modelo. Compõe o texto dinâmico com : "fa-circle-check".
        // Linha 5 do modelo. Compõe o texto dinâmico com }`;.
        icone.className = `fa-solid ${
            tipo === "erro"
                ? "fa-circle-exclamation"
                : "fa-circle-check"
        }`;

        // Atualiza o texto exibido pelo elemento.
        texto.textContent = String(mensagem || "");

        // Compõe a operação com a expressão elemento.append(icone, texto);.
        elemento.append(icone, texto);
        // Insere o elemento criado no conteúdo do elemento pai.
        area.appendChild(elemento);

        // Agenda a atualização visual para o próximo quadro do navegador.
        requestAnimationFrame(() => {
            // Adiciona a classe CSS para ativar o estado visual indicado.
            elemento.classList.add("visivel");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Agenda a execução da função após o intervalo indicado em milissegundos.
        window.setTimeout(() => {
            // Remove a classe CSS associada ao estado visual indicado.
            elemento.classList.remove("visivel");

            // Agenda a execução da função após o intervalo indicado em milissegundos.
            window.setTimeout(() => {
                // Compõe a operação com a expressão elemento.remove();.
                elemento.remove();
            // Compõe a operação com a expressão }, 220);.
            }, 220);
        // Compõe a operação com a expressão }, 3800);.
        }, 3800);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Evita avisos repetidos, limpa a sessão expirada e agenda o retorno ao login.
    function encerrarSessaoExpirada() {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (sessaoExpirando) return;

        // Compõe a operação com a expressão sessaoExpirando = true;.
        sessaoExpirando = true;

        // Compõe a operação com a expressão toast(.
        toast(
            // Fornece o texto literal usado nesta operação.
            "Sua sessão expirou. Entre novamente.",
            // Fornece o texto literal usado nesta operação.
            "erro"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Agenda a execução da função após o intervalo indicado em milissegundos.
        window.setTimeout(() => {
            // Executa limparSessao para atualizar esta etapa do painel.
            limparSessao();
            // Abre o destino substituindo a entrada atual no histórico.
            window.location.replace(LOGIN_URL);
        // Compõe a operação com a expressão }, 1100);.
        }, 1100);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ======================================================
    // REQUISIÇÕES
    // ======================================================

    // Executa uma requisição autenticada com prazo de resposta e tratamento de falhas.
    async function requisitar(
        // Usa o valor de url na expressão em andamento.
        url,
        // Compõe a operação com a expressão opcoes = {},.
        opcoes = {},
        // Compõe a operação com a expressão tempoLimite = 20000.
        tempoLimite = 20000
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Define token com o valor ou expressão indicada.
        const token = obterToken();
        // Define controle com o valor ou expressão indicada.
        const controle = new AbortController();

        // Define temporizador com o valor ou expressão indicada.
        const temporizador = window.setTimeout(() => {
            // Cancela a requisição quando o prazo configurado termina.
            controle.abort();
        // Compõe a operação com a expressão }, tempoLimite);.
        }, tempoLimite);

        // Define headers com o valor ou expressão indicada.
        const headers = new Headers(opcoes.headers || {});

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (token && !headers.has("Authorization")) {
            // Compõe a operação com a expressão headers.set(.
            headers.set(
                // Fornece o texto literal usado nesta operação.
                "Authorization",
                // Compõe a operação com a expressão `Bearer ${token}`.
                `Bearer ${token}`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão opcoes.body &&.
            opcoes.body &&
            // Compõe a operação com a expressão !(opcoes.body instanceof FormData) &&.
            !(opcoes.body instanceof FormData) &&
            // Compõe a operação com a expressão !headers.has("Content-Type").
            !headers.has("Content-Type")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão headers.set(.
            headers.set(
                // Fornece o texto literal usado nesta operação.
                "Content-Type",
                // Fornece o texto literal usado nesta operação.
                "application/json"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Define resposta com o valor ou expressão indicada.
            const resposta = await fetch(url, {
                // Continua a expressão com o método ou propriedade indicado.
                ...opcoes,
                // Usa o valor de headers na expressão em andamento.
                headers,
                // Define a propriedade signal com o valor indicado.
                signal: controle.signal,
                // Define a propriedade credentials com o valor indicado.
                credentials: "same-origin"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });

            // Define tipoConteudo com o valor ou expressão indicada.
            const tipoConteudo =
                // Compõe a operação com a expressão resposta.headers.get("content-type") || "";.
                resposta.headers.get("content-type") || "";

            // Define dados com o valor ou expressão indicada.
            const dados = tipoConteudo.includes("application/json")
                // Trata uma falha ocorrida na operação anterior.
                ? await resposta.json().catch(() => ({}))
                // Seleciona o resultado alternativo da condição.
                : {
                    // Define a propriedade mensagem com o valor indicado.
                    mensagem: await resposta
                        // Continua a expressão com o método ou propriedade indicado.
                        .text()
                        // Trata uma falha ocorrida na operação anterior.
                        .catch(() => "")
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                };

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (resposta.status === 401) {
                // Executa encerrarSessaoExpirada para atualizar esta etapa do painel.
                encerrarSessaoExpirada();

                // Lança o erro indicado para o tratamento de falhas.
                throw new Error("Sessão expirada.");
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!resposta.ok || dados.sucesso === false) {
                // Lança o erro indicado para o tratamento de falhas.
                throw new Error(
                    // Compõe a operação com a expressão dados.mensagem ||.
                    dados.mensagem ||
                    // Compõe a operação com a expressão dados.erro ||.
                    dados.erro ||
                    // Compõe a operação com a expressão `Não foi possível concluir a solicitação (erro ${resposta.status}).`.
                    `Não foi possível concluir a solicitação (erro ${resposta.status}).`
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Retorna o resultado indicado e encerra esta execução da função.
            return dados;
        // Trata uma falha ocorrida na operação anterior.
        } catch (erro) {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (erro.name === "AbortError") {
                // Lança o erro indicado para o tratamento de falhas.
                throw new Error(
                    // Fornece o texto literal usado nesta operação.
                    "O servidor demorou para responder. Tente novamente."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (erro instanceof TypeError) {
                // Lança o erro indicado para o tratamento de falhas.
                throw new Error(
                    // Fornece o texto literal usado nesta operação.
                    "Não foi possível conectar ao servidor."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Lança o erro indicado para o tratamento de falhas.
            throw erro;
        // Executa a finalização após sucesso ou falha.
        } finally {
            // Cancela o temporizador usado nesta operação.
            window.clearTimeout(temporizador);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ======================================================
    // MODAIS
    // ======================================================

    // Abre o modal, fecha outro modal ativo e guarda o foco anterior.
    function abrirModal(elemento) {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!elemento) return;

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (modalAtivo && modalAtivo !== elemento) {
            // Compõe a operação com a expressão fecharModal(modalAtivo, false);.
            fecharModal(modalAtivo, false);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão focoAnterior = document.activeElement;.
        focoAnterior = document.activeElement;
        // Compõe a operação com a expressão modalAtivo = elemento;.
        modalAtivo = elemento;

        // Consulta ou atualiza a visibilidade do elemento.
        elemento.hidden = false;
        // Define o atributo indicado no elemento.
        elemento.setAttribute("aria-hidden", "false");

        // Adiciona a classe CSS para ativar o estado visual indicado.
        document.body.classList.add("sem-scroll");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Oculta o modal, atualiza o bloqueio de rolagem e restaura o foco quando solicitado.
    function fecharModal(
        // Usa o valor de elemento na expressão em andamento.
        elemento,
        // Compõe a operação com a expressão restaurarFoco = true.
        restaurarFoco = true
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!elemento || elemento.hidden) return;

        // Consulta ou atualiza a visibilidade do elemento.
        elemento.hidden = true;
        // Define o atributo indicado no elemento.
        elemento.setAttribute("aria-hidden", "true");

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (modalAtivo === elemento) {
            // Compõe a operação com a expressão modalAtivo = null;.
            modalAtivo = null;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!modalAtivo) {
            // Remove a classe CSS associada ao estado visual indicado.
            document.body.classList.remove("sem-scroll");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão restaurarFoco &&.
            restaurarFoco &&
            // Compõe a operação com a expressão focoAnterior instanceof HTMLElement.
            focoAnterior instanceof HTMLElement
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Move o foco de teclado para o controle indicado.
            focoAnterior.focus();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Exibe uma confirmação e retorna uma promessa com a escolha do usuário.
    function confirmar({
        // Usa o valor de titulo na expressão em andamento.
        titulo,
        // Usa o valor de texto na expressão em andamento.
        texto,
        // Compõe a operação com a expressão botao = "Confirmar".
        botao = "Confirmar"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }) {
        // Define modal com o valor ou expressão indicada.
        const modal = $("modalConfirma");

        // Retorna o resultado indicado e encerra esta execução da função.
        return new Promise((resolve) => {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!modal) {
                // Compõe a operação com a expressão resolve(window.confirm(texto));.
                resolve(window.confirm(texto));
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (resolverConfirmacao) {
                // Compõe a operação com a expressão resolverConfirmacao(false);.
                resolverConfirmacao(false);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão resolverConfirmacao = resolve;.
            resolverConfirmacao = resolve;

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if ($("confirmaTitulo")) {
                // Atualiza o texto exibido pelo elemento.
                $("confirmaTitulo").textContent = titulo;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if ($("confirmaTexto")) {
                // Atualiza o texto exibido pelo elemento.
                $("confirmaTexto").textContent = texto;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if ($("confirmaOk")) {
                // Atualiza o texto exibido pelo elemento.
                $("confirmaOk").textContent = botao;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão abrirModal(modal);.
            abrirModal(modal);

            // Agenda a atualização visual para o próximo quadro do navegador.
            requestAnimationFrame(() => {
                // Move o foco de teclado para o controle indicado.
                $("confirmaCancelar")?.focus();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Resolve a confirmação pendente e fecha seu modal.
    function responderConfirmacao(resposta) {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!resolverConfirmacao) return;

        // Define resolver com o valor ou expressão indicada.
        const resolver = resolverConfirmacao;
        // Compõe a operação com a expressão resolverConfirmacao = null;.
        resolverConfirmacao = null;

        // Compõe a operação com a expressão fecharModal($("modalConfirma"));.
        fecharModal($("modalConfirma"));
        // Compõe a operação com a expressão resolver(Boolean(resposta));.
        resolver(Boolean(resposta));
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Registra a função que responderá ao evento indicado.
    $("confirmaOk")?.addEventListener("click", () => {
        // Compõe a operação com a expressão responderConfirmacao(true);.
        responderConfirmacao(true);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Registra a função que responderá ao evento indicado.
    $("confirmaCancelar")?.addEventListener("click", () => {
        // Compõe a operação com a expressão responderConfirmacao(false);.
        responderConfirmacao(false);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Registra a função que responderá ao evento indicado.
    $("modalConfirma")?.addEventListener("click", (evento) => {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (evento.target === $("modalConfirma")) {
            // Compõe a operação com a expressão responderConfirmacao(false);.
            responderConfirmacao(false);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // ======================================================
    // DADOS DA EMPRESA
    // ======================================================

    // Define empresa com o valor ou expressão indicada.
    const empresa = usuario.empresa || {};

    // Define nomeEmpresa com o valor ou expressão indicada.
    const nomeEmpresa = String(
        // Compõe a operação com a expressão empresa.nome_fantasia ||.
        empresa.nome_fantasia ||
        // Compõe a operação com a expressão empresa.nome_empresa ||.
        empresa.nome_empresa ||
        // Compõe a operação com a expressão usuario.nome_empresa ||.
        usuario.nome_empresa ||
        // Compõe a operação com a expressão usuario.nome ||.
        usuario.nome ||
        // Fornece o texto literal usado nesta operação.
        "Empresa"
    // Compõe a operação com a expressão ).trim();.
    ).trim();

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if ($("nomeEmpresa")) {
        // Atualiza o texto exibido pelo elemento.
        $("nomeEmpresa").textContent = nomeEmpresa;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compõe a operação com a expressão document.title =.
    document.title =
        // Compõe a operação com a expressão `${nomeEmpresa} | Painel da Empresa | MotorFlex`;.
        `${nomeEmpresa} | Painel da Empresa | MotorFlex`;

    // Define iniciais com o valor ou expressão indicada.
    const iniciais =
        // Usa o valor de nomeEmpresa na expressão em andamento.
        nomeEmpresa
            // Continua a expressão com o método ou propriedade indicado.
            .split(/\s+/)
            // Mantém os itens que atendem à condição indicada.
            .filter(Boolean)
            // Continua a expressão com o método ou propriedade indicado.
            .slice(0, 2)
            // Continua a expressão com o método ou propriedade indicado.
            .map((parte) => parte.charAt(0))
            // Continua a expressão com o método ou propriedade indicado.
            .join("")
            // Continua a expressão com o método ou propriedade indicado.
            .toUpperCase() || "E";

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if ($("avatarIniciais")) {
        // Atualiza o texto exibido pelo elemento.
        $("avatarIniciais").textContent = iniciais;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ======================================================
    // ELEMENTOS DA FOTO
    // ======================================================

    // Define btnTrocarFoto com o valor ou expressão indicada.
    const btnTrocarFoto =
        // Compõe a operação com a expressão $("btnTrocarFoto") ||.
        $("btnTrocarFoto") ||
        // Compõe a operação com a expressão document.querySelector(.
        document.querySelector(
            // Fornece o texto literal usado nesta operação.
            "[data-acao='trocar-foto'], .btn-trocar-foto"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Define btnRemoverFoto com o valor ou expressão indicada.
    const btnRemoverFoto =
        // Compõe a operação com a expressão $("btnRemoverFoto") ||.
        $("btnRemoverFoto") ||
        // Compõe a operação com a expressão document.querySelector(.
        document.querySelector(
            // Fornece o texto literal usado nesta operação.
            "[data-acao='remover-foto'], .btn-remover-foto"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Inicializa inputFoto com o valor ou expressão indicada.
    let inputFoto =
        // Compõe a operação com a expressão $("inputFotoPerfil") ||.
        $("inputFotoPerfil") ||
        // Compõe a operação com a expressão document.querySelector(.
        document.querySelector(
            // Fornece o texto literal usado nesta operação.
            "input[type='file'][accept*='image']"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!inputFoto) {
        // Compõe a operação com a expressão inputFoto = document.createElement("input");.
        inputFoto = document.createElement("input");
        // Compõe a operação com a expressão inputFoto.id = "inputFotoPerfil";.
        inputFoto.id = "inputFotoPerfil";
        // Compõe a operação com a expressão inputFoto.type = "file";.
        inputFoto.type = "file";
        // Compõe a operação com a expressão inputFoto.accept =.
        inputFoto.accept =
            // Fornece o texto literal usado nesta operação.
            "image/jpeg,image/png,image/webp";
        // Consulta ou atualiza a visibilidade do elemento.
        inputFoto.hidden = true;

        // Insere o elemento criado no conteúdo do elemento pai.
        document.body.appendChild(inputFoto);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define imagemParaCortar com o valor ou expressão indicada.
    const imagemParaCortar = $("imagemParaCortar");

    // ======================================================
    // FOTO DA EMPRESA
    // ======================================================

    // Normaliza o endereço da foto acrescentando o diretório de uploads quando necessário.
    function resolverUrlFoto(foto) {
        // Define valor com o valor ou expressão indicada.
        const valor = String(foto || "").trim();

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!valor) return "";

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão /^(https?:|data:|blob:)/i.test(valor) ||.
            /^(https?:|data:|blob:)/i.test(valor) ||
            // Compõe a operação com a expressão valor.startsWith("/").
            valor.startsWith("/")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return valor;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Linha 1 do modelo. Compõe o texto dinâmico com return `/uploads/${valor.replace(.
        // Linha 2 do modelo. Compõe o texto dinâmico com /^uploads\//i,.
        // Linha 3 do modelo. Compõe o texto dinâmico com "".
        // Linha 4 do modelo. Compõe o texto dinâmico com )}`;.
        return `/uploads/${valor.replace(
            /^uploads\//i,
            ""
        )}`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Acrescenta uma versão temporal à URL para solicitar a imagem atualizada.
    function adicionarCacheBuster(url) {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão !url ||.
            !url ||
            // Compõe a operação com a expressão /^blob:|^data:/i.test(url).
            /^blob:|^data:/i.test(url)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return url;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Linha 1 do modelo. Compõe o texto dinâmico com return `${url}${.
        // Linha 2 do modelo. Compõe o texto dinâmico com url.includes("?") ? "&" : "?".
        // Linha 3 do modelo. Compõe o texto dinâmico com }v=${Date.now()}`;.
        return `${url}${
            url.includes("?") ? "&" : "?"
        }v=${Date.now()}`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Oculta a foto e exibe as iniciais como avatar da empresa.
    function mostrarIniciais() {
        // Define imagem com o valor ou expressão indicada.
        const imagem = $("imgPerfil");

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (imagem) {
            // Compõe a operação com a expressão imagem.onload = null;.
            imagem.onload = null;
            // Compõe a operação com a expressão imagem.onerror = null;.
            imagem.onerror = null;
            // Consulta ou atualiza a visibilidade do elemento.
            imagem.hidden = true;
            // Compõe a operação com a expressão imagem.removeAttribute("src");.
            imagem.removeAttribute("src");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if ($("avatarIniciais")) {
            // Consulta ou atualiza a visibilidade do elemento.
            $("avatarIniciais").hidden = false;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (btnRemoverFoto) {
            // Consulta ou atualiza a visibilidade do elemento.
            btnRemoverFoto.hidden = true;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Carrega a foto e controla as iniciais e a opção de remoção conforme o resultado.
    function mostrarFoto(
        // Usa o valor de url na expressão em andamento.
        url,
        // Compõe a operação com a expressão permitirRemocao = true.
        permitirRemocao = true
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Define imagem com o valor ou expressão indicada.
        const imagem = $("imgPerfil");

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!imagem || !url) {
            // Executa mostrarIniciais para atualizar esta etapa do painel.
            mostrarIniciais();
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define a função executada nesta operação.
        imagem.onload = () => {
            // Consulta ou atualiza a visibilidade do elemento.
            imagem.hidden = false;

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if ($("avatarIniciais")) {
                // Consulta ou atualiza a visibilidade do elemento.
                $("avatarIniciais").hidden = true;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (btnRemoverFoto) {
                // Consulta ou atualiza a visibilidade do elemento.
                btnRemoverFoto.hidden =
                    // Compõe a operação com a expressão !permitirRemocao;.
                    !permitirRemocao;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Define a função executada nesta operação.
        imagem.onerror = () => {
            // Compõe a operação com a expressão fotoAtual = "";.
            fotoAtual = "";
            // Executa mostrarIniciais para atualizar esta etapa do painel.
            mostrarIniciais();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Define o endereço da imagem que será carregada.
        imagem.src = url;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Atualiza o indicador de envio e bloqueia os botões relacionados à foto.
    function definirEnviandoFoto(estado) {
        // Compõe a operação com a expressão enviandoFoto = Boolean(estado);.
        enviandoFoto = Boolean(estado);

        // Ativa ou desativa a classe CSS conforme a condição indicada.
        $("avatarWrapper")?.classList.toggle(
            // Fornece o texto literal usado nesta operação.
            "enviando",
            // Usa o valor de enviandoFoto na expressão em andamento.
            enviandoFoto
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define botoes com o valor ou expressão indicada.
        const botoes = [
            // Usa o valor de btnTrocarFoto na expressão em andamento.
            btnTrocarFoto,
            // Usa o valor de btnRemoverFoto na expressão em andamento.
            btnRemoverFoto,
            // Compõe a operação com a expressão $("btnConfirmarRecorte").
            $("btnConfirmarRecorte")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ];

        // Percorre os itens da coleção indicada.
        for (const botao of botoes) {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (botao) {
                // Define se o controle pode receber interação.
                botao.disabled = enviandoFoto;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Confere a presença, o formato e o limite de tamanho do arquivo de imagem.
    function validarArquivoFoto(arquivo) {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!arquivo) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return "Selecione uma imagem.";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!TIPOS_FOTO.has(arquivo.type)) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return "Selecione uma imagem JPEG, PNG ou WEBP.";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (arquivo.size > MAX_FOTO_BYTES) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return "A imagem deve ter no máximo 5 MB.";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna o resultado indicado e encerra esta execução da função.
        return "";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Procura o endereço da foto nos formatos de resposta aceitos.
    function extrairUrlFotoResposta(dados) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return (
            // Compõe a operação com a expressão dados?.fotoUrl ||.
            dados?.fotoUrl ||
            // Compõe a operação com a expressão dados?.foto_perfil ||.
            dados?.foto_perfil ||
            // Compõe a operação com a expressão dados?.foto_url ||.
            dados?.foto_url ||
            // Compõe a operação com a expressão dados?.url ||.
            dados?.url ||
            // Compõe a operação com a expressão dados?.secure_url ||.
            dados?.secure_url ||
            // Compõe a operação com a expressão dados?.dados?.fotoUrl ||.
            dados?.dados?.fotoUrl ||
            // Compõe a operação com a expressão dados?.dados?.foto_perfil ||.
            dados?.dados?.foto_perfil ||
            // Compõe a operação com a expressão dados?.dados?.foto_url ||.
            dados?.dados?.foto_url ||
            // Compõe a operação com a expressão dados?.dados?.url ||.
            dados?.dados?.url ||
            // Compõe a operação com a expressão dados?.usuario?.fotoUrl ||.
            dados?.usuario?.fotoUrl ||
            // Compõe a operação com a expressão dados?.usuario?.foto_perfil ||.
            dados?.usuario?.foto_perfil ||
            // Compõe a operação com a expressão dados?.usuario?.foto_url ||.
            dados?.usuario?.foto_url ||
            // Fornece o texto literal usado nesta operação.
            ""
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Atualiza os campos de foto da conta e da empresa e salva a sessão.
    function atualizarFotoNaSessao(valor) {
        // Define foto com o valor ou expressão indicada.
        const foto = valor || null;

        // Compõe a operação com a expressão usuario.foto_perfil = foto;.
        usuario.foto_perfil = foto;
        // Compõe a operação com a expressão usuario.fotoUrl = foto;.
        usuario.fotoUrl = foto;
        // Compõe a operação com a expressão usuario.foto_url = foto;.
        usuario.foto_url = foto;

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão usuario.empresa &&.
            usuario.empresa &&
            // Compõe a operação com a expressão typeof usuario.empresa === "object".
            typeof usuario.empresa === "object"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão usuario.empresa.foto_perfil = foto;.
            usuario.empresa.foto_perfil = foto;
            // Compõe a operação com a expressão usuario.empresa.foto_url = foto;.
            usuario.empresa.foto_url = foto;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Executa salvarSessao para atualizar esta etapa do painel.
        salvarSessao();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Valida e envia a foto, mostra a prévia e restaura a foto anterior em caso de falha.
    async function enviarArquivoFoto(arquivo) {
        // Define erroValidacao com o valor ou expressão indicada.
        const erroValidacao =
            // Compõe a operação com a expressão validarArquivoFoto(arquivo);.
            validarArquivoFoto(arquivo);

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (erroValidacao) {
            // Compõe a operação com a expressão toast(erroValidacao, "erro");.
            toast(erroValidacao, "erro");
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define fotoAnterior com o valor ou expressão indicada.
        const fotoAnterior = fotoAtual;
        // Define preview com o valor ou expressão indicada.
        const preview =
            // Cria um endereço temporário para exibir a prévia da foto.
            URL.createObjectURL(arquivo);

        // Define formData com o valor ou expressão indicada.
        const formData = new FormData();

        // Acrescenta a foto ao formulário multipart enviado ao servidor.
        formData.append(
            // Fornece o texto literal usado nesta operação.
            "fotoPerfil",
            // Usa o valor de arquivo na expressão em andamento.
            arquivo,
            // Compõe a operação com a expressão arquivo.name.
            arquivo.name
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão definirEnviandoFoto(true);.
        definirEnviandoFoto(true);
        // Compõe a operação com a expressão mostrarFoto(preview, false);.
        mostrarFoto(preview, false);

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Define dados com o valor ou expressão indicada.
            const dados = await requisitar(
                // Fornece o texto literal usado nesta operação.
                "/api/usuarios/upload-foto",
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {
                    // Define a propriedade method com o valor indicado.
                    method: "POST",
                    // Define a propriedade body com o valor indicado.
                    body: formData
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                },
                // Usa o valor de 45000 na expressão em andamento.
                45000
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define novaFoto com o valor ou expressão indicada.
            const novaFoto =
                // Compõe a operação com a expressão extrairUrlFotoResposta(dados);.
                extrairUrlFotoResposta(dados);

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!novaFoto) {
                // Lança o erro indicado para o tratamento de falhas.
                throw new Error(
                    // Fornece o texto literal usado nesta operação.
                    "A foto foi enviada, mas o servidor não retornou o endereço da imagem."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão fotoAtual =.
            fotoAtual =
                // Compõe a operação com a expressão resolverUrlFoto(novaFoto);.
                resolverUrlFoto(novaFoto);

            // Compõe a operação com a expressão atualizarFotoNaSessao(novaFoto);.
            atualizarFotoNaSessao(novaFoto);

            // Compõe a operação com a expressão mostrarFoto(.
            mostrarFoto(
                // Compõe a operação com a expressão adicionarCacheBuster(fotoAtual),.
                adicionarCacheBuster(fotoAtual),
                // Usa o valor de true na expressão em andamento.
                true
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão toast(.
            toast(
                // Fornece o texto literal usado nesta operação.
                "Foto da empresa atualizada."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Trata uma falha ocorrida na operação anterior.
        } catch (erro) {
            // Registra no console a mensagem e os detalhes indicados.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "Erro ao atualizar foto:",
                // Usa o valor de erro na expressão em andamento.
                erro
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão fotoAtual = fotoAnterior;.
            fotoAtual = fotoAnterior;

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (fotoAtual) {
                // Compõe a operação com a expressão mostrarFoto(fotoAtual, true);.
                mostrarFoto(fotoAtual, true);
            // Executa o caminho alternativo da condição anterior.
            } else {
                // Executa mostrarIniciais para atualizar esta etapa do painel.
                mostrarIniciais();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão toast(.
            toast(
                // Compõe a operação com a expressão erro.message ||.
                erro.message ||
                // Fornece o texto literal usado nesta operação.
                "Não foi possível atualizar a foto.",
                // Fornece o texto literal usado nesta operação.
                "erro"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Executa a finalização após sucesso ou falha.
        } finally {
            // Libera os recursos do endereço temporário da prévia.
            URL.revokeObjectURL(preview);

            // Compõe a operação com a expressão inputFoto.value = "";.
            inputFoto.value = "";
            // Compõe a operação com a expressão arquivoFotoSelecionado = null;.
            arquivoFotoSelecionado = null;

            // Compõe a operação com a expressão definirEnviandoFoto(false);.
            definirEnviandoFoto(false);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ======================================================
    // RECORTE DA FOTO
    // ======================================================

    // Libera a instância do editor de recorte e limpa sua referência.
    function destruirCropper() {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (cropper) {
            // Libera o editor de recorte e seus recursos.
            cropper.destroy();
            // Compõe a operação com a expressão cropper = null;.
            cropper = null;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Encerra o editor, fecha o modal e limpa a imagem e o campo de arquivo.
    function fecharRecorte() {
        // Executa destruirCropper para atualizar esta etapa do painel.
        destruirCropper();
        // Compõe a operação com a expressão fecharModal($("modalRecorte"));.
        fecharModal($("modalRecorte"));

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (imagemParaCortar) {
            // Compõe a operação com a expressão imagemParaCortar.onload = null;.
            imagemParaCortar.onload = null;
            // Compõe a operação com a expressão imagemParaCortar.removeAttribute("src");.
            imagemParaCortar.removeAttribute("src");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão inputFoto.value = "";.
        inputFoto.value = "";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define fotoSessao com o valor ou expressão indicada.
    const fotoSessao =
        // Compõe a operação com a expressão usuario.foto_perfil ||.
        usuario.foto_perfil ||
        // Compõe a operação com a expressão usuario.fotoUrl ||.
        usuario.fotoUrl ||
        // Compõe a operação com a expressão usuario.foto_url ||.
        usuario.foto_url ||
        // Compõe a operação com a expressão empresa.foto_perfil ||.
        empresa.foto_perfil ||
        // Compõe a operação com a expressão empresa.foto_url ||.
        empresa.foto_url ||
        // Fornece o texto literal usado nesta operação.
        "";

    // Compõe a operação com a expressão fotoAtual = resolverUrlFoto(fotoSessao);.
    fotoAtual = resolverUrlFoto(fotoSessao);

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (fotoAtual) {
        // Compõe a operação com a expressão mostrarFoto(fotoAtual);.
        mostrarFoto(fotoAtual);
    // Executa o caminho alternativo da condição anterior.
    } else {
        // Executa mostrarIniciais para atualizar esta etapa do painel.
        mostrarIniciais();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Registra a função que responderá ao evento indicado.
    btnTrocarFoto?.addEventListener("click", () => {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (enviandoFoto) return;

        // Compõe a operação com a expressão inputFoto.value = "";.
        inputFoto.value = "";
        // Compõe a operação com a expressão inputFoto.click();.
        inputFoto.click();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Registra a função que responderá ao evento indicado.
    inputFoto.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "change",
        // Define a função executada nesta operação.
        async (evento) => {
            // Define arquivo com o valor ou expressão indicada.
            const arquivo =
                // Compõe a operação com a expressão evento.target.files?.[0];.
                evento.target.files?.[0];

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!arquivo) return;

            // Define erroValidacao com o valor ou expressão indicada.
            const erroValidacao =
                // Compõe a operação com a expressão validarArquivoFoto(arquivo);.
                validarArquivoFoto(arquivo);

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (erroValidacao) {
                // Compõe a operação com a expressão toast(erroValidacao, "erro");.
                toast(erroValidacao, "erro");
                // Compõe a operação com a expressão inputFoto.value = "";.
                inputFoto.value = "";
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão arquivoFotoSelecionado = arquivo;.
            arquivoFotoSelecionado = arquivo;

            // Define possuiEditor com o valor ou expressão indicada.
            const possuiEditor =
                // Compõe a operação com a expressão typeof window.Cropper === "function" &&.
                typeof window.Cropper === "function" &&
                // Compõe a operação com a expressão imagemParaCortar &&.
                imagemParaCortar &&
                // Compõe a operação com a expressão $("modalRecorte") &&.
                $("modalRecorte") &&
                // Compõe a operação com a expressão $("btnConfirmarRecorte");.
                $("btnConfirmarRecorte");

            /*
             * Caso o Cropper ou o modal não estejam carregados,
             * a foto é enviada normalmente sem impedir o usuário.
             */
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!possuiEditor) {
                // Aguarda a conclusão da operação assíncrona indicada.
                await enviarArquivoFoto(arquivo);
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define leitor com o valor ou expressão indicada.
            const leitor = new FileReader();

            // Define a função executada nesta operação.
            leitor.onload = () => {
                // Executa destruirCropper para atualizar esta etapa do painel.
                destruirCropper();

                // Define a função executada nesta operação.
                imagemParaCortar.onload = () => {
                    // Compõe a operação com a expressão cropper = new window.Cropper(.
                    cropper = new window.Cropper(
                        // Usa o valor de imagemParaCortar na expressão em andamento.
                        imagemParaCortar,
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        {
                            // Define a propriedade aspectRatio com o valor indicado.
                            aspectRatio: 1,
                            // Define a propriedade viewMode com o valor indicado.
                            viewMode: 1,
                            // Define a propriedade dragMode com o valor indicado.
                            dragMode: "move",
                            // Define a propriedade autoCropArea com o valor indicado.
                            autoCropArea: 0.88,
                            // Define a propriedade responsive com o valor indicado.
                            responsive: true,
                            // Define a propriedade guides com o valor indicado.
                            guides: false,
                            // Define a propriedade background com o valor indicado.
                            background: false,
                            // Define a propriedade toggleDragModeOnDblclick com o valor indicado.
                            toggleDragModeOnDblclick: false
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        }
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                };

                // Define o endereço da imagem que será carregada.
                imagemParaCortar.src =
                    // Compõe a operação com a expressão String(leitor.result || "");.
                    String(leitor.result || "");

                // Compõe a operação com a expressão abrirModal($("modalRecorte"));.
                abrirModal($("modalRecorte"));
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            };

            // Define a função executada nesta operação.
            leitor.onerror = () => {
                // Compõe a operação com a expressão toast(.
                toast(
                    // Fornece o texto literal usado nesta operação.
                    "Não foi possível abrir a imagem selecionada.",
                    // Fornece o texto literal usado nesta operação.
                    "erro"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Compõe a operação com a expressão inputFoto.value = "";.
                inputFoto.value = "";
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            };

            // Lê o arquivo como um endereço de imagem para o editor.
            leitor.readAsDataURL(arquivo);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    $("btnCancelarRecorte")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Usa o valor de fecharRecorte na expressão em andamento.
        fecharRecorte
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    $("modalRecorte")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        (evento) => {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão evento.target === $("modalRecorte") &&.
                evento.target === $("modalRecorte") &&
                // Compõe a operação com a expressão !enviandoFoto.
                !enviandoFoto
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Executa fecharRecorte para atualizar esta etapa do painel.
                fecharRecorte();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    $("btnConfirmarRecorte")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        async () => {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (enviandoFoto) return;

            /*
             * Compatibilidade com versões diferentes do Cropper.
             * Se getCroppedCanvas não existir, envia a original.
             */
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão !cropper ||.
                !cropper ||
                // Gera o canvas com a região recortada e as dimensões indicadas.
                typeof cropper.getCroppedCanvas !== "function"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Define arquivoOriginal com o valor ou expressão indicada.
                const arquivoOriginal =
                    // Usa o valor de arquivoFotoSelecionado na expressão em andamento.
                    arquivoFotoSelecionado;

                // Executa fecharRecorte para atualizar esta etapa do painel.
                fecharRecorte();

                // Verifica a condição antes de executar a ação ou o bloco seguinte.
                if (arquivoOriginal) {
                    // Aguarda a conclusão da operação assíncrona indicada.
                    await enviarArquivoFoto(
                        // Usa o valor de arquivoOriginal na expressão em andamento.
                        arquivoOriginal
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define canvas com o valor ou expressão indicada.
            const canvas =
                // Gera o canvas com a região recortada e as dimensões indicadas.
                cropper.getCroppedCanvas({
                    // Define a propriedade width com o valor indicado.
                    width: 500,
                    // Define a propriedade height com o valor indicado.
                    height: 500,
                    // Define a propriedade imageSmoothingEnabled com o valor indicado.
                    imageSmoothingEnabled: true,
                    // Define a propriedade imageSmoothingQuality com o valor indicado.
                    imageSmoothingQuality: "high"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!canvas) {
                // Compõe a operação com a expressão toast(.
                toast(
                    // Fornece o texto literal usado nesta operação.
                    "Não foi possível processar o recorte.",
                    // Fornece o texto literal usado nesta operação.
                    "erro"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Converte o canvas em dados binários para criar o arquivo de foto.
            canvas.toBlob(
                // Define a função executada nesta operação.
                async (blob) => {
                    // Verifica a condição antes de executar a ação ou o bloco seguinte.
                    if (!blob) {
                        // Compõe a operação com a expressão toast(.
                        toast(
                            // Fornece o texto literal usado nesta operação.
                            "Não foi possível gerar a nova foto.",
                            // Fornece o texto literal usado nesta operação.
                            "erro"
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );

                        // Encerra esta execução da função sem retornar um valor.
                        return;
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }

                    // Define arquivo com o valor ou expressão indicada.
                    const arquivo = new File(
                        // Compõe a operação com a expressão [blob],.
                        [blob],
                        // Fornece o texto literal usado nesta operação.
                        "foto-empresa.webp",
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        {
                            // Define a propriedade type com o valor indicado.
                            type: "image/webp"
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        }
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                    // Executa fecharRecorte para atualizar esta etapa do painel.
                    fecharRecorte();

                    // Aguarda a conclusão da operação assíncrona indicada.
                    await enviarArquivoFoto(
                        // Usa o valor de arquivo na expressão em andamento.
                        arquivo
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                },
                // Fornece o texto literal usado nesta operação.
                "image/webp",
                // Compõe a operação com a expressão 0.9.
                0.9
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // ======================================================
    // REMOVER FOTO
    // ======================================================

    // Registra a função que responderá ao evento indicado.
    btnRemoverFoto?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        async () => {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (enviandoFoto) return;

            // Define confirmado com o valor ou expressão indicada.
            const confirmado = await confirmar({
                // Define a propriedade titulo com o valor indicado.
                titulo: "Remover foto?",
                // Define a propriedade texto com o valor indicado.
                texto:
                    // Fornece o texto literal usado nesta operação.
                    "A imagem atual será removida e as iniciais da empresa voltarão a aparecer.",
                // Define a propriedade botao com o valor indicado.
                botao: "Remover foto"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!confirmado) return;

            // Compõe a operação com a expressão definirEnviandoFoto(true);.
            definirEnviandoFoto(true);

            // Inicia a operação cujas falhas serão tratadas no catch.
            try {
                // Aguarda a conclusão da operação assíncrona indicada.
                await requisitar(
                    // Fornece o texto literal usado nesta operação.
                    "/api/usuarios/remover-foto",
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    {
                        // Define a propriedade method com o valor indicado.
                        method: "DELETE"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Compõe a operação com a expressão fotoAtual = "";.
                fotoAtual = "";

                // Compõe a operação com a expressão atualizarFotoNaSessao(null);.
                atualizarFotoNaSessao(null);
                // Executa mostrarIniciais para atualizar esta etapa do painel.
                mostrarIniciais();

                // Compõe a operação com a expressão toast(.
                toast(
                    // Fornece o texto literal usado nesta operação.
                    "Foto removida com sucesso."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Trata uma falha ocorrida na operação anterior.
            } catch (erro) {
                // Registra no console a mensagem e os detalhes indicados.
                console.error(
                    // Fornece o texto literal usado nesta operação.
                    "Erro ao remover foto:",
                    // Usa o valor de erro na expressão em andamento.
                    erro
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Compõe a operação com a expressão toast(.
                toast(
                    // Compõe a operação com a expressão erro.message ||.
                    erro.message ||
                    // Fornece o texto literal usado nesta operação.
                    "Não foi possível remover a foto.",
                    // Fornece o texto literal usado nesta operação.
                    "erro"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Executa a finalização após sucesso ou falha.
            } finally {
                // Compõe a operação com a expressão definirEnviandoFoto(false);.
                definirEnviandoFoto(false);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // ======================================================
    // MENU E SAÍDA
    // ======================================================

    // Define btnConfig com o valor ou expressão indicada.
    const btnConfig = $("btnConfig");
    // Define menuConfig com o valor ou expressão indicada.
    const menuConfig = $("menuConfig");

    // Oculta o menu da conta e atualiza o atributo de acessibilidade.
    function fecharMenu() {
        // Remove a classe CSS associada ao estado visual indicado.
        menuConfig?.classList.remove("mostrar");

        // Define o atributo indicado no elemento.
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
    btnConfig?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        (evento) => {
            // Impede que o evento alcance os elementos ancestrais.
            evento.stopPropagation();

            // Define aberto com o valor ou expressão indicada.
            const aberto =
                // Ativa ou desativa a classe CSS conforme a condição indicada.
                menuConfig?.classList.toggle(
                    // Fornece o texto literal usado nesta operação.
                    "mostrar"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Define o atributo indicado no elemento.
            btnConfig.setAttribute(
                // Fornece o texto literal usado nesta operação.
                "aria-expanded",
                // Compõe a operação com a expressão String(Boolean(aberto)).
                String(Boolean(aberto))
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    document.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        (evento) => {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão menuConfig &&.
                menuConfig &&
                // Compõe a operação com a expressão btnConfig &&.
                btnConfig &&
                // Compõe a operação com a expressão !menuConfig.contains(evento.target) &&.
                !menuConfig.contains(evento.target) &&
                // Compõe a operação com a expressão !btnConfig.contains(evento.target).
                !btnConfig.contains(evento.target)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Executa fecharMenu para atualizar esta etapa do painel.
                fecharMenu();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Registra a função que responderá ao evento indicado.
    $("gatilhoSair")?.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "click",
        // Define a função executada nesta operação.
        async (evento) => {
            // Impede a ação padrão do navegador para este evento.
            evento.preventDefault();
            // Executa fecharMenu para atualizar esta etapa do painel.
            fecharMenu();

            // Define confirmado com o valor ou expressão indicada.
            const confirmado = await confirmar({
                // Define a propriedade titulo com o valor indicado.
                titulo: "Encerrar sessão?",
                // Define a propriedade texto com o valor indicado.
                texto:
                    // Fornece o texto literal usado nesta operação.
                    "Você precisará entrar novamente para acessar o painel.",
                // Define a propriedade botao com o valor indicado.
                botao: "Sim, sair"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (confirmado) {
                // Executa limparSessao para atualizar esta etapa do painel.
                limparSessao();
                // Abre o destino substituindo a entrada atual no histórico.
                window.location.replace(LOGIN_URL);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // ======================================================
    // INDICADORES
    // ======================================================

    // Formata a contagem com separadores brasileiros e sem casas decimais.
    function formatarNumero(valor) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return new Intl.NumberFormat(
            // Fornece o texto literal usado nesta operação.
            "pt-BR",
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade maximumFractionDigits com o valor indicado.
                maximumFractionDigits: 0
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Compõe a operação com a expressão ).format(Number(valor) || 0);.
        ).format(Number(valor) || 0);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Obtém uma lista diretamente da resposta ou de uma das chaves indicadas.
    function extrairLista(dados, chaves) {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (Array.isArray(dados)) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return dados;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Percorre os itens da coleção indicada.
        for (const chave of chaves) {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (Array.isArray(dados?.[chave])) {
                // Retorna o resultado indicado e encerra esta execução da função.
                return dados[chave];
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna o resultado indicado e encerra esta execução da função.
        return [];
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Compara os campos de proprietário com a conta atual e aceita itens sem proprietário informado.
    function veiculoPertenceAoUsuario(veiculo) {
        // Define proprietario com o valor ou expressão indicada.
        const proprietario =
            // Compõe a operação com a expressão veiculo.usuario_id ??.
            veiculo.usuario_id ??
            // Compõe a operação com a expressão veiculo.usuarioId ??.
            veiculo.usuarioId ??
            // Compõe a operação com a expressão veiculo.empresa_usuario_id ??.
            veiculo.empresa_usuario_id ??
            // Compõe a operação com a expressão veiculo.vendedor_id ??.
            veiculo.vendedor_id ??
            // Compõe a operação com a expressão veiculo.anunciante_id;.
            veiculo.anunciante_id;

        // Retorna o resultado indicado e encerra esta execução da função.
        return (
            // Compõe a operação com a expressão proprietario == null ||.
            proprietario == null ||
            // Compõe a operação com a expressão String(proprietario) ===.
            String(proprietario) ===
                // Compõe a operação com a expressão String(usuarioId).
                String(usuarioId)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Consulta veículos e conversas em paralelo e atualiza os indicadores do painel.
    async function carregarResumo() {
        // Define elementoVeiculos com o valor ou expressão indicada.
        const elementoVeiculos =
            // Compõe a operação com a expressão $("totalVeiculos");.
            $("totalVeiculos");

        // Define elementoConversas com o valor ou expressão indicada.
        const elementoConversas =
            // Compõe a operação com a expressão $("totalConversas");.
            $("totalConversas");

        // Define elementoVisualizacoes com o valor ou expressão indicada.
        const elementoVisualizacoes =
            // Compõe a operação com a expressão $("totalVisualizacoes");.
            $("totalVisualizacoes");

        // Compõe a operação com a expressão const [.
        const [
            // Usa o valor de resultadoVeiculos na expressão em andamento.
            resultadoVeiculos,
            // Usa o valor de resultadoConversas na expressão em andamento.
            resultadoConversas
        // Aguarda as consultas e preserva os resultados individuais de sucesso ou falha.
        ] = await Promise.allSettled([
            // Compõe a operação com a expressão requisitar(.
            requisitar(
                // Fornece o texto literal usado nesta operação.
                "/api/veiculos",
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {
                    // Define a propriedade method com o valor indicado.
                    method: "GET"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ),

            // Compõe a operação com a expressão requisitar(.
            requisitar(
                // Fornece o texto literal usado nesta operação.
                "/api/conversas",
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {
                    // Define a propriedade method com o valor indicado.
                    method: "GET"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ]);

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão resultadoVeiculos.status ===.
            resultadoVeiculos.status ===
            // Fornece o texto literal usado nesta operação.
            "fulfilled"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Define veiculos com o valor ou expressão indicada.
            const veiculos = extrairLista(
                // Compõe a operação com a expressão resultadoVeiculos.value,.
                resultadoVeiculos.value,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Fornece o texto literal usado nesta operação.
                    "veiculos",
                    // Fornece o texto literal usado nesta operação.
                    "dados",
                    // Fornece o texto literal usado nesta operação.
                    "resultados"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
            // Mantém os itens que atendem à condição indicada.
            ).filter(
                // Usa o valor de veiculoPertenceAoUsuario na expressão em andamento.
                veiculoPertenceAoUsuario
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define visualizacoes com o valor ou expressão indicada.
            const visualizacoes =
                // Acumula os valores da coleção com a função indicada.
                veiculos.reduce(
                    // Define a função executada nesta operação.
                    (total, veiculo) => {
                        // Define quantidade com o valor ou expressão indicada.
                        const quantidade =
                            // Compõe a operação com a expressão veiculo.total_visualizacoes ??.
                            veiculo.total_visualizacoes ??
                            // Compõe a operação com a expressão veiculo.visualizacoes ??.
                            veiculo.visualizacoes ??
                            // Compõe a operação com a expressão veiculo.views ??.
                            veiculo.views ??
                            // Usa o valor de 0 na expressão em andamento.
                            0;

                        // Retorna o resultado indicado e encerra esta execução da função.
                        return (
                            // Compõe a operação com a expressão total +.
                            total +
                            // Compõe a operação com a expressão (Number(quantidade) || 0).
                            (Number(quantidade) || 0)
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    },
                    // Usa o valor de 0 na expressão em andamento.
                    0
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (elementoVeiculos) {
                // Atualiza o texto exibido pelo elemento.
                elementoVeiculos.textContent =
                    // Compõe a operação com a expressão formatarNumero(.
                    formatarNumero(
                        // Compõe a operação com a expressão veiculos.length.
                        veiculos.length
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (elementoVisualizacoes) {
                // Atualiza o texto exibido pelo elemento.
                elementoVisualizacoes.textContent =
                    // Compõe a operação com a expressão formatarNumero(.
                    formatarNumero(
                        // Usa o valor de visualizacoes na expressão em andamento.
                        visualizacoes
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Executa o caminho alternativo da condição anterior.
        } else {
            // Registra no console a mensagem e os detalhes indicados.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "Erro ao carregar veículos:",
                // Compõe a operação com a expressão resultadoVeiculos.reason.
                resultadoVeiculos.reason
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (elementoVeiculos) {
                // Atualiza o texto exibido pelo elemento.
                elementoVeiculos.textContent = "–";
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (elementoVisualizacoes) {
                // Atualiza o texto exibido pelo elemento.
                elementoVisualizacoes.textContent = "–";
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão resultadoConversas.status ===.
            resultadoConversas.status ===
            // Fornece o texto literal usado nesta operação.
            "fulfilled"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Define conversas com o valor ou expressão indicada.
            const conversas = extrairLista(
                // Compõe a operação com a expressão resultadoConversas.value,.
                resultadoConversas.value,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Fornece o texto literal usado nesta operação.
                    "conversas",
                    // Fornece o texto literal usado nesta operação.
                    "dados",
                    // Fornece o texto literal usado nesta operação.
                    "resultados"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define usuarios com o valor ou expressão indicada.
            const usuarios = new Set();

            // Percorre os itens da coleção indicada.
            for (const conversa of conversas) {
                // Define outroUsuarioId com o valor ou expressão indicada.
                const outroUsuarioId =
                    // Compõe a operação com a expressão Number(.
                    Number(
                        // Compõe a operação com a expressão conversa.outro_usuario_id.
                        conversa.outro_usuario_id
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Verifica a condição antes de executar a ação ou o bloco seguinte.
                if (
                    // Compõe a operação com a expressão Number.isInteger(.
                    Number.isInteger(
                        // Usa o valor de outroUsuarioId na expressão em andamento.
                        outroUsuarioId
                    // Compõe a operação com a expressão ) &&.
                    ) &&
                    // Compõe a operação com a expressão outroUsuarioId > 0.
                    outroUsuarioId > 0
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Compõe a operação com a expressão usuarios.add(.
                    usuarios.add(
                        // Usa o valor de outroUsuarioId na expressão em andamento.
                        outroUsuarioId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define totalConversas com o valor ou expressão indicada.
            const totalConversas =
                // Compõe a operação com a expressão usuarios.size ||.
                usuarios.size ||
                // Compõe a operação com a expressão conversas.length;.
                conversas.length;

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (elementoConversas) {
                // Atualiza o texto exibido pelo elemento.
                elementoConversas.textContent =
                    // Compõe a operação com a expressão formatarNumero(.
                    formatarNumero(
                        // Usa o valor de totalConversas na expressão em andamento.
                        totalConversas
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Executa o caminho alternativo da condição anterior.
        } else {
            // Registra no console a mensagem e os detalhes indicados.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "Erro ao carregar conversas:",
                // Compõe a operação com a expressão resultadoConversas.reason.
                resultadoConversas.reason
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (elementoConversas) {
                // Atualiza o texto exibido pelo elemento.
                elementoConversas.textContent = "–";
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Remove a classe CSS associada ao estado visual indicado.
        $("stats")?.classList.remove(
            // Fornece o texto literal usado nesta operação.
            "carregando"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão resultadoVeiculos.status ===.
            resultadoVeiculos.status ===
                // Fornece o texto literal usado nesta operação.
                "rejected" &&
            // Compõe a operação com a expressão resultadoConversas.status ===.
            resultadoConversas.status ===
                // Fornece o texto literal usado nesta operação.
                "rejected"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão toast(.
            toast(
                // Fornece o texto literal usado nesta operação.
                "Não foi possível atualizar o resumo do painel.",
                // Fornece o texto literal usado nesta operação.
                "erro"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ======================================================
    // TECLADO E INICIALIZAÇÃO
    // ======================================================

    // Registra a função que responderá ao evento indicado.
    document.addEventListener(
        // Fornece o texto literal usado nesta operação.
        "keydown",
        // Define a função executada nesta operação.
        (evento) => {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (evento.key !== "Escape") {
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão $("modalConfirma") &&.
                $("modalConfirma") &&
                // Consulta ou atualiza a visibilidade do elemento.
                !$("modalConfirma").hidden
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Compõe a operação com a expressão responderConfirmacao(false);.
                responderConfirmacao(false);
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão $("modalRecorte") &&.
                $("modalRecorte") &&
                // Consulta ou atualiza a visibilidade do elemento.
                !$("modalRecorte").hidden &&
                // Compõe a operação com a expressão !enviandoFoto.
                !enviandoFoto
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Executa fecharRecorte para atualizar esta etapa do painel.
                fecharRecorte();
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Executa fecharMenu para atualizar esta etapa do painel.
            fecharMenu();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Trata uma falha ocorrida na operação anterior.
    carregarResumo().catch((erro) => {
        // Registra no console a mensagem e os detalhes indicados.
        console.error(
            // Fornece o texto literal usado nesta operação.
            "Erro inesperado ao montar o painel:",
            // Usa o valor de erro na expressão em andamento.
            erro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Remove a classe CSS associada ao estado visual indicado.
        $("stats")?.classList.remove(
            // Fornece o texto literal usado nesta operação.
            "carregando"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
});