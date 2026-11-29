// Ativa o modo estrito do JavaScript para detectar operações inválidas.
"use strict";

// Carrega as variáveis do arquivo .env para process.env, conforme as opções padrão do dotenv.
require("dotenv").config();

// Importa a versão v2 do SDK e a disponibiliza com o nome cloudinary.
const { v2: cloudinary } = require("cloudinary");

// Inicia a conversão do nome da conta Cloudinary para texto.
const cloudName = String(
    // Lê o nome da conta no ambiente ou usa uma string vazia quando ausente.
    process.env.CLOUDINARY_CLOUD_NAME || ""
// Remove espaços no início e no final do nome da conta.
).trim();

// Inicia a conversão da chave de API para texto.
const apiKey = String(
    // Lê a chave de API no ambiente ou usa uma string vazia quando ausente.
    process.env.CLOUDINARY_API_KEY || ""
// Remove espaços externos da chave de API.
).trim();

// Inicia a conversão do segredo de API para texto.
const apiSecret = String(
    // Lê o segredo de API no ambiente ou usa uma string vazia quando ausente.
    process.env.CLOUDINARY_API_SECRET || ""
// Remove espaços externos do segredo de API.
).trim();

// Converte a verificação de preenchimento das três opções para um valor booleano.
const configurado = Boolean(
    // Exige que o nome da conta esteja preenchido para continuar a verificação.
    cloudName &&
    // Exige também que a chave de API esteja preenchida.
    apiKey &&
    // Exige que o segredo de API esteja preenchido para considerar a configuração disponível.
    apiSecret
// Encerra a conversão do resultado para true ou false.
);

// Aplica a configuração do SDK quando as três opções estão preenchidas.
if (configurado) {
    // Define as credenciais e as opções usadas pelo SDK nas operações seguintes.
    cloudinary.config({
        // Informa o nome da conta que armazenará os arquivos.
        cloud_name: cloudName,
        // Informa a chave pública que identifica a API da conta.
        api_key: apiKey,
        // Informa o segredo usado pelo SDK para autenticar e assinar operações.
        api_secret: apiSecret,
        // Configura a geração de URLs seguras com HTTPS.
        secure: true
    // Encerra as opções e a chamada de configuração do SDK.
    });

    // Registra que as opções foram aplicadas ao SDK.
    console.log("☁️ Cloudinary configurado.");
// Executa o aviso quando alguma das opções obrigatórias está vazia.
} else {
    // Emite no console uma orientação sobre as variáveis necessárias.
    console.warn(
        // Lista os nomes das variáveis que precisam estar preenchidas no ambiente.
        "⚠️ Cloudinary não configurado. Verifique CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY e CLOUDINARY_API_SECRET."
    // Encerra a chamada que registra o aviso.
    );
// Encerra a verificação de configuração.
}

// Acrescenta ao objeto exportado o indicador de preenchimento das opções de configuração.
cloudinary.configurado = configurado;

// Exporta a instância do SDK para que outros módulos usem esta configuração.
module.exports = cloudinary;
