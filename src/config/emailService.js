// Inicia a desestruturação das funções exportadas pela configuração de e-mail.
const {
    // Seleciona ou exporta a função indicada neste objeto.
    obterClienteResend
// Importa o módulo local que fornece o cliente Resend.
} = require("./email");

/**
 * Remove barras do final do endereço.
 *
 * Exemplo:
 * http://localhost:4000/
 *
 * Resultado:
 * http://localhost:4000
 */
// Obtém o endereço base usado para montar o link de recuperação.
function obterUrlDoSite() {
    // Define o endereço base a partir das alternativas seguintes.
    const url =
        // Prioriza o endereço configurado na variável de ambiente PROD.
        process.env.PROD ||
        // Usa o endereço local como alternativa quando PROD está ausente ou vazio.
        "http://localhost:4000";

    // Remove todas as barras finais e retorna o endereço base.
    return url.replace(/\/+$/, "");
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

/**
 * Retorna o remetente configurado.
 *
 * O endereço onboarding@resend.dev deve ser usado
 * somente durante os primeiros testes do Resend.
 */
// Obtém a identificação do remetente usada no envio pelo Resend.
function obterRemetente() {
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    return (
        // Prioriza o remetente informado na variável de ambiente EMAIL_FROM.
        process.env.EMAIL_FROM ||
        // Fornece o remetente padrão quando EMAIL_FROM está ausente ou vazio.
        "MotorFlex <onboarding@resend.dev>"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

/**
 * Validação básica do destinatário.
 */
// Normaliza o destinatário e confere o formato básico do endereço.
function validarEmail(email) {
    // Define o endereço normalizado a partir da expressão seguinte.
    const valor =
        // Converte o destinatário em texto ou usa uma string vazia.
        String(email || "")
            // Remove espaços no início e no final do endereço.
            .trim()
            // Converte o endereço para minúsculas.
            .toLowerCase();

    // Define o padrão de formato aceito para o destinatário.
    const formatoValido =
        // Exige texto sem espaços, um arroba e um domínio com ponto.
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Detecta quando o endereço normalizado não corresponde ao formato esperado.
    if (!formatoValido.test(valor)) {
        // Cria e lança um erro com a mensagem indicada.
        throw new Error(
            // Define a mensagem do erro de validação do destinatário.
            "Endereço de e-mail inválido."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna o endereço normalizado após a validação.
    return valor;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

/**
 * Envia o e-mail de recuperação de senha.
 */
// Define o envio assíncrono do e-mail com o link de recuperação.
async function enviarEmailRecuperacao(
    // Recebe o endereço de quem deve receber as instruções.
    destinatario,
    // Recebe o token que será incorporado ao link de recuperação.
    token
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Declara o destinatário validado para o envio.
    const email =
        // Normaliza e valida o endereço antes de continuar.
        validarEmail(destinatario);

    // Declara a versão do token preparada para uso na URL.
    const tokenSeguro =
        // Codifica os caracteres que têm significado especial em parâmetros de URL.
        encodeURIComponent(
            // Converte o token para texto ou usa uma string vazia quando ele não está preenchido.
            String(token || "")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Impede o envio quando o token convertido está vazio.
    if (!tokenSeguro) {
        // Cria e lança um erro com a mensagem indicada.
        throw new Error(
            // Define a mensagem para a ausência do token de recuperação.
            "Token de recuperação não informado."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Declara o endereço base usado no link enviado por e-mail.
    const urlDoSite =
        // Obtém o endereço do site sem barras finais.
        obterUrlDoSite();

    // Declara o link completo para a página de redefinição.
    const linkRecuperacao =
        // Combina o site, a página de redefinição e o token codificado.
        `${urlDoSite}/pages/redefinir-senha.html?token=${tokenSeguro}`;

    // Declara a referência ao cliente de envio de e-mails.
    const resend =
        // Obtém o cliente configurado pelo módulo de e-mail.
        obterClienteResend();

    // Inicia a tentativa de envio com tratamento de falhas.
    try {
        // Declara o objeto de resultado retornado pelo serviço de envio.
        const resultado =
            // Envia o e-mail pelo cliente Resend e aguarda o resultado.
            await resend.emails.send({
                // Informa o remetente configurado.
                from: obterRemetente(),

                // Define o destinatário na lista de endereços do envio.
                to: [email],

                // Inicia a configuração do assunto do e-mail.
                subject:
                    // Define o assunto exibido na caixa de entrada.
                    "Recuperação de Senha - MotorFlex",

                // Inicia a versão de texto simples para leitores de e-mail sem HTML.
                text: [
                    // Acrescenta a identificação do serviço à versão de texto.
                    "MotorFlex",
                    // Insere uma linha vazia para separar os parágrafos da versão de texto.
                    "",
                    // Explica ao destinatário o motivo do envio.
                    "Você solicitou a recuperação de senha da sua conta.",
                    // Insere uma linha vazia para separar os parágrafos da versão de texto.
                    "",
                    // Apresenta o link que permite escolher uma nova senha.
                    "Acesse o endereço abaixo para redefinir sua senha:",
                    // Acrescenta o link completo à versão de texto simples.
                    linkRecuperacao,
                    // Insere uma linha vazia para separar os parágrafos da versão de texto.
                    "",
                    // Inclui a orientação para quem não reconhece a solicitação.
                    "Se você não solicitou isso, ignore este e-mail."
                // Une as linhas com quebras para formar o corpo de texto simples.
                ].join("\n"),

                // Linha 1 do modelo. Inicia a versão HTML do e-mail.
                // Linha 2 do modelo. Declara o documento como HTML5.
                // Linha 3 do modelo. Inicia o documento com o idioma português brasileiro.
                // Linha 4 do modelo. Abre o cabeçalho de metadados do documento.
                // Linha 5 do modelo. Define os metadados de codificação ou apresentação do e-mail.
                // Linha 6 do modelo. Define os metadados de codificação ou apresentação do e-mail.
                // Linha 7 do modelo. Acrescenta ao conteúdo visível do e-mail o texto name="viewport".
                // Linha 8 do modelo. Acrescenta ao conteúdo visível do e-mail o texto content="width=device-width, initial-scale=1.0".
                // Linha 9 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 10 do modelo. Abre o título do documento.
                // Linha 11 do modelo. Acrescenta ao conteúdo visível do e-mail o texto Recuperação de Senha.
                // Linha 12 do modelo. Fecha o elemento HTML title.
                // Linha 13 do modelo. Fecha o elemento HTML head.
                // Linha 14 do modelo. Separa visualmente as partes do modelo no arquivo.
                // Linha 15 do modelo. Abre o corpo visível da mensagem.
                // Linha 16 do modelo. Inicia os estilos aplicados diretamente ao elemento do e-mail.
                // Linha 17 do modelo. Define as margens externas usando 0.
                // Linha 18 do modelo. Define o espaçamento interno usando 20px.
                // Linha 19 do modelo. Define a cor de fundo usando #0b0b0e.
                // Linha 20 do modelo. Define a família de fontes usando Arial, sans-serif.
                // Linha 21 do modelo. Define a cor do texto usando #e1e1e6.
                // Linha 22 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 23 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 24 do modelo. Abre o contêiner central do conteúdo.
                // Linha 25 do modelo. Inicia os estilos aplicados diretamente ao elemento do e-mail.
                // Linha 26 do modelo. Limita a largura máxima usando 560px.
                // Linha 27 do modelo. Define as margens externas usando 0 auto.
                // Linha 28 do modelo. Define o espaçamento interno usando 30px.
                // Linha 29 do modelo. Define a cor de fundo usando #12121a.
                // Linha 30 do modelo. Define a borda usando 1px solid #27272f.
                // Linha 31 do modelo. Arredonda os cantos usando 10px.
                // Linha 32 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 33 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 34 do modelo. Abre o título visual da marca.
                // Linha 35 do modelo. Inicia os estilos aplicados diretamente ao elemento do e-mail.
                // Linha 36 do modelo. Define as margens externas usando 0 0 24px.
                // Linha 37 do modelo. Define a cor do texto usando #ff1e27.
                // Linha 38 do modelo. Define o tamanho do texto usando 28px.
                // Linha 39 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 40 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 41 do modelo. Acrescenta ao conteúdo visível do e-mail o texto Motor<span style="color: #ffffff;">Flex</span>.
                // Linha 42 do modelo. Fecha o elemento HTML h1.
                // Linha 43 do modelo. Separa visualmente as partes do modelo no arquivo.
                // Linha 44 do modelo. Abre o título da recuperação de senha.
                // Linha 45 do modelo. Inicia os estilos aplicados diretamente ao elemento do e-mail.
                // Linha 46 do modelo. Define as margens externas usando 0 0 16px.
                // Linha 47 do modelo. Define a cor do texto usando #ffffff.
                // Linha 48 do modelo. Define o tamanho do texto usando 20px.
                // Linha 49 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 50 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 51 do modelo. Acrescenta ao conteúdo visível do e-mail o texto Recuperação de senha.
                // Linha 52 do modelo. Fecha o elemento HTML h2.
                // Linha 53 do modelo. Separa visualmente as partes do modelo no arquivo.
                // Linha 54 do modelo. Abre um parágrafo de instruções.
                // Linha 55 do modelo. Inicia os estilos aplicados diretamente ao elemento do e-mail.
                // Linha 56 do modelo. Define as margens externas usando 0 0 12px.
                // Linha 57 do modelo. Define a altura das linhas usando 1.6.
                // Linha 58 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 59 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 60 do modelo. Acrescenta ao conteúdo visível do e-mail o texto Você solicitou a recuperação.
                // Linha 61 do modelo. Acrescenta ao conteúdo visível do e-mail o texto de senha da sua conta..
                // Linha 62 do modelo. Fecha o elemento HTML p.
                // Linha 63 do modelo. Separa visualmente as partes do modelo no arquivo.
                // Linha 64 do modelo. Abre um parágrafo de instruções.
                // Linha 65 do modelo. Inicia os estilos aplicados diretamente ao elemento do e-mail.
                // Linha 66 do modelo. Define as margens externas usando 0 0 24px.
                // Linha 67 do modelo. Define a altura das linhas usando 1.6.
                // Linha 68 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 69 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 70 do modelo. Acrescenta ao conteúdo visível do e-mail o texto Clique no botão abaixo para.
                // Linha 71 do modelo. Acrescenta ao conteúdo visível do e-mail o texto escolher uma nova senha:.
                // Linha 72 do modelo. Fecha o elemento HTML p.
                // Linha 73 do modelo. Separa visualmente as partes do modelo no arquivo.
                // Linha 74 do modelo. Abre o link apresentado como botão de redefinição.
                // Linha 75 do modelo. Define o link de recuperação como destino do botão.
                // Linha 76 do modelo. Inicia os estilos aplicados diretamente ao elemento do e-mail.
                // Linha 77 do modelo. Define o modo de apresentação usando inline-block.
                // Linha 78 do modelo. Define o espaçamento interno usando 12px 20px.
                // Linha 79 do modelo. Define a cor do texto usando #ffffff.
                // Linha 80 do modelo. Define a espessura do texto usando bold.
                // Linha 81 do modelo. Configura a decoração do texto usando none.
                // Linha 82 do modelo. Define a cor de fundo usando #ff1e27.
                // Linha 83 do modelo. Arredonda os cantos usando 6px.
                // Linha 84 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 85 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 86 do modelo. Acrescenta ao conteúdo visível do e-mail o texto Redefinir senha.
                // Linha 87 do modelo. Fecha o elemento HTML a.
                // Linha 88 do modelo. Separa visualmente as partes do modelo no arquivo.
                // Linha 89 do modelo. Abre um parágrafo de instruções.
                // Linha 90 do modelo. Inicia os estilos aplicados diretamente ao elemento do e-mail.
                // Linha 91 do modelo. Define as margens externas usando 26px 0 0.
                // Linha 92 do modelo. Define a cor do texto usando #a0a0b2.
                // Linha 93 do modelo. Define o tamanho do texto usando 12px.
                // Linha 94 do modelo. Define a altura das linhas usando 1.5.
                // Linha 95 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 96 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 97 do modelo. Acrescenta ao conteúdo visível do e-mail o texto Se você não solicitou esta.
                // Linha 98 do modelo. Acrescenta ao conteúdo visível do e-mail o texto alteração, ignore este e-mail..
                // Linha 99 do modelo. Fecha o elemento HTML p.
                // Linha 100 do modelo. Separa visualmente as partes do modelo no arquivo.
                // Linha 101 do modelo. Abre um parágrafo de instruções.
                // Linha 102 do modelo. Inicia os estilos aplicados diretamente ao elemento do e-mail.
                // Linha 103 do modelo. Define as margens externas usando 12px 0 0.
                // Linha 104 do modelo. Define a cor do texto usando #71717f.
                // Linha 105 do modelo. Define o tamanho do texto usando 11px.
                // Linha 106 do modelo. Define a altura das linhas usando 1.5.
                // Linha 107 do modelo. Permite quebrar o endereço longo entre linhas usando break-all.
                // Linha 108 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 109 do modelo. Fecha a abertura do elemento ou o valor de seus estilos.
                // Linha 110 do modelo. Acrescenta ao conteúdo visível do e-mail o texto Caso o botão não funcione,.
                // Linha 111 do modelo. Acrescenta ao conteúdo visível do e-mail o texto copie e cole este endereço no.
                // Linha 112 do modelo. Acrescenta ao conteúdo visível do e-mail o texto navegador:.
                // Linha 113 do modelo. Insere uma quebra de linha antes do endereço alternativo.
                // Linha 114 do modelo. Insere o endereço completo de recuperação no texto visível.
                // Linha 115 do modelo. Fecha o elemento HTML p.
                // Linha 116 do modelo. Fecha o elemento HTML div.
                // Linha 117 do modelo. Fecha o elemento HTML body.
                // Linha 118 do modelo. Fecha o elemento HTML html.
                // Linha 119 do modelo. Encerra o modelo HTML do e-mail.
                html: `
                    <!DOCTYPE html>
                    <html lang="pt-BR">
                    <head>
                        <meta charset="UTF-8">
                        <meta
                            name="viewport"
                            content="width=device-width, initial-scale=1.0"
                        >
                        <title>
                            Recuperação de Senha
                        </title>
                    </head>

                    <body
                        style="
                            margin: 0;
                            padding: 20px;
                            background-color: #0b0b0e;
                            font-family: Arial, sans-serif;
                            color: #e1e1e6;
                        "
                    >
                        <div
                            style="
                                max-width: 560px;
                                margin: 0 auto;
                                padding: 30px;
                                background-color: #12121a;
                                border: 1px solid #27272f;
                                border-radius: 10px;
                            "
                        >
                            <h1
                                style="
                                    margin: 0 0 24px;
                                    color: #ff1e27;
                                    font-size: 28px;
                                "
                            >
                                Motor<span style="color: #ffffff;">Flex</span>
                            </h1>

                            <h2
                                style="
                                    margin: 0 0 16px;
                                    color: #ffffff;
                                    font-size: 20px;
                                "
                            >
                                Recuperação de senha
                            </h2>

                            <p
                                style="
                                    margin: 0 0 12px;
                                    line-height: 1.6;
                                "
                            >
                                Você solicitou a recuperação
                                de senha da sua conta.
                            </p>

                            <p
                                style="
                                    margin: 0 0 24px;
                                    line-height: 1.6;
                                "
                            >
                                Clique no botão abaixo para
                                escolher uma nova senha:
                            </p>

                            <a
                                href="${linkRecuperacao}"
                                style="
                                    display: inline-block;
                                    padding: 12px 20px;
                                    color: #ffffff;
                                    font-weight: bold;
                                    text-decoration: none;
                                    background-color: #ff1e27;
                                    border-radius: 6px;
                                "
                            >
                                Redefinir senha
                            </a>

                            <p
                                style="
                                    margin: 26px 0 0;
                                    color: #a0a0b2;
                                    font-size: 12px;
                                    line-height: 1.5;
                                "
                            >
                                Se você não solicitou esta
                                alteração, ignore este e-mail.
                            </p>

                            <p
                                style="
                                    margin: 12px 0 0;
                                    color: #71717f;
                                    font-size: 11px;
                                    line-height: 1.5;
                                    word-break: break-all;
                                "
                            >
                                Caso o botão não funcione,
                                copie e cole este endereço no
                                navegador:
                                <br>
                                ${linkRecuperacao}
                            </p>
                        </div>
                    </body>
                    </html>
                `
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });

        // Verifica se o Resend retornou uma falha no resultado do envio.
        if (resultado.error) {
            // Declara a mensagem que descreverá a recusa do envio.
            const mensagem =
                // Prioriza a descrição de falha retornada pelo Resend.
                resultado.error.message ||
                // Fornece uma descrição padrão quando o serviço não informa detalhes.
                "O Resend recusou o envio.";

            // Lança a falha do serviço para o tratamento do catch.
            throw new Error(mensagem);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Registra a confirmação de envio no console.
        console.log(
            // Define o texto do registro de envio concluído.
            "✅ E-mail de recuperação enviado."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Retorna o resultado de sucesso para o módulo que solicitou o envio.
        return {
            // Indica que o serviço aceitou o envio sem retornar erro.
            sucesso: true,
            // Retorna o identificador fornecido pelo Resend ou null quando ausente.
            id: resultado.data?.id || null
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };
    // Trata as falhas lançadas durante a tentativa de envio.
    } catch (erro) {
        // Não registra destinatário, token ou chave da API.
        // Registra no console a falha do envio.
        console.error(
            // Identifica no registro a operação que falhou.
            "❌ Erro ao enviar e-mail pelo Resend:",
            // Acrescenta a mensagem do erro capturado ao registro.
            erro.message
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Cria e lança um erro com a mensagem indicada.
        throw new Error(
            // Define a mensagem de falha devolvida ao código que chamou este serviço.
            "Não foi possível enviar o e-mail de recuperação."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Define as funções disponibilizadas para outros módulos da aplicação.
module.exports = {
    // Exporta a função responsável pelo envio das instruções de recuperação.
    enviarEmailRecuperacao
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};