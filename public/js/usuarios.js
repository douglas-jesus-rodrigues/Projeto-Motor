// Ativa o modo estrito do JavaScript.
"use strict";

// ==========================================================
// CONFIG
// ==========================================================
// Define API_URL com o valor indicado.
const API_URL = "/api/admin";
// Define LOGIN_URL com o valor indicado.
const LOGIN_URL = "/pages/login.html";

// Para onde cada tipo de login "volta"
// Define PAINEL_POR_TIPO com o valor indicado.
const PAINEL_POR_TIPO = {
    // Compõe a operação com a expressão admin: "/pages/painel-admin.html",.
    admin: "/pages/painel-admin.html",
    // Compõe a operação com a expressão empresa: "/pages/painel-empresa.html".
    empresa: "/pages/painel-empresa.html"
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};
// Define PAINEL_PADRAO com o valor indicado.
const PAINEL_PADRAO = "/pages/painel-cliente.html";

// Define ROTULOS com o valor indicado.
const ROTULOS = { admin: "Admin", empresa: "Empresa", individual: "Individual" };
// Define ICONES com o valor indicado.
const ICONES = { admin: "fa-user-shield", empresa: "fa-building", individual: "fa-user" };

// ==========================================================
// ESTADO
// ==========================================================
// Define um atalho para localizar elementos pelo identificador.
const $ = (id) => document.getElementById(id);
// Inicializa listaUsuariosGlobal com o valor indicado.
let listaUsuariosGlobal = [];
// Inicializa filtroTipo com o valor indicado.
let filtroTipo = "todos";
// Inicializa termoBusca com o valor indicado.
let termoBusca = "";
// Inicializa meuId com o valor indicado.
let meuId = null;

// ==========================================================
// SESSÃO / NAVEGAÇÃO
// ==========================================================
// Procura a conta salva nos armazenamentos e interpreta seus dados como JSON.
function lerSessao() {
    // Define bruto com o valor indicado.
    const bruto =
        // Compõe a operação com a expressão localStorage.getItem("usuario") || localStorage.getItem("usuario_logado") ||.
        localStorage.getItem("usuario") || localStorage.getItem("usuario_logado") ||
        // Compõe a operação com a expressão sessionStorage.getItem("usuario") || sessionStorage.getItem("usuario_logado");.
        sessionStorage.getItem("usuario") || sessionStorage.getItem("usuario_logado");
    // Tenta executar a operação e encaminha suas falhas ao catch.
    try { return bruto ? JSON.parse(bruto) : null; } catch { return null; }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Define a leitura do token nos armazenamentos local e de sessão.
const getToken = () => localStorage.getItem("token") || sessionStorage.getItem("token");
// Converte o tipo da conta para minúsculas e remove espaços externos.
const normalizarTipo = (t) => String(t || "individual").toLowerCase().trim();
// Escolhe o painel do tipo de conta ou o painel padrão.
const painelDoUsuario = (u) => PAINEL_POR_TIPO[normalizarTipo(u && u.tipo)] || PAINEL_PADRAO;

// Configura os links de retorno conforme a conta e ajusta o acesso visual à moderação.
function configurarNavegacao(sessao) {
    // Define destino com o valor indicado.
    const destino = painelDoUsuario(sessao);
    // Define a função usada nesta operação.
    ["logoLink", "linkInicio", "btnVoltar"].forEach((id) => {
        // Define el com o valor indicado.
        const el = $(id);
        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (el) el.setAttribute("href", destino);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (normalizarTipo(sessao.tipo) !== "admin") $("linkModeracao")?.remove();
    // Retorna o resultado indicado e encerra esta execução da função.
    return destino;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// UTILIDADES
// ==========================================================
// Converte caracteres especiais em entidades HTML antes de exibir os dados.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Remove acentos e converte o texto para minúsculas para facilitar a busca.
const norm = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Combina nome e sobrenome ou usa o texto de nome não informado.
function nomeDe(u) { return `${u.nome || ""} ${u.sobrenome || ""}`.trim() || "Não informado"; }

// Obtém as iniciais do nome ou a primeira letra do e-mail.
function iniciaisDe(u) {
    // Define partes com o valor indicado.
    const partes = nomeDe(u) === "Não informado" ? [] : nomeDe(u).split(/\s+/);
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (partes.length) return (partes[0][0] + (partes[1] ? partes[1][0] : "")).toUpperCase();
    // Retorna o resultado indicado e encerra esta execução da função.
    return String(u.email || "?")[0].toUpperCase();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Calcula uma tonalidade estável para o avatar a partir do e-mail ou identificador.
function matiz(u) {
    // Define base com o valor indicado.
    const base = String(u.email || u.id || "");
    // Inicializa h com o valor indicado.
    let h = 0;
    // Percorre os índices e acumula o valor usado na tonalidade do avatar.
    for (let i = 0; i < base.length; i++) h = (h * 31 + base.charCodeAt(i)) % 360;
    // Retorna o resultado indicado e encerra esta execução da função.
    return h;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Executa uma requisição autenticada à API administrativa e trata respostas HTTP de erro.
async function api(caminho, opcoes = {}) {
    // Define token com o valor indicado.
    const token = getToken();
    // Define resp com o valor indicado.
    const resp = await fetch(`${API_URL}${caminho}`, {
        // Continua a expressão com o método ou propriedade indicado.
        ...opcoes,
        // Compõe a operação com a expressão headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }), ...opcoes.headers }.
        headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }), ...opcoes.headers }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });
    // Define dados com o valor indicado.
    const dados = await resp.json().catch(() => ({}));
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!resp.ok) throw new Error(dados.erro || dados.mensagem || `Erro ${resp.status} ao falar com o servidor.`);
    // Retorna o resultado indicado e encerra esta execução da função.
    return dados;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// AVISOS E CONFIRMAÇÃO COM SENHA
// ==========================================================
// Exibe um aviso temporário com ícone de sucesso ou erro.
function toast(msg, tipo = "ok") {
    // Define area com o valor indicado.
    const area = $("toastArea");
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!area) return;

    // Define t com o valor indicado.
    const t = document.createElement("div");
    // Compõe a operação com a expressão t.className = `toast toast--${tipo}`;.
    t.className = `toast toast--${tipo}`;
    // Atualiza a marcação HTML exibida pelo elemento.
    t.innerHTML = `<i class="fa-solid ${tipo === "erro" ? "fa-circle-exclamation" : "fa-circle-check"}"></i><span></span>`;
    // Atualiza o texto exibido pelo elemento.
    t.querySelector("span").textContent = msg;
    // Compõe a operação com a expressão area.appendChild(t);.
    area.appendChild(t);
    // Agenda a atualização visual para o próximo quadro do navegador.
    requestAnimationFrame(() => t.classList.add("visivel"));
    // Agenda a ocultação do aviso após o intervalo informado em milissegundos.
    setTimeout(() => { t.classList.remove("visivel"); setTimeout(() => t.remove(), 300); }, 3500);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Solicita a confirmação e a senha administrativa e retorna a escolha em uma promessa.
function confirmar({ titulo, texto, botao = "Confirmar", perigo = false }) {
    // Retorna o resultado indicado e encerra esta execução da função.
    return new Promise((resolve) => {
        // Define modal com o valor indicado.
        const modal = $("modalConfirma"), ok = $("confirmaOk"), cancelar = $("confirmaCancelar");
        // Define inputSenha com o valor indicado.
        const inputSenha = $("inputSenhaAdmin");
        
        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (!modal) { 
            // Define resp com o valor indicado.
            const resp = confirm(texto);
            // Conclui a promessa com o resultado da confirmação e a senha informada.
            resolve({ ok: resp, senha: resp ? prompt("Insira a sua senha de Admin:") || "" : "" }); 
            // Encerra esta execução da função sem retornar um valor.
            return; 
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define anterior com o valor indicado.
        const anterior = document.activeElement;

        // Atualiza o texto exibido pelo elemento.
        $("confirmaTitulo").textContent = titulo;
        // Atualiza o texto exibido pelo elemento.
        $("confirmaTexto").textContent = texto;
        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (inputSenha) inputSenha.value = "";
        
        // Atualiza o texto exibido pelo elemento.
        ok.textContent = botao;
        // Compõe a operação com a expressão ok.className = `btn-modal ${perigo ? "btn-perigo" : "btn-primario"}`;.
        ok.className = `btn-modal ${perigo ? "btn-perigo" : "btn-primario"}`;

        // Define o encerramento do modal, a limpeza dos eventos e a resolução da confirmação.
        const fechar = (confirmado) => {
            // Define senhaVal com o valor indicado.
            const senhaVal = inputSenha ? inputSenha.value : "";
            // Define se o modal deve ficar oculto.
            modal.hidden = true;
            // Remove o evento temporário registrado para a confirmação.
            document.removeEventListener("keydown", aoTeclar);
            // Remove o evento temporário registrado para a confirmação.
            modal.removeEventListener("click", aoClicarFora);
            // Remove o evento temporário registrado para a confirmação.
            ok.removeEventListener("click", aoOk);
            // Remove o evento temporário registrado para a confirmação.
            cancelar.removeEventListener("click", aoCancelar);
            // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
            if (anterior && anterior.focus) anterior.focus();
            // Conclui a promessa com o resultado da confirmação e a senha informada.
            resolve({ ok: confirmado, senha: senhaVal });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Define a validação da senha preenchida antes de confirmar a operação.
        const aoOk = () => {
            // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
            if (inputSenha && !inputSenha.value.trim()) {
                // Exibe o aviso indicado com a aparência correspondente ao resultado.
                toast("Insira a sua senha para continuar.", "erro");
                // Move ou restaura o foco de teclado para o elemento indicado.
                inputSenha.focus();
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
            // Encerra o modal com a resposta de confirmação indicada.
            fechar(true);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };
        // Define a resposta negativa usada pelo botão de cancelar.
        const aoCancelar = () => fechar(false);
        // Define o fechamento ao clicar no fundo do modal.
        const aoClicarFora = (e) => { if (e.target === modal) fechar(false); };
        // Define os atalhos de Escape para cancelar e Enter para confirmar.
        const aoTeclar = (e) => { 
            // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
            if (e.key === "Escape") fechar(false); 
            // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
            if (e.key === "Enter") aoOk(); 
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Registra a função que responderá ao evento informado.
        ok.addEventListener("click", aoOk);
        // Registra a função que responderá ao evento informado.
        cancelar.addEventListener("click", aoCancelar);
        // Registra a função que responderá ao evento informado.
        modal.addEventListener("click", aoClicarFora);
        // Registra a função que responderá ao evento informado.
        document.addEventListener("keydown", aoTeclar);
        
        // Define se o modal deve ficar oculto.
        modal.hidden = false;
        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (inputSenha) inputSenha.focus();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// CARREGAR DADOS
// ==========================================================
// Exibe cinco linhas provisórias enquanto os usuários são carregados.
function mostrarSkeleton() {
    // Define tbody com o valor indicado.
    const tbody = $("tabelaUsuarios");
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!tbody) return;
    // Linha 1 do modelo. Compõe a marcação HTML com const linha = `<tr class="estado-skel">.
    // Linha 2 do modelo. Compõe a marcação HTML com <td data-label="ID"><span class="skeleton" style="width:36px; display:inline-block; height:16px;"></span></td>.
    // Linha 3 do modelo. Compõe a marcação HTML com <td data-label="Usuário"><div class="user"><span class="skeleton skeleton--avatar" style="width:42px; height:42px; border-radius:50%; display:inline-block;"></span><span class="skeleton" style="width:130px; display:inline-block; height:16px;"></span></div></td>.
    // Linha 4 do modelo. Compõe a marcação HTML com <td data-label="E-mail"><span class="skeleton" style="width:180px; display:inline-block; height:16px;"></span></td>.
    // Linha 5 do modelo. Compõe a marcação HTML com <td data-label="Tipo de acesso"><span class="skeleton" style="width:80px; display:inline-block; height:16px;"></span></td>.
    // Linha 6 do modelo. Compõe a marcação HTML com <td class="col-acoes"><span class="skeleton" style="width:150px; margin-left:auto; display:block; height:16px;"></span></td>.
    // Linha 7 do modelo. Compõe a marcação HTML com </tr>`;.
    const linha = `<tr class="estado-skel">
        <td data-label="ID"><span class="skeleton" style="width:36px; display:inline-block; height:16px;"></span></td>
        <td data-label="Usuário"><div class="user"><span class="skeleton skeleton--avatar" style="width:42px; height:42px; border-radius:50%; display:inline-block;"></span><span class="skeleton" style="width:130px; display:inline-block; height:16px;"></span></div></td>
        <td data-label="E-mail"><span class="skeleton" style="width:180px; display:inline-block; height:16px;"></span></td>
        <td data-label="Tipo de acesso"><span class="skeleton" style="width:80px; display:inline-block; height:16px;"></span></td>
        <td class="col-acoes"><span class="skeleton" style="width:150px; margin-left:auto; display:block; height:16px;"></span></td>
    </tr>`;
    // Atualiza a marcação HTML exibida pelo elemento.
    tbody.innerHTML = linha.repeat(5);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Consulta as contas e atualiza os filtros e indicadores ou mostra a falha.
async function carregarUsuarios({ silencioso = false } = {}) {
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!silencioso) mostrarSkeleton();
    // Tenta executar a operação e encaminha suas falhas ao catch.
    try {
        // Define dados com o valor indicado.
        const dados = await api("/usuarios");
        // Compõe a operação com a expressão listaUsuariosGlobal = Array.isArray(dados) ? dados : (dados.usuarios || []);.
        listaUsuariosGlobal = Array.isArray(dados) ? dados : (dados.usuarios || []);
        // Atualiza os contadores com a lista atual de contas.
        atualizarResumo();
        // Reaplica a busca e o filtro e atualiza a tabela.
        aplicarFiltros();
    // Trata a falha ocorrida na operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error("Erro ao carregar usuários:", erro);
        // Define tbody com o valor indicado.
        const tbody = $("tabelaUsuarios");
        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (tbody) {
            // Linha 1 do modelo. Compõe a marcação HTML com tbody.innerHTML = `.
            // Linha 2 do modelo. Compõe a marcação HTML com <tr class="estado"><td colspan="5"><div class="vazio" style="text-align:center; padding:30px;">.
            // Linha 3 do modelo. Compõe a marcação HTML com <i class="fa-solid fa-circle-exclamation" style="font-size:2rem; color:var(--primary); margin-bottom:10px;"></i>.
            // Linha 4 do modelo. Compõe a marcação HTML com <p>${esc(erro.message || "Erro ao carregar os usuários do servidor.")}</p>.
            // Linha 5 do modelo. Compõe a marcação HTML com <button type="button" class="btn-acao" data-acao="recarregar" style="margin-top:15px; padding:8px 16px; cursor:pointer;"><i class="fa-solid fa-rotate-right"></i> Tentar de novo</button>.
            // Linha 6 do modelo. Compõe a marcação HTML com </div></td></tr>`;.
            tbody.innerHTML = `
                <tr class="estado"><td colspan="5"><div class="vazio" style="text-align:center; padding:30px;">
                    <i class="fa-solid fa-circle-exclamation" style="font-size:2rem; color:var(--primary); margin-bottom:10px;"></i>
                    <p>${esc(erro.message || "Erro ao carregar os usuários do servidor.")}</p>
                    <button type="button" class="btn-acao" data-acao="recarregar" style="margin-top:15px; padding:8px 16px; cursor:pointer;"><i class="fa-solid fa-rotate-right"></i> Tentar de novo</button>
                </div></td></tr>`;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if ($("contador")) $("contador").textContent = "";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// RESUMO, FILTROS E TABELA
// ==========================================================
// Atualiza os contadores de contas por tipo de acesso.
function atualizarResumo() {
    // Define a contagem de usuários de um tipo específico.
    const conta = (tipo) => listaUsuariosGlobal.filter((u) => normalizarTipo(u.tipo) === tipo).length;
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if ($("statTotal")) $("statTotal").textContent = listaUsuariosGlobal.length;
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if ($("statAdmin")) $("statAdmin").textContent = conta("admin");
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if ($("statEmpresa")) $("statEmpresa").textContent = conta("empresa");
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if ($("statIndividual")) $("statIndividual").textContent = conta("individual");
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Seleciona as contas pelo tipo e pelos termos de nome, e-mail, CPF ou identificador.
function aplicarFiltros() {
    // Define termo com o valor indicado.
    const termo = norm(termoBusca).trim().replace(/^#/, "");
    // Define digitos com o valor indicado.
    const digitos = termo.replace(/\D/g, "");

    // Define filtrados com o valor indicado.
    const filtrados = listaUsuariosGlobal.filter((u) => {
        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (filtroTipo !== "todos" && normalizarTipo(u.tipo) !== filtroTipo) return false;
        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (!termo) return true;
        // Retorna o resultado indicado e encerra esta execução da função.
        return (
            // Compõe a operação com a expressão norm(nomeDe(u)).includes(termo) ||.
            norm(nomeDe(u)).includes(termo) ||
            // Compõe a operação com a expressão norm(u.email).includes(termo) ||.
            norm(u.email).includes(termo) ||
            // Compõe a operação com a expressão norm(u.cpf).includes(termo) ||.
            norm(u.cpf).includes(termo) ||
            // Compõe a operação com a expressão String(u.id) === termo ||.
            String(u.id) === termo ||
            // Compõe a operação com a expressão (digitos.length >= 3 && String(u.cpf || "").replace(/\D/g, "").includes(digitos)).
            (digitos.length >= 3 && String(u.cpf || "").replace(/\D/g, "").includes(digitos))
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Compõe a operação com a expressão renderizarTabela(filtrados);.
    renderizarTabela(filtrados);
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if ($("contador")) {
        // Atualiza o texto exibido pelo elemento.
        $("contador").textContent = `Exibindo ${filtrados.length} de ${listaUsuariosGlobal.length} usuário${listaUsuariosGlobal.length === 1 ? "" : "s"}`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Monta as linhas e os botões da tabela, identificando a própria conta.
function renderizarTabela(usuarios) {
    // Define tbody com o valor indicado.
    const tbody = $("tabelaUsuarios");
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!tbody) return;

    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!usuarios.length) {
        // Linha 1 do modelo. Compõe a marcação HTML com tbody.innerHTML = `<tr class="estado"><td colspan="5"><div class="vazio" style="text-align:center; padding:30px;">.
        // Linha 2 do modelo. Compõe a marcação HTML com <i class="fa-regular fa-user" style="font-size:2rem; margin-bottom:10px; color:var(--text-muted);"></i><p>Nenhum usuário encontrado.</p></div></td></tr>`;.
        tbody.innerHTML = `<tr class="estado"><td colspan="5"><div class="vazio" style="text-align:center; padding:30px;">
            <i class="fa-regular fa-user" style="font-size:2rem; margin-bottom:10px; color:var(--text-muted);"></i><p>Nenhum usuário encontrado.</p></div></td></tr>`;
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Atualiza a marcação HTML exibida pelo elemento.
    tbody.innerHTML = usuarios.map((u) => {
        // Define tipo com o valor indicado.
        const tipo = normalizarTipo(u.tipo);
        // Define rotulo com o valor indicado.
        const rotulo = ROTULOS[tipo] || tipo.charAt(0).toUpperCase() + tipo.slice(1);
        // Define icone com o valor indicado.
        const icone = ICONES[tipo] || "fa-user";
        // Define souEu com o valor indicado.
        const souEu = meuId !== null && String(u.id) === String(meuId);
        // Define os atributos que desabilitam as ações sobre a própria conta.
        const bloqueio = souEu ? 'disabled title="Você não pode alterar a própria conta"' : "";
        // Define ehAdmin com o valor indicado.
        const ehAdmin = tipo === "admin";

        // Linha 1 do modelo. Compõe a marcação HTML com return `<tr>.
        // Linha 2 do modelo. Compõe a marcação HTML com <td data-label="ID" class="col-id">#${esc(u.id)}</td>.
        // Linha 3 do modelo. Compõe a marcação HTML com <td data-label="Usuário">.
        // Linha 4 do modelo. Compõe a marcação HTML com <div class="user">.
        // Linha 5 do modelo. Compõe a marcação HTML com <span class="avatar" style="--h:${matiz(u)}">${esc(iniciaisDe(u))}</span>.
        // Linha 6 do modelo. Compõe a marcação HTML com <div><strong>${esc(nomeDe(u))}</strong>${souEu ? '<em class="voce">você</em>' : ""}</div>.
        // Linha 7 do modelo. Compõe a marcação HTML com </div>.
        // Linha 8 do modelo. Compõe a marcação HTML com </td>.
        // Linha 9 do modelo. Compõe a marcação HTML com <td data-label="E-mail" class="col-email">${esc(u.email)}</td>.
        // Linha 10 do modelo. Compõe a marcação HTML com <td data-label="Tipo de acesso"><span class="badge badge--${esc(tipo)}"><i class="fa-solid ${icone}"></i>${esc(rotulo)}</span></td>.
        // Linha 11 do modelo. Compõe a marcação HTML com <td class="col-acoes">.
        // Linha 12 do modelo. Compõe a marcação HTML com <button type="button" class="btn-acao btn-mudar" data-acao="tipo" data-id="${esc(u.id)}" ${bloqueio || `title="${ehAdmin ? "Remover permissão de admin" : "Tornar administrador"}"`}>.
        // Linha 13 do modelo. Compõe a marcação HTML com <i class="fa-solid ${ehAdmin ? "fa-user-minus" : "fa-user-shield"}"></i>${ehAdmin ? "Remover admin" : "Tornar admin"}.
        // Linha 14 do modelo. Compõe a marcação HTML com </button>.
        // Linha 15 do modelo. Compõe a marcação HTML com <button type="button" class="btn-acao btn-excluir" data-acao="excluir" data-id="${esc(u.id)}" ${bloqueio || 'title="Excluir usuário"'}>.
        // Linha 16 do modelo. Compõe a marcação HTML com <i class="fa-solid fa-trash"></i>Excluir.
        // Linha 17 do modelo. Compõe a marcação HTML com </button>.
        // Linha 18 do modelo. Compõe a marcação HTML com </td>.
        // Linha 19 do modelo. Compõe a marcação HTML com </tr>`;.
        return `<tr>
            <td data-label="ID" class="col-id">#${esc(u.id)}</td>
            <td data-label="Usuário">
                <div class="user">
                    <span class="avatar" style="--h:${matiz(u)}">${esc(iniciaisDe(u))}</span>
                    <div><strong>${esc(nomeDe(u))}</strong>${souEu ? '<em class="voce">você</em>' : ""}</div>
                </div>
            </td>
            <td data-label="E-mail" class="col-email">${esc(u.email)}</td>
            <td data-label="Tipo de acesso"><span class="badge badge--${esc(tipo)}"><i class="fa-solid ${icone}"></i>${esc(rotulo)}</span></td>
            <td class="col-acoes">
                <button type="button" class="btn-acao btn-mudar" data-acao="tipo" data-id="${esc(u.id)}" ${bloqueio || `title="${ehAdmin ? "Remover permissão de admin" : "Tornar administrador"}"`}>
                    <i class="fa-solid ${ehAdmin ? "fa-user-minus" : "fa-user-shield"}"></i>${ehAdmin ? "Remover admin" : "Tornar admin"}
                </button>
                <button type="button" class="btn-acao btn-excluir" data-acao="excluir" data-id="${esc(u.id)}" ${bloqueio || 'title="Excluir usuário"'}>
                    <i class="fa-solid fa-trash"></i>Excluir
                </button>
            </td>
        </tr>`;
    // Compõe a operação com a expressão }).join("");.
    }).join("");
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// AÇÕES COM SENHA
// ==========================================================
// Define a busca de uma conta pelo identificador na lista carregada.
const acharUsuario = (id) => listaUsuariosGlobal.find((u) => String(u.id) === String(id));

// Solicita confirmação com senha e envia a alteração de permissão à API.
async function alterarTipo(id, botao) {
    // Define usuario com o valor indicado.
    const usuario = acharUsuario(id);
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!usuario) return;

    // Define atual com o valor indicado.
    const atual = normalizarTipo(usuario.tipo);
    // Escolhe individual para remover a permissão administrativa ou admin para concedê-la.
    const novoTipo = atual === "admin" ? "individual" : "admin";

    // Define resultado com o valor indicado.
    const resultado = await confirmar({
        // Compõe a operação com a expressão titulo: novoTipo === "admin" ? "Tornar administrador?" : "Remover permissão de admin?",.
        titulo: novoTipo === "admin" ? "Tornar administrador?" : "Remover permissão de admin?",
        // Compõe a operação com a expressão texto: `Insira a sua senha de Admin para confirmar a alteração de ${nomeDe(usuario)} para "${ROTULOS[novoTipo].toUpperCase()}".`,.
        texto: `Insira a sua senha de Admin para confirmar a alteração de ${nomeDe(usuario)} para "${ROTULOS[novoTipo].toUpperCase()}".`,
        // Compõe a operação com a expressão botao: "Sim, alterar".
        botao: "Sim, alterar"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!resultado.ok) return;

    // Define se o botão pode receber interação durante a operação.
    botao.disabled = true;
    // Tenta executar a operação e encaminha suas falhas ao catch.
    try {
        // Define r com o valor indicado.
        const r = await api(`/usuarios/${encodeURIComponent(id)}/tipo`, { 
            // Compõe a operação com a expressão method: "PUT",.
            method: "PUT", 
            // Converte os dados da ação e a senha de confirmação em texto JSON para envio.
            body: JSON.stringify({ tipo: novoTipo, senhaAdmin: resultado.senha }) 
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
        // Exibe o aviso indicado com a aparência correspondente ao resultado.
        toast(r.mensagem || "Tipo de acesso alterado com sucesso!");
        // Aguarda a conclusão da operação assíncrona indicada.
        await carregarUsuarios({ silencioso: true });
    // Trata a falha ocorrida na operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error("Erro na alteração:", erro);
        // Exibe o aviso indicado com a aparência correspondente ao resultado.
        toast(erro.message || "Erro ao alterar permissão.", "erro");
        // Define se o botão pode receber interação durante a operação.
        botao.disabled = false;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Solicita confirmação com senha e envia a exclusão da conta à API.
async function excluirUsuario(id, botao) {
    // Define usuario com o valor indicado.
    const usuario = acharUsuario(id);
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!usuario) return;

    // Define resultado com o valor indicado.
    const resultado = await confirmar({
        // Compõe a operação com a expressão titulo: "Excluir usuário?",.
        titulo: "Excluir usuário?",
        // Compõe a operação com a expressão texto: `Insira a sua senha de Admin para confirmar a exclusão definitiva de ${nomeDe(usuario)}.`,.
        texto: `Insira a sua senha de Admin para confirmar a exclusão definitiva de ${nomeDe(usuario)}.`,
        // Compõe a operação com a expressão botao: "Sim, excluir",.
        botao: "Sim, excluir",
        // Compõe a operação com a expressão perigo: true.
        perigo: true
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!resultado.ok) return;

    // Define se o botão pode receber interação durante a operação.
    botao.disabled = true;
    // Tenta executar a operação e encaminha suas falhas ao catch.
    try {
        // Define r com o valor indicado.
        const r = await api(`/usuarios/${encodeURIComponent(id)}`, { 
            // Compõe a operação com a expressão method: "DELETE",.
            method: "DELETE",
            // Converte os dados da ação e a senha de confirmação em texto JSON para envio.
            body: JSON.stringify({ senhaAdmin: resultado.senha })
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
        // Exibe o aviso indicado com a aparência correspondente ao resultado.
        toast(r.mensagem || "Usuário excluído com sucesso!");
        // Aguarda a conclusão da operação assíncrona indicada.
        await carregarUsuarios({ silencioso: true });
    // Trata a falha ocorrida na operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error("Erro na exclusão:", erro);
        // Exibe o aviso indicado com a aparência correspondente ao resultado.
        toast(erro.message || "Erro ao excluir usuário.", "erro");
        // Define se o botão pode receber interação durante a operação.
        botao.disabled = false;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================================
// INIT
// ==========================================================
// Registra a função que responderá ao evento informado.
document.addEventListener("DOMContentLoaded", () => {
    // Define sessao com o valor indicado.
    const sessao = lerSessao();
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!sessao) { window.location.replace(LOGIN_URL); return; }

    // Compõe a operação com a expressão meuId = sessao.id ?? sessao._id ?? null;.
    meuId = sessao.id ?? sessao._id ?? null;
    // Define destino com o valor indicado.
    const destino = configurarNavegacao(sessao);

    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (normalizarTipo(sessao.tipo) !== "admin") { window.location.replace(destino); return; }

    // Define inputBusca com o valor indicado.
    const inputBusca = $("inputBusca");
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (inputBusca) {
        // Registra a função que responderá ao evento informado.
        inputBusca.addEventListener("input", (e) => { termoBusca = e.target.value; aplicarFiltros(); });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define filtrosContainer com o valor indicado.
    const filtrosContainer = document.querySelector(".filtros");
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (filtrosContainer) {
        // Registra a função que responderá ao evento informado.
        filtrosContainer.addEventListener("click", (e) => {
            // Define chip com o valor indicado.
            const chip = e.target.closest(".chip");
            // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
            if (!chip) return;
            // Compõe a operação com a expressão filtroTipo = chip.dataset.filtro;.
            filtroTipo = chip.dataset.filtro;
            // Define a função usada nesta operação.
            document.querySelectorAll(".chip").forEach((c) => {
                // Define ativo com o valor indicado.
                const ativo = c === chip;
                // Ativa ou desativa a classe CSS conforme a condição indicada.
                c.classList.toggle("ativo", ativo);
                // Atualiza o atributo indicado no controle.
                c.setAttribute("aria-pressed", String(ativo));
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
            // Reaplica a busca e o filtro e atualiza a tabela.
            aplicarFiltros();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define tabelaUsuarios com o valor indicado.
    const tabelaUsuarios = $("tabelaUsuarios");
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (tabelaUsuarios) {
        // Registra a função que responderá ao evento informado.
        tabelaUsuarios.addEventListener("click", (e) => {
            // Define botao com o valor indicado.
            const botao = e.target.closest("button[data-acao]");
            // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
            if (!botao || botao.disabled) return;
            // Compõe a operação com a expressão const { acao, id } = botao.dataset;.
            const { acao, id } = botao.dataset;
            // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
            if (acao === "tipo") alterarTipo(id, botao);
            // Executa a alternativa indicada quando a condição anterior não foi atendida.
            else if (acao === "excluir") excluirUsuario(id, botao);
            // Executa a alternativa indicada quando a condição anterior não foi atendida.
            else if (acao === "recarregar") carregarUsuarios();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Inicia a consulta e a apresentação dos usuários.
    carregarUsuarios();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
});