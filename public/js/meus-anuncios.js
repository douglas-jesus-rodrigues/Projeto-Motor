/* ==========================================================
   MotorFlex — Meus Anúncios
   Funciona para qualquer conta (individual, empresa ou admin) e
   leva o botão "Voltar" para o painel correto de cada tipo de conta.
   Mostra o nome da empresa (contas "empresa") de acordo com o login.
   ========================================================== */

// AJUSTE AQUI os nomes dos seus painéis (chave = usuarios.tipo no banco)
// Define PAINEIS com o valor indicado.
const PAINEIS = {
    // Define o endereço de painel para o tipo de conta individual.
    individual: "/pages/painel-cliente.html",
    // Define o endereço de painel para o tipo de conta empresa.
    empresa:    "/pages/painel-empresa.html",
    // Define o endereço de painel para o tipo de conta admin.
    admin:      "/pages/painel-admin.html"
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};
// Define PAINEL_PADRAO com o valor indicado.
const PAINEL_PADRAO = "/pages/painel-cliente.html";
// Define LOGIN com o valor indicado.
const LOGIN = "/pages/login.html";

// AJUSTE AQUI: campos do usuário (salvo no login) que guardam o nome da empresa, em ordem de prioridade
// Define CAMPOS_NOME_EMPRESA com o valor indicado.
const CAMPOS_NOME_EMPRESA = ["nome_fantasia", "nomeFantasia", "razao_social", "razaoSocial", "nome_empresa", "nomeEmpresa", "empresa"];

// Inicializa usuario com o valor indicado.
let usuario = null;
// Inicializa anuncios com o valor indicado.
let anuncios = [];

// Compõe a operação com a expressão const $ = id => document.getElementById(id);.
const $ = id => document.getElementById(id);
// Define a conversão de caracteres especiais em entidades HTML.
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Define a formatação de preços em reais sem casas decimais.
const brl = n => Number(n || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0, maximumFractionDigits: 0 });

/* ---------- SESSÃO ---------- */
// Lê a conta salva, aceita variações do objeto e normaliza seu identificador e tipo.
function lerUsuario() {
    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Define u com o valor indicado.
        const u = JSON.parse(localStorage.getItem("usuario"));
        // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (!u || typeof u !== "object") return null;
        // aceita variações do objeto salvo no login (u.usuario, u.id / id_usuario / usuario_id)
        // Define base com o valor indicado.
        const base = u.usuario && typeof u.usuario === "object" ? u.usuario : u;
        // Define id com o valor indicado.
        const id = base.id ?? base.id_usuario ?? base.usuario_id ?? u.id;
        // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (id == null) return null;
        // mescla o nível de cima (ex.: u.empresa) com o objeto do usuário, para achar o nome da empresa onde estiver
        // Retorna o resultado indicado e encerra esta execução da função.
        return { ...(base === u ? {} : u), ...base, id, tipo: String(base.tipo || base.cargo || "individual").toLowerCase() };
    // Trata a falha da operação anterior com a alternativa indicada.
    } catch (e) { return null; }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Monta o cabeçalho de autenticação com o token salvo, quando disponível.
function authHeaders() {
    // Define t com o valor indicado.
    const t = localStorage.getItem("token");
    // Retorna o resultado indicado e encerra esta execução da função.
    return t ? { Authorization: `Bearer ${t}` } : {};
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Nome que aparece na tela: empresa → nome da empresa; demais contas → nome da pessoa
// Procura o nome da empresa para contas empresariais ou usa o nome da pessoa.
function nomeExibicao(u) {
    // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (u.tipo === "empresa") {
        // Percorre os campos configurados para localizar o nome empresarial.
        for (const campo of CAMPOS_NOME_EMPRESA) {
            // Define v com o valor indicado.
            const v = u[campo];
            // Define s com o valor indicado.
            const s = typeof v === "string" ? v
                    // Seleciona o valor alternativo da expressão condicional.
                    : (v && typeof v === "object" ? (v.nome_fantasia || v.nome || v.razao_social || "") : "");
            // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
            if (String(s).trim()) return String(s).trim();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
    // Retorna o resultado indicado e encerra esta execução da função.
    return u.nome ? String(u.nome).trim() : "";
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Configura o retorno ao painel, a saudação e a identificação da conta.
function configurarNavegacao() {
    // Define voltar com o valor indicado.
    const voltar = $("btnVoltar");
    // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (voltar) voltar.href = PAINEIS[usuario.tipo] || PAINEL_PADRAO;

    // Define nome com o valor indicado.
    const nome = nomeExibicao(usuario);
    // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!nome) return;

    // Define s com o valor indicado.
    const s = $("saudacao");
    // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (s) s.textContent = `Olá, ${nome}! Gerencie seus veículos à venda e acompanhe o desempenho.`;

    // Define conta com o valor indicado.
    const conta = $("conta");
    // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (conta) {
        // Atualiza o texto exibido pelo elemento indicado.
        $("contaNome").textContent = nome;                       // textContent: seguro contra HTML no nome
        // Compõe a operação com a expressão $("contaIcone").className = usuario.tipo === "empresa" ? "fa-solid fa-building" : "fa-solid fa-user";.
        $("contaIcone").className = usuario.tipo === "empresa" ? "fa-solid fa-building" : "fa-solid fa-user";
        // Compõe a operação com a expressão conta.title = nome;.
        conta.title = nome;
        // Define se a identificação da conta deve ficar visível.
        conta.hidden = false;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
    // Compõe a operação com a expressão document.title = `Meus Anúncios | ${nome}`;.
    document.title = `Meus Anúncios | ${nome}`;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

/* ---------- INIT ---------- */
// Registra a reação ao evento informado com as ações indicadas.
document.addEventListener("DOMContentLoaded", () => {
    // Compõe a operação com a expressão usuario = lerUsuario();.
    usuario = lerUsuario();
    // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!usuario) { location.href = LOGIN; return; }

    // Atualiza a navegação e a identificação da conta na página.
    configurarNavegacao();
    // Exibe as linhas provisórias de carregamento.
    mostrarSkeleton();
    // Inicia a consulta dos anúncios pelo identificador da conta.
    carregarMeusAnuncios(usuario.id);

    // Registra a reação ao evento informado com as ações indicadas.
    $("busca").addEventListener("input", renderizar);
    // Registra a reação ao evento informado com as ações indicadas.
    $("ordem").addEventListener("change", renderizar);
    // Registra a reação ao evento informado com as ações indicadas.
    $("btnFecharModal").addEventListener("click", fecharModalImagem);
    // Registra a reação ao evento informado com as ações indicadas.
    $("modalImagem").addEventListener("click", e => { if (e.target.id === "modalImagem") fecharModalImagem(); });

    // delegação de eventos (sem onclick inline)
    // Registra a reação ao evento informado com as ações indicadas.
    $("tabelaMeusAnuncios").addEventListener("click", e => {
        // Define foto com o valor indicado.
        const foto = e.target.closest(".tabela-foto");
        // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (foto) return abrirModalImagem(foto.dataset.full);
        // Define tg com o valor indicado.
        const tg = e.target.closest(".btn-acoes-toggle");
        // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (tg) { e.stopPropagation(); return toggleMenu(tg); }
        // Define ac com o valor indicado.
        const ac = e.target.closest("[data-acao]");
        // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (!ac) return;
        // Define id com o valor indicado.
        const id = ac.dataset.id;
        // Fecha os menus de ações que estiverem abertos.
        fecharTodosMenus();
        // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (ac.dataset.acao === "editar") location.href = `/pages/editar-anuncio.html?id=${id}`;
        // Executa a alternativa indicada quando a condição anterior não é atendida.
        else if (ac.dataset.acao === "destacar") toast("Destaque de anúncios em breve!");
        // Executa a alternativa indicada quando a condição anterior não é atendida.
        else if (ac.dataset.acao === "excluir") excluirAnuncio(id);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Registra a reação ao evento informado com as ações indicadas.
    document.addEventListener("click", e => { if (!e.target.closest(".acoes-container")) fecharTodosMenus(); });
    // Registra a reação ao evento informado com as ações indicadas.
    document.addEventListener("keydown", e => { if (e.key === "Escape") { fecharModalImagem(); fecharTodosMenus(); } });
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
});

/* ---------- DADOS ---------- */
// Obtém a lista de anúncios nos formatos de resposta aceitos.
function extrairLista(data) {
    // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (Array.isArray(data)) return data;
    // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!data) return [];
    // Retorna o resultado indicado e encerra esta execução da função.
    return data.veiculos || data.anuncios || data.dados || data.data || [];
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Consulta os anúncios da conta e atualiza a tabela ou exibe a falha.
async function carregarMeusAnuncios(usuarioId) {
    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Define resposta com o valor indicado.
        const resposta = await fetch(`/api/veiculos/usuario/${encodeURIComponent(usuarioId)}`, { headers: authHeaders() });
        // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (resposta.status === 401 || resposta.status === 403) { location.href = LOGIN; return; }
        // Define data com o valor indicado.
        const data = await resposta.json();
        // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (data && data.sucesso === false && !extrairLista(data).length && resposta.ok === false) throw new Error(data.mensagem);
        // Compõe a operação com a expressão anuncios = extrairLista(data);.
        anuncios = extrairLista(data);
        // Recria a tabela e os indicadores com os anúncios atuais.
        renderizar();
    // Trata a falha da operação anterior com a alternativa indicada.
    } catch (erro) {
        // Registra os detalhes da falha no console.
        console.error("Erro ao buscar anúncios:", erro);
        // Atualiza a marcação HTML exibida na tabela.
        $("tabelaMeusAnuncios").innerHTML = `<tr><td colspan="7" class="estado erro"><i class="fa-solid fa-triangle-exclamation"></i>Erro ao carregar seus anúncios. Tente novamente mais tarde.</td></tr>`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Exibe três linhas provisórias enquanto os anúncios são carregados.
function mostrarSkeleton() {
    // Define linha com o valor indicado.
    const linha = `<tr class="sk">${'<td><div></div></td>'.repeat(7)}</tr>`;
    // Atualiza a marcação HTML exibida na tabela.
    $("tabelaMeusAnuncios").innerHTML = linha.repeat(3);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

/* ---------- RENDER ---------- */
// Mantém o endereço da foto ou acrescenta o diretório de uploads ao nome recebido.
function urlImagem(img) {
    // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!img) return "";
    // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (/^(https?:)?\/\//.test(img) || img.startsWith("/")) return img;
    // Retorna o resultado indicado e encerra esta execução da função.
    return `/uploads/${img}`;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Calcula e exibe a quantidade de anúncios, as visualizações e o valor total.
function atualizarResumo() {
    // Soma as visualizações de todos os anúncios carregados.
    const views = anuncios.reduce((s, v) => s + Number(v.total_visualizacoes || 0), 0);
    // Soma os preços de todos os anúncios carregados.
    const valor = anuncios.reduce((s, v) => s + Number(v.preco || 0), 0);
    // Atualiza o texto exibido pelo elemento indicado.
    $("kpiTotal").textContent = anuncios.length;
    // Atualiza o texto exibido pelo elemento indicado.
    $("kpiViews").textContent = views.toLocaleString("pt-BR");
    // Atualiza o texto exibido pelo elemento indicado.
    $("kpiValor").textContent = brl(valor);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Aplica a busca e a ordenação e monta as linhas da tabela de anúncios.
function renderizar() {
    // Define tabela com o valor indicado.
    const tabela = $("tabelaMeusAnuncios");
    // Atualiza os indicadores de quantidade, visualizações e valor.
    atualizarResumo();

    // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!anuncios.length) {
        // Atualiza a marcação HTML exibida na tabela.
        tabela.innerHTML = `<tr><td colspan="7" class="estado"><i class="fa-solid fa-car-side"></i>Você ainda não possui veículos anunciados.<br><a href="/pages/catalogo.html?tab=cadastrar"><i class="fa-solid fa-plus"></i> Anunciar meu primeiro veículo</a></td></tr>`;
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Lê o termo de busca sem espaços externos e em minúsculas.
    const q = $("busca").value.trim().toLowerCase();
    // Seleciona os anúncios cujo texto corresponde ao termo de busca.
    const lista = anuncios.filter(v => `${v.marca} ${v.modelo} ${v.versao || ""}`.toLowerCase().includes(q));
    // Define ord com o valor indicado.
    const ord = $("ordem").value;
    // Ordena a lista usando a opção selecionada pelo usuário.
    lista.sort((a, b) =>
        // Aplica o critério de comparação correspondente à ordenação selecionada.
        ord === "views" ? (b.total_visualizacoes || 0) - (a.total_visualizacoes || 0) :
        // Aplica o critério de comparação correspondente à ordenação selecionada.
        ord === "menor" ? a.preco - b.preco :
        // Aplica o critério de comparação correspondente à ordenação selecionada.
        ord === "maior" ? b.preco - a.preco : b.id - a.id);

    // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!lista.length) {
        // Atualiza a marcação HTML exibida na tabela.
        tabela.innerHTML = `<tr><td colspan="7" class="estado"><i class="fa-solid fa-magnifying-glass"></i>Nenhum veículo encontrado para essa busca.</td></tr>`;
        // Encerra esta execução da função sem retornar um valor.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Atualiza a marcação HTML exibida na tabela.
    tabela.innerHTML = lista.map(v => {
        // Monta a informação de fabricação e modelo com os valores disponíveis.
        const ano = v.ano_fabricacao && v.ano_modelo ? `${v.ano_fabricacao}/${v.ano_modelo}` : (v.ano_fabricacao || v.ano || "—");
        // Obtém o endereço da foto do anúncio.
        const full = urlImagem(v.imagem);
        // Define foto com o valor indicado.
        const foto = full
            // Seleciona a marcação da foto quando há um endereço disponível.
            ? `<img src="${esc(full)}" data-full="${esc(full)}" alt="${esc(v.modelo)}" class="tabela-foto" loading="lazy">`
            // Seleciona o valor alternativo da expressão condicional.
            : `<div class="sem-foto"><i class="fa-solid fa-car"></i></div>`;
        // Define st com o valor indicado.
        const st = String(v.status_anuncio || v.status || "Ativo");
        // Escolhe a classe visual para anúncios pausados, vendidos ou ativos.
        const stCls = /paus|inativ/i.test(st) ? "pausado" : /vend/i.test(st) ? "vendido" : "";
        // Linha 1 do modelo. Compõe a linha da tabela com return `.
        // Linha 2 do modelo. Compõe a linha da tabela com <tr>.
        // Linha 3 do modelo. Compõe a linha da tabela com <td class="c-foto">${foto}</td>.
        // Linha 4 do modelo. Compõe a linha da tabela com <td class="c-veic veiculo"><strong>${esc(v.marca)} ${esc(v.modelo)}</strong><small>${esc(v.versao || "")}</small></td>.
        // Linha 5 do modelo. Compõe a linha da tabela com <td class="c-ano">${esc(ano)}</td>.
        // Linha 6 do modelo. Compõe a linha da tabela com <td class="c-preco preco">${brl(v.preco)}</td>.
        // Linha 7 do modelo. Compõe a linha da tabela com <td class="c-views"><span class="views"><i class="fa-solid fa-eye"></i> ${Number(v.total_visualizacoes || 0)}</span></td>.
        // Linha 8 do modelo. Compõe a linha da tabela com <td class="c-status"><span class="badge ${stCls}">${esc(st)}</span></td>.
        // Linha 9 do modelo. Compõe a linha da tabela com <td class="acoes">.
        // Linha 10 do modelo. Compõe a linha da tabela com <div class="acoes-container">.
        // Linha 11 do modelo. Compõe a linha da tabela com <button class="btn-acoes-toggle" aria-haspopup="true" aria-expanded="false" aria-label="Ações"><i class="fa-solid fa-ellipsis-vertical"></i></button>.
        // Linha 12 do modelo. Compõe a linha da tabela com <div class="menu-dropdown">.
        // Linha 13 do modelo. Compõe a linha da tabela com <button data-acao="editar" data-id="${v.id}"><i class="fa-solid fa-pen"></i> Editar dados</button>.
        // Linha 14 do modelo. Compõe a linha da tabela com <button data-acao="destacar" data-id="${v.id}"><i class="fa-solid fa-bolt" style="color:#facc15"></i> Destacar anúncio</button>.
        // Linha 15 do modelo. Compõe a linha da tabela com <hr>.
        // Linha 16 do modelo. Compõe a linha da tabela com <button class="btn-excluir-opt" data-acao="excluir" data-id="${v.id}"><i class="fa-solid fa-trash"></i> Excluir</button>.
        // Linha 17 do modelo. Compõe a linha da tabela com </div>.
        // Linha 18 do modelo. Compõe a linha da tabela com </div>.
        // Linha 19 do modelo. Compõe a linha da tabela com </td>.
        // Linha 20 do modelo. Compõe a linha da tabela com </tr>`;.
        return `
        <tr>
            <td class="c-foto">${foto}</td>
            <td class="c-veic veiculo"><strong>${esc(v.marca)} ${esc(v.modelo)}</strong><small>${esc(v.versao || "")}</small></td>
            <td class="c-ano">${esc(ano)}</td>
            <td class="c-preco preco">${brl(v.preco)}</td>
            <td class="c-views"><span class="views"><i class="fa-solid fa-eye"></i> ${Number(v.total_visualizacoes || 0)}</span></td>
            <td class="c-status"><span class="badge ${stCls}">${esc(st)}</span></td>
            <td class="acoes">
                <div class="acoes-container">
                    <button class="btn-acoes-toggle" aria-haspopup="true" aria-expanded="false" aria-label="Ações"><i class="fa-solid fa-ellipsis-vertical"></i></button>
                    <div class="menu-dropdown">
                        <button data-acao="editar" data-id="${v.id}"><i class="fa-solid fa-pen"></i> Editar dados</button>
                        <button data-acao="destacar" data-id="${v.id}"><i class="fa-solid fa-bolt" style="color:#facc15"></i> Destacar anúncio</button>
                        <hr>
                        <button class="btn-excluir-opt" data-acao="excluir" data-id="${v.id}"><i class="fa-solid fa-trash"></i> Excluir</button>
                    </div>
                </div>
            </td>
        </tr>`;
    // Compõe a operação com a expressão }).join("");.
    }).join("");
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

/* ---------- MENU / MODAL / TOAST ---------- */
// Alterna o menu de ações e ajusta a direção de abertura ao espaço disponível.
function toggleMenu(btn) {
    // Define menu com o valor indicado.
    const menu = btn.nextElementSibling;
    // Define abrir com o valor indicado.
    const abrir = !menu.classList.contains("ativo");
    // Fecha os menus de ações que estiverem abertos.
    fecharTodosMenus();
    // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!abrir) return;
    // Adiciona a classe que ativa o estado visual indicado.
    menu.classList.add("ativo");
    // Atualiza o atributo de acessibilidade do controle.
    btn.setAttribute("aria-expanded", "true");
    // se não couber embaixo, abre para cima
    // Define r com o valor indicado.
    const r = menu.getBoundingClientRect();
    // Ativa ou desativa a classe CSS conforme a condição indicada.
    menu.classList.toggle("acima", r.bottom > innerHeight - 8 && btn.getBoundingClientRect().top > r.height);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}
// Fecha os menus abertos e atualiza os atributos de acessibilidade dos botões.
function fecharTodosMenus() {
    // Compõe a operação com a expressão document.querySelectorAll(".menu-dropdown.ativo").forEach(m => m.classList.remove("ativo", "acima"));.
    document.querySelectorAll(".menu-dropdown.ativo").forEach(m => m.classList.remove("ativo", "acima"));
    // Atualiza o atributo de acessibilidade do controle.
    document.querySelectorAll(".btn-acoes-toggle[aria-expanded=true]").forEach(b => b.setAttribute("aria-expanded", "false"));
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}
// Define a foto ampliada e abre o modal de imagem.
function abrirModalImagem(url) {
    // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!url) return;
    // Define o endereço da imagem ampliada.
    $("imagemAmpliada").src = url;
    // Adiciona a classe que ativa o estado visual indicado.
    $("modalImagem").classList.add("ativo");
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}
// Remove a classe que mantém o modal de imagem aberto.
function fecharModalImagem() { $("modalImagem").classList.remove("ativo"); }

// Inicializa toastT com o valor indicado.
let toastT = 0;
// Exibe um aviso temporário e renova o prazo para ocultá-lo.
function toast(msg, tipo = "") {
    // Define t com o valor indicado.
    const t = $("toast");
    // Atualiza o texto exibido pelo elemento indicado.
    t.textContent = msg; t.className = `toast on ${tipo}`;
    // Cancela o temporizador anterior do aviso.
    clearTimeout(toastT);
    // Agenda a ocultação do aviso após o intervalo em milissegundos.
    toastT = setTimeout(() => t.classList.remove("on"), 3000);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

/* ---------- AÇÕES ---------- */
// Pede confirmação, solicita a exclusão à API e atualiza os anúncios exibidos.
async function excluirAnuncio(id) {
    // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!confirm("Tem certeza que deseja excluir este anúncio?")) return;
    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Define resposta com o valor indicado.
        const resposta = await fetch(`/api/veiculos/${encodeURIComponent(id)}`, { method: "DELETE", headers: authHeaders() });
        // Define data com o valor indicado.
        const data = await resposta.json().catch(() => ({}));
        // Testa a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (resposta.ok && data.sucesso !== false) {
            // Compõe a operação com a expressão anuncios = anuncios.filter(v => String(v.id) !== String(id));.
            anuncios = anuncios.filter(v => String(v.id) !== String(id));
            // Recria a tabela e os indicadores com os anúncios atuais.
            renderizar();
            // Exibe o aviso indicado com a aparência correspondente ao resultado.
            toast("Anúncio excluído com sucesso!", "ok");
        // Exibe o aviso indicado com a aparência correspondente ao resultado.
        } else toast(data.mensagem || "Erro ao excluir o anúncio.", "erro");
    // Trata a falha da operação anterior com a alternativa indicada.
    } catch (erro) {
        // Registra os detalhes da falha no console.
        console.error("Erro:", erro);
        // Exibe o aviso indicado com a aparência correspondente ao resultado.
        toast("Erro de conexão com o servidor.", "erro");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}