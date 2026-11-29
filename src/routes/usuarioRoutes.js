// Ativa o modo estrito do JavaScript.
"use strict";

// Define express com o valor ou expressão indicada.
const express = require("express");
// Define multer com o valor ou expressão indicada.
const multer = require("multer");
// Define path com o valor ou expressão indicada.
const path = require("path");
// Define fs com o valor ou expressão indicada.
const fs = require("fs");
// Define crypto com o valor ou expressão indicada.
const crypto = require("crypto");
// Define bcrypt com o valor ou expressão indicada.
const bcrypt = require("bcrypt");
// Define jwt com o valor ou expressão indicada.
const jwt = require("jsonwebtoken");

// Define router com o valor ou expressão indicada.
const router = express.Router();

// Define usuarioController com o valor ou expressão indicada.
const usuarioController = require("../controllers/usuarioController");
// Define authAdmin com o valor ou expressão indicada.
const authAdmin = require("../middlewares/authAdmin");
// Define authUser com o valor ou expressão indicada.
const authUser = require("../middlewares/authMiddleware");
// Define db com o valor ou expressão indicada.
const db = require("../config/db");

// Compõe a operação com a expressão const {.
const {
    // Usa o valor de enviarEmailRecuperacao na expressão em andamento.
    enviarEmailRecuperacao
// Compõe a operação com a expressão } = require("../config/emailService");.
} = require("../config/emailService");

// Compõe a operação com a expressão const {.
const {
    // Usa o valor de enviarImagem na expressão em andamento.
    enviarImagem,
    // Usa o valor de removerImagem na expressão em andamento.
    removerImagem
// Compõe a operação com a expressão } = require("../services/cloudinaryService");.
} = require("../services/cloudinaryService");

// Define TIPOS_VALIDOS com o valor ou expressão indicada.
const TIPOS_VALIDOS = [
    // Fornece o texto literal usado nesta operação.
    "individual",
    // Fornece o texto literal usado nesta operação.
    "empresa",
    // Fornece o texto literal usado nesta operação.
    "admin"
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
];

// Define RESPOSTA_RECUPERACAO com o valor ou expressão indicada.
const RESPOSTA_RECUPERACAO =
    // Fornece o texto literal usado nesta operação.
    "Se o e-mail estiver cadastrado, as instruções serão enviadas.";

// Define PASTA_UPLOADS com o valor ou expressão indicada.
const PASTA_UPLOADS = path.join(
    // Usa o valor de __dirname na expressão em andamento.
    __dirname,
    // Fornece o texto literal usado nesta operação.
    "../../public/uploads"
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// Define TAMANHO_MAXIMO_FOTO com o valor ou expressão indicada.
const TAMANHO_MAXIMO_FOTO = 5 * 1024 * 1024;
// Define JANELA_RECUPERACAO_MS com o valor ou expressão indicada.
const JANELA_RECUPERACAO_MS = 15 * 60 * 1000;
// Define MAX_RECUPERACOES_POR_IP com o valor ou expressão indicada.
const MAX_RECUPERACOES_POR_IP = 5;

// Define tentativasRecuperacao com o valor ou expressão indicada.
const tentativasRecuperacao = new Map();

// Mantém compatibilidade com fotos locais antigas.
// Cria a pasta de uploads locais e os diretórios intermediários quando necessário.
fs.mkdirSync(PASTA_UPLOADS, {
    // Define a propriedade recursive com o valor indicado.
    recursive: true
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
});

// ==========================================
// CONFIGURAÇÃO DO UPLOAD
// ==========================================

// Define EXTENSOES_POR_MIME com o valor ou expressão indicada.
const EXTENSOES_POR_MIME = {
    // Fornece o texto literal usado nesta operação.
    "image/jpeg": ".jpg",
    // Fornece o texto literal usado nesta operação.
    "image/png": ".png",
    // Fornece o texto literal usado nesta operação.
    "image/webp": ".webp"
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// Define upload com o valor ou expressão indicada.
const upload = multer({
    // A imagem fica temporariamente na memória
    // até ser enviada para o Cloudinary.
    // Mantém o arquivo recebido em memória para o envio ao serviço de imagens.
    storage: multer.memoryStorage(),

    // Define a propriedade limits com o valor indicado.
    limits: {
        // Define a propriedade fileSize com o valor indicado.
        fileSize: TAMANHO_MAXIMO_FOTO,
        // Define a propriedade files com o valor indicado.
        files: 1
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    },

    // Define a propriedade fileFilter com o valor indicado.
    fileFilter: (req, file, callback) => {
        // Define extensao com o valor ou expressão indicada.
        const extensao = EXTENSOES_POR_MIME[file.mimetype];

        // Testa a condição antes de executar a ação ou o bloco seguinte.
        if (extensao) {
            // Retorna a expressão indicada e encerra esta execução da função.
            return callback(null, true);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna a expressão indicada e encerra esta execução da função.
        return callback(
            // Compõe a operação com a expressão new Error("Envie uma imagem JPG, PNG ou WebP.").
            new Error("Envie uma imagem JPG, PNG ou WebP.")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
});

// Processa o campo fotoPerfil com Multer e transforma as falhas de upload em respostas HTTP.
function processarFotoPerfil(req, res, next) {
    // Executa o processamento de um arquivo no campo fotoPerfil.
    upload.single("fotoPerfil")(
        // Usa o valor de req na expressão em andamento.
        req,
        // Usa o valor de res na expressão em andamento.
        res,
        // Define a função executada nesta operação.
        (erro) => {
            // Testa a condição antes de executar a ação ou o bloco seguinte.
            if (!erro) {
                // Encaminha a requisição para o próximo middleware ou controlador.
                return next();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Testa a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão erro instanceof multer.MulterError.
                erro instanceof multer.MulterError
                // Compõe a operação com a expressão && erro.code === "LIMIT_FILE_SIZE".
                && erro.code === "LIMIT_FILE_SIZE"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(400).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro: "A imagem pode ter no máximo 5 MB."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Compõe a operação com a expressão erro.message.
                    erro.message
                    // Compõe a operação com a expressão || "Não foi possível processar a imagem.".
                    || "Não foi possível processar a imagem."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================
// COMPATIBILIDADE COM FOTOS LOCAIS ANTIGAS
// ==========================================

// Remove o arquivo local e ignora a falha de arquivo inexistente.
async function apagarArquivoLocal(caminho) {
    // Testa a condição antes de executar a ação ou o bloco seguinte.
    if (!caminho) return;

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Solicita a exclusão assíncrona do arquivo local.
        await fs.promises.unlink(caminho);
    // Trata a falha ocorrida durante a operação anterior.
    } catch (erro) {
        // Testa a condição antes de executar a ação ou o bloco seguinte.
        if (erro.code !== "ENOENT") {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "[upload] Não foi possível remover o arquivo local:",
                // Compõe a operação com a expressão erro.code || erro.message.
                erro.code || erro.message
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Valida o nome da foto local e confere se o caminho permanece dentro da pasta de uploads.
function obterCaminhoLocalDaFoto(fotoUrl) {
    // Testa a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão typeof fotoUrl !== "string".
        typeof fotoUrl !== "string"
        // Compõe a operação com a expressão || !fotoUrl.startsWith("/uploads/").
        || !fotoUrl.startsWith("/uploads/")
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna a expressão indicada e encerra esta execução da função.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define nomeInformado com o valor ou expressão indicada.
    const nomeInformado =
        // Compõe a operação com a expressão fotoUrl.slice("/uploads/".length);.
        fotoUrl.slice("/uploads/".length);

    // Define nomeSeguro com o valor ou expressão indicada.
    const nomeSeguro =
        // Compõe a operação com a expressão path.basename(nomeInformado);.
        path.basename(nomeInformado);

    // Testa a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão !nomeSeguro.
        !nomeSeguro
        // Compõe a operação com a expressão || nomeSeguro !== nomeInformado.
        || nomeSeguro !== nomeInformado
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna a expressão indicada e encerra esta execução da função.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define pastaResolvida com o valor ou expressão indicada.
    const pastaResolvida =
        // Compõe a operação com a expressão path.resolve(PASTA_UPLOADS);.
        path.resolve(PASTA_UPLOADS);

    // Define caminhoResolvido com o valor ou expressão indicada.
    const caminhoResolvido =
        // Compõe a operação com a expressão path.resolve(.
        path.resolve(
            // Usa o valor de PASTA_UPLOADS na expressão em andamento.
            PASTA_UPLOADS,
            // Usa o valor de nomeSeguro na expressão em andamento.
            nomeSeguro
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Testa a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão !caminhoResolvido.startsWith(.
        !caminhoResolvido.startsWith(
            // Compõe a operação com a expressão `${pastaResolvida}${path.sep}`.
            `${pastaResolvida}${path.sep}`
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna a expressão indicada e encerra esta execução da função.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna a expressão indicada e encerra esta execução da função.
    return caminhoResolvido;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Verifica se a string de endereço contém o domínio usado pelas imagens do Cloudinary.
function fotoEstaNoCloudinary(fotoUrl) {
    // Retorna a expressão indicada e encerra esta execução da função.
    return (
        // Compõe a operação com a expressão typeof fotoUrl === "string".
        typeof fotoUrl === "string"
        // Compõe a operação com a expressão && fotoUrl.includes("res.cloudinary.com").
        && fotoUrl.includes("res.cloudinary.com")
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Remove a foto anterior pelo serviço Cloudinary ou pelo caminho local validado.
async function removerFotoAnterior(fotoUrl) {
    // Testa a condição antes de executar a ação ou o bloco seguinte.
    if (!fotoUrl) return;

    // Testa a condição antes de executar a ação ou o bloco seguinte.
    if (fotoEstaNoCloudinary(fotoUrl)) {
        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Solicita ao serviço de imagens a remoção da foto indicada.
            await removerImagem(fotoUrl);
        // Trata a falha ocorrida durante a operação anterior.
        } catch (erro) {
            // Registra a falha de limpeza sem interromper o tratamento definido no bloco.
            console.warn(
                // Fornece o texto literal usado nesta operação.
                "[upload] Não foi possível remover a imagem do Cloudinary:",
                // Compõe a operação com a expressão erro.message.
                erro.message
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Encerra esta execução da função sem prosseguir.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define caminhoLocal com o valor ou expressão indicada.
    const caminhoLocal =
        // Compõe a operação com a expressão obterCaminhoLocalDaFoto(fotoUrl);.
        obterCaminhoLocalDaFoto(fotoUrl);

    // Testa a condição antes de executar a ação ou o bloco seguinte.
    if (caminhoLocal) {
        // Aguarda a conclusão da operação assíncrona indicada.
        await apagarArquivoLocal(caminhoLocal);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================
// SESSÃO E JWT DO LOGIN
// ==========================================

// Extrai os dados básicos da conta dos formatos de resposta aceitos.
function extrairUsuario(corpo) {
    // Define usuario com o valor ou expressão indicada.
    const usuario =
        // Compõe a operação com a expressão corpo?.usuario.
        corpo?.usuario
        // Compõe a operação com a expressão || corpo?.user.
        || corpo?.user
        // Compõe a operação com a expressão || corpo?.dados.
        || corpo?.dados
        // Compõe a operação com a expressão || corpo?.data;.
        || corpo?.data;

    // Testa a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão !usuario.
        !usuario
        // Compõe a operação com a expressão || typeof usuario !== "object".
        || typeof usuario !== "object"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna a expressão indicada e encerra esta execução da função.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna a expressão indicada e encerra esta execução da função.
    return {
        // Define a propriedade id com o valor indicado.
        id:
            // Compõe a operação com a expressão usuario.id.
            usuario.id
            // Seleciona este resultado quando a condição é verdadeira.
            ?? usuario.id_usuario
            // Seleciona este resultado quando a condição é verdadeira.
            ?? usuario.usuario_id
            // Seleciona este resultado quando a condição é verdadeira.
            ?? null,

        // Define a propriedade email com o valor indicado.
        email:
            // Compõe a operação com a expressão usuario.email.
            usuario.email
            // Compõe a operação com a expressão || null,.
            || null,

        // Define a propriedade tipo com o valor indicado.
        tipo:
            // Compõe a operação com a expressão usuario.tipo,.
            usuario.tipo,

        // Define a propriedade cargo com o valor indicado.
        cargo:
            // Compõe a operação com a expressão usuario.cargo.
            usuario.cargo
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Complementa o login bem-sucedido com a sessão persistida e um JWT quando necessário.
async function prepararSessao(req, res, corpo) {
    // Testa a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão res.statusCode >= 400.
        res.statusCode >= 400
        // Compõe a operação com a expressão || !corpo.
        || !corpo
        // Compõe a operação com a expressão || typeof corpo !== "object".
        || typeof corpo !== "object"
        // Compõe a operação com a expressão || corpo.sucesso === false.
        || corpo.sucesso === false
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Encerra esta execução da função sem prosseguir.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define usuario com o valor ou expressão indicada.
    const usuario = extrairUsuario(corpo);

    // Testa a condição antes de executar a ação ou o bloco seguinte.
    if (!usuario) return;

    // Testa a condição antes de executar a ação ou o bloco seguinte.
    if (!usuario.id && usuario.email) {
        // Executa a consulta SQL no pool de conexões.
        const [linhas] = await db.query(
            // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
            // Linha 2 do SQL. Seleciona os campos necessários para esta operação.
            // Linha 3 do SQL. Seleciona ou compõe o trecho SQL id,.
            // Linha 4 do SQL. Seleciona ou compõe o trecho SQL tipo,.
            // Linha 5 do SQL. Seleciona ou compõe o trecho SQL cargo.
            // Linha 6 do SQL. Define a tabela de origem dos registros.
            // Linha 7 do SQL. Inicia a restrição aos registros correspondentes aos parâmetros.
            // Linha 8 do SQL. Exclui do resultado as contas marcadas como apagadas.
            // Linha 9 do SQL. Limita o resultado a um registro.
            // Linha 10 do SQL. Abre ou fecha o texto SQL passado à consulta.
            `
                SELECT
                    id,
                    tipo,
                    cargo
                FROM usuarios
                WHERE email = ?
                  AND deleted_at IS NULL
                LIMIT 1
            `,
            // Compõe a operação com a expressão [usuario.email].
            [usuario.email]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Testa a condição antes de executar a ação ou o bloco seguinte.
        if (linhas.length) {
            // Compõe a operação com a expressão Object.assign(.
            Object.assign(
                // Usa o valor de usuario na expressão em andamento.
                usuario,
                // Compõe a operação com a expressão linhas[0].
                linhas[0]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Testa a condição antes de executar a ação ou o bloco seguinte.
    if (!usuario.id) return;

    // Testa a condição antes de executar a ação ou o bloco seguinte.
    if (req.session) {
        // Compõe a operação com a expressão req.session.usuario = {.
        req.session.usuario = {
            // Define a propriedade id com o valor indicado.
            id: usuario.id,
            // Define a propriedade tipo com o valor indicado.
            tipo: usuario.tipo,
            // Define a propriedade cargo com o valor indicado.
            cargo: usuario.cargo
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Aguarda a conclusão da operação assíncrona indicada.
        await new Promise((resolve, reject) => {
            // Persiste a sessão antes de concluir a resposta de login.
            req.session.save((erro) => {
                // Testa a condição antes de executar a ação ou o bloco seguinte.
                if (erro) {
                    // Retorna a expressão indicada e encerra esta execução da função.
                    return reject(erro);
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Retorna a expressão indicada e encerra esta execução da função.
                return resolve();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Testa a condição antes de executar a ação ou o bloco seguinte.
    if (!corpo.token) {
        // Testa a condição antes de executar a ação ou o bloco seguinte.
        if (!process.env.JWT_SECRET) {
            // Lança o erro indicado para o tratamento de falhas.
            throw new Error(
                // Fornece o texto literal usado nesta operação.
                "JWT_SECRET não foi configurado."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Assina o token JWT com os dados e as opções indicados.
        corpo.token = jwt.sign(
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade id com o valor indicado.
                id: usuario.id,
                // Define a propriedade tipo com o valor indicado.
                tipo: usuario.tipo
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Compõe a operação com a expressão process.env.JWT_SECRET,.
            process.env.JWT_SECRET,
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade expiresIn com o valor indicado.
                expiresIn: "1d"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Envolve o controlador para preparar a sessão antes de enviar sua resposta JSON.
function comSessao(handler) {
    // Retorna a expressão indicada e encerra esta execução da função.
    return (req, res, next) => {
        // Define jsonOriginal com o valor ou expressão indicada.
        const jsonOriginal =
            // Compõe a operação com a expressão res.json.bind(res);.
            res.json.bind(res);

        // Substitui o envio JSON para aguardar a preparação da sessão.
        res.json = (corpo) => {
            // Converte a preparação da sessão em uma cadeia de promessa.
            Promise.resolve(
                // Compõe a operação com a expressão prepararSessao(.
                prepararSessao(
                    // Usa o valor de req na expressão em andamento.
                    req,
                    // Usa o valor de res na expressão em andamento.
                    res,
                    // Usa o valor de corpo na expressão em andamento.
                    corpo
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
                // Continua a expressão com o método ou propriedade indicado.
                .then(() => {
                    // Envia o corpo com a implementação original de res.json.
                    jsonOriginal(corpo);
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                })
                // Trata a falha ocorrida durante a operação anterior.
                .catch(next);

            // Retorna a expressão indicada e encerra esta execução da função.
            return res;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Retorna a expressão indicada e encerra esta execução da função.
        return handler(
            // Usa o valor de req na expressão em andamento.
            req,
            // Usa o valor de res na expressão em andamento.
            res,
            // Usa o valor de next na expressão em andamento.
            next
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================
// LIMITE DA RECUPERAÇÃO DE SENHA
// ==========================================

// Conta as solicitações por IP em memória e aplica o limite da janela de recuperação.
function limitarRecuperacao(req, res, next) {
    // Define agora com o valor ou expressão indicada.
    const agora = Date.now();

    // Define chave com o valor ou expressão indicada.
    const chave =
        // Compõe a operação com a expressão req.ip.
        req.ip
        // Compõe a operação com a expressão || req.socket.remoteAddress.
        || req.socket.remoteAddress
        // Compõe a operação com a expressão || "desconhecido";.
        || "desconhecido";

    // Define registro com o valor ou expressão indicada.
    const registro =
        // Compõe a operação com a expressão tentativasRecuperacao.get(chave);.
        tentativasRecuperacao.get(chave);

    // Testa a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão !registro.
        !registro
        // Compõe a operação com a expressão || agora - registro.inicio.
        || agora - registro.inicio
            // Compõe a operação com a expressão >= JANELA_RECUPERACAO_MS.
            >= JANELA_RECUPERACAO_MS
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Grava o início da janela e o contador de tentativas deste IP.
        tentativasRecuperacao.set(
            // Usa o valor de chave na expressão em andamento.
            chave,
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade inicio com o valor indicado.
                inicio: agora,
                // Define a propriedade total com o valor indicado.
                total: 1
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Encaminha a requisição para o próximo middleware ou controlador.
        return next();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Testa a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão registro.total.
        registro.total
        // Compõe a operação com a expressão >= MAX_RECUPERACOES_POR_IP.
        >= MAX_RECUPERACOES_POR_IP
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(429).json({
            // Define a propriedade sucesso com o valor indicado.
            sucesso: false,
            // Define a propriedade erro com o valor indicado.
            erro:
                // Fornece o texto literal usado nesta operação.
                "Muitas tentativas. Aguarde alguns minutos e tente novamente."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Incrementa o total de solicitações do IP dentro da janela atual.
    registro.total += 1;

    // Encaminha a requisição para o próximo middleware ou controlador.
    return next();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================
// TOKEN E SENHA
// ==========================================

// Calcula o resumo SHA-256 do token para armazenar e comparar sua representação hexadecimal.
function hashToken(token) {
    // Retorna a expressão indicada e encerra esta execução da função.
    return crypto
        // Inicia o cálculo do resumo criptográfico com SHA-256.
        .createHash("sha256")
        // Continua a expressão com o método ou propriedade indicado.
        .update(token)
        // Conclui o resumo e o representa em hexadecimal.
        .digest("hex");
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Aceita uma senha textual com comprimento entre oito e 72 caracteres.
function senhaValida(senha) {
    // Retorna a expressão indicada e encerra esta execução da função.
    return (
        // Compõe a operação com a expressão typeof senha === "string".
        typeof senha === "string"
        // Compõe a operação com a expressão && senha.length >= 8.
        && senha.length >= 8
        // Compõe a operação com a expressão && senha.length <= 72.
        && senha.length <= 72
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================
// CADASTRO, LOGIN E VERIFICAÇÃO
// ==========================================

// Inicia o registro de uma rota HTTP POST para a operação indicada.
router.post(
    // Fornece o texto literal usado nesta operação.
    "/cadastro",
    // Compõe a operação com a expressão usuarioController.cadastrarUsuario.
    usuarioController.cadastrarUsuario
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// Inicia o registro de uma rota HTTP POST para a operação indicada.
router.post(
    // Fornece o texto literal usado nesta operação.
    "/login",
    // Compõe a operação com a expressão comSessao(.
    comSessao(
        // Compõe a operação com a expressão usuarioController.loginUsuario.
        usuarioController.loginUsuario
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    )
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// Inicia o registro de uma rota HTTP GET para consulta.
router.get(
    // Fornece o texto literal usado nesta operação.
    "/verificar-email/:token",
    // Compõe a operação com a expressão usuarioController.verificarEmail.
    usuarioController.verificarEmail
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================
// SOLICITAR RECUPERAÇÃO DE SENHA
// ==========================================

// Inicia o registro de uma rota HTTP POST para a operação indicada.
router.post(
    // Fornece o texto literal usado nesta operação.
    "/esqueci-senha",
    // Aplica o limite de solicitações por IP antes de iniciar a recuperação.
    limitarRecuperacao,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define email com o valor ou expressão indicada.
        const email = String(
            // Compõe a operação com a expressão req.body?.email || "".
            req.body?.email || ""
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        )
            // Remove os espaços no início e no final do texto.
            .trim()
            // Converte o texto para minúsculas.
            .toLowerCase();

        // Testa a condição antes de executar a ação ou o bloco seguinte.
        if (!email) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro: "O e-mail é obrigatório."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Executa a consulta SQL no pool de conexões.
            const [usuarios] = await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Seleciona os campos necessários para esta operação.
                // Linha 3 do SQL. Seleciona ou compõe o trecho SQL id,.
                // Linha 4 do SQL. Seleciona ou compõe o trecho SQL email.
                // Linha 5 do SQL. Define a tabela de origem dos registros.
                // Linha 6 do SQL. Inicia a restrição aos registros correspondentes aos parâmetros.
                // Linha 7 do SQL. Exclui do resultado as contas marcadas como apagadas.
                // Linha 8 do SQL. Limita o resultado a um registro.
                // Linha 9 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    SELECT
                        id,
                        email
                    FROM usuarios
                    WHERE email = ?
                      AND deleted_at IS NULL
                    LIMIT 1
                `,
                // Compõe a operação com a expressão [email].
                [email]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Testa a condição antes de executar a ação ou o bloco seguinte.
            if (usuarios.length > 0) {
                // Define usuario com o valor ou expressão indicada.
                const usuario = usuarios[0];

                // Define tokenOriginal com o valor ou expressão indicada.
                const tokenOriginal =
                    // Acessa o módulo criptográfico usado no token de recuperação.
                    crypto
                        // Gera bytes aleatórios para o token enviado no link de recuperação.
                        .randomBytes(32)
                        // Continua a expressão com o método ou propriedade indicado.
                        .toString("hex");

                // Define tokenHash com o valor ou expressão indicada.
                const tokenHash =
                    // Compõe a operação com a expressão hashToken(tokenOriginal);.
                    hashToken(tokenOriginal);

                // Define expiracao com o valor ou expressão indicada.
                const expiracao =
                    // Compõe a operação com a expressão new Date(.
                    new Date(
                        // Compõe a operação com a expressão Date.now().
                        Date.now()
                        // Compõe a operação com a expressão + 10 * 60 * 1000.
                        + 10 * 60 * 1000
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Executa a consulta SQL no pool de conexões.
                await db.query(
                    // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                    // Linha 2 do SQL. Define a tabela cujos registros serão atualizados.
                    // Linha 3 do SQL. Inicia as atribuições dos campos que serão alterados.
                    // Linha 4 do SQL. Define o campo token_recuperacao com o parâmetro fornecido separadamente.
                    // Linha 5 do SQL. Define o campo token_expiracao com o parâmetro fornecido separadamente.
                    // Linha 6 do SQL. Inicia a restrição aos registros correspondentes aos parâmetros.
                    // Linha 7 do SQL. Abre ou fecha o texto SQL passado à consulta.
                    `
                        UPDATE usuarios
                        SET
                            token_recuperacao = ?,
                            token_expiracao = ?
                        WHERE id = ?
                    `,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    [
                        // Usa o valor de tokenHash na expressão em andamento.
                        tokenHash,
                        // Usa o valor de expiracao na expressão em andamento.
                        expiracao,
                        // Compõe a operação com a expressão usuario.id.
                        usuario.id
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Inicia a operação cujas falhas serão tratadas no catch.
                try {
                    // Aguarda o envio das instruções com o token original ao e-mail da conta.
                    await enviarEmailRecuperacao(
                        // Compõe a operação com a expressão usuario.email,.
                        usuario.email,
                        // Usa o valor de tokenOriginal na expressão em andamento.
                        tokenOriginal
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Trata a falha ocorrida durante a operação anterior.
                } catch (erroEmail) {
                    // Executa a consulta SQL no pool de conexões.
                    await db.query(
                        // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                        // Linha 2 do SQL. Define a tabela cujos registros serão atualizados.
                        // Linha 3 do SQL. Inicia as atribuições dos campos que serão alterados.
                        // Linha 4 do SQL. Limpa o campo token_recuperacao para invalidar a referência anterior.
                        // Linha 5 do SQL. Limpa o campo token_expiracao para invalidar a referência anterior.
                        // Linha 6 do SQL. Inicia a restrição aos registros correspondentes aos parâmetros.
                        // Linha 7 do SQL. Exige que o token salvo ainda corresponda ao resumo informado.
                        // Linha 8 do SQL. Abre ou fecha o texto SQL passado à consulta.
                        `
                            UPDATE usuarios
                            SET
                                token_recuperacao = NULL,
                                token_expiracao = NULL
                            WHERE id = ?
                              AND token_recuperacao = ?
                        `,
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        [
                            // Compõe a operação com a expressão usuario.id,.
                            usuario.id,
                            // Usa o valor de tokenHash na expressão em andamento.
                            tokenHash
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        ]
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                    // Registra no console os detalhes da falha.
                    console.error(
                        // Fornece o texto literal usado nesta operação.
                        "[recuperação] Falha no envio do e-mail:",
                        // Compõe a operação com a expressão erroEmail.message.
                        erroEmail.message
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Define a propriedade mensagem com o valor indicado.
                mensagem: RESPOSTA_RECUPERACAO
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida durante a operação anterior.
        } catch (erro) {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "[recuperação] Erro interno:",
                // Compõe a operação com a expressão erro.code || erro.message.
                erro.code || erro.message
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Erro interno ao processar a recuperação de senha."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================
// REDEFINIR SENHA
// ==========================================

// Inicia o registro de uma rota HTTP POST para a operação indicada.
router.post(
    // Fornece o texto literal usado nesta operação.
    "/redefinir-senha",
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define token com o valor ou expressão indicada.
        const token = String(
            // Compõe a operação com a expressão req.body?.token || "".
            req.body?.token || ""
        // Remove os espaços no início e no final do texto.
        ).trim();

        // Define novaSenha com o valor ou expressão indicada.
        const novaSenha =
            // Compõe a operação com a expressão req.body?.novaSenha;.
            req.body?.novaSenha;

        // Testa a condição antes de executar a ação ou o bloco seguinte.
        if (!/^[a-f0-9]{64}$/i.test(token)) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro: "Token inválido ou expirado."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Testa a condição antes de executar a ação ou o bloco seguinte.
        if (!senhaValida(novaSenha)) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "A nova senha deve possuir entre 8 e 72 caracteres."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Define tokenHash com o valor ou expressão indicada.
            const tokenHash =
                // Compõe a operação com a expressão hashToken(token);.
                hashToken(token);

            // Executa a consulta SQL no pool de conexões.
            const [usuarios] = await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Seleciona os campos necessários para esta operação.
                // Linha 3 do SQL. Seleciona ou compõe o trecho SQL id,.
                // Linha 4 do SQL. Seleciona ou compõe o trecho SQL senha.
                // Linha 5 do SQL. Define a tabela de origem dos registros.
                // Linha 6 do SQL. Inicia a restrição aos registros correspondentes aos parâmetros.
                // Linha 7 do SQL. Exige que o prazo de validade do token ainda não tenha terminado.
                // Linha 8 do SQL. Exclui do resultado as contas marcadas como apagadas.
                // Linha 9 do SQL. Limita o resultado a um registro.
                // Linha 10 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    SELECT
                        id,
                        senha
                    FROM usuarios
                    WHERE token_recuperacao = ?
                      AND token_expiracao > NOW()
                      AND deleted_at IS NULL
                    LIMIT 1
                `,
                // Compõe a operação com a expressão [tokenHash].
                [tokenHash]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Testa a condição antes de executar a ação ou o bloco seguinte.
            if (usuarios.length === 0) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(400).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro: "Token inválido ou expirado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define usuario com o valor ou expressão indicada.
            const usuario = usuarios[0];

            // Define senhaRepetida com o valor ou expressão indicada.
            const senhaRepetida =
                // Compara a senha informada com o hash salvo para a conta.
                await bcrypt.compare(
                    // Usa o valor de novaSenha na expressão em andamento.
                    novaSenha,
                    // Compõe a operação com a expressão usuario.senha.
                    usuario.senha
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Testa a condição antes de executar a ação ou o bloco seguinte.
            if (senhaRepetida) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(400).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro:
                        // Fornece o texto literal usado nesta operação.
                        "A nova senha não pode ser igual à senha atual."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define hash com o valor ou expressão indicada.
            const hash =
                // Gera o hash da nova senha com o fator de custo indicado.
                await bcrypt.hash(
                    // Usa o valor de novaSenha na expressão em andamento.
                    novaSenha,
                    // Usa o valor de 12 na expressão em andamento.
                    12
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Executa a consulta SQL no pool de conexões.
            await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Define a tabela cujos registros serão atualizados.
                // Linha 3 do SQL. Inicia as atribuições dos campos que serão alterados.
                // Linha 4 do SQL. Define o campo senha com o parâmetro fornecido separadamente.
                // Linha 5 do SQL. Limpa o campo token_recuperacao para invalidar a referência anterior.
                // Linha 6 do SQL. Limpa o campo token_expiracao para invalidar a referência anterior.
                // Linha 7 do SQL. Inicia a restrição aos registros correspondentes aos parâmetros.
                // Linha 8 do SQL. Exige que o token salvo ainda corresponda ao resumo informado.
                // Linha 9 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    UPDATE usuarios
                    SET
                        senha = ?,
                        token_recuperacao = NULL,
                        token_expiracao = NULL
                    WHERE id = ?
                      AND token_recuperacao = ?
                `,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Usa o valor de hash na expressão em andamento.
                    hash,
                    // Compõe a operação com a expressão usuario.id,.
                    usuario.id,
                    // Usa o valor de tokenHash na expressão em andamento.
                    tokenHash
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Senha redefinida com sucesso!"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida durante a operação anterior.
        } catch (erro) {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "[recuperação] Erro ao redefinir senha:",
                // Compõe a operação com a expressão erro.code || erro.message.
                erro.code || erro.message
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Erro interno ao redefinir a senha."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================
// ENVIAR FOTO DE PERFIL PARA O CLOUDINARY
// ==========================================

// Inicia o registro de uma rota HTTP POST para a operação indicada.
router.post(
    // Fornece o texto literal usado nesta operação.
    "/upload-foto",
    // Exige a autenticação do usuário antes de executar a rota.
    authUser,
    // Processa e valida o arquivo de foto antes de executar o controlador.
    processarFotoPerfil,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define arquivo com o valor ou expressão indicada.
        const arquivo = req.file;

        // Define usuarioId com o valor ou expressão indicada.
        const usuarioId = Number(
            // Compõe a operação com a expressão req.usuario?.id.
            req.usuario?.id
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicializa novaFoto com o valor ou expressão indicada.
        let novaFoto = null;
        // Inicializa fotoSalvaNoBanco com o valor ou expressão indicada.
        let fotoSalvaNoBanco = false;

        // Testa a condição antes de executar a ação ou o bloco seguinte.
        if (!arquivo) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro: "Nenhum arquivo enviado."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Testa a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão !Number.isInteger(usuarioId).
            !Number.isInteger(usuarioId)
            // Compõe a operação com a expressão || usuarioId <= 0.
            || usuarioId <= 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(401).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro: "Usuário não autenticado."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Executa a consulta SQL no pool de conexões.
            const [usuarios] = await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Seleciona os campos necessários para esta operação.
                // Linha 3 do SQL. Define a tabela de origem dos registros.
                // Linha 4 do SQL. Inicia a restrição aos registros correspondentes aos parâmetros.
                // Linha 5 do SQL. Exclui do resultado as contas marcadas como apagadas.
                // Linha 6 do SQL. Limita o resultado a um registro.
                // Linha 7 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    SELECT foto_perfil
                    FROM usuarios
                    WHERE id = ?
                      AND deleted_at IS NULL
                    LIMIT 1
                `,
                // Compõe a operação com a expressão [usuarioId].
                [usuarioId]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Testa a condição antes de executar a ação ou o bloco seguinte.
            if (usuarios.length === 0) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro: "Usuário não encontrado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define fotoAnterior com o valor ou expressão indicada.
            const fotoAnterior =
                // Compõe a operação com a expressão usuarios[0].foto_perfil;.
                usuarios[0].foto_perfil;

            // Envia o buffer da foto ao serviço de imagens com as opções indicadas.
            novaFoto = await enviarImagem(
                // Compõe a operação com a expressão arquivo.buffer,.
                arquivo.buffer,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {
                    // Define a propriedade pasta com o valor indicado.
                    pasta:
                        // Compõe a operação com a expressão `motorflex/perfis/${usuarioId}`.
                        `motorflex/perfis/${usuarioId}`
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define fotoUrl com o valor ou expressão indicada.
            const fotoUrl =
                // Compõe a operação com a expressão novaFoto.url;.
                novaFoto.url;

            // Executa a consulta SQL no pool de conexões.
            const [resultado] = await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Define a tabela cujos registros serão atualizados.
                // Linha 3 do SQL. Inicia as atribuições dos campos que serão alterados.
                // Linha 4 do SQL. Inicia a restrição aos registros correspondentes aos parâmetros.
                // Linha 5 do SQL. Exclui do resultado as contas marcadas como apagadas.
                // Linha 6 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    UPDATE usuarios
                    SET foto_perfil = ?
                    WHERE id = ?
                      AND deleted_at IS NULL
                `,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Usa o valor de fotoUrl na expressão em andamento.
                    fotoUrl,
                    // Usa o valor de usuarioId na expressão em andamento.
                    usuarioId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Testa a condição antes de executar a ação ou o bloco seguinte.
            if (resultado.affectedRows === 0) {
                // Inicia a operação cujas falhas serão tratadas no catch.
                try {
                    // Solicita ao serviço de imagens a remoção da foto indicada.
                    await removerImagem(
                        // Compõe a operação com a expressão novaFoto.publicId.
                        novaFoto.publicId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                    // Compõe a operação com a expressão novaFoto = null;.
                    novaFoto = null;
                // Trata a falha ocorrida durante a operação anterior.
                } catch (erroRemocao) {
                    // Registra a falha de limpeza sem interromper o tratamento definido no bloco.
                    console.warn(
                        // Fornece o texto literal usado nesta operação.
                        "[upload] Não foi possível limpar a imagem não utilizada:",
                        // Compõe a operação com a expressão erroRemocao.message.
                        erroRemocao.message
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro: "Usuário não encontrado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Compõe a operação com a expressão fotoSalvaNoBanco = true;.
            fotoSalvaNoBanco = true;

            // Aguarda a conclusão da operação assíncrona indicada.
            await removerFotoAnterior(
                // Usa o valor de fotoAnterior na expressão em andamento.
                fotoAnterior
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Foto de perfil atualizada com sucesso!",
                // Usa o valor de fotoUrl na expressão em andamento.
                fotoUrl
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida durante a operação anterior.
        } catch (erro) {
            /*
             * Se a imagem chegou ao Cloudinary, mas não foi
             * salva no banco, remove a imagem órfã.
             */
            // Testa a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão novaFoto?.publicId.
                novaFoto?.publicId
                // Compõe a operação com a expressão && !fotoSalvaNoBanco.
                && !fotoSalvaNoBanco
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Inicia a operação cujas falhas serão tratadas no catch.
                try {
                    // Solicita ao serviço de imagens a remoção da foto indicada.
                    await removerImagem(
                        // Compõe a operação com a expressão novaFoto.publicId.
                        novaFoto.publicId
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Trata a falha ocorrida durante a operação anterior.
                } catch (erroRemocao) {
                    // Registra a falha de limpeza sem interromper o tratamento definido no bloco.
                    console.warn(
                        // Fornece o texto literal usado nesta operação.
                        "[upload] Não foi possível limpar a nova imagem:",
                        // Compõe a operação com a expressão erroRemocao.message.
                        erroRemocao.message
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "[upload] Erro ao salvar foto:",
                // Compõe a operação com a expressão erro.code || erro.message.
                erro.code || erro.message
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define cloudinaryNaoConfigurado com o valor ou expressão indicada.
            const cloudinaryNaoConfigurado =
                // Compõe a operação com a expressão erro.codigo.
                erro.codigo
                // Compõe a operação com a expressão === "CLOUDINARY_NAO_CONFIGURADO";.
                === "CLOUDINARY_NAO_CONFIGURADO";

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro: cloudinaryNaoConfigurado
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? "O armazenamento de imagens não está configurado."
                    // Seleciona o resultado alternativo da condição.
                    : "Erro interno ao salvar a foto."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================
// REMOVER FOTO DE PERFIL
//
// Esta rota deve ficar antes de DELETE /:id.
// ==========================================

// Inicia o registro de uma rota HTTP DELETE para remoção.
router.delete(
    // Fornece o texto literal usado nesta operação.
    "/remover-foto",
    // Exige a autenticação do usuário antes de executar a rota.
    authUser,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define usuarioId com o valor ou expressão indicada.
        const usuarioId = Number(
            // Compõe a operação com a expressão req.usuario?.id.
            req.usuario?.id
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Testa a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão !Number.isInteger(usuarioId).
            !Number.isInteger(usuarioId)
            // Compõe a operação com a expressão || usuarioId <= 0.
            || usuarioId <= 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(401).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro: "Usuário não autenticado."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Executa a consulta SQL no pool de conexões.
            const [usuarios] = await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Seleciona os campos necessários para esta operação.
                // Linha 3 do SQL. Define a tabela de origem dos registros.
                // Linha 4 do SQL. Inicia a restrição aos registros correspondentes aos parâmetros.
                // Linha 5 do SQL. Exclui do resultado as contas marcadas como apagadas.
                // Linha 6 do SQL. Limita o resultado a um registro.
                // Linha 7 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    SELECT foto_perfil
                    FROM usuarios
                    WHERE id = ?
                      AND deleted_at IS NULL
                    LIMIT 1
                `,
                // Compõe a operação com a expressão [usuarioId].
                [usuarioId]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Testa a condição antes de executar a ação ou o bloco seguinte.
            if (usuarios.length === 0) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro: "Usuário não encontrado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define fotoAnterior com o valor ou expressão indicada.
            const fotoAnterior =
                // Compõe a operação com a expressão usuarios[0].foto_perfil;.
                usuarios[0].foto_perfil;

            // Executa a consulta SQL no pool de conexões.
            const [resultado] = await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Define a tabela cujos registros serão atualizados.
                // Linha 3 do SQL. Inicia as atribuições dos campos que serão alterados.
                // Linha 4 do SQL. Inicia a restrição aos registros correspondentes aos parâmetros.
                // Linha 5 do SQL. Exclui do resultado as contas marcadas como apagadas.
                // Linha 6 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    UPDATE usuarios
                    SET foto_perfil = NULL
                    WHERE id = ?
                      AND deleted_at IS NULL
                `,
                // Compõe a operação com a expressão [usuarioId].
                [usuarioId]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Testa a condição antes de executar a ação ou o bloco seguinte.
            if (resultado.affectedRows === 0) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro: "Usuário não encontrado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            /*
             * A foto é retirada primeiro do banco.
             * Se o Cloudinary estiver momentaneamente indisponível,
             * isso não desconecta o usuário nem desfaz a remoção.
             */
            // Aguarda a conclusão da operação assíncrona indicada.
            await removerFotoAnterior(
                // Usa o valor de fotoAnterior na expressão em andamento.
                fotoAnterior
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Foto de perfil removida com sucesso!",
                // Define a propriedade fotoUrl com o valor indicado.
                fotoUrl: null
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida durante a operação anterior.
        } catch (erro) {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "[upload] Erro ao remover foto:",
                // Compõe a operação com a expressão erro.code || erro.message.
                erro.code || erro.message
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Erro interno ao remover a foto."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================
// PAINEL ADMINISTRATIVO
// ==========================================

// Inicia o registro de uma rota HTTP GET para consulta.
router.get(
    // Fornece o texto literal usado nesta operação.
    "/",
    // Exige a autorização administrativa antes de executar a rota.
    authAdmin,
    // Compõe a operação com a expressão usuarioController.listarUsuarios.
    usuarioController.listarUsuarios
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// Inicia o registro de uma rota HTTP GET para consulta.
router.get(
    // Fornece o texto literal usado nesta operação.
    "/admin/estatisticas",
    // Exige a autorização administrativa antes de executar a rota.
    authAdmin,
    // Compõe a operação com a expressão usuarioController.obterEstatisticasAdmin.
    usuarioController.obterEstatisticasAdmin
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// Inicia o registro de uma rota HTTP GET para consulta.
router.get(
    // Fornece o texto literal usado nesta operação.
    "/admin/cadastros-mes",
    // Exige a autorização administrativa antes de executar a rota.
    authAdmin,
    // Compõe a operação com a expressão usuarioController.obterCadastrosPorMes.
    usuarioController.obterCadastrosPorMes
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// Inicia o registro de uma rota HTTP DELETE para remoção.
router.delete(
    // Fornece o texto literal usado nesta operação.
    "/:id",
    // Exige a autorização administrativa antes de executar a rota.
    authAdmin,
    // Compõe a operação com a expressão usuarioController.deletarUsuario.
    usuarioController.deletarUsuario
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// Inicia o registro de uma rota HTTP PUT para alteração.
router.put(
    // Fornece o texto literal usado nesta operação.
    "/:id/tipo",
    // Exige a autorização administrativa antes de executar a rota.
    authAdmin,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define id com o valor ou expressão indicada.
        const id =
            // Compõe a operação com a expressão Number(req.params.id);.
            Number(req.params.id);

        // Compõe a operação com a expressão const { tipo } =.
        const { tipo } =
            // Compõe a operação com a expressão req.body;.
            req.body;

        // Testa a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão !Number.isInteger(id).
            !Number.isInteger(id)
            // Compõe a operação com a expressão || id <= 0.
            || id <= 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro: "ID inválido."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Testa a condição antes de executar a ação ou o bloco seguinte.
        if (!TIPOS_VALIDOS.includes(tipo)) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Compõe a operação com a expressão `Tipo inválido. Use: ${TIPOS_VALIDOS.join(", ")}.`.
                    `Tipo inválido. Use: ${TIPOS_VALIDOS.join(", ")}.`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Executa a consulta SQL no pool de conexões.
            const [resultado] = await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Define a tabela cujos registros serão atualizados.
                // Linha 3 do SQL. Inicia as atribuições dos campos que serão alterados.
                // Linha 4 do SQL. Inicia a restrição aos registros correspondentes aos parâmetros.
                // Linha 5 do SQL. Exclui do resultado as contas marcadas como apagadas.
                // Linha 6 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    UPDATE usuarios
                    SET tipo = ?
                    WHERE id = ?
                      AND deleted_at IS NULL
                `,
                // Compõe a operação com a expressão [tipo, id].
                [tipo, id]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Testa a condição antes de executar a ação ou o bloco seguinte.
            if (resultado.affectedRows === 0) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro: "Usuário não encontrado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Compõe a operação com a expressão `Tipo de acesso alterado para ${tipo} com sucesso!`.
                    `Tipo de acesso alterado para ${tipo} com sucesso!`
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida durante a operação anterior.
        } catch (erro) {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "[admin] Erro ao alterar tipo:",
                // Compõe a operação com a expressão erro.code || erro.message.
                erro.code || erro.message
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Erro interno ao alterar o tipo de acesso."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================
// VERIFICAR SENHA DO USUÁRIO AUTENTICADO
// ==========================================

// Inicia o registro de uma rota HTTP POST para a operação indicada.
router.post(
    // Fornece o texto literal usado nesta operação.
    "/verificar-senha",
    // Exige a autenticação do usuário antes de executar a rota.
    authUser,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define usuarioId com o valor ou expressão indicada.
        const usuarioId = Number(
            // Compõe a operação com a expressão req.usuario?.id.
            req.usuario?.id
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define senha com o valor ou expressão indicada.
        const senha = String(
            // Compõe a operação com a expressão req.body?.senha || "".
            req.body?.senha || ""
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Testa a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão !Number.isInteger(usuarioId).
            !Number.isInteger(usuarioId)
            // Compõe a operação com a expressão || usuarioId <= 0.
            || usuarioId <= 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(401).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro: "Usuário não autenticado."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Testa a condição antes de executar a ação ou o bloco seguinte.
        if (!senha) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro: "A senha é obrigatória."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Executa a consulta SQL no pool de conexões.
            const [usuarios] = await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Seleciona os campos necessários para esta operação.
                // Linha 3 do SQL. Define a tabela de origem dos registros.
                // Linha 4 do SQL. Inicia a restrição aos registros correspondentes aos parâmetros.
                // Linha 5 do SQL. Exclui do resultado as contas marcadas como apagadas.
                // Linha 6 do SQL. Limita o resultado a um registro.
                // Linha 7 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    SELECT senha
                    FROM usuarios
                    WHERE id = ?
                      AND deleted_at IS NULL
                    LIMIT 1
                `,
                // Compõe a operação com a expressão [usuarioId].
                [usuarioId]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Testa a condição antes de executar a ação ou o bloco seguinte.
            if (usuarios.length === 0) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade erro com o valor indicado.
                    erro: "Usuário não encontrado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define correta com o valor ou expressão indicada.
            const correta =
                // Compara a senha informada com o hash salvo para a conta.
                await bcrypt.compare(
                    // Usa o valor de senha na expressão em andamento.
                    senha,
                    // Compõe a operação com a expressão usuarios[0].senha.
                    usuarios[0].senha
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: correta,

                // Continua a expressão com o método ou propriedade indicado.
                ...(correta
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? {
                        // Define a propriedade mensagem com o valor indicado.
                        mensagem:
                            // Fornece o texto literal usado nesta operação.
                            "Senha verificada com sucesso!"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                    // Seleciona o resultado alternativo da condição.
                    : {
                        // Define a propriedade erro com o valor indicado.
                        erro:
                            // Fornece o texto literal usado nesta operação.
                            "Senha incorreta."
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    })
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida durante a operação anterior.
        } catch (erro) {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "[senha] Erro ao verificar senha:",
                // Compõe a operação com a expressão erro.code || erro.message.
                erro.code || erro.message
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade erro com o valor indicado.
                erro:
                    // Fornece o texto literal usado nesta operação.
                    "Erro interno ao verificar a senha."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// Exporta o roteador para registrá-lo no servidor Express.
module.exports = router;