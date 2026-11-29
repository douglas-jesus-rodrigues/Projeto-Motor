// Ativa o modo estrito do JavaScript.
"use strict";

/* ==========================================================
   MotorFlex — Meus Favoritos
   Os ids dos favoritos ficam no localStorage ("favoritos_veiculos",
   a mesma chave usada pelas outras páginas) e os dados dos
   veículos vêm de /api/veiculos.

   Segurança: nada vindo do servidor entra na página como HTML
   (só textContent / atributos validados); URLs de imagem são
   validadas; o localStorage é sanitizado antes de usar.
   ========================================================== */
// Inicia a função que isola o estado e os utilitários desta página.
(() => {
    /* ---------- CONFIG ---------- */
    // Define CHAVE_FAVORITOS com o valor ou expressão indicada.
    const CHAVE_FAVORITOS = "favoritos_veiculos";
    // Define CHAVE_ORDEM com o valor ou expressão indicada.
    const CHAVE_ORDEM = "favoritos_ordem";
    // Define API_VEICULOS com o valor ou expressão indicada.
    const API_VEICULOS = "/api/veiculos";
    // Define LIMITE_FAVORITOS com o valor ou expressão indicada.
    const LIMITE_FAVORITOS = 500;
    // Define TEMPO_REQUISICAO com o valor ou expressão indicada.
    const TEMPO_REQUISICAO = 15000;
    // Define TEMPO_DESFAZER com o valor ou expressão indicada.
    const TEMPO_DESFAZER = 7000;
    // Define IMG_PADRAO com o valor ou expressão indicada.
    const IMG_PADRAO = "/imagens/sem-foto.jpg";
    // Define DETALHES com o valor ou expressão indicada.
    const DETALHES = "/pages/detalhes-veiculo.html";
    // Define PAGINA_INICIO com o valor ou expressão indicada.
    const PAGINA_INICIO = "/pages/index.html";

    // AJUSTE AQUI: para onde o "Voltar" leva em cada tipo de conta
    // Define PAINEIS com o valor ou expressão indicada.
    const PAINEIS = {
        // Define a propriedade individual com os valores ou a função indicados.
        individual: "/pages/painel-cliente.html",
        // Define a propriedade empresa com os valores ou a função indicados.
        empresa:    "/pages/painel-empresa.html",
        // Define a propriedade admin com os valores ou a função indicados.
        admin:      "/pages/painel-admin.html"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };
    // Define PAINEL_PADRAO com o valor ou expressão indicada.
    const PAINEL_PADRAO = "/pages/painel-cliente.html";

    // Define NS_SVG com o valor ou expressão indicada.
    const NS_SVG = "http://www.w3.org/2000/svg";

    /* ---------- UTILITÁRIOS ---------- */
    // Executa ou complementa a operação indicada nesta linha.
    const $ = (id) => document.getElementById(id);
    // Define a formatação de preços em reais sem casas decimais.
    const brl = (n) => Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
    // Define a conversão numérica que retorna null para valores vazios ou inválidos.
    const numero = (v) => { const n = Number(v); return v != null && v !== "" && Number.isFinite(n) ? n : null; };
    // Define a normalização de texto sem acentos, espaços externos ou maiúsculas.
    const normalizar = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    // Escolhe a palavra veículo no singular ou plural conforme a quantidade.
    const pluralVeiculos = (n) => (n === 1 ? "veículo" : "veículos");

    // Cria um elemento HTML e aplica a classe e o texto recebidos.
    function el(tag, classe, texto) {
        // Define e com o valor ou expressão indicada.
        const e = document.createElement(tag);
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (classe) e.className = classe;
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (texto != null) e.textContent = texto;
        // Retorna o resultado indicado e encerra esta execução da função.
        return e;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
    // Cria um SVG que referencia um dos símbolos de ícone definidos na página.
    function icone(nome, extra = "") {
        // Define svg com o valor ou expressão indicada.
        const svg = document.createElementNS(NS_SVG, "svg");
        // Define o atributo informado para apresentação, navegação ou acessibilidade.
        svg.setAttribute("class", `ic ${extra}`.trim());
        // Define o atributo informado para apresentação, navegação ou acessibilidade.
        svg.setAttribute("aria-hidden", "true");
        // Define uso com o valor ou expressão indicada.
        const uso = document.createElementNS(NS_SVG, "use");
        // Define o atributo informado para apresentação, navegação ou acessibilidade.
        uso.setAttribute("href", `#i-${nome}`);
        // Acrescenta os elementos indicados ao conteúdo deste elemento.
        svg.appendChild(uso);
        // Retorna o resultado indicado e encerra esta execução da função.
        return svg;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
    // Adia a chamada e renova a espera enquanto novos eventos chegam.
    function debounce(fn, ms) {
        // Inicializa t com o valor ou expressão indicada.
        let t = 0;
        // Retorna o resultado indicado e encerra esta execução da função.
        return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Só aceita imagem https ou do próprio site; bloqueia javascript:, data:, http externo e caminhos com "..".
    // Valida o endereço da foto e retorna a imagem padrão quando necessário.
    function urlImagem(img) {
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (!img || typeof img !== "string") return IMG_PADRAO;
        // Define s com o valor ou expressão indicada.
        const s = img.trim();
        // Inicializa u com o valor ou expressão indicada.
        let u;
        // Tenta executar a operação e encaminha possíveis falhas ao catch.
        try { u = new URL(s, `${location.origin}/uploads/`); } catch { return IMG_PADRAO; }
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (u.protocol !== "https:" && u.origin !== location.origin) return IMG_PADRAO;
        // Define relativo com o valor ou expressão indicada.
        const relativo = !/^([a-z][a-z0-9+.-]*:|\/)/i.test(s);
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (relativo && !u.pathname.startsWith("/uploads/")) return IMG_PADRAO;
        // Retorna o resultado indicado e encerra esta execução da função.
        return u.href;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    /* ---------- FAVORITOS (localStorage) ---------- */
    // Lê e sanitiza: só números/textos curtos, sem duplicados, com limite. Preserva o tipo original de cada id.
    // Lê os favoritos e filtra tipos inválidos, duplicados e entradas acima do limite.
    function lerFavoritos() {
        // Tenta executar a operação e encaminha possíveis falhas ao catch.
        try {
            // Define dados com o valor ou expressão indicada.
            const dados = JSON.parse(localStorage.getItem(CHAVE_FAVORITOS));
            // Verifica a condição e executa as ações indicadas quando ela é atendida.
            if (!Array.isArray(dados)) return [];
            // Define vistos com o valor ou expressão indicada.
            const vistos = new Set(), lista = [];
            // Percorre a coleção indicada e processa seus itens.
            for (const x of dados) {
                // Verifica a condição e executa as ações indicadas quando ela é atendida.
                if (typeof x !== "number" && typeof x !== "string") continue;
                // Define k com o valor ou expressão indicada.
                const k = String(x).trim();
                // Verifica a condição e executa as ações indicadas quando ela é atendida.
                if (!k || k.length > 64 || vistos.has(k)) continue;
                // Executa ou complementa a operação indicada nesta linha.
                vistos.add(k);
                // Executa ou complementa a operação indicada nesta linha.
                lista.push(x);
                // Verifica a condição e executa as ações indicadas quando ela é atendida.
                if (lista.length >= LIMITE_FAVORITOS) break;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
            // Retorna o resultado indicado e encerra esta execução da função.
            return lista;
        // Trata a falha da operação anterior com a alternativa indicada.
        } catch { return []; }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
    // Grava a lista de favoritos e informa se a gravação funcionou.
    function salvarFavoritos(lista) {
        // Tenta executar a operação e encaminha possíveis falhas ao catch.
        try { localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(lista)); return true; }
        // Trata a falha da operação anterior com a alternativa indicada.
        catch { return false; }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    /* ---------- SESSÃO (só para saber para qual painel voltar) ---------- */
    // Procura o tipo ou cargo da conta para escolher o destino do botão Voltar.
    function tipoDaConta() {
        // Percorre a coleção indicada e processa seus itens.
        for (const armazenamento of [localStorage, sessionStorage]) {
            // Percorre a coleção indicada e processa seus itens.
            for (const chave of ["usuario", "usuario_logado"]) {
                // Tenta executar a operação e encaminha possíveis falhas ao catch.
                try {
                    // Define u com o valor ou expressão indicada.
                    const u = JSON.parse(armazenamento.getItem(chave));
                    // Verifica a condição e executa as ações indicadas quando ela é atendida.
                    if (u && typeof u === "object") {
                        // Define base com o valor ou expressão indicada.
                        const base = u.usuario && typeof u.usuario === "object" ? u.usuario : u;
                        // Retorna o resultado indicado e encerra esta execução da função.
                        return String(base.tipo || base.cargo || "individual").toLowerCase().trim();
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Trata a falha da operação anterior com a alternativa indicada.
                } catch { /* sessão ilegível: ignora */ }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
        // Retorna o resultado indicado e encerra esta execução da função.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    /* ---------- DADOS ---------- */
    // Identifica anúncios vendidos ou pausados pelo texto de status recebido.
    function statusAnuncio(v) {
        // Define s com o valor ou expressão indicada.
        const s = String(v.status_anuncio || v.status || "");
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (/vend/i.test(s)) return { cls: "vendido", texto: "Vendido" };
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (/paus|inativ/i.test(s)) return { cls: "pausado", texto: "Pausado" };
        // Retorna o resultado indicado e encerra esta execução da função.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Converte os dados do veículo para o formato usado nesta página.
    function normalizarVeiculo(v) {
        // Define marca com o valor ou expressão indicada.
        const marca = String(v.marca_nome || v.marca || "").trim();
        // Define modelo com o valor ou expressão indicada.
        const modelo = String(v.modelo_nome || v.modelo || "").trim();
        // Define versao com o valor ou expressão indicada.
        const versao = String(v.versao || "").trim();
        // Define anoFab com o valor ou expressão indicada.
        const anoFab = numero(v.ano_fabricacao), anoMod = numero(v.ano_modelo);
        // Retorna o resultado indicado e encerra esta execução da função.
        return {
            // Define a propriedade id com os valores ou a função indicados.
            id: String(v.id), marca, modelo, versao, anoFab, anoMod,
            // Define a propriedade km com os valores ou a função indicados.
            km: numero(v.quilometragem), preco: numero(v.preco),
            // Define a propriedade imagem com os valores ou a função indicados.
            imagem: urlImagem(v.imagem), status: statusAnuncio(v),
            // Define a propriedade texto com os valores ou a função indicados.
            texto: normalizar(`${marca} ${modelo} ${versao} ${anoMod ?? ""}`)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Consulta os veículos com limite de tempo e valida a resposta recebida.
    async function buscarVeiculos() {
        // Cria o controlador que permite cancelar a requisição HTTP.
        const controle = new AbortController();
        // Agenda o cancelamento da requisição após o tempo máximo configurado.
        const relogio = setTimeout(() => controle.abort(), TEMPO_REQUISICAO);
        // Tenta executar a operação e encaminha possíveis falhas ao catch.
        try {
            // Define token com o valor ou expressão indicada.
            const token = localStorage.getItem("token") || sessionStorage.getItem("token");
            // Define resp com o valor ou expressão indicada.
            const resp = await fetch(API_VEICULOS, {
                // Define a propriedade headers com os valores ou a função indicados.
                headers: { Accept: "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
                // Define a propriedade credentials com os valores ou a função indicados.
                credentials: "same-origin",
                // Define a propriedade signal com os valores ou a função indicados.
                signal: controle.signal
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
            // Verifica a condição e executa as ações indicadas quando ela é atendida.
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            // Define dados com o valor ou expressão indicada.
            const dados = await resp.json();
            // Verifica a condição e executa as ações indicadas quando ela é atendida.
            if (dados && dados.sucesso === false) throw new Error(dados.mensagem || "Erro no servidor");
            // Define lista com o valor ou expressão indicada.
            const lista = Array.isArray(dados) ? dados : dados && dados.veiculos;
            // Verifica a condição e executa as ações indicadas quando ela é atendida.
            if (!Array.isArray(lista)) throw new Error("Resposta inválida do servidor");
            // Retorna o resultado indicado e encerra esta execução da função.
            return lista;
        // Inicia a finalização executada após sucesso ou falha.
        } finally {
            // Cancela o aviso ou a execução anteriormente agendada.
            clearTimeout(relogio);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    /* ---------- ESTADO ---------- */
    // Define as funções de comparação para cada opção de ordenação.
    const ORDENS = {
        // Define a propriedade recentes com os valores ou a função indicados.
        recentes: (a, b) => b.pos - a.pos,
        // Define a propriedade menor com os valores ou a função indicados.
        menor: (a, b) => numAsc(a.preco, b.preco),
        // Define a propriedade maior com os valores ou a função indicados.
        maior: (a, b) => numDesc(a.preco, b.preco),
        // Define a propriedade novos com os valores ou a função indicados.
        novos: (a, b) => numDesc(a.anoMod ?? a.anoFab, b.anoMod ?? b.anoFab),
        // Define a propriedade km com os valores ou a função indicados.
        km: (a, b) => numAsc(a.km, b.km),
        // Define a propriedade nome com os valores ou a função indicados.
        nome: (a, b) => `${a.marca} ${a.modelo}`.localeCompare(`${b.marca} ${b.modelo}`, "pt-BR")
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };
    // Compara números em ordem crescente e coloca valores ausentes no final.
    function numAsc(x, y) { return x === y ? 0 : x == null ? 1 : y == null ? -1 : x - y; }     // sem valor vai para o fim
    // Compara números em ordem decrescente e coloca valores ausentes no final.
    function numDesc(x, y) { return x === y ? 0 : x == null ? 1 : y == null ? -1 : y - x; }

    // Reúne os favoritos, o catálogo, os filtros e o estado de erro da página.
    const estado = {
        // Define a propriedade ids com os valores ou a função indicados.
        ids: [],                // favoritos (valores originais do localStorage)
        // Define a propriedade catalogo com os valores ou a função indicados.
        catalogo: new Map(),    // id (texto) -> veículo normalizado
        // Define a propriedade lista com os valores ou a função indicados.
        lista: [],              // favoritos que existem no sistema (com "pos" = ordem em que foram salvos)
        // Define a propriedade ausentes com os valores ou a função indicados.
        ausentes: [],           // favoritos que não existem mais
        // Define a propriedade erro com os valores ou a função indicados.
        erro: false,
        // Define a propriedade busca com os valores ou a função indicados.
        busca: "", marca: "", ordem: "recentes"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };

    /* ---------- ELEMENTOS ---------- */
    // Define grid com o valor ou expressão indicada.
    const grid = $("gridFavoritos"), toolbar = $("toolbar"), resultado = $("resultado");
    // Define inputBusca com o valor ou expressão indicada.
    const inputBusca = $("busca"), selMarca = $("filtroMarca"), selOrdem = $("ordem");
    // Define btnLimparFiltros com o valor ou expressão indicada.
    const btnLimparFiltros = $("btnLimparFiltros"), btnLimparTudo = $("btnLimparTudo");
    // Define aviso com o valor ou expressão indicada.
    const aviso = $("aviso"), stats = $("stats");

    /* ---------- AVISOS E CONFIRMAÇÃO ---------- */
    // Inicializa toastTimer com o valor ou expressão indicada.
    let toastTimer = 0;
    // Exibe um aviso temporário com uma ação opcional, como Desfazer.
    function toast(msg, tipo = "ok", opc = {}) {
        // Define area com o valor ou expressão indicada.
        const area = $("toastArea");
        // Cancela o aviso ou a execução anteriormente agendada.
        clearTimeout(toastTimer);
        // Substitui os elementos filhos pelo conteúdo indicado.
        area.replaceChildren();
        // Define t com o valor ou expressão indicada.
        const t = el("div", `toast toast--${tipo}`);
        // Acrescenta os elementos indicados ao conteúdo deste elemento.
        t.append(icone(tipo === "erro" ? "alert" : "check"), el("span", "toast__msg", msg));
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (opc.acao) {
            // Define b com o valor ou expressão indicada.
            const b = el("button", "toast__acao", opc.acao);
            // Executa ou complementa a operação indicada nesta linha.
            b.type = "button";
            // Registra a reação ao evento indicado, incluindo as ações da função associada.
            b.addEventListener("click", () => { clearTimeout(toastTimer); area.replaceChildren(); opc.aoClicar(); });
            // Acrescenta os elementos indicados ao conteúdo deste elemento.
            t.append(b);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
        // Acrescenta os elementos indicados ao conteúdo deste elemento.
        area.append(t);
        // Acrescenta a classe CSS que ativa o estado visual indicado.
        requestAnimationFrame(() => t.classList.add("on"));
        // Remove a classe CSS que representa o estado visual indicado.
        toastTimer = setTimeout(() => { t.classList.remove("on"); setTimeout(() => t.remove(), 300); }, opc.acao ? TEMPO_DESFAZER : 3800);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define modal com o valor ou expressão indicada.
    const modal = $("modalConfirma");
    // Inicializa resolverConfirma com o valor ou expressão indicada.
    let resolverConfirma = null, focoAnterior = null;
    // Abre o modal de confirmação e retorna uma promessa com a resposta do usuário.
    function confirmar({ titulo, texto, botao }) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return new Promise((resolve) => {
            // Verifica a condição e executa as ações indicadas quando ela é atendida.
            if (resolverConfirma) resolverConfirma(false);
            // Executa ou complementa a operação indicada nesta linha.
            resolverConfirma = resolve;
            // Executa ou complementa a operação indicada nesta linha.
            focoAnterior = document.activeElement;
            // Atualiza o texto exibido no elemento indicado.
            $("confirmaTitulo").textContent = titulo;
            // Atualiza o texto exibido no elemento indicado.
            $("confirmaTexto").textContent = texto;
            // Atualiza o texto exibido no elemento indicado.
            $("confirmaOk").textContent = botao;
            // Atualiza a visibilidade dos elementos conforme o estado atual.
            modal.hidden = false;
            // Acrescenta a classe CSS que ativa o estado visual indicado.
            document.body.classList.add("sem-scroll");
            // Move o foco de teclado para o controle indicado.
            $("confirmaCancelar").focus();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
    // Fecha a confirmação, restaura o foco e resolve a promessa pendente.
    function responderConfirma(resposta) {
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (!resolverConfirma) return;
        // Define resolver com o valor ou expressão indicada.
        const resolver = resolverConfirma;
        // Executa ou complementa a operação indicada nesta linha.
        resolverConfirma = null;
        // Atualiza a visibilidade dos elementos conforme o estado atual.
        modal.hidden = true;
        // Remove a classe CSS que representa o estado visual indicado.
        document.body.classList.remove("sem-scroll");
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (focoAnterior && focoAnterior.focus) focoAnterior.focus();
        // Executa ou complementa a operação indicada nesta linha.
        resolver(resposta);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
    // Registra a reação ao evento indicado, incluindo as ações da função associada.
    $("confirmaOk").addEventListener("click", () => responderConfirma(true));
    // Registra a reação ao evento indicado, incluindo as ações da função associada.
    $("confirmaCancelar").addEventListener("click", () => responderConfirma(false));
    // Registra a reação ao evento indicado, incluindo as ações da função associada.
    modal.addEventListener("click", (e) => { if (e.target === modal) responderConfirma(false); });
    // Registra a reação ao evento indicado, incluindo as ações da função associada.
    modal.addEventListener("keydown", (e) => {                 // mantém o foco dentro do modal
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (e.key !== "Tab") return;
        // Define botoes com o valor ou expressão indicada.
        const botoes = [$("confirmaCancelar"), $("confirmaOk")];
        // Define i com o valor ou expressão indicada.
        const i = botoes.indexOf(document.activeElement);
        // Impede a ação padrão do navegador neste evento.
        e.preventDefault();
        // Move o foco de teclado para o controle indicado.
        botoes[(i + (e.shiftKey ? -1 : 1) + botoes.length) % botoes.length].focus();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });
    // Registra a reação ao evento indicado, incluindo as ações da função associada.
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") responderConfirma(false); });

    /* ---------- RENDER ---------- */
    // Monta os elementos de um cartão com foto, dados e botão de remover.
    function cardVeiculo(v, indice) {
        // Define nome com o valor ou expressão indicada.
        const nome = `${v.marca} ${v.modelo}`.trim() || "Veículo";
        // Define art com o valor ou expressão indicada.
        const art = el("article", "card");
        // Executa ou complementa a operação indicada nesta linha.
        art.dataset.id = v.id;
        // Executa ou complementa a operação indicada nesta linha.
        art.style.animationDelay = `${Math.min(indice, 12) * 30}ms`;
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (v.status) art.classList.add(`card--${v.status.cls}`);
        // Define href com o valor ou expressão indicada.
        const href = `${DETALHES}?id=${encodeURIComponent(v.id)}`;

        // foto
        // Define foto com o valor ou expressão indicada.
        const foto = el("a", "card__foto");
        // Define o atributo informado para apresentação, navegação ou acessibilidade.
        foto.href = href; foto.tabIndex = -1; foto.setAttribute("aria-hidden", "true");
        // Define img com o valor ou expressão indicada.
        const img = new Image();
        // Executa ou complementa a operação indicada nesta linha.
        img.alt = ""; img.loading = "lazy"; img.decoding = "async"; img.referrerPolicy = "no-referrer";
        // Registra a reação ao evento indicado, incluindo as ações da função associada.
        img.addEventListener("error", () => {
            // Verifica a condição e executa as ações indicadas quando ela é atendida.
            if (img.dataset.fb) { img.remove(); foto.classList.add("card__foto--vazia"); foto.prepend(icone("car")); return; }
            // Define o endereço da imagem a ser carregada.
            img.dataset.fb = "1"; img.src = IMG_PADRAO;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
        // Define o endereço da imagem a ser carregada.
        img.src = v.imagem;
        // Acrescenta os elementos indicados ao conteúdo deste elemento.
        foto.append(img);
        // Define ano com o valor ou expressão indicada.
        const ano = v.anoFab && v.anoMod && v.anoFab !== v.anoMod ? `${v.anoFab}/${v.anoMod}` : String(v.anoMod ?? v.anoFab ?? "");
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (ano) foto.append(el("span", "card__ano", ano));
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (v.status) foto.append(el("span", "card__status", v.status.texto));

        // botão de remover
        // Define fav com o valor ou expressão indicada.
        const fav = el("button", "card__fav");
        // Executa ou complementa a operação indicada nesta linha.
        fav.type = "button"; fav.dataset.acao = "remover"; fav.dataset.id = v.id;
        // Executa ou complementa a operação indicada nesta linha.
        fav.title = "Remover dos favoritos";
        // Define o atributo informado para apresentação, navegação ou acessibilidade.
        fav.setAttribute("aria-label", `Remover ${nome} dos favoritos`);
        // Acrescenta os elementos indicados ao conteúdo deste elemento.
        fav.append(icone("heart", "ic--fill"));

        // corpo
        // Define corpo com o valor ou expressão indicada.
        const corpo = el("div", "card__corpo");
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (v.marca) corpo.append(el("span", "card__marca", v.marca));
        // Acrescenta os elementos indicados ao conteúdo deste elemento.
        corpo.append(el("h3", "card__titulo", v.modelo || nome), el("p", "card__versao", v.versao));
        // Define specs com o valor ou expressão indicada.
        const specs = el("ul", "card__specs");
        // Define spec com o valor ou expressão indicada.
        const spec = (nomeIcone, texto) => { const li = el("li"); li.append(icone(nomeIcone), el("span", "", texto)); specs.append(li); };
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (ano) spec("calendar", ano);
        // Executa ou complementa a operação indicada nesta linha.
        spec("gauge", v.km != null ? `${v.km.toLocaleString("pt-BR")} km` : "km não informado");
        // Acrescenta os elementos indicados ao conteúdo deste elemento.
        corpo.append(specs);

        // Define rodape com o valor ou expressão indicada.
        const rodape = el("div", "card__rodape");
        // Define preco com o valor ou expressão indicada.
        const preco = el("div", "card__preco");
        // Acrescenta os elementos indicados ao conteúdo deste elemento.
        preco.append(el("small", "", "Valor"), el("strong", "", v.preco != null && v.preco > 0 ? brl(v.preco) : "Sob consulta"));
        // Define ver com o valor ou expressão indicada.
        const ver = el("a", "card__ver", "Ver detalhes");
        // Define o atributo informado para apresentação, navegação ou acessibilidade.
        ver.href = href; ver.setAttribute("aria-label", `Ver detalhes de ${nome}`);
        // Acrescenta os elementos indicados ao conteúdo deste elemento.
        ver.append(icone("arrow-right"));
        // Acrescenta os elementos indicados ao conteúdo deste elemento.
        rodape.append(preco, ver);
        // Acrescenta os elementos indicados ao conteúdo deste elemento.
        corpo.append(rodape);

        // Acrescenta os elementos indicados ao conteúdo deste elemento.
        art.append(foto, fav, corpo);
        // Retorna o resultado indicado e encerra esta execução da função.
        return art;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Cria os cartões em um fragmento e substitui os resultados exibidos.
    function desenhar(lista) {
        // Cria um fragmento para agrupar elementos antes de inseri-los na página.
        const frag = document.createDocumentFragment();
        // Acrescenta os elementos indicados ao conteúdo deste elemento.
        lista.forEach((v, i) => frag.append(cardVeiculo(v, i)));
        // Substitui os elementos filhos pelo conteúdo indicado.
        grid.replaceChildren(frag);
        // Define o atributo informado para apresentação, navegação ou acessibilidade.
        grid.setAttribute("aria-busy", "false");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Exibe uma mensagem de estado com ícone e ações opcionais.
    function mostrarEstado({ icone: nomeIcone, titulo, texto, acoes = [] }) {
        // Define box com o valor ou expressão indicada.
        const box = el("div", "estado");
        // Define ic com o valor ou expressão indicada.
        const ic = el("div", "estado__icone"); ic.append(icone(nomeIcone));
        // Acrescenta os elementos indicados ao conteúdo deste elemento.
        box.append(ic, el("h3", "", titulo), el("p", "", texto));
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (acoes.length) {
            // Define linha com o valor ou expressão indicada.
            const linha = el("div", "estado__acoes");
            // Percorre a coleção indicada e processa seus itens.
            for (const a of acoes) {
                // Define item com o valor ou expressão indicada.
                const item = a.href ? el("a", `btn ${a.primario ? "btn--primario" : "btn--ghost"}`, a.texto) : el("button", `btn ${a.primario ? "btn--primario" : "btn--ghost"}`, a.texto);
                // Verifica a condição e executa as ações indicadas quando ela é atendida.
                if (a.href) item.href = a.href; else { item.type = "button"; item.addEventListener("click", a.aoClicar); }
                // Acrescenta os elementos indicados ao conteúdo deste elemento.
                linha.append(item);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
            // Acrescenta os elementos indicados ao conteúdo deste elemento.
            box.append(linha);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
        // Substitui os elementos filhos pelo conteúdo indicado.
        grid.replaceChildren(box);
        // Define o atributo informado para apresentação, navegação ou acessibilidade.
        grid.setAttribute("aria-busy", "false");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Exibe cartões provisórios enquanto os favoritos estão sendo carregados.
    function mostrarSkeleton(n) {
        // Cria um fragmento para agrupar elementos antes de inseri-los na página.
        const frag = document.createDocumentFragment();
        // Percorre a coleção indicada e processa seus itens.
        for (let i = 0; i < Math.min(Math.max(n, 3), 6); i++) {
            // Define c com o valor ou expressão indicada.
            const c = el("div", "card card--skel");
            // Acrescenta os elementos indicados ao conteúdo deste elemento.
            c.append(el("div", "skel skel--foto"), el("div", "skel skel--linha skel--curta"), el("div", "skel skel--linha"), el("div", "skel skel--linha skel--curta"));
            // Acrescenta os elementos indicados ao conteúdo deste elemento.
            frag.append(c);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
        // Substitui os elementos filhos pelo conteúdo indicado.
        grid.replaceChildren(frag);
        // Define o atributo informado para apresentação, navegação ou acessibilidade.
        grid.setAttribute("aria-busy", "true");
        // Atualiza a visibilidade dos elementos conforme o estado atual.
        toolbar.hidden = true; stats.hidden = true; aviso.hidden = true;
        // Atualiza o texto exibido no elemento indicado.
        resultado.textContent = "Carregando seus favoritos…";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Atualiza a quantidade, o menor preço, o preço médio e o título da página.
    function atualizarStats() {
        // Reúne os preços positivos disponíveis para calcular as estatísticas.
        const precos = estado.lista.map((v) => v.preco).filter((p) => p != null && p > 0);
        // Atualiza o texto exibido no elemento indicado.
        $("statTotal").textContent = String(estado.lista.length);
        // Atualiza o texto exibido no elemento indicado.
        $("statTotalLabel").textContent = pluralVeiculos(estado.lista.length);
        // Atualiza o texto exibido no elemento indicado.
        $("statMin").textContent = precos.length ? brl(Math.min(...precos)) : "—";
        // Atualiza o texto exibido no elemento indicado.
        $("statMedia").textContent = precos.length ? brl(precos.reduce((a, b) => a + b, 0) / precos.length) : "—";
        // Atualiza a visibilidade dos elementos conforme o estado atual.
        stats.hidden = !estado.lista.length;
        // Executa ou complementa a operação indicada nesta linha.
        document.title = `${estado.lista.length ? `Meus Favoritos (${estado.lista.length})` : "Meus Favoritos"} | MotorFlex`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Atualiza o aviso sobre favoritos indisponíveis.
    function atualizarAviso() {
        // Define n com o valor ou expressão indicada.
        const n = estado.ausentes.length;
        // Atualiza a visibilidade dos elementos conforme o estado atual.
        aviso.hidden = !(n && estado.lista.length && !estado.erro);
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (!aviso.hidden) $("avisoTexto").textContent = `${n} ${n === 1 ? "veículo favoritado não está mais disponível" : "veículos favoritados não estão mais disponíveis"} (vendido ou removido do sistema).`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Reconstrói as opções do filtro com as marcas dos favoritos disponíveis.
    function atualizarMarcas() {
        // Obtém as marcas preenchidas, remove duplicadas e ordena os nomes em português.
        const marcas = [...new Set(estado.lista.map((v) => v.marca).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (!marcas.includes(estado.marca)) estado.marca = "";
        // Define opcoes com o valor ou expressão indicada.
        const opcoes = [new Option("Todas as marcas", "")];
        // Executa ou complementa a operação indicada nesta linha.
        marcas.forEach((m) => opcoes.push(new Option(m, m)));       // Option usa texto puro
        // Substitui os elementos filhos pelo conteúdo indicado.
        selMarca.replaceChildren(...opcoes);
        // Executa ou complementa a operação indicada nesta linha.
        selMarca.value = estado.marca;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define a verificação de busca ou marca preenchida.
    const filtrosAtivos = () => Boolean(estado.busca || estado.marca);

    // Aplica busca, marca e ordenação e desenha a lista resultante.
    function atualizarVista() {
        // Define q com o valor ou expressão indicada.
        const q = normalizar(estado.busca);
        // Define filtrada com o valor ou expressão indicada.
        const filtrada = estado.lista
            // Mantém os veículos que atendem às condições de busca e marca.
            .filter((v) => (!estado.marca || v.marca === estado.marca) && (!q || v.texto.includes(q)))
            // Ordena a lista usando a comparação indicada.
            .sort(ORDENS[estado.ordem] || ORDENS.recentes);
        // Atualiza a visibilidade dos elementos conforme o estado atual.
        btnLimparFiltros.hidden = !filtrosAtivos();

        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (!filtrada.length) {
            // Atualiza o texto exibido no elemento indicado.
            resultado.textContent = "Nenhum veículo encontrado.";
            // Executa ou complementa a operação indicada nesta linha.
            mostrarEstado({
                // Define a propriedade icone com os valores ou a função indicados.
                icone: "search", titulo: "Nada encontrado",
                // Define a propriedade texto com os valores ou a função indicados.
                texto: "Nenhum favorito corresponde à sua busca ou ao filtro escolhido.",
                // Define a propriedade acoes com os valores ou a função indicados.
                acoes: [{ texto: "Limpar filtros", primario: true, aoClicar: limparFiltros }]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
        // Atualiza o texto exibido no elemento indicado.
        resultado.textContent = filtrada.length === estado.lista.length
            // Seleciona o resultado correspondente à condição verdadeira.
            ? `${filtrada.length} ${pluralVeiculos(filtrada.length)} nos seus favoritos`
            // Seleciona o resultado alternativo da condição.
            : `Mostrando ${filtrada.length} de ${estado.lista.length} ${pluralVeiculos(estado.lista.length)}`;
        // Executa ou complementa a operação indicada nesta linha.
        desenhar(filtrada);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Escolhe entre os resultados e as mensagens de erro, lista vazia ou indisponibilidade.
    function renderizar() {
        // Executa ou complementa a operação indicada nesta linha.
        atualizarStats();
        // Executa ou complementa a operação indicada nesta linha.
        atualizarAviso();

        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (estado.erro && !estado.catalogo.size) {
            // Atualiza o texto exibido no elemento indicado.
            toolbar.hidden = true; resultado.textContent = "";
            // Retorna o resultado indicado e encerra esta execução da função.
            return mostrarEstado({
                // Define a propriedade icone com os valores ou a função indicados.
                icone: "alert", titulo: "Não foi possível carregar",
                // Define a propriedade texto com os valores ou a função indicados.
                texto: "Houve um problema de conexão ao buscar seus favoritos. Tente novamente.",
                // Define a propriedade acoes com os valores ou a função indicados.
                acoes: [{ texto: "Tentar novamente", primario: true, aoClicar: carregar }]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (!estado.ids.length) {
            // Atualiza o texto exibido no elemento indicado.
            toolbar.hidden = true; resultado.textContent = "";
            // Retorna o resultado indicado e encerra esta execução da função.
            return mostrarEstado({
                // Define a propriedade icone com os valores ou a função indicados.
                icone: "heart", titulo: "Nenhum favorito ainda",
                // Define a propriedade texto com os valores ou a função indicados.
                texto: "Toque no coração de um veículo no catálogo para salvá-lo aqui e acompanhar depois.",
                // Define a propriedade acoes com os valores ou a função indicados.
                acoes: [{ texto: "Explorar catálogo", href: "/pages/catalogo.html", primario: true }]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (!estado.lista.length) {
            // Atualiza o texto exibido no elemento indicado.
            toolbar.hidden = true; resultado.textContent = "";
            // Retorna o resultado indicado e encerra esta execução da função.
            return mostrarEstado({
                // Define a propriedade icone com os valores ou a função indicados.
                icone: "car", titulo: "Veículos indisponíveis",
                // Define a propriedade texto com os valores ou a função indicados.
                texto: "Os veículos que você favoritou não estão mais disponíveis no sistema.",
                // Define a propriedade acoes com os valores ou a função indicados.
                acoes: [
                    // Executa ou complementa a operação indicada nesta linha.
                    { texto: "Limpar lista", primario: true, aoClicar: () => removerVarios(new Set(estado.ausentes.map(String)), "Lista atualizada.") },
                    // Executa ou complementa a operação indicada nesta linha.
                    { texto: "Ver catálogo", href: "/pages/catalogo.html" }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
        // Atualiza a visibilidade dos elementos conforme o estado atual.
        toolbar.hidden = false;
        // Executa ou complementa a operação indicada nesta linha.
        atualizarMarcas();
        // Reaplica os filtros e a ordenação e atualiza os cartões.
        atualizarVista();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    /* ---------- AÇÕES ---------- */
    // Separa os identificadores favoritos entre veículos encontrados e ausentes.
    function recalcular() {
        // Atualiza os dados mantidos no estado da página.
        estado.lista = []; estado.ausentes = [];
        // Atualiza os dados mantidos no estado da página.
        estado.ids.forEach((id, pos) => {
            // Define v com o valor ou expressão indicada.
            const v = estado.catalogo.get(String(id));
            // Verifica a condição e executa as ações indicadas quando ela é atendida.
            if (v) estado.lista.push({ ...v, pos }); else estado.ausentes.push(id);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Lê os favoritos, busca o catálogo e atualiza os resultados.
    async function carregar() {
        // Atualiza os dados mantidos no estado da página.
        estado.ids = lerFavoritos();
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (!estado.ids.length) { estado.catalogo = new Map(); estado.erro = false; recalcular(); return renderizar(); }
        // Executa ou complementa a operação indicada nesta linha.
        mostrarSkeleton(estado.ids.length);
        // Tenta executar a operação e encaminha possíveis falhas ao catch.
        try {
            // Define veiculos com o valor ou expressão indicada.
            const veiculos = await buscarVeiculos();
            // Define mapa com o valor ou expressão indicada.
            const mapa = new Map();
            // Percorre a coleção indicada e processa seus itens.
            for (const v of veiculos) if (v && v.id != null) mapa.set(String(v.id), normalizarVeiculo(v));
            // Atualiza os dados mantidos no estado da página.
            estado.catalogo = mapa;
            // Atualiza os dados mantidos no estado da página.
            estado.erro = false;
        // Trata a falha da operação anterior com a alternativa indicada.
        } catch (erro) {
            // Registra os detalhes da falha no console.
            console.error("Erro ao carregar favoritos:", erro);
            // Atualiza os dados mantidos no estado da página.
            estado.erro = true;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
        // Recalcula os favoritos disponíveis e os identificadores ausentes.
        recalcular();
        // Atualiza a apresentação da página conforme o estado atual.
        renderizar();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Remove vários ids de uma vez (um, os indisponíveis ou todos) e oferece "Desfazer".
    // Remove os identificadores selecionados e oferece a restauração das posições anteriores.
    function removerVarios(idsTexto, mensagem, focoIndice = -1) {
        // Define antes com o valor ou expressão indicada.
        const antes = lerFavoritos();
        // Define removidos com o valor ou expressão indicada.
        const removidos = [];
        // Define depois com o valor ou expressão indicada.
        const depois = antes.filter((x, i) => {
            // Verifica a condição e executa as ações indicadas quando ela é atendida.
            if (!idsTexto.has(String(x))) return true;
            // Executa ou complementa a operação indicada nesta linha.
            removidos.push({ valor: x, indice: i });
            // Retorna o resultado indicado e encerra esta execução da função.
            return false;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (!removidos.length) return;
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (!salvarFavoritos(depois)) return toast("Não foi possível atualizar seus favoritos.", "erro");

        // Atualiza os dados mantidos no estado da página.
        estado.ids = depois;
        // Recalcula os favoritos disponíveis e os identificadores ausentes.
        recalcular();
        // Atualiza a apresentação da página conforme o estado atual.
        renderizar();
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (focoIndice >= 0) {
            // Define botoes com o valor ou expressão indicada.
            const botoes = grid.querySelectorAll(".card__fav");
            // Move o foco de teclado para o controle indicado.
            (botoes[Math.min(focoIndice, botoes.length - 1)] || inputBusca).focus();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
        // Exibe a mensagem indicada com o tipo e as ações opcionais informados.
        toast(mensagem, "ok", { acao: "Desfazer", aoClicar: () => restaurar(removidos) });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Reinsere os favoritos removidos, preservando as posições possíveis e evitando duplicados.
    function restaurar(itens) {
        // Define atual com o valor ou expressão indicada.
        const atual = lerFavoritos();
        // Percorre a coleção indicada e processa seus itens.
        for (const { valor, indice } of [...itens].sort((a, b) => a.indice - b.indice)) {
            // Verifica a condição e executa as ações indicadas quando ela é atendida.
            if (!atual.some((x) => String(x) === String(valor))) atual.splice(Math.min(indice, atual.length), 0, valor);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (!salvarFavoritos(atual)) return toast("Não foi possível restaurar.", "erro");
        // Atualiza os dados mantidos no estado da página.
        estado.ids = atual;
        // Recalcula os favoritos disponíveis e os identificadores ausentes.
        recalcular();
        // Atualiza a apresentação da página conforme o estado atual.
        renderizar();
        // Exibe a mensagem indicada com o tipo e as ações opcionais informados.
        toast("Favorito restaurado.");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Identifica o cartão selecionado e solicita a remoção de um favorito.
    function removerUm(id) {
        // Define v com o valor ou expressão indicada.
        const v = estado.catalogo.get(String(id));
        // Define nome com o valor ou expressão indicada.
        const nome = v ? `${v.marca} ${v.modelo}`.trim() : "Veículo";
        // Define cards com o valor ou expressão indicada.
        const cards = [...grid.querySelectorAll(".card")];
        // Define indice com o valor ou expressão indicada.
        const indice = cards.findIndex((c) => c.dataset.id === String(id));
        // Executa ou complementa a operação indicada nesta linha.
        removerVarios(new Set([String(id)]), `${nome} removido dos favoritos.`, indice);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Limpa a busca e a marca selecionada e atualiza os resultados.
    function limparFiltros() {
        // Atualiza os dados mantidos no estado da página.
        estado.busca = ""; estado.marca = "";
        // Executa ou complementa a operação indicada nesta linha.
        inputBusca.value = ""; selMarca.value = "";
        // Reaplica os filtros e a ordenação e atualiza os cartões.
        atualizarVista();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    /* ---------- EVENTOS ---------- */
    // Registra a reação ao evento indicado, incluindo as ações da função associada.
    grid.addEventListener("click", (e) => {
        // Define bt com o valor ou expressão indicada.
        const bt = e.target.closest('[data-acao="remover"]');
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (bt) removerUm(bt.dataset.id);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });
    // Registra a reação ao evento indicado, incluindo as ações da função associada.
    inputBusca.addEventListener("input", debounce(() => { estado.busca = inputBusca.value.slice(0, 60); atualizarVista(); }, 120));
    // Registra a reação ao evento indicado, incluindo as ações da função associada.
    selMarca.addEventListener("change", () => { estado.marca = selMarca.value; atualizarVista(); });
    // Registra a reação ao evento indicado, incluindo as ações da função associada.
    selOrdem.addEventListener("change", () => {
        // Atualiza os dados mantidos no estado da página.
        estado.ordem = Object.prototype.hasOwnProperty.call(ORDENS, selOrdem.value) ? selOrdem.value : "recentes";
        // Tenta executar a operação e encaminha possíveis falhas ao catch.
        try { localStorage.setItem(CHAVE_ORDEM, estado.ordem); } catch { /* ignora */ }
        // Reaplica os filtros e a ordenação e atualiza os cartões.
        atualizarVista();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });
    // Registra a reação ao evento indicado, incluindo as ações da função associada.
    btnLimparFiltros.addEventListener("click", limparFiltros);
    // Registra a reação ao evento indicado, incluindo as ações da função associada.
    btnLimparTudo.addEventListener("click", async () => {
        // Define total com o valor ou expressão indicada.
        const total = estado.ids.length;
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (!total) return;
        // Define ok com o valor ou expressão indicada.
        const ok = await confirmar({
            // Define a propriedade titulo com os valores ou a função indicados.
            titulo: "Limpar favoritos?",
            // Define a propriedade texto com os valores ou a função indicados.
            texto: `Todos os ${total} ${total === 1 ? "favorito será removido" : "favoritos serão removidos"} da sua lista. Você poderá desfazer logo em seguida.`,
            // Define a propriedade botao com os valores ou a função indicados.
            botao: "Sim, limpar"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (ok) removerVarios(new Set(estado.ids.map(String)), "Lista de favoritos limpa.");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });
    // Registra a reação ao evento indicado, incluindo as ações da função associada.
    $("btnLimparIndisponiveis").addEventListener("click", () => removerVarios(new Set(estado.ausentes.map(String)), "Indisponíveis removidos."));

    // Mantém tudo em dia: outra aba mudou os favoritos, ou voltou pelo botão "voltar" do navegador
    // Registra a reação ao evento indicado, incluindo as ações da função associada.
    window.addEventListener("storage", (e) => { if (e.key === CHAVE_FAVORITOS || e.key === null) carregar(); });
    // Registra a reação ao evento indicado, incluindo as ações da função associada.
    window.addEventListener("pageshow", (e) => { if (e.persisted) carregar(); });

    /* ---------- INIT ---------- */
    // Configura o destino de retorno, recupera a ordenação e carrega os favoritos.
    function iniciar() {
        // "Voltar" leva ao painel certo de cada tipo de conta
        // Define tipo com o valor ou expressão indicada.
        const tipo = tipoDaConta();
        // Define voltar com o valor ou expressão indicada.
        const voltar = $("voltar");
        // Verifica a condição e executa as ações indicadas quando ela é atendida.
        if (tipo) voltar.href = PAINEIS[tipo] || PAINEL_PADRAO;
        // Executa as ações alternativas da condição anterior.
        else { voltar.href = PAGINA_INICIO; $("voltarTexto").textContent = "Início"; }

        // ordenação lembrada (validada contra a lista de ordens permitidas)
        // Tenta executar a operação e encaminha possíveis falhas ao catch.
        try {
            // Define salva com o valor ou expressão indicada.
            const salva = localStorage.getItem(CHAVE_ORDEM);
            // Verifica a condição e executa as ações indicadas quando ela é atendida.
            if (salva && Object.prototype.hasOwnProperty.call(ORDENS, salva)) estado.ordem = salva;
        // Trata a falha da operação anterior com a alternativa indicada.
        } catch { /* ignora */ }
        // Executa ou complementa a operação indicada nesta linha.
        selOrdem.value = estado.ordem;

        // Inicia a leitura dos favoritos e a atualização dos veículos.
        carregar();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
    // Executa ou complementa a operação indicada nesta linha.
    iniciar();
// Fecha e executa imediatamente a função que contém o código da página.
})();