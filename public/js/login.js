// Reserva o identificador do widget reCAPTCHA renderizado na página.
let recaptchaWidgetId;

/* ---------- SESSÃO / ROTAS (uma única fonte de verdade) ---------- */
// Define as chaves que armazenam os dados de autenticação no navegador.
const CHAVES_SESSAO = ["usuario", "usuario_logado", "token"];
// Define o endereço padrão do painel de cliente.
const PAINEL_CLIENTE = "../pages/painel-cliente.html";
// Relaciona os tipos de conta aos endereços dos painéis.
const ROTAS = {
    // Define a opção empresa com o valor indicado.
    empresa: "../pages/painel-empresa.html",
    // Define a opção admin com o valor indicado.
    admin: "../pages/painel-admin.html",
    // Define a opção super_admin com o valor indicado.
    super_admin: "../pages/painel-admin.html"
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// Remove qualquer resto de sessão anterior (de qualquer conta) nos dois armazenamentos
// Remove os dados das contas anteriores dos armazenamentos local e de sessão.
function limparSessao() {
    // Compõe a operação com a expressão [localStorage, sessionStorage].forEach((s) => CHAVES_SESSAO.forEach((k) => {.
    [localStorage, sessionStorage].forEach((s) => CHAVES_SESSAO.forEach((k) => {
        // Tenta executar a operação e trata possíveis falhas com a alternativa indicada.
        try { s.removeItem(k); } catch (e) { /* ignora */ }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }));
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Define a conversão de valores para texto em minúsculas e sem espaços externos.
const norm = (v) => String(v ?? "").toLowerCase().trim();

// Escolhe o painel pelo tipo ou cargo da conta, usando o painel de cliente como padrão.
function rotaDoUsuario(u) {
    // Retorna a expressão indicada e encerra esta execução da função.
    return ROTAS[norm(u.tipo)] || ROTAS[norm(u.cargo)] || PAINEL_CLIENTE;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Sessão só é válida se tiver tipo/cargo E identificador (os painéis exigem o id)
// Confere se o objeto salvo contém um identificador e um tipo ou cargo.
function sessaoValida(u) {
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (!u || typeof u !== "object") return false;
    // Seleciona o objeto interno do usuário quando ele existe ou usa o objeto principal.
    const base = u.usuario && typeof u.usuario === "object" ? u.usuario : u;
    // Verifica se algum dos campos de identificador aceitos está preenchido.
    const temId = (base.id ?? base._id ?? base.id_usuario ?? base.usuario_id ?? u.id) != null;
    // Retorna a expressão indicada e encerra esta execução da função.
    return temId && Boolean(base.tipo || base.cargo);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Trava anti-loop: se a tela de login redirecionou 3+ vezes em 6 s, a sessão está inconsistente
// Registra os redirecionamentos e detecta mais de três ocorrências em seis segundos.
function loopDetectado() {
    // Obtém o instante atual em milissegundos para comparar os redirecionamentos.
    const agora = Date.now();
    // Inicializa marcas com o valor indicado.
    let marcas = [];
    // Tenta executar a operação e trata possíveis falhas com a alternativa indicada.
    try { marcas = JSON.parse(sessionStorage.getItem("mf_redir") || "[]"); } catch (e) { marcas = []; }
    // Mantém somente os registros de redirecionamento dos últimos seis segundos.
    marcas = marcas.filter((t) => agora - t < 6000);
    // Adiciona o instante desta tentativa à lista de redirecionamentos.
    marcas.push(agora);
    // Tenta executar a operação e trata possíveis falhas com a alternativa indicada.
    try { sessionStorage.setItem("mf_redir", JSON.stringify(marcas)); } catch (e) { /* ignora */ }
    // Retorna a expressão indicada e encerra esta execução da função.
    return marcas.length > 3;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Função global chamada automaticamente pelo Google quando o reCAPTCHA carrega
// Expõe a função chamada quando o script do reCAPTCHA termina de carregar.
window.onRecaptchaLoad = function() {
    // Pronto para renderizar sob demanda
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// Função global chamada quando o usuário marca a caixinha do reCAPTCHA com sucesso
// Expõe a função chamada após a verificação bem-sucedida do reCAPTCHA.
window.aoVerificarCaptcha = function(token) {
    // Define overlay com o valor indicado.
    const overlay = document.getElementById('modalAlertaSeguranca');
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (overlay) {
        // Define a opacidade usada na animação do modal.
        overlay.style.opacity = '0';
        // Define cardModal com o valor indicado.
        const cardModal = overlay.querySelector('.modal-card-content');
        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (cardModal) cardModal.style.transform = 'scale(0.95)';
        // Agenda a execução da ação após o intervalo indicado em milissegundos.
        setTimeout(() => overlay.remove(), 250);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Dispara a submissão do login imediatamente após a verificação bem-sucedida
    // Expõe a função assíncrona que valida os campos e envia as credenciais à API.
    if (typeof window.executarLoginNoServidor === 'function') {
        // Executa o envio das credenciais ao servidor.
        window.executarLoginNoServidor();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// Registra a função que responderá ao evento informado.
document.addEventListener("DOMContentLoaded", () => {
    // TRAVA DE SEGURANÇA: só redireciona se houver sessão ativa E válida
    // Define usuarioLogado com o valor indicado.
    const usuarioLogado = localStorage.getItem("usuario");
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (usuarioLogado && usuarioLogado !== "undefined" && usuarioLogado !== "null") {
        // Inicializa usuario com o valor indicado.
        let usuario = null;
        // Tenta executar a operação e trata possíveis falhas com a alternativa indicada.
        try { usuario = JSON.parse(usuarioLogado); } catch (e) { usuario = null; }

        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (sessaoValida(usuario) && !loopDetectado()) {
            // Seleciona o objeto interno do usuário quando ele existe ou usa o objeto principal.
            const base = usuario.usuario && typeof usuario.usuario === "object" ? usuario.usuario : usuario;
            // Abre o destino substituindo a entrada atual no histórico de navegação.
            window.location.replace(rotaDoUsuario(base));
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
        // sessão corrompida, sem id, ou em loop: limpa tudo e deixa a pessoa entrar de novo
        // Remove os dados da sessão anterior antes de continuar.
        limparSessao();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define formLogin com o valor indicado.
    const formLogin = document.getElementById("formLogin");
    // Define emailInput com o valor indicado.
    const emailInput = document.getElementById("email");
    // Define senhaInput com o valor indicado.
    const senhaInput = document.getElementById("senha");
    // Define verSenhaBtn com o valor indicado.
    const verSenhaBtn = document.getElementById("verSenha");
    // Define eyeIcon com o valor indicado.
    const eyeIcon = document.getElementById("eyeIcon");
    // Define btnSubmit com o valor indicado.
    const btnSubmit = document.getElementById("btnSubmit");
    // Define toast com o valor indicado.
    const toast = document.getElementById("mensagem");

    // Define a marcação SVG do ícone de olho aberto.
    const SVG_EYE_OPEN = `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>`;
    // Define a marcação SVG do ícone de olho riscado.
    const SVG_EYE_CLOSED = `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>`;

    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (verSenhaBtn && senhaInput) {
        // Registra a função que responderá ao evento informado.
        verSenhaBtn.addEventListener("click", () => {
            // Verifica se o campo de senha está exibindo o texto digitado.
            const visivel = senhaInput.type === "text";
            // Alterna o campo entre senha oculta e texto visível.
            senhaInput.type = visivel ? "password" : "text";
            // Atualiza a marcação HTML ou SVG exibida pelo elemento.
            eyeIcon.innerHTML = visivel ? SVG_EYE_OPEN : SVG_EYE_CLOSED;
            // Atualiza o atributo de acessibilidade com a descrição da ação disponível.
            verSenhaBtn.setAttribute("aria-label", visivel ? "Mostrar senha" : "Ocultar senha");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica o formato básico do e-mail com uma expressão regular.
    function eEmailValido(email) {
        // Retorna a expressão indicada e encerra esta execução da função.
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Limpeza de erros em tempo real ao digitar
    // Compõe a operação com a expressão [emailInput, senhaInput].forEach(input => {.
    [emailInput, senhaInput].forEach(input => {
        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (!input) return;
        // Registra a função que responderá ao evento informado.
        input.addEventListener("input", () => {
            // Define group com o valor indicado.
            const group = input.closest(".input-group");
            // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
            if (group) {
                // Remove a classe CSS associada ao estado visual indicado.
                group.classList.remove("erro");
                // Define erroSpan com o valor indicado.
                const erroSpan = group.querySelector(".erro-texto");
                // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
                if (erroSpan) erroSpan.textContent = "";
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Função que cria o modal com animações suaves de fade-in e scale
    // Cria o modal de verificação e configura o widget e os eventos de fechamento.
    function mostrarModalCaptcha() {
        // Define modalAntigo com o valor indicado.
        const modalAntigo = document.getElementById('modalAlertaSeguranca');
        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (modalAntigo) modalAntigo.remove();

        // Reseta o ID para forçar uma nova renderização limpa no modal
        // Descarta a referência ao widget para permitir uma nova renderização.
        recaptchaWidgetId = undefined;

        // Define overlay com o valor indicado.
        const overlay = document.createElement('div');
        // Compõe a operação com a expressão overlay.id = 'modalAlertaSeguranca';.
        overlay.id = 'modalAlertaSeguranca';
        // Linha 1 do modelo. Compõe o HTML ou os estilos do modal com overlay.style.cssText = `.
        // Linha 2 do modelo. Compõe o HTML ou os estilos do modal com position: fixed; top: 0; left: 0; width: 100%; height: 100%;.
        // Linha 3 do modelo. Compõe o HTML ou os estilos do modal com background: rgba(0, 0, 0, 0.88); display: flex; align-items: center;.
        // Linha 4 do modelo. Compõe o HTML ou os estilos do modal com justify-content: center; z-index: 99999; backdrop-filter: blur(6px);.
        // Linha 5 do modelo. Compõe o HTML ou os estilos do modal com opacity: 0; transition: opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1);.
        // Linha 6 do modelo. Compõe o HTML ou os estilos do modal com `;.
        overlay.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0, 0, 0, 0.88); display: flex; align-items: center;
            justify-content: center; z-index: 99999; backdrop-filter: blur(6px);
            opacity: 0; transition: opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        `;

        // Linha 1 do modelo. Compõe o HTML ou os estilos do modal com overlay.innerHTML = `.
        // Linha 2 do modelo. Compõe o HTML ou os estilos do modal com <div class="modal-card-content" style="background: linear-gradient(145deg, #0d0d0d, #141414); border: 1px solid rgba(255, 0, 0, 0.4); padding: 38px 32px; border-radius: 14px; max-width: 400px; width: 90%; text-align: center; box-shadow: 0 20px 50px rgba(0, 0, 0, 0.85), 0 0 25px rgba(255, 0, 0, 0.15); transform: scale(0.9); transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1); position: relative;">.
        // Linha 3 do modelo. Compõe o HTML ou os estilos do modal com <div style="font-size: 22px; font-weight: 900; color: #ffffff; letter-spacing: 2px; margin-bottom: 8px;">MOTOR<span style="color: #ff0000;">FLEX</span></div>.
        // Linha 4 do modelo. Compõe o HTML ou os estilos do modal com <div style="width: 40px; height: 3px; background: #ff0000; margin: 0 auto 20px auto; border-radius: 2px;"></div>.
        // Linha 5 do modelo. Compõe o HTML ou os estilos do modal com .
        // Linha 6 do modelo. Compõe o HTML ou os estilos do modal com <h3 style="color: #ffffff; font-size: 16px; margin-bottom: 8px; font-weight: 600;">Validação de Segurança</h3>.
        // Linha 7 do modelo. Compõe o HTML ou os estilos do modal com <p style="color: #999999; font-size: 13px; line-height: 1.5; margin-bottom: 24px;">Por favor, confirme que você não é um robô para prosseguir com o acesso.</p>.
        // Linha 8 do modelo. Compõe o HTML ou os estilos do modal com .
        // Linha 9 do modelo. Compõe o HTML ou os estilos do modal com <div id="recaptchaContainerModal" style="display: flex; justify-content: center; margin-bottom: 22px; background: #080808; padding: 14px; border-radius: 10px; border: 1px solid #222;"></div>.
        // Linha 10 do modelo. Compõe o HTML ou os estilos do modal com .
        // Linha 11 do modelo. Compõe o HTML ou os estilos do modal com <button type="button" id="fecharAlertaBtn" style="background: transparent; color: #777777; border: none; padding: 6px 14px; font-size: 12px; cursor: pointer; transition: color 0.2s; font-weight: 500;">Cancelar</button>.
        // Linha 12 do modelo. Compõe o HTML ou os estilos do modal com </div>.
        // Linha 13 do modelo. Compõe o HTML ou os estilos do modal com `;.
        overlay.innerHTML = `
            <div class="modal-card-content" style="background: linear-gradient(145deg, #0d0d0d, #141414); border: 1px solid rgba(255, 0, 0, 0.4); padding: 38px 32px; border-radius: 14px; max-width: 400px; width: 90%; text-align: center; box-shadow: 0 20px 50px rgba(0, 0, 0, 0.85), 0 0 25px rgba(255, 0, 0, 0.15); transform: scale(0.9); transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1); position: relative;">
                <div style="font-size: 22px; font-weight: 900; color: #ffffff; letter-spacing: 2px; margin-bottom: 8px;">MOTOR<span style="color: #ff0000;">FLEX</span></div>
                <div style="width: 40px; height: 3px; background: #ff0000; margin: 0 auto 20px auto; border-radius: 2px;"></div>

                <h3 style="color: #ffffff; font-size: 16px; margin-bottom: 8px; font-weight: 600;">Validação de Segurança</h3>
                <p style="color: #999999; font-size: 13px; line-height: 1.5; margin-bottom: 24px;">Por favor, confirme que você não é um robô para prosseguir com o acesso.</p>

                <div id="recaptchaContainerModal" style="display: flex; justify-content: center; margin-bottom: 22px; background: #080808; padding: 14px; border-radius: 10px; border: 1px solid #222;"></div>

                <button type="button" id="fecharAlertaBtn" style="background: transparent; color: #777777; border: none; padding: 6px 14px; font-size: 12px; cursor: pointer; transition: color 0.2s; font-weight: 500;">Cancelar</button>
            </div>
        `;

        // Insere o modal criado no corpo da página.
        document.body.appendChild(overlay);

        // Animação de entrada suave (Fade in & Zoom in)
        // Agenda as alterações visuais para o próximo quadro do navegador.
        requestAnimationFrame(() => {
            // Define a opacidade usada na animação do modal.
            overlay.style.opacity = '1';
            // Define cardModal com o valor indicado.
            const cardModal = overlay.querySelector('.modal-card-content');
            // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
            if (cardModal) cardModal.style.transform = 'scale(1)';
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Renderiza o reCAPTCHA do Google dentro do container criado
        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (typeof grecaptcha !== 'undefined') {
            // Tenta executar a operação e trata possíveis falhas com a alternativa indicada.
            try {
                // Renderiza o widget reCAPTCHA no contêiner criado dentro do modal.
                recaptchaWidgetId = grecaptcha.render('recaptchaContainerModal', {
                    // Define a opção sitekey com o valor indicado.
                    'sitekey': '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI', // Chave de teste oficial do Google
                    // Define a opção theme com o valor indicado.
                    'theme': 'dark',
                    // Define a opção callback com o valor indicado.
                    'callback': 'aoVerificarCaptcha'
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Recebe e trata a falha ocorrida na tentativa anterior.
            } catch (err) {
                // Registra a mensagem e os detalhes da falha no console.
                console.error("Erro ao renderizar reCAPTCHA:", err);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define a animação de saída e a remoção do modal de verificação.
        const fecharModal = () => {
            // Define a opacidade usada na animação do modal.
            overlay.style.opacity = '0';
            // Define cardModal com o valor indicado.
            const cardModal = overlay.querySelector('.modal-card-content');
            // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
            if (cardModal) cardModal.style.transform = 'scale(0.9)';
            // Agenda a execução da ação após o intervalo indicado em milissegundos.
            setTimeout(() => {
                // Compõe a operação com a expressão overlay.remove();.
                overlay.remove();
                // Descarta a referência ao widget para permitir uma nova renderização.
                recaptchaWidgetId = undefined;
            // Compõe a operação com a expressão }, 250);.
            }, 250);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Fecha ao clicar no botão cancelar
        // Registra a função que responderá ao evento informado.
        document.getElementById('fecharAlertaBtn').addEventListener('click', fecharModal);

        // Fecha ao clicar fora do cartão modal (na área escura de fundo)
        // Registra a função que responderá ao evento informado.
        overlay.addEventListener('click', (e) => {
            // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
            if (e.target === overlay) {
                // Compõe a operação com a expressão fecharModal();.
                fecharModal();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Função global e centralizada para processar os dados e chamar a API de login
    // Expõe a função assíncrona que valida os campos e envia as credenciais à API.
    window.executarLoginNoServidor = async function() {
        // Lê o e-mail, remove os espaços externos e converte as letras para minúsculas.
        const email = emailInput.value.trim().toLowerCase();
        // Lê a senha e remove os espaços no início e no final.
        const senha = senhaInput.value.trim();
        // Inicializa o indicador de falhas na validação dos campos.
        let temErro = false;

        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (!email) {
            // Mostra a mensagem de validação junto ao campo indicado.
            marcarErro(emailInput, "Preencha com seu e-mail.");
            // Registra que a validação encontrou um campo inválido.
            temErro = true;
        // Testa a condição alternativa quando a anterior não foi atendida.
        } else if (!eEmailValido(email)) {
            // Mostra a mensagem de validação junto ao campo indicado.
            marcarErro(emailInput, "Insira um e-mail válido.");
            // Registra que a validação encontrou um campo inválido.
            temErro = true;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (!senha) {
            // Mostra a mensagem de validação junto ao campo indicado.
            marcarErro(senhaInput, "Preencha com sua senha.");
            // Registra que a validação encontrou um campo inválido.
            temErro = true;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (temErro) {
            // Descarta a referência ao widget para permitir uma nova renderização.
            recaptchaWidgetId = undefined;
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Atualiza o estado de carregamento do botão de envio.
        toggleLoading(true);

        // Tenta executar a operação e trata possíveis falhas com a alternativa indicada.
        try {
            // Define resposta com o valor indicado.
            const resposta = await fetch("/api/usuarios/login", {
                // Define a opção method com o valor indicado.
                method: "POST",
                // Define a opção headers com o valor indicado.
                headers: { "Content-Type": "application/json" },
                // Define a opção body com o valor indicado.
                body: JSON.stringify({ email, senha })
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });

            // Define data com o valor indicado.
            const data = await resposta.json();

            // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
            if (!resposta.ok) {
                // Lança um erro com a mensagem da API ou a mensagem padrão.
                throw new Error(data.mensagem || "Credenciais inválidas.");
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Exibe o aviso indicado com a aparência de sucesso ou erro.
            mostrarToast(data.mensagem || "Login realizado com sucesso!", "sucesso");

            // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
            if (data.sucesso && data.usuario) {
                // Apaga qualquer resto de outra conta (usuario, usuario_logado, token) ANTES de gravar a nova
                // Remove os dados da sessão anterior antes de continuar.
                limparSessao();
                // Tenta executar a operação e trata possíveis falhas com a alternativa indicada.
                try { sessionStorage.removeItem("mf_redir"); } catch (e) { /* ignora */ }

                // Grava o valor indicado no armazenamento do navegador.
                localStorage.setItem("usuario", JSON.stringify(data.usuario));
                // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
                if (typeof data.token === "string" && data.token) localStorage.setItem("token", data.token);

                // Define destino com o valor indicado.
                const destino = rotaDoUsuario(data.usuario);

                // Reduzido para 400ms para agilizar a transição e a animação do botão
                // Agenda a execução da ação após o intervalo indicado em milissegundos.
                setTimeout(() => {
                    // Substitui o histórico para impedir voltar à tela de login via botão "Voltar"
                    // Abre o destino substituindo a entrada atual no histórico de navegação.
                    window.location.replace(destino);
                // Compõe a operação com a expressão }, 400);.
                }, 400);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

        // Recebe e trata a falha ocorrida na tentativa anterior.
        } catch (erro) {
            // Registra a mensagem e os detalhes da falha no console.
            console.error("Erro no login:", erro);
            // Exibe o aviso indicado com a aparência de sucesso ou erro.
            mostrarToast(erro.message || "Erro ao conectar com o servidor.", "erro");
            // Atualiza o estado de carregamento do botão de envio.
            toggleLoading(false);

            // Invalida o widget atual para permitir nova verificação limpa
            // Descarta a referência ao widget para permitir uma nova renderização.
            recaptchaWidgetId = undefined;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };

    // Ouvinte principal do formulário de login
    // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
    if (formLogin) {
        // Registra a função que responderá ao evento informado.
        formLogin.addEventListener("submit", async (e) => {
            // Impede que o envio padrão do formulário recarregue a página.
            e.preventDefault();

            // Verifica se o reCAPTCHA foi resolvido
            // Consulta a resposta do widget disponível ou usa um texto vazio.
            const respostaCaptcha = typeof grecaptcha !== 'undefined' && recaptchaWidgetId !== undefined
                // Obtém a resposta da verificação do widget indicado.
                ? grecaptcha.getResponse(recaptchaWidgetId)
                // Seleciona o valor alternativo quando a condição é falsa.
                : "";

            // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
            if (!respostaCaptcha) {
                // Compõe a operação com a expressão mostrarModalCaptcha(); // Abre o modal animado na frente da tela.
                mostrarModalCaptcha(); // Abre o modal animado na frente da tela
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Se o reCAPTCHA já estiver marcado, executa o login diretamente
            // Executa o envio das credenciais ao servidor.
            await executarLoginNoServidor();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Marca o grupo do campo como inválido e exibe a mensagem recebida.
    function marcarErro(inputElement, mensagem) {
        // Define group com o valor indicado.
        const group = inputElement.closest(".input-group");
        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (group) {
            // Acrescenta a classe CSS que ativa o estado visual indicado.
            group.classList.add("erro");
            // Define erroSpan com o valor indicado.
            const erroSpan = group.querySelector(".erro-texto");
            // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
            if (erroSpan) erroSpan.textContent = mensagem;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Atualiza o bloqueio e a classe de carregamento do botão de login.
    function toggleLoading(carregando) {
        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (!btnSubmit) return;
        // Compõe a operação com a expressão btnSubmit.disabled = carregando;.
        btnSubmit.disabled = carregando;
        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (carregando) {
            // Acrescenta a classe CSS que ativa o estado visual indicado.
            btnSubmit.classList.add("loading");
        // Executa o caminho alternativo da condição anterior.
        } else {
            // Remove a classe CSS associada ao estado visual indicado.
            btnSubmit.classList.remove("loading");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Inicializa toastTimeout com o valor indicado.
    let toastTimeout;
    // Exibe uma mensagem temporária e renova o prazo para ocultá-la.
    function mostrarToast(mensagem, tipo = "erro") {
        // Verifica a condição e executa a ação ou o bloco indicado quando ela é atendida.
        if (!toast) return;

        // Cancela o temporizador anterior da mensagem.
        clearTimeout(toastTimeout);
        // Atualiza o texto mostrado no elemento indicado.
        toast.textContent = mensagem;
        // Aplica as classes do tipo de aviso e de visibilidade.
        toast.className = `toast ${tipo} visivel`;

        // Agenda a execução da ação após o intervalo indicado em milissegundos.
        toastTimeout = setTimeout(() => {
            // Remove a classe CSS associada ao estado visual indicado.
            toast.classList.remove("visivel");
        // Compõe a operação com a expressão }, 3500);.
        }, 3500);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
});