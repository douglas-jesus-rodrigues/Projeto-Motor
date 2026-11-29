// Importa a classe usada para criar o cliente da API de envio de e-mails do Resend.
const { Resend } = require("resend");

// Carrega as variáveis do arquivo .env para process.env conforme as opções padrão do dotenv.
require("dotenv").config();

// Guarda a instância compartilhada do cliente, inicialmente ainda não criada.
let clienteResend = null;

/**
 * Retorna o cliente do Resend.
 *
 * O cliente só é criado quando realmente for necessário
 * enviar um e-mail. Isso permite iniciar o projeto localmente
 * mesmo antes de configurar o Resend.
 */
// Valida a presença da chave e cria ou reutiliza o cliente de envio.
function obterClienteResend() {
    // Declara a chave usada para autenticar as chamadas à API do Resend.
    const apiKey =
        // Lê a chave configurada nas variáveis de ambiente do processo.
        process.env.RESEND_API_KEY;

    // Interrompe a obtenção do cliente quando a chave está ausente ou vazia.
    if (!apiKey) {
        // Lança um erro para que o código chamador possa tratar a configuração ausente.
        throw new Error(
            // Define a mensagem que identifica a variável necessária.
            "RESEND_API_KEY não foi configurada."
        // Encerra a criação e o lançamento do erro.
        );
    // Encerra a verificação da presença da chave.
    }

    // Cria uma instância apenas quando o cliente ainda não foi inicializado.
    if (!clienteResend) {
        // Armazena a nova instância para reutilizá-la nas próximas chamadas.
        clienteResend =
            // Inicializa o SDK com a chave de API obtida do ambiente.
            new Resend(apiKey);
    // Encerra a criação condicional do cliente.
    }

    // Entrega a instância compartilhada para o módulo que precisa enviar e-mails.
    return clienteResend;
// Encerra a função de obtenção do cliente.
}

// Define as funções disponibilizadas aos módulos que importarem este arquivo.
module.exports = {
    // Exporta a função que fornece o cliente Resend sob demanda.
    obterClienteResend
// Encerra o objeto de exportações do módulo.
};
