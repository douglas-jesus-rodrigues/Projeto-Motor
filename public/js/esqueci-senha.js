// Aguarda o HTML estar disponível para acessar o formulário e registrar os eventos.
document.addEventListener("DOMContentLoaded", () => {
    // Localiza o formulário de recuperação de senha pelo seu identificador.
    const form = document.getElementById("formRecuperarSenha");
    // Localiza o elemento que exibe as mensagens de sucesso ou erro.
    const divMensagem = document.getElementById("mensagem");

    // Recebe o texto do aviso e a classe CSS que define sua aparência.
    function mostrarMensagem(texto, tipo) {
        // Insere a mensagem como texto no elemento de aviso.
        divMensagem.textContent = texto;
        // Substitui as classes do aviso pela classe correspondente ao resultado.
        divMensagem.className = tipo; // 'sucesso' ou 'erro'
        
        // Esconde a mensagem após 5 segundos
        setTimeout(() => {
            // Remove a classe que estiliza a mensagem exibida.
            divMensagem.className = "";
            // Apaga o texto do aviso ao término do intervalo.
            divMensagem.textContent = "";
        // Define o intervalo de espera em 5.000 milissegundos.
        }, 5000);
    // Encerra a função responsável pelos avisos.
    }

    // Executa uma função assíncrona quando o usuário envia o formulário.
    form.addEventListener("submit", async (e) => {
        // Impede que o envio padrão do formulário recarregue a página.
        e.preventDefault();

        // Lê o e-mail informado e remove os espaços no início e no final.
        const email = document.getElementById("email").value.trim();

        // Confere se o campo ficou vazio depois da remoção dos espaços.
        if (!email) {
            // Avisa que o preenchimento do e-mail é obrigatório.
            mostrarMensagem("Por favor, preencha o campo de e-mail.", "erro");
            // Encerra esta tentativa de envio antes de chamar a API.
            return;
        // Encerra a verificação do campo vazio.
        }

        // Inicia a operação de recuperação com tratamento de possíveis falhas.
        try {
            // Envia os dados à API e aguarda a resposta HTTP do servidor.
            const resposta = await fetch("/api/usuarios/esqueci-senha", {
                // Usa POST para solicitar o envio das instruções de recuperação.
                method: "POST",
                // Inicia o objeto com os cabeçalhos da requisição.
                headers: {
                    // Informa que o corpo da requisição contém dados em formato JSON.
                    "Content-Type": "application/json"
                // Encerra o objeto de cabeçalhos.
                },
                // Converte o objeto com o e-mail em texto JSON para o corpo da requisição.
                body: JSON.stringify({ email })
            // Encerra as opções e a chamada que realiza a requisição.
            });

            // Interpreta o corpo da resposta como JSON e aguarda sua leitura.
            const dados = await resposta.json();

            // Identifica respostas HTTP com status fora da faixa de sucesso, de 200 a 299.
            if (!resposta.ok) {
                // Lança a mensagem retornada pela API ou uma mensagem padrão para o catch.
                throw new Error(dados.erro || "Não foi possível enviar o link de recuperação.");
            // Encerra a verificação do status HTTP.
            }

            // Informa que o usuário deve consultar a caixa de entrada do e-mail.
            mostrarMensagem("Instruções enviadas! Verifique sua caixa de entrada.", "sucesso");
            // Restaura os campos do formulário aos valores iniciais.
            form.reset();

        // Recebe falhas da requisição, da leitura do JSON ou do erro lançado acima.
        } catch (erro) {
            // Registra os detalhes da falha no console para auxiliar a investigação.
            console.error("Erro na recuperação:", erro);
            // Exibe a mensagem da falha ou o aviso padrão de conexão.
            mostrarMensagem(erro.message || "Erro ao conectar com o servidor.", "erro");
        // Encerra o tratamento de erros desta tentativa de recuperação.
        }
    // Encerra a função e o registro do evento de envio do formulário.
    });
// Encerra a função e o registro do evento de carregamento do HTML.
});
