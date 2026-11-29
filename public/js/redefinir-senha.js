// Aguarda o HTML estar disponível antes de configurar o formulário.
document.addEventListener("DOMContentLoaded", () => {
    // Localiza o formulário usado para cadastrar a nova senha.
    const form = document.getElementById("formRedefinirSenha");
    // Localiza a área que apresenta os avisos ao usuário.
    const divMensagem = document.getElementById("mensagem");

    // Pega o token da URL (ex: ?token=abc123xyz)
    const urlParams = new URLSearchParams(window.location.search);
    // Lê o parâmetro token enviado no link de recuperação.
    const token = urlParams.get("token");

    // Define a função que exibe um aviso e o remove após cinco segundos.
    function mostrarMensagem(texto, tipo) {
        // Insere o aviso como texto no elemento da mensagem.
        divMensagem.textContent = texto;
        // Aplica a classe CSS correspondente a sucesso ou erro.
        divMensagem.className = tipo;
        
        // Agenda a limpeza do aviso após o intervalo informado.
        setTimeout(() => {
            // Remove a classe de aparência do aviso.
            divMensagem.className = "";
            // Apaga o texto da mensagem.
            divMensagem.textContent = "";
        // Define o intervalo de espera como 5.000 milissegundos.
        }, 5000);
    // Encerra a função de exibição de mensagens.
    }

    // Impede a tentativa de redefinição quando o link não contém um token.
    if (!token) {
        // Informa que o link de recuperação não contém o dado necessário.
        mostrarMensagem("Token de recuperação inválido ou ausente.", "erro");
        // Desabilita o primeiro botão encontrado dentro do formulário.
        form.querySelector("button").disabled = true;
        // Encerra a inicialização antes de registrar o envio do formulário.
        return;
    // Encerra a verificação de presença do token.
    }

    // Registra o processamento assíncrono do envio do formulário.
    form.addEventListener("submit", async (e) => {
        // Impede o envio padrão que recarregaria a página.
        e.preventDefault();

        // Obtém a nova senha exatamente como foi digitada.
        const novaSenha = document.getElementById("novaSenha").value;
        // Obtém o texto do campo de confirmação da senha.
        const confirmaSenha = document.getElementById("confirmaSenha").value;

        // Confere se a senha possui o comprimento mínimo exigido por esta validação.
        if (novaSenha.length < 6) {
            // Mostra o requisito de tamanho da senha.
            mostrarMensagem("A senha deve ter pelo menos 6 caracteres.", "erro");
            // Interrompe esta tentativa antes de chamar o servidor.
            return;
        // Encerra a validação do comprimento.
        }

        // Compara os dois campos para detectar diferenças na confirmação.
        if (novaSenha !== confirmaSenha) {
            // Informa que os valores digitados são diferentes.
            mostrarMensagem("As senhas não coincidem.", "erro");
            // Interrompe o envio enquanto as senhas forem diferentes.
            return;
        // Encerra a validação da confirmação.
        }

        // Inicia a solicitação com tratamento de possíveis falhas.
        try {
            // Envia a solicitação de redefinição e aguarda a resposta HTTP.
            const resposta = await fetch("/api/usuarios/redefinir-senha", {
                // Usa POST para enviar os dados da redefinição ao servidor.
                method: "POST",
                // Inicia a configuração dos cabeçalhos da requisição.
                headers: {
                    // Informa que o corpo enviado contém texto JSON.
                    "Content-Type": "application/json"
                // Encerra o objeto de cabeçalhos.
                },
                // Serializa o token de recuperação e a nova senha no corpo JSON.
                body: JSON.stringify({ token, novaSenha })
            // Encerra as opções e a chamada da requisição.
            });

            // Lê o corpo da resposta e o converte de JSON para um objeto.
            const dados = await resposta.json();

            // Identifica respostas HTTP fora da faixa de sucesso, de 200 a 299.
            if (!resposta.ok) {
                // Encaminha a mensagem da API ou a mensagem padrão ao catch.
                throw new Error(dados.erro || "Não foi possível redefinir a senha.");
            // Encerra a verificação do status da resposta.
            }

            // Confirma a alteração e avisa sobre a navegação para o login.
            mostrarMensagem("Senha alterada com sucesso! Redirecionando...", "sucesso");
            
            // Agenda a abertura do login após a mensagem de sucesso.
            setTimeout(() => {
                // Altera o endereço do navegador para a página de login.
                window.location.href = "/pages/login.html";
            // Aguarda 3.000 milissegundos antes de navegar.
            }, 3000);

        // Recebe falhas de rede, de leitura do JSON ou do erro lançado acima.
        } catch (erro) {
            // Registra os detalhes da falha no console.
            console.error("Erro ao redefinir senha:", erro);
            // Exibe a mensagem disponível ou um aviso padrão de conexão.
            mostrarMensagem(erro.message || "Erro ao conectar com o servidor.", "erro");
        // Encerra o tratamento de falhas.
        }
    // Encerra o processamento e o registro do evento de envio.
    });
// Encerra a configuração executada após o carregamento do HTML.
});

// Alterna a visibilidade do campo indicado e o texto do botão que recebeu o clique.
function toggleSenha(idInput, botao) {
    // Localiza o campo de senha pelo identificador recebido.
    const input = document.getElementById(idInput);
    // Verifica se o campo está ocultando os caracteres digitados.
    if (input.type === "password") {
        // Exibe os caracteres da senha como texto.
        input.type = "text";
        // Informa que o próximo clique ocultará a senha.
        botao.textContent = "Ocultar";
    // Trata o caso em que o campo já está exibindo os caracteres.
    } else {
        // Volta a ocultar os caracteres da senha.
        input.type = "password";
        // Informa que o próximo clique mostrará a senha.
        botao.textContent = "Ver";
    // Encerra a escolha do modo de exibição.
    }
// Encerra a função de alternância da senha.
}
