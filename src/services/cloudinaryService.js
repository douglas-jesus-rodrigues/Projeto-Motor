// Ativa o modo estrito do JavaScript.
"use strict";

// Importa a instância configurada do SDK Cloudinary.
const cloudinary = require("../config/cloudinary");

// Confere o preenchimento das credenciais e lança um erro identificado quando estão ausentes.
function verificarConfiguracao() {
    // Declara o objeto com as opções atuais do SDK.
    const configuracao =
        // Obtém as opções configuradas para a instância do SDK.
        cloudinary.config();

    // Converte a verificação de preenchimento das credenciais em um valor booleano.
    const configurado = Boolean(
        // Exige um nome de conta preenchido para continuar a verificação.
        configuracao.cloud_name &&
        // Exige também uma chave de API preenchida.
        configuracao.api_key &&
        // Exige um segredo de API preenchido para completar a configuração.
        configuracao.api_secret
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Verifica a condição antes de executar o bloco seguinte.
    if (!configurado) {
        // Define erro com o valor ou expressão indicada.
        const erro = new Error(
            // Fornece o texto literal utilizado nesta operação.
            "Cloudinary não está configurado no servidor."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Acrescenta um código próprio para permitir que os chamadores identifiquem a falha.
        erro.codigo =
            // Fornece o texto literal utilizado nesta operação.
            "CLOUDINARY_NAO_CONFIGURADO";

        // Interrompe a operação lançando o erro de configuração.
        throw erro;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Envia um buffer de imagem por stream e retorna uma promessa com o endereço e os metadados.
function enviarImagem(
    // Recebe os dados binários da imagem que será enviada.
    buffer,
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    {
        // Define motorflex como pasta padrão quando essa opção não é informada.
        pasta = "motorflex",
        // Define a ausência de identificador explícito como padrão do envio.
        publicId = null
    // Usa um objeto de opções vazio quando o chamador não fornece opções.
    } = {}
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Confere as credenciais antes de iniciar a operação no serviço.
    verificarConfiguracao();

    // Verifica a condição antes de executar o bloco seguinte.
    if (
        // Rejeita um valor que não seja uma instância de Buffer.
        !Buffer.isBuffer(buffer) ||
        // Rejeita também um buffer sem bytes de conteúdo.
        buffer.length === 0
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna uma promessa rejeitada com o erro de arquivo inválido.
        return Promise.reject(
            // Cria o objeto de erro com a mensagem indicada.
            new Error(
                // Fornece o texto literal utilizado nesta operação.
                "Arquivo de imagem inválido."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Cria a promessa que acompanhará o resultado do stream de upload.
    return new Promise(
        // Recebe as funções que concluem a promessa com sucesso ou falha.
        (resolve, reject) => {
            // Define opcoes com o valor ou expressão indicada.
            const opcoes = {
                // Define a pasta de destino no Cloudinary.
                folder: pasta,
                // Configura a operação para recursos do tipo imagem.
                resource_type: "image",
                // Desabilita a substituição de uma imagem existente por padrão.
                overwrite: false,
                // Solicita a geração de um nome único para o recurso.
                unique_filename: true,
                // Desabilita o uso do nome original como base do identificador.
                use_filename: false,
                // Inicia a lista de transformações aplicadas à imagem enviada.
                transformation: [
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    {
                        // Solicita ao Cloudinary a escolha automática da qualidade.
                        quality: "auto",
                        // Solicita a seleção automática de formato conforme o suporte do serviço.
                        fetch_format: "auto"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            };

            // Verifica a condição antes de executar o bloco seguinte.
            if (publicId) {
                // Define o identificador explícito da imagem solicitado pelo chamador.
                opcoes.public_id =
                    // Converte o identificador recebido para texto.
                    String(publicId);

                // Permite substituir o recurso associado ao identificador explícito.
                opcoes.overwrite = true;
                // Desabilita a geração de nome único para respeitar o identificador fornecido.
                opcoes.unique_filename = false;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define upload com o valor ou expressão indicada.
            const upload =
                // Cria o stream de upload com as opções e o callback seguintes.
                cloudinary.uploader.upload_stream(
                    // Usa ou exporta a referência opcoes nesta estrutura.
                    opcoes,
                    // Recebe a falha ou os dados retornados ao concluir o upload.
                    (erro, resultado) => {
                        // Verifica a condição antes de executar o bloco seguinte.
                        if (erro) {
                            // Rejeita a promessa com o erro retornado pelo serviço.
                            reject(erro);
                            // Encerra a função atual após concluir o tratamento desta condição.
                            return;
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        }

                        // Verifica a condição antes de executar o bloco seguinte.
                        if (
                            // Detecta quando o upload não retornou um objeto de resultado.
                            !resultado ||
                            // Detecta quando o resultado não contém o endereço HTTPS esperado.
                            !resultado.secure_url
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        ) {
                            // Rejeita a promessa com a falha indicada.
                            reject(
                                // Cria o objeto de erro com a mensagem indicada.
                                new Error(
                                    // Fornece o texto literal utilizado nesta operação.
                                    "O Cloudinary não retornou o endereço da imagem."
                                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                                )
                            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                            );

                            // Encerra a função atual após concluir o tratamento desta condição.
                            return;
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        }

                        // Conclui a promessa com o endereço e os metadados da imagem enviada.
                        resolve({
                            // Define a propriedade url com o valor indicado.
                            url:
                                // Fornece o endereço HTTPS retornado pelo Cloudinary.
                                resultado.secure_url,

                            // Define a propriedade publicId com o valor indicado.
                            publicId:
                                // Fornece o identificador da imagem no Cloudinary.
                                resultado.public_id,

                            // Define a propriedade largura com o valor indicado.
                            largura:
                                // Fornece a largura da imagem em pixels.
                                resultado.width,

                            // Define a propriedade altura com o valor indicado.
                            altura:
                                // Fornece a altura da imagem em pixels.
                                resultado.height,

                            // Define a propriedade formato com o valor indicado.
                            formato:
                                // Fornece o formato registrado para a imagem.
                                resultado.format,

                            // Define a propriedade tamanho com o valor indicado.
                            tamanho:
                                // Fornece o tamanho da imagem em bytes.
                                resultado.bytes
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        });
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Registra um tratamento para eventos emitidos pelo stream de upload.
            upload.on(
                // Seleciona o evento de falha do stream.
                "error",
                // Encaminha a falha emitida pelo stream à rejeição da promessa.
                reject
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia os bytes do buffer e encerra a escrita no stream.
            upload.end(buffer);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Tenta extrair o identificador da imagem a partir de um endereço de upload do Cloudinary.
function extrairPublicIdDaUrl(url) {
    // Define endereco com o valor ou expressão indicada.
    const endereco = String(
        // Compõe a operação com a expressão url || "".
        url || ""
    // Compõe a operação com a expressão ).trim();.
    ).trim();

    // Verifica a condição antes de executar o bloco seguinte.
    if (
        // Compõe a operação com a expressão !endereco ||.
        !endereco ||
        // Compõe a operação com a expressão !endereco.includes(.
        !endereco.includes(
            // Fornece o texto literal utilizado nesta operação.
            "res.cloudinary.com"
        // Compõe a operação com a expressão ) ||.
        ) ||
        // Compõe a operação com a expressão !endereco.includes("/upload/").
        !endereco.includes("/upload/")
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Informa que não foi possível obter um identificador utilizável.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Inicia a extração com tratamento de possíveis falhas.
    try {
        // Define depoisDoUpload com o valor ou expressão indicada.
        const depoisDoUpload =
            // Seleciona o trecho do endereço depois do marcador de upload.
            endereco.split("/upload/")[1];

        // Verifica a condição antes de executar o bloco seguinte.
        if (!depoisDoUpload) {
            // Informa que não foi possível obter um identificador utilizável.
            return null;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define semParametros com o valor ou expressão indicada.
        const semParametros =
            // Usa ou exporta a referência depoisDoUpload nesta estrutura.
            depoisDoUpload
                // Remove os parâmetros de consulta do trecho da URL.
                .split("?")[0]
                // Remove também o fragmento do endereço.
                .split("#")[0];

        // Define partes com o valor ou expressão indicada.
        const partes =
            // Usa ou exporta a referência semParametros nesta estrutura.
            semParametros
                // Divide o caminho em segmentos separados por barra.
                .split("/")
                // Remove os segmentos vazios do caminho.
                .filter(Boolean);

        /*
         * Remove transformações que podem existir antes
         * do número da versão, por exemplo:
         *
         * /upload/c_fill,w_500/v123456/motorflex/foto.webp
         */
        // Define indiceVersao com o valor ou expressão indicada.
        const indiceVersao =
            // Procura a posição do segmento que representa a versão da imagem.
            partes.findIndex(
                // Compõe a operação com a expressão (parte) =>.
                (parte) =>
                    // Reconhece uma versão formada pela letra v seguida de dígitos.
                    /^v\d+$/.test(parte)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define partesPublicId com o valor ou expressão indicada.
        const partesPublicId =
            // Confere se foi encontrado um segmento de versão.
            indiceVersao >= 0
                // Seleciona os segmentos posteriores à versão quando ela existe.
                ? partes.slice(
                    // Inicia a seleção logo depois do segmento de versão.
                    indiceVersao + 1
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
                // Mantém todos os segmentos quando não encontra uma versão.
                : partes;

        // Define caminho com o valor ou expressão indicada.
        const caminho =
            // Recompõe o caminho do identificador com barras entre os segmentos.
            partesPublicId.join("/");

        // Verifica a condição antes de executar o bloco seguinte.
        if (!caminho) {
            // Informa que não foi possível obter um identificador utilizável.
            return null;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Decodifica caracteres da URL e retorna o identificador extraído.
        return decodeURIComponent(
            // Remove do caminho o trecho correspondente ao padrão seguinte.
            caminho.replace(
                // Reconhece a extensão após o último ponto do último segmento.
                /\.[^/.]+$/,
                // Fornece o texto literal utilizado nesta operação.
                ""
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Trata falhas ao interpretar ou decodificar o endereço.
    } catch (erro) {
        // Registra o motivo da falha na extração do identificador.
        console.warn(
            // Fornece o texto literal utilizado nesta operação.
            "Não foi possível extrair o public_id:",
            // Compõe a operação com a expressão erro.message.
            erro.message
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Informa que não foi possível obter um identificador utilizável.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Resolve o identificador e solicita a remoção da imagem com invalidação do cache.
async function removerImagem(
    // Recebe um endereço de imagem ou diretamente o identificador do recurso.
    urlOuPublicId
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Confere as credenciais antes de iniciar a operação no serviço.
    verificarConfiguracao();

    // Define valor com o valor ou expressão indicada.
    const valor = String(
        // Compõe a operação com a expressão urlOuPublicId || "".
        urlOuPublicId || ""
    // Compõe a operação com a expressão ).trim();.
    ).trim();

    // Verifica a condição antes de executar o bloco seguinte.
    if (!valor) {
        // Retorna o resultado estruturado da tentativa de remoção.
        return {
            // Define a propriedade removida com o valor indicado.
            removida: false,
            // Define a propriedade resultado com o valor indicado.
            resultado:
                // Fornece o texto literal utilizado nesta operação.
                "identificador_ausente",
            // Define a propriedade publicId com o valor indicado.
            publicId: null
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define publicId com o valor ou expressão indicada.
    const publicId =
        // Verifica se o valor recebido começa com um endereço HTTP ou HTTPS.
        /^https?:\/\//i.test(valor)
            // Extrai o identificador quando o valor recebido é um endereço HTTP ou HTTPS.
            ? extrairPublicIdDaUrl(valor)
            // Usa diretamente o texto recebido quando ele não foi reconhecido como URL HTTP.
            : valor;

    // Verifica a condição antes de executar o bloco seguinte.
    if (!publicId) {
        // Retorna o resultado estruturado da tentativa de remoção.
        return {
            // Define a propriedade removida com o valor indicado.
            removida: false,
            // Define a propriedade resultado com o valor indicado.
            resultado:
                // Fornece o texto literal utilizado nesta operação.
                "imagem_externa",
            // Define a propriedade publicId com o valor indicado.
            publicId: null
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define resultado com o valor ou expressão indicada.
    const resultado =
        // Aguarda a solicitação de remoção do recurso no Cloudinary.
        await cloudinary.uploader.destroy(
            // Usa ou exporta a referência publicId nesta estrutura.
            publicId,
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Configura a operação para recursos do tipo imagem.
                resource_type: "image",
                // Solicita também a invalidação das cópias do recurso em cache.
                invalidate: true
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Retorna o resultado estruturado da tentativa de remoção.
    return {
        // Inicia a lista de resultados considerados remoção concluída ou recurso já ausente.
        removida: [
            // Fornece o texto literal utilizado nesta operação.
            "ok",
            // Fornece o texto literal utilizado nesta operação.
            "not found"
        // Confere se o resultado do serviço corresponde a um dos estados aceitos.
        ].includes(resultado.result),

        // Define a propriedade resultado com o valor indicado.
        resultado:
            // Compõe a operação com a expressão resultado.result,.
            resultado.result,

        // Usa ou exporta a referência publicId nesta estrutura.
        publicId
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Define as funções disponibilizadas aos módulos que importarem este serviço.
module.exports = {
    // Usa ou exporta a referência enviarImagem nesta estrutura.
    enviarImagem,
    // Usa ou exporta a referência removerImagem nesta estrutura.
    removerImagem,
    // Usa ou exporta a referência extrairPublicIdDaUrl nesta estrutura.
    extrairPublicIdDaUrl,
    // Usa ou exporta a referência verificarConfiguracao nesta estrutura.
    verificarConfiguracao
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};