// Aguarda o HTML estar disponível antes de buscar os campos e registrar os eventos.
document.addEventListener("DOMContentLoaded", () => {
    // --- TRAVA DE SEGURANÇA: Se já estiver logado, impede visualizar a tela de cadastro ---
    const usuarioLogado = localStorage.getItem("usuario");
    if (usuarioLogado && usuarioLogado !== "undefined" && usuarioLogado !== "null") {
        try {
            const usuario = JSON.parse(usuarioLogado);
            if (usuario && (usuario.tipo || usuario.cargo)) {
                const rotas = {
                    empresa: "../pages/painel-empresa.html",
                    admin: "../pages/painel-admin.html",
                    super_admin: "../pages/painel-admin.html"
                };
                const destino = rotas[usuario.tipo] || rotas[usuario.cargo] || "../pages/painel-cliente.html";
                window.location.replace(destino);
                return;
            }
        } catch (e) {
            // Descarta o valor salvo quando ele não pode ser interpretado como JSON.
            localStorage.removeItem("usuario");
        }
    }

    // Referências ao formulário e aos campos preenchidos por todos os tipos de conta.
    const formCadastro = document.getElementById("formCadastro");
    const nome = document.getElementById("nome");
    const sobrenome = document.getElementById("sobrenome");
    const email = document.getElementById("email");
    const telefone = document.getElementById("telefone");
    const tipo = document.getElementById("tipo"); 
    const cpf = document.getElementById("cpf");

    // Dados adicionais usados no cadastro de uma empresa.
    const nomeEmpresa = document.getElementById("nomeEmpresa");
    const cnpj = document.getElementById("cnpj");
    const razaoSocial = document.getElementById("razaoSocial");
    const inscricaoEstadual = document.getElementById("inscricaoEstadual");
    const site = document.getElementById("site");

    const senha = document.getElementById("senha");
    const confirmarSenha = document.getElementById("confirmarSenha");

    const btnSenha = document.getElementById("btnSenha"); 
    const btnCadastrar = document.getElementById("btnCadastrar"); 

    // Elementos que exibem as mensagens de validação junto aos campos.
    const erroNome = document.getElementById("erroNome");
    const erroSobrenome = document.getElementById("erroSobrenome");
    const erroEmail = document.getElementById("erroEmail");
    const erroTelefone = document.getElementById("erroTelefone");
    const erroTipo = document.getElementById("erroTipo");
    const erroCpf = document.getElementById("erroCpf");
    const erroEmpresa = document.getElementById("erroEmpresa");
    const erroCnpj = document.getElementById("erroCnpj");
    const erroSenha = document.getElementById("erroSenha");
    const erroConfirmar = document.getElementById("erroConfirmar");

    const camposEmpresa = document.querySelectorAll(".empresa-campos");

    // --- MÁSCARAS E HIGIENIZAÇÃO ---
    // Remove caracteres que não são dígitos e limita o tamanho durante a digitação.
    if (cpf) {
        cpf.addEventListener("input", () => {
            cpf.value = cpf.value.replace(/\D/g, "").slice(0, 11);
        });
    }

    if (telefone) {
        telefone.addEventListener("input", () => {
            telefone.value = telefone.value.replace(/\D/g, "").slice(0, 11);
        });
    }

    if (cnpj) {
        cnpj.addEventListener("input", () => {
            cnpj.value = cnpj.value.replace(/\D/g, "").slice(0, 14);
        });
    }

    // Mostra os campos empresariais ou limpa seus valores ao trocar para outro tipo de conta.
    if (tipo) {
        tipo.addEventListener("change", () => {
            if (tipo.value === "empresa") {
                camposEmpresa.forEach(campo => campo.style.display = "flex");
            } else {
                camposEmpresa.forEach(campo => campo.style.display = "none");
                if (nomeEmpresa) nomeEmpresa.value = "";
                if (cnpj) cnpj.value = "";
                if (razaoSocial) razaoSocial.value = "";
                if (inscricaoEstadual) inscricaoEstadual.value = "";
                if (site) site.value = "";
            }
        });
    }

    // Alterna a visibilidade da senha e atualiza o texto do botão.
    if (btnSenha && senha) {
        btnSenha.addEventListener("click", () => {
            if (senha.type === "password") {
                senha.type = "text"; 
                btnSenha.textContent = "Ocultar"; 
            } else {
                senha.type = "password";
                btnSenha.textContent = "Ver"; 
            }
        });
    }

    if (formCadastro) {
        formCadastro.addEventListener("submit", async (event) => {
            // Trata o envio pelo JavaScript e apaga as mensagens da tentativa anterior.
            event.preventDefault();
            limparErros();

            // Acumula os erros para mostrar todos os campos que precisam de correção.
            let valido = true;

            if (nome.value.trim() === "") {
                erroNome.textContent = "Digite seu nome.";
                valido = false;
            }

            if (sobrenome.value.trim() === "") {
                erroSobrenome.textContent = "Digite seu sobrenome.";
                valido = false;
            }

            if (email.value.trim() === "") {
                erroEmail.textContent = "Digite seu e-mail.";
                valido = false;
            } else if (!validarEmail(email.value.trim())) {
                erroEmail.textContent = "Digite um e-mail válido.";
                valido = false;
            }

            if (telefone.value.trim() === "") {
                erroTelefone.textContent = "Digite seu telefone.";
                valido = false;
            } else if (telefone.value.length < 10) {
                erroTelefone.textContent = "Digite um telefone válido.";
                valido = false;
            }

            if (tipo.value === "") {
                erroTipo.textContent = "Selecione o tipo de conta.";
                valido = false;
            }

            // Confere o preenchimento e o tamanho do CPF informado.
            if (cpf.value.trim() === "") {
                erroCpf.textContent = "Digite seu CPF.";
                valido = false;
            } else if (cpf.value.length !== 11) {
                erroCpf.textContent = "CPF deve ter 11 números.";
                valido = false;
            }

            // Nome da empresa e CNPJ são exigidos quando a conta selecionada é empresarial.
            if (tipo.value === "empresa") {
                if (nomeEmpresa.value.trim() === "") {
                    erroEmpresa.textContent = "Digite o nome da empresa.";
                    valido = false;
                }

                if (cnpj.value.trim() === "") {
                    erroCnpj.textContent = "Digite o CNPJ.";
                    valido = false;
                } else if (cnpj.value.length !== 14) {
                    erroCnpj.textContent = "CNPJ deve ter 14 números.";
                    valido = false;
                }
            }

            // Exigência de força de senha básica (mínimo 6 caracteres, contendo letras e números)
            const regexSenha = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/;
            if (!regexSenha.test(senha.value)) {
                erroSenha.textContent = "A senha deve ter no mínimo 6 caracteres, incluindo letras e números.";
                valido = false;
            }

            if (confirmarSenha.value.trim() === "") {
                erroConfirmar.textContent = "Confirme sua senha.";
                valido = false;
            } else if (confirmarSenha.value !== senha.value) {
                erroConfirmar.textContent = "As senhas não coincidem.";
                valido = false;
            }

            // Interrompe o envio caso alguma validação tenha falhado.
            if (!valido) return;
            
            // Desabilita o botão enquanto a requisição aguarda uma resposta.
            btnCadastrar.textContent = "Cadastrando...";
            btnCadastrar.disabled = true;

            // Monta o JSON da API, normaliza o e-mail e envia null nos dados empresariais de outras contas.
            const dados = {
                nome: nome.value.trim(),
                sobrenome: sobrenome.value.trim(),
                email: email.value.trim().toLowerCase(), 
                telefone: telefone.value.trim(),
                cpf: cpf.value.trim(),
                tipo: tipo.value,
                senha: senha.value,
                cnpj: tipo.value === "empresa" ? cnpj.value.trim() : null,
                nome_empresa: tipo.value === "empresa" ? nomeEmpresa.value.trim() : null,
                razao_social: tipo.value === "empresa" ? razaoSocial.value.trim() : null,
                inscricao_estadual: tipo.value === "empresa" ? inscricaoEstadual.value.trim() : null,
                site: tipo.value === "empresa" ? site.value.trim() : null
            };

            try {
                // Envia os dados ao servidor para processar o cadastro.
                const resposta = await fetch("/api/usuarios/cadastro", {
                    method: "POST", 
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(dados) 
                });

                const data = await resposta.json();

                // A propriedade sucesso da resposta define qual mensagem será exibida.
                if (!data.sucesso) {
                    Swal.fire({
                        icon: 'error',
                        title: 'Atenção',
                        text: data.mensagem,
                        background: '#141414',
                        color: '#ffffff',
                        confirmButtonColor: '#ff0000',
                        confirmButtonText: 'OK'
                    });
                } else {
                    Swal.fire({
                        icon: 'success',
                        title: 'Sucesso!',
                        text: data.mensagem,
                        background: '#141414',
                        color: '#ffffff',
                        confirmButtonColor: '#ff0000',
                        confirmButtonText: 'Entrar'
                    }).then(() => {
                        // Abre o login depois que o usuário confirma a mensagem de sucesso.
                        window.location.replace("/pages/login.html");
                    });
                }

            } catch (erro) {
                // Trata falhas na requisição ou na leitura da resposta.
                console.error("Erro:", erro);
                Swal.fire({
                    icon: 'error',
                    title: 'Erro de Conexão',
                    text: 'Erro ao conectar com o servidor.',
                    background: '#141414',
                    color: '#ffffff',
                    confirmButtonColor: '#ff0000'
                });
            } finally {
                // Restaura o botão após o término da tentativa de cadastro.
                btnCadastrar.textContent = "Cadastrar";
                btnCadastrar.disabled = false;
            }
        });
    }

    // Limpa as mensagens dos elementos de erro disponíveis na página.
    function limparErros() {
        if (erroNome) erroNome.textContent = "";
        if (erroSobrenome) erroSobrenome.textContent = "";
        if (erroEmail) erroEmail.textContent = "";
        if (erroTelefone) erroTelefone.textContent = "";
        if (erroTipo) erroTipo.textContent = "";
        if (erroCpf) erroCpf.textContent = "";
        if (erroEmpresa) erroEmpresa.textContent = "";
        if (erroCnpj) erroCnpj.textContent = "";
        if (erroSenha) erroSenha.textContent = "";
        if (erroConfirmar) erroConfirmar.textContent = "";
    }

    // Aceita o formato de e-mail com os domínios finais listados na expressão regular.
    function validarEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.(com|com\.br|net|org|edu|gov|br)$/i;
        return regex.test(email);
    }
});
