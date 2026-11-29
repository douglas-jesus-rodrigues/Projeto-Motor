// Ativa o modo estrito do JavaScript.
"use strict";

// Importa o Express para registrar os endpoints de veículos.
const express = require("express");
// Importa as funções usadas para compor e validar os caminhos locais.
const path = require("path");
// Importa as operações de diretórios e arquivos locais.
const fs = require("fs");
// Importa o processador de arquivos multipart/form-data.
const multer = require("multer");

// Cria o roteador que reúne as operações sobre veículos.
const router = express.Router();

// Importa o pool de conexões MySQL.
const db = require("../config/db");
// Importa o middleware que autentica a conta pelo token.
const authUser = require("../middlewares/authMiddleware");

// Compõe a operação com a expressão const {.
const {
    // Usa o valor de enviarImagem na expressão em andamento.
    enviarImagem,
    // Usa o valor de removerImagem na expressão em andamento.
    removerImagem
// Compõe a operação com a expressão } = require("../services/cloudinaryService");.
} = require("../services/cloudinaryService");

// ==========================================
// CONFIGURAÇÃO DOS UPLOADS
// ==========================================

// Define UPLOAD_DIR com o valor ou expressão indicada.
const UPLOAD_DIR = path.join(
    // Usa o valor de __dirname na expressão em andamento.
    __dirname,
    // Fornece o texto literal usado nesta operação.
    "../../public/uploads"
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// Define TAMANHO_MAXIMO com o valor ou expressão indicada.
const TAMANHO_MAXIMO = 5 * 1024 * 1024;

// Define EXTENSOES_PERMITIDAS com o valor ou expressão indicada.
const EXTENSOES_PERMITIDAS = new Set([
    // Fornece o texto literal usado nesta operação.
    "image/jpeg",
    // Fornece o texto literal usado nesta operação.
    "image/png",
    // Fornece o texto literal usado nesta operação.
    "image/webp"
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
]);

// Mantém compatibilidade com imagens locais antigas.
// Garante a existência da pasta usada pelas imagens locais antigas.
fs.mkdirSync(UPLOAD_DIR, {
    // Define a propriedade recursive com o valor indicado.
    recursive: true
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
});

// Define upload com o valor ou expressão indicada.
const upload = multer({
    // Mantém a imagem recebida em memória para o envio ao Cloudinary.
    storage: multer.memoryStorage(),

    // Define a propriedade limits com o valor indicado.
    limits: {
        // Define a propriedade fileSize com o valor indicado.
        fileSize: TAMANHO_MAXIMO,
        // Define a propriedade files com o valor indicado.
        files: 1
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    },

    // Define a propriedade fileFilter com o valor indicado.
    fileFilter: (req, file, callback) => {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (EXTENSOES_PERMITIDAS.has(file.mimetype)) {
            // Retorna a expressão indicada e encerra esta execução da função.
            return callback(null, true);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna a expressão indicada e encerra esta execução da função.
        return callback(
            // Compõe a operação com a expressão new Error(.
            new Error(
                // Fornece o texto literal usado nesta operação.
                "Envie uma imagem JPG, PNG ou WebP."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
});

// Processa o campo imagem e responde com erro de entrada quando o upload falha.
function uploadImagem(req, res, next) {
    // Processa um único arquivo recebido no campo imagem.
    upload.single("imagem")(
        // Usa o valor de req na expressão em andamento.
        req,
        // Usa o valor de res na expressão em andamento.
        res,
        // Define a função executada nesta operação.
        (erro) => {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!erro) {
                // Encaminha a requisição para o próximo middleware ou controlador.
                return next();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define mensagem com o valor ou expressão indicada.
            const mensagem =
                // Compõe a operação com a expressão erro instanceof multer.MulterError.
                erro instanceof multer.MulterError
                // Compõe a operação com a expressão && erro.code === "LIMIT_FILE_SIZE".
                && erro.code === "LIMIT_FILE_SIZE"
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? "A imagem deve ter no máximo 5 MB."
                    // Seleciona o resultado alternativo da condição.
                    : erro.message
                        // Compõe a operação com a expressão || "Não foi possível processar a imagem.";.
                        || "Não foi possível processar a imagem.";

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Usa o valor de mensagem na expressão em andamento.
                mensagem
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================
// FUNÇÕES DE IMAGENS
// ==========================================

// Valida o nome e remove o arquivo local, ignorando a ausência do arquivo.
async function apagarImagemLocal(nome) {
    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão typeof nome !== "string".
        typeof nome !== "string"
        // Compõe a operação com a expressão || !nome.
        || !nome
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Encerra esta execução da função sem prosseguir.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define nomeSeguro com o valor ou expressão indicada.
    const nomeSeguro =
        // Compõe a operação com a expressão path.basename(nome);.
        path.basename(nome);

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (nomeSeguro !== nome) {
        // Encerra esta execução da função sem prosseguir.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Solicita a remoção assíncrona do arquivo local.
        await fs.promises.unlink(
            // Compõe a operação com a expressão path.join(.
            path.join(
                // Usa o valor de UPLOAD_DIR na expressão em andamento.
                UPLOAD_DIR,
                // Usa o valor de nomeSeguro na expressão em andamento.
                nomeSeguro
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Trata a falha ocorrida durante a operação anterior.
    } catch (erro) {
        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (erro.code !== "ENOENT") {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao apagar imagem local:",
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

// Remove a imagem pelo serviço Cloudinary ou pelo armazenamento local antigo.
async function apagarImagemArmazenada(imagem) {
    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!imagem) return;

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão typeof imagem === "string".
        typeof imagem === "string"
        // Compõe a operação com a expressão && imagem.includes("res.cloudinary.com").
        && imagem.includes("res.cloudinary.com")
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Solicita ao serviço a remoção da imagem indicada.
            await removerImagem(imagem);
        // Trata a falha ocorrida durante a operação anterior.
        } catch (erro) {
            // Registra a falha de limpeza para permitir o tratamento definido neste bloco.
            console.warn(
                // Fornece o texto literal usado nesta operação.
                "⚠️ Não foi possível remover a imagem do Cloudinary:",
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

    // Compatibilidade com anúncios antigos.
    // Aguarda a conclusão da operação assíncrona indicada.
    await apagarImagemLocal(imagem);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================
// FUNÇÕES AUXILIARES
// ==========================================

// Obtém o identificador autenticado e aceita somente inteiros positivos.
function usuarioAutenticadoId(req) {
    // Define id com o valor ou expressão indicada.
    const id = Number(
        // Compõe a operação com a expressão req.usuario?.id.
        req.usuario?.id
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Retorna a expressão indicada e encerra esta execução da função.
    return (
        // Compõe a operação com a expressão Number.isInteger(id).
        Number.isInteger(id)
        // Compõe a operação com a expressão && id > 0.
        && id > 0
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    )
        // Seleciona este resultado quando a condição é verdadeira.
        ? id
        // Seleciona o resultado alternativo da condição.
        : null;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Arredonda o preço para o múltiplo indicado pelo parâmetro casas.
function arredondarPreco(
    // Usa o valor de valor na expressão em andamento.
    valor,
    // Compõe a operação com a expressão casas = 100.
    casas = 100
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Retorna a expressão indicada e encerra esta execução da função.
    return Math.round(
        // Compõe a operação com a expressão valor / casas.
        valor / casas
    // Compõe a operação com a expressão ) * casas;.
    ) * casas;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Busca ou cadastra a marca e o modelo e retorna seus identificadores.
async function resolverMarcaModelo(
    // Usa o valor de marca na expressão em andamento.
    marca,
    // Usa o valor de modelo na expressão em andamento.
    modelo
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Inicializa marcaId com o valor ou expressão indicada.
    let marcaId;

    // Executa a consulta SQL no pool de conexões.
    const [marcas] = await db.query(
        // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
        // Linha 2 do SQL. Seleciona os campos indicados para esta operação.
        // Linha 3 do SQL. Define a tabela de origem dos registros.
        // Linha 4 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
        // Linha 5 do SQL. Limita o número de registros retornados.
        // Linha 6 do SQL. Abre ou fecha o texto SQL passado à consulta.
        `
            SELECT id
            FROM marca
            WHERE LOWER(nome) = LOWER(?)
            LIMIT 1
        `,
        // Compõe a operação com a expressão [marca].
        [marca]
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (marcas.length) {
        // Compõe a operação com a expressão marcaId = marcas[0].id;.
        marcaId = marcas[0].id;
    // Executa o caminho alternativo da condição anterior.
    } else {
        // Executa a consulta SQL no pool de conexões.
        const [resultadoMarca] = await db.query(
            // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
            // Linha 2 do SQL. Define a tabela que receberá o novo registro.
            // Linha 3 do SQL. Inicia os valores que serão preenchidos com os parâmetros fornecidos.
            // Linha 4 do SQL. Abre ou fecha o texto SQL passado à consulta.
            `
                INSERT INTO marca (nome)
                VALUES (?)
            `,
            // Compõe a operação com a expressão [marca].
            [marca]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão marcaId =.
        marcaId =
            // Compõe a operação com a expressão resultadoMarca.insertId;.
            resultadoMarca.insertId;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Inicializa modeloId com o valor ou expressão indicada.
    let modeloId;

    // Executa a consulta SQL no pool de conexões.
    const [modelos] = await db.query(
        // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
        // Linha 2 do SQL. Seleciona os campos indicados para esta operação.
        // Linha 3 do SQL. Define a tabela de origem dos registros.
        // Linha 4 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
        // Linha 5 do SQL. Exige também a condição indicada nesta linha.
        // Linha 6 do SQL. Limita o número de registros retornados.
        // Linha 7 do SQL. Abre ou fecha o texto SQL passado à consulta.
        `
            SELECT id
            FROM modelo
            WHERE marca_id = ?
              AND LOWER(nome) = LOWER(?)
            LIMIT 1
        `,
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        [
            // Usa o valor de marcaId na expressão em andamento.
            marcaId,
            // Usa o valor de modelo na expressão em andamento.
            modelo
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ]
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (modelos.length) {
        // Compõe a operação com a expressão modeloId =.
        modeloId =
            // Compõe a operação com a expressão modelos[0].id;.
            modelos[0].id;
    // Executa o caminho alternativo da condição anterior.
    } else {
        // Executa a consulta SQL no pool de conexões.
        const [resultadoModelo] = await db.query(
            // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
            // Linha 2 do SQL. Define a tabela que receberá o novo registro.
            // Linha 3 do SQL. Compõe a consulta SQL com (.
            // Linha 4 do SQL. Compõe a consulta SQL com marca_id,.
            // Linha 5 do SQL. Compõe a consulta SQL com nome.
            // Linha 6 do SQL. Compõe a consulta SQL com ).
            // Linha 7 do SQL. Inicia os valores que serão preenchidos com os parâmetros fornecidos.
            // Linha 8 do SQL. Abre ou fecha o texto SQL passado à consulta.
            `
                INSERT INTO modelo
                (
                    marca_id,
                    nome
                )
                VALUES (?, ?)
            `,
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            [
                // Usa o valor de marcaId na expressão em andamento.
                marcaId,
                // Usa o valor de modelo na expressão em andamento.
                modelo
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão modeloId =.
        modeloId =
            // Compõe a operação com a expressão resultadoModelo.insertId;.
            resultadoModelo.insertId;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Retorna a expressão indicada e encerra esta execução da função.
    return {
        // Usa o valor de marcaId na expressão em andamento.
        marcaId,
        // Usa o valor de modeloId na expressão em andamento.
        modeloId
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Resolve o identificador de combustível ou transmissão pelo valor recebido e pelo padrão informado.
async function resolverAuxiliar(
    // Usa o valor de tabela na expressão em andamento.
    tabela,
    // Usa o valor de valor na expressão em andamento.
    valor,
    // Usa o valor de padrao na expressão em andamento.
    padrao
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão valor === undefined.
        valor === undefined
        // Compõe a operação com a expressão || valor === null.
        || valor === null
        // Compõe a operação com a expressão || valor === "".
        || valor === ""
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Retorna a expressão indicada e encerra esta execução da função.
        return padrao;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!Number.isNaN(Number(valor))) {
        // Retorna a expressão indicada e encerra esta execução da função.
        return Number(valor);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Define tabelasPermitidas com o valor ou expressão indicada.
    const tabelasPermitidas = new Set([
        // Fornece o texto literal usado nesta operação.
        "tipo_combustivel",
        // Fornece o texto literal usado nesta operação.
        "tipo_transmissao"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ]);

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!tabelasPermitidas.has(tabela)) {
        // Lança o erro indicado para o tratamento de falhas.
        throw new Error(
            // Fornece o texto literal usado nesta operação.
            "Tabela auxiliar inválida."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Executa a consulta SQL no pool de conexões.
    const [linhas] = await db.query(
        // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
        // Linha 2 do SQL. Seleciona os campos indicados para esta operação.
        // Linha 3 do SQL. Define a tabela de origem dos registros.
        // Linha 4 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
        // Linha 5 do SQL. Limita o número de registros retornados.
        // Linha 6 do SQL. Abre ou fecha o texto SQL passado à consulta.
        `
            SELECT id
            FROM ${tabela}
            WHERE LOWER(nome) = LOWER(?)
            LIMIT 1
        `,
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        [
            // Remove espaços externos antes de usar o valor informado.
            String(valor).trim()
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ]
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    );

    // Retorna a expressão indicada e encerra esta execução da função.
    return linhas.length
        // Seleciona este resultado quando a condição é verdadeira.
        ? linhas[0].id
        // Seleciona o resultado alternativo da condição.
        : padrao;
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================
// AUTORIZAÇÃO DO PROPRIETÁRIO OU ADMIN
// ==========================================

// Confere se a conta autenticada é proprietária do veículo ou possui tipo admin no banco.
async function autorizarGerenciamento(
    // Usa o valor de req na expressão em andamento.
    req,
    // Usa o valor de res na expressão em andamento.
    res,
    // Usa o valor de next na expressão em andamento.
    next
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
) {
    // Define usuarioId com o valor ou expressão indicada.
    const usuarioId =
        // Compõe a operação com a expressão usuarioAutenticadoId(req);.
        usuarioAutenticadoId(req);

    // Define veiculoId com o valor ou expressão indicada.
    const veiculoId =
        // Compõe a operação com a expressão Number(req.params.id);.
        Number(req.params.id);

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (!usuarioId) {
        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(401).json({
            // Define a propriedade sucesso com o valor indicado.
            sucesso: false,
            // Define a propriedade mensagem com o valor indicado.
            mensagem:
                // Fornece o texto literal usado nesta operação.
                "Usuário não autenticado."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar a ação ou o bloco seguinte.
    if (
        // Compõe a operação com a expressão !Number.isInteger(veiculoId).
        !Number.isInteger(veiculoId)
        // Compõe a operação com a expressão || veiculoId <= 0.
        || veiculoId <= 0
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(400).json({
            // Define a propriedade sucesso com o valor indicado.
            sucesso: false,
            // Define a propriedade mensagem com o valor indicado.
            mensagem:
                // Fornece o texto literal usado nesta operação.
                "ID do veículo inválido."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // Executa a consulta SQL no pool de conexões.
        const [[veiculo]] = await db.query(
            // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
            // Linha 2 do SQL. Seleciona os campos indicados para esta operação.
            // Linha 3 do SQL. Compõe a consulta SQL com id,.
            // Linha 4 do SQL. Compõe a consulta SQL com usuario_id.
            // Linha 5 do SQL. Define a tabela de origem dos registros.
            // Linha 6 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
            // Linha 7 do SQL. Limita o número de registros retornados.
            // Linha 8 do SQL. Abre ou fecha o texto SQL passado à consulta.
            `
                SELECT
                    id,
                    usuario_id
                FROM veiculos
                WHERE id = ?
                LIMIT 1
            `,
            // Compõe a operação com a expressão [veiculoId].
            [veiculoId]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!veiculo) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(404).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Veículo não encontrado."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Executa a consulta SQL no pool de conexões.
        const [[usuario]] = await db.query(
            // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
            // Linha 2 do SQL. Seleciona os campos indicados para esta operação.
            // Linha 3 do SQL. Define a tabela de origem dos registros.
            // Linha 4 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
            // Linha 5 do SQL. Exige também a condição indicada nesta linha.
            // Linha 6 do SQL. Limita o número de registros retornados.
            // Linha 7 do SQL. Abre ou fecha o texto SQL passado à consulta.
            `
                SELECT tipo
                FROM usuarios
                WHERE id = ?
                  AND deleted_at IS NULL
                LIMIT 1
            `,
            // Compõe a operação com a expressão [usuarioId].
            [usuarioId]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define permitido com o valor ou expressão indicada.
        const permitido =
            // Compõe a operação com a expressão Number(veiculo.usuario_id) === usuarioId.
            Number(veiculo.usuario_id) === usuarioId
            // Compõe a operação com a expressão || usuario?.tipo === "admin";.
            || usuario?.tipo === "admin";

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!permitido) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(403).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Você não tem permissão para gerenciar este anúncio."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão req.veiculoAutorizado =.
        req.veiculoAutorizado =
            // Usa o valor de veiculo na expressão em andamento.
            veiculo;

        // Encaminha a requisição para o próximo middleware ou controlador.
        return next();
    // Trata a falha ocorrida durante a operação anterior.
    } catch (erro) {
        // Registra no console os detalhes da falha.
        console.error(
            // Fornece o texto literal usado nesta operação.
            "❌ Erro ao autorizar anúncio:",
            // Compõe a operação com a expressão erro.sqlMessage || erro.message.
            erro.sqlMessage || erro.message
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
        return res.status(500).json({
            // Define a propriedade sucesso com o valor indicado.
            sucesso: false,
            // Define a propriedade mensagem com o valor indicado.
            mensagem:
                // Fornece o texto literal usado nesta operação.
                "Erro interno ao validar o anúncio."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// ==========================================
// POST /api/veiculos
// CADASTRAR VEÍCULO
// ==========================================

// Inicia o registro de uma rota HTTP POST para a operação indicada.
router.post(
    // Fornece o texto literal usado nesta operação.
    "/",
    // Exige a autenticação da conta antes de executar a próxima etapa.
    authUser,
    // Processa e valida o arquivo de imagem antes do controlador.
    uploadImagem,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define usuarioId com o valor ou expressão indicada.
        const usuarioId =
            // Compõe a operação com a expressão usuarioAutenticadoId(req);.
            usuarioAutenticadoId(req);

        // Inicializa imagemEnviada com o valor ou expressão indicada.
        let imagemEnviada = null;
        // Inicializa imagemUrl com o valor ou expressão indicada.
        let imagemUrl = null;
        // Inicializa veiculoCriadoId com o valor ou expressão indicada.
        let veiculoCriadoId = null;

        // Tenta remover do Cloudinary a imagem enviada que ainda está sob responsabilidade da limpeza.
        async function descartarImagemEnviada() {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!imagemEnviada?.publicId) {
                // Encerra esta execução da função sem prosseguir.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Inicia a operação cujas falhas serão tratadas no catch.
            try {
                // Solicita ao serviço a remoção da imagem indicada.
                await removerImagem(
                    // Compõe a operação com a expressão imagemEnviada.publicId.
                    imagemEnviada.publicId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Compõe a operação com a expressão imagemEnviada = null;.
                imagemEnviada = null;
            // Trata a falha ocorrida durante a operação anterior.
            } catch (erro) {
                // Registra a falha de limpeza para permitir o tratamento definido neste bloco.
                console.warn(
                    // Fornece o texto literal usado nesta operação.
                    "⚠️ Não foi possível limpar a imagem enviada:",
                    // Compõe a operação com a expressão erro.message.
                    erro.message
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!usuarioId) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(401).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Usuário não autenticado."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Compõe a operação com a expressão const {.
            const {
                // Usa o valor de marca na expressão em andamento.
                marca,
                // Usa o valor de modelo na expressão em andamento.
                modelo,
                // Usa o valor de versao na expressão em andamento.
                versao,
                // Usa o valor de ano_fabricacao na expressão em andamento.
                ano_fabricacao,
                // Usa o valor de ano_modelo na expressão em andamento.
                ano_modelo,
                // Usa o valor de preco na expressão em andamento.
                preco,
                // Usa o valor de quilometragem na expressão em andamento.
                quilometragem,
                // Usa o valor de combustivel na expressão em andamento.
                combustivel,
                // Usa o valor de cambio na expressão em andamento.
                cambio,
                // Usa o valor de cor na expressão em andamento.
                cor,
                // Usa o valor de portas na expressão em andamento.
                portas,
                // Usa o valor de carroceria na expressão em andamento.
                carroceria,
                // Usa o valor de descricao na expressão em andamento.
                descricao
            // Compõe a operação com a expressão } = req.body;.
            } = req.body;

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Remove espaços externos antes de usar o valor informado.
                !marca?.trim()
                // Remove espaços externos antes de usar o valor informado.
                || !modelo?.trim()
                // Compõe a operação com a expressão || !ano_fabricacao.
                || !ano_fabricacao
                // Compõe a operação com a expressão || !ano_modelo.
                || !ano_modelo
                // Compõe a operação com a expressão || !preco.
                || !preco
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(400).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade mensagem com o valor indicado.
                    mensagem:
                        // Fornece o texto literal usado nesta operação.
                        "Preencha marca, modelo, anos e preço."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define precoNumerico com o valor ou expressão indicada.
            const precoNumerico =
                // Compõe a operação com a expressão Number(preco);.
                Number(preco);

            // Define anoFabricacao com o valor ou expressão indicada.
            const anoFabricacao =
                // Compõe a operação com a expressão Number(ano_fabricacao);.
                Number(ano_fabricacao);

            // Define anoModelo com o valor ou expressão indicada.
            const anoModelo =
                // Compõe a operação com a expressão Number(ano_modelo);.
                Number(ano_modelo);

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão !Number.isFinite(precoNumerico).
                !Number.isFinite(precoNumerico)
                // Compõe a operação com a expressão || precoNumerico <= 0.
                || precoNumerico <= 0
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(400).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade mensagem com o valor indicado.
                    mensagem:
                        // Fornece o texto literal usado nesta operação.
                        "O preço informado é inválido."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão !Number.isInteger(anoFabricacao).
                !Number.isInteger(anoFabricacao)
                // Compõe a operação com a expressão || !Number.isInteger(anoModelo).
                || !Number.isInteger(anoModelo)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(400).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade mensagem com o valor indicado.
                    mensagem:
                        // Fornece o texto literal usado nesta operação.
                        "Os anos informados são inválidos."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define precoFinal com o valor ou expressão indicada.
            const precoFinal =
                // Compõe a operação com a expressão arredondarPreco(.
                arredondarPreco(
                    // Usa o valor de precoNumerico na expressão em andamento.
                    precoNumerico,
                    // Usa o valor de 100 na expressão em andamento.
                    100
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Compõe a operação com a expressão const {.
            const {
                // Usa o valor de marcaId na expressão em andamento.
                marcaId,
                // Usa o valor de modeloId na expressão em andamento.
                modeloId
            // Compõe a operação com a expressão } = await resolverMarcaModelo(.
            } = await resolverMarcaModelo(
                // Remove espaços externos antes de usar o valor informado.
                marca.trim(),
                // Remove espaços externos antes de usar o valor informado.
                modelo.trim()
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define combustivelId com o valor ou expressão indicada.
            const combustivelId =
                // Aguarda a conclusão da operação assíncrona indicada.
                await resolverAuxiliar(
                    // Fornece o texto literal usado nesta operação.
                    "tipo_combustivel",
                    // Usa o valor de combustivel na expressão em andamento.
                    combustivel,
                    // Usa o valor de 3 na expressão em andamento.
                    3
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Define transmissaoId com o valor ou expressão indicada.
            const transmissaoId =
                // Aguarda a conclusão da operação assíncrona indicada.
                await resolverAuxiliar(
                    // Fornece o texto literal usado nesta operação.
                    "tipo_transmissao",
                    // Usa o valor de cambio na expressão em andamento.
                    cambio,
                    // Usa o valor de 1 na expressão em andamento.
                    1
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Executa a consulta SQL no pool de conexões.
            const [resultado] = await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Define a tabela que receberá o novo registro.
                // Linha 3 do SQL. Compõe a consulta SQL com (.
                // Linha 4 do SQL. Compõe a consulta SQL com usuario_id,.
                // Linha 5 do SQL. Compõe a consulta SQL com marca_id,.
                // Linha 6 do SQL. Compõe a consulta SQL com modelo_id,.
                // Linha 7 do SQL. Compõe a consulta SQL com versao,.
                // Linha 8 do SQL. Compõe a consulta SQL com ano_fabricacao,.
                // Linha 9 do SQL. Compõe a consulta SQL com ano_modelo,.
                // Linha 10 do SQL. Compõe a consulta SQL com preco,.
                // Linha 11 do SQL. Compõe a consulta SQL com quilometragem,.
                // Linha 12 do SQL. Compõe a consulta SQL com tipo_combustivel_id,.
                // Linha 13 do SQL. Compõe a consulta SQL com tipo_transmissao_id,.
                // Linha 14 do SQL. Compõe a consulta SQL com cor,.
                // Linha 15 do SQL. Compõe a consulta SQL com portas,.
                // Linha 16 do SQL. Compõe a consulta SQL com carroceria,.
                // Linha 17 do SQL. Compõe a consulta SQL com descricao,.
                // Linha 18 do SQL. Compõe a consulta SQL com status_anuncio_id.
                // Linha 19 do SQL. Compõe a consulta SQL com ).
                // Linha 20 do SQL. Inicia os valores que serão preenchidos com os parâmetros fornecidos.
                // Linha 21 do SQL. Compõe a consulta SQL com ?, ?, ?, ?, ?, ?,.
                // Linha 22 do SQL. Compõe a consulta SQL com ?, ?, ?, ?, ?, ?,.
                // Linha 23 do SQL. Compõe a consulta SQL com ?, ?, 1.
                // Linha 24 do SQL. Compõe a consulta SQL com ).
                // Linha 25 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    INSERT INTO veiculos
                    (
                        usuario_id,
                        marca_id,
                        modelo_id,
                        versao,
                        ano_fabricacao,
                        ano_modelo,
                        preco,
                        quilometragem,
                        tipo_combustivel_id,
                        tipo_transmissao_id,
                        cor,
                        portas,
                        carroceria,
                        descricao,
                        status_anuncio_id
                    )
                    VALUES (
                        ?, ?, ?, ?, ?, ?,
                        ?, ?, ?, ?, ?, ?,
                        ?, ?, 1
                    )
                `,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Usa o valor de usuarioId na expressão em andamento.
                    usuarioId,
                    // Usa o valor de marcaId na expressão em andamento.
                    marcaId,
                    // Usa o valor de modeloId na expressão em andamento.
                    modeloId,
                    // Remove espaços externos antes de usar o valor informado.
                    versao?.trim() || null,
                    // Usa o valor de anoFabricacao na expressão em andamento.
                    anoFabricacao,
                    // Usa o valor de anoModelo na expressão em andamento.
                    anoModelo,
                    // Usa o valor de precoFinal na expressão em andamento.
                    precoFinal,

                    // Usa o valor de quilometragem na expressão em andamento.
                    quilometragem
                        // Seleciona este resultado quando a condição é verdadeira.
                        ? Number(quilometragem)
                        // Seleciona o resultado alternativo da condição.
                        : 0,

                    // Usa o valor de combustivelId na expressão em andamento.
                    combustivelId,
                    // Usa o valor de transmissaoId na expressão em andamento.
                    transmissaoId,
                    // Remove espaços externos antes de usar o valor informado.
                    cor?.trim() || null,

                    // Usa o valor de portas na expressão em andamento.
                    portas
                        // Seleciona este resultado quando a condição é verdadeira.
                        ? Number(portas)
                        // Seleciona o resultado alternativo da condição.
                        : null,

                    // Remove espaços externos antes de usar o valor informado.
                    carroceria?.trim() || null,
                    // Remove espaços externos antes de usar o valor informado.
                    descricao?.trim() || null
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão veiculoCriadoId =.
            veiculoCriadoId =
                // Compõe a operação com a expressão resultado.insertId;.
                resultado.insertId;

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (req.file) {
                // Envia o buffer da imagem ao Cloudinary com as opções indicadas.
                imagemEnviada = await enviarImagem(
                    // Compõe a operação com a expressão req.file.buffer,.
                    req.file.buffer,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    {
                        // Define a propriedade pasta com o valor indicado.
                        pasta:
                            // Compõe a operação com a expressão `motorflex/veiculos/${veiculoCriadoId}`.
                            `motorflex/veiculos/${veiculoCriadoId}`
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Executa a consulta SQL no pool de conexões.
                await db.query(
                    // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                    // Linha 2 do SQL. Define a tabela que receberá o novo registro.
                    // Linha 3 do SQL. Compõe a consulta SQL com (.
                    // Linha 4 do SQL. Compõe a consulta SQL com veiculo_id,.
                    // Linha 5 do SQL. Compõe a consulta SQL com imagem,.
                    // Linha 6 do SQL. Compõe a consulta SQL com nome_original,.
                    // Linha 7 do SQL. Compõe a consulta SQL com mime_type,.
                    // Linha 8 do SQL. Compõe a consulta SQL com tamanho_bytes,.
                    // Linha 9 do SQL. Compõe a consulta SQL com principal.
                    // Linha 10 do SQL. Compõe a consulta SQL com ).
                    // Linha 11 do SQL. Inicia os valores que serão preenchidos com os parâmetros fornecidos.
                    // Linha 12 do SQL. Compõe a consulta SQL com ?, ?, ?, ?, ?, 1.
                    // Linha 13 do SQL. Compõe a consulta SQL com ).
                    // Linha 14 do SQL. Abre ou fecha o texto SQL passado à consulta.
                    `
                        INSERT INTO fotos_veiculos
                        (
                            veiculo_id,
                            imagem,
                            nome_original,
                            mime_type,
                            tamanho_bytes,
                            principal
                        )
                        VALUES (
                            ?, ?, ?, ?, ?, 1
                        )
                    `,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    [
                        // Usa o valor de veiculoCriadoId na expressão em andamento.
                        veiculoCriadoId,
                        // Compõe a operação com a expressão imagemEnviada.url,.
                        imagemEnviada.url,
                        // Compõe a operação com a expressão req.file.originalname,.
                        req.file.originalname,
                        // Compõe a operação com a expressão req.file.mimetype,.
                        req.file.mimetype,
                        // Compõe a operação com a expressão imagemEnviada.tamanho.
                        imagemEnviada.tamanho
                            // Compõe a operação com a expressão || req.file.size.
                            || req.file.size
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Compõe a operação com a expressão imagemUrl =.
                imagemUrl =
                    // Compõe a operação com a expressão imagemEnviada.url;.
                    imagemEnviada.url;

                // A imagem está salva no banco.
                // Compõe a operação com a expressão imagemEnviada = null;.
                imagemEnviada = null;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(201).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Veículo publicado com sucesso!",
                // Define a propriedade veiculoId com o valor indicado.
                veiculoId:
                    // Usa o valor de veiculoCriadoId na expressão em andamento.
                    veiculoCriadoId,
                // Usa o valor de precoFinal na expressão em andamento.
                precoFinal,
                // Define a propriedade imagem com o valor indicado.
                imagem: imagemUrl
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida durante a operação anterior.
        } catch (erro) {
            // Aguarda a conclusão da operação assíncrona indicada.
            await descartarImagemEnviada();

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (veiculoCriadoId) {
                // Inicia a operação cujas falhas serão tratadas no catch.
                try {
                    // Executa a consulta SQL no pool de conexões.
                    await db.query(
                        // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                        // Linha 2 do SQL. Solicita a exclusão dos registros da tabela indicada conforme o filtro seguinte.
                        // Linha 3 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
                        // Linha 4 do SQL. Abre ou fecha o texto SQL passado à consulta.
                        `
                            DELETE FROM fotos_veiculos
                            WHERE veiculo_id = ?
                        `,
                        // Compõe a operação com a expressão [veiculoCriadoId].
                        [veiculoCriadoId]
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                    // Executa a consulta SQL no pool de conexões.
                    await db.query(
                        // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                        // Linha 2 do SQL. Solicita a exclusão dos registros da tabela indicada conforme o filtro seguinte.
                        // Linha 3 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
                        // Linha 4 do SQL. Abre ou fecha o texto SQL passado à consulta.
                        `
                            DELETE FROM veiculos
                            WHERE id = ?
                        `,
                        // Compõe a operação com a expressão [veiculoCriadoId].
                        [veiculoCriadoId]
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Trata a falha ocorrida durante a operação anterior.
                } catch (erroLimpeza) {
                    // Registra a falha de limpeza para permitir o tratamento definido neste bloco.
                    console.warn(
                        // Fornece o texto literal usado nesta operação.
                        "⚠️ Não foi possível desfazer o veículo incompleto:",
                        // Compõe a operação com a expressão erroLimpeza.message.
                        erroLimpeza.message
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao cadastrar veículo:",
                // Compõe a operação com a expressão erro.sqlMessage || erro.message.
                erro.sqlMessage || erro.message
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Compõe a operação com a expressão erro.codigo.
                    erro.codigo
                    // Compõe a operação com a expressão === "CLOUDINARY_NAO_CONFIGURADO".
                    === "CLOUDINARY_NAO_CONFIGURADO"
                        // Seleciona este resultado quando a condição é verdadeira.
                        ? "O armazenamento de imagens não está configurado."
                        // Seleciona o resultado alternativo da condição.
                        : "Erro interno ao cadastrar veículo."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================
// GET /api/veiculos
// LISTAGEM PÚBLICA DO CATÁLOGO
// ==========================================

// Inicia o registro de uma rota HTTP GET para consulta de veículos.
router.get(
    // Fornece o texto literal usado nesta operação.
    "/",
    // Define a função executada nesta operação.
    async (req, res) => {
        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Define pagina com o valor ou expressão indicada.
            const pagina = Math.max(
                // Usa o valor de 1 na expressão em andamento.
                1,
                // Compõe a operação com a expressão Number.parseInt(.
                Number.parseInt(
                    // Compõe a operação com a expressão req.query.pagina,.
                    req.query.pagina,
                    // Usa o valor de 10 na expressão em andamento.
                    10
                // Compõe a operação com a expressão ) || 1.
                ) || 1
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define limite com o valor ou expressão indicada.
            const limite = Math.min(
                // Usa o valor de 50 na expressão em andamento.
                50,
                // Compõe a operação com a expressão Math.max(.
                Math.max(
                    // Usa o valor de 1 na expressão em andamento.
                    1,
                    // Compõe a operação com a expressão Number.parseInt(.
                    Number.parseInt(
                        // Compõe a operação com a expressão req.query.limite,.
                        req.query.limite,
                        // Usa o valor de 10 na expressão em andamento.
                        10
                    // Compõe a operação com a expressão ) || 15.
                    ) || 15
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define offset com o valor ou expressão indicada.
            const offset =
                // Compõe a operação com a expressão (pagina - 1) * limite;.
                (pagina - 1) * limite;

            // Executa a consulta SQL no pool de conexões.
            const [[{ total }]] = await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Seleciona os campos indicados para esta operação.
                // Linha 3 do SQL. Define a tabela de origem dos registros.
                // Linha 4 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    SELECT COUNT(*) AS total
                    FROM veiculos
                `
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define totalPaginas com o valor ou expressão indicada.
            const totalPaginas =
                // Compõe a operação com a expressão Math.ceil(.
                Math.ceil(
                    // Compõe a operação com a expressão Number(total) / limite.
                    Number(total) / limite
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Executa a consulta SQL no pool de conexões.
            const [veiculos] = await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Seleciona os campos indicados para esta operação.
                // Linha 3 do SQL. Compõe a consulta SQL com v.*,.
                // Linha 4 do SQL. Compõe a consulta SQL com m.nome AS marca_nome,.
                // Linha 5 do SQL. Compõe a consulta SQL com mo.nome AS modelo_nome,.
                // Linha 6 do SQL. Compõe a consulta SQL com f.imagem AS imagem.
                // Linha 7 do SQL. Define a tabela de origem dos registros.
                // Linha 8 do SQL. Separa visualmente os trechos da consulta.
                // Linha 9 do SQL. Acrescenta os dados relacionados quando existem, preservando o registro principal.
                // Linha 10 do SQL. Define a correspondência entre as tabelas relacionadas.
                // Linha 11 do SQL. Separa visualmente os trechos da consulta.
                // Linha 12 do SQL. Acrescenta os dados relacionados quando existem, preservando o registro principal.
                // Linha 13 do SQL. Define a correspondência entre as tabelas relacionadas.
                // Linha 14 do SQL. Separa visualmente os trechos da consulta.
                // Linha 15 do SQL. Acrescenta os dados relacionados quando existem, preservando o registro principal.
                // Linha 16 do SQL. Define a correspondência entre as tabelas relacionadas.
                // Linha 17 do SQL. Exige também a condição indicada nesta linha.
                // Linha 18 do SQL. Separa visualmente os trechos da consulta.
                // Linha 19 do SQL. Define os critérios de ordenação do resultado.
                // Linha 20 do SQL. Limita o número de registros retornados.
                // Linha 21 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    SELECT
                        v.*,
                        m.nome AS marca_nome,
                        mo.nome AS modelo_nome,
                        f.imagem AS imagem
                    FROM veiculos v

                    LEFT JOIN marca m
                        ON m.id = v.marca_id

                    LEFT JOIN modelo mo
                        ON mo.id = v.modelo_id

                    LEFT JOIN fotos_veiculos f
                        ON f.veiculo_id = v.id
                       AND f.principal = 1

                    ORDER BY v.id DESC
                    LIMIT ? OFFSET ?
                `,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Usa o valor de limite na expressão em andamento.
                    limite,
                    // Usa o valor de offset na expressão em andamento.
                    offset
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Usa o valor de veiculos na expressão em andamento.
                veiculos,
                // Define a propriedade total_paginas com o valor indicado.
                total_paginas:
                    // Usa o valor de totalPaginas na expressão em andamento.
                    totalPaginas,
                // Define a propriedade pagina_atual com o valor indicado.
                pagina_atual:
                    // Usa o valor de pagina na expressão em andamento.
                    pagina
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida durante a operação anterior.
        } catch (erro) {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao listar veículos:",
                // Compõe a operação com a expressão erro.sqlMessage || erro.message.
                erro.sqlMessage || erro.message
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Erro ao buscar veículos."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================
// GET /api/veiculos/usuario/:usuarioId
// ANÚNCIOS DE UMA CONTA
// ==========================================

// Inicia o registro de uma rota HTTP GET para consulta de veículos.
router.get(
    // Fornece o texto literal usado nesta operação.
    "/usuario/:usuarioId",
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define usuarioId com o valor ou expressão indicada.
        const usuarioId =
            // Compõe a operação com a expressão Number(req.params.usuarioId);.
            Number(req.params.usuarioId);

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão !Number.isInteger(usuarioId).
            !Number.isInteger(usuarioId)
            // Compõe a operação com a expressão || usuarioId <= 0.
            || usuarioId <= 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "ID de usuário inválido."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Executa a consulta SQL no pool de conexões.
            const [veiculos] = await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Seleciona os campos indicados para esta operação.
                // Linha 3 do SQL. Compõe a consulta SQL com v.*,.
                // Linha 4 do SQL. Compõe a consulta SQL com m.nome AS marca,.
                // Linha 5 do SQL. Compõe a consulta SQL com mo.nome AS modelo,.
                // Linha 6 do SQL. Compõe a consulta SQL com s.nome AS status_anuncio,.
                // Linha 7 do SQL. Compõe a consulta SQL com f.imagem AS imagem,.
                // Linha 8 do SQL. Separa visualmente os trechos da consulta.
                // Linha 9 do SQL. Compõe a consulta SQL com (.
                // Linha 10 do SQL. Seleciona os campos indicados para esta operação.
                // Linha 11 do SQL. Define a tabela de origem dos registros.
                // Linha 12 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
                // Linha 13 do SQL. Compõe a consulta SQL com ) AS total_visualizacoes.
                // Linha 14 do SQL. Separa visualmente os trechos da consulta.
                // Linha 15 do SQL. Define a tabela de origem dos registros.
                // Linha 16 do SQL. Separa visualmente os trechos da consulta.
                // Linha 17 do SQL. Acrescenta os dados relacionados quando existem, preservando o registro principal.
                // Linha 18 do SQL. Define a correspondência entre as tabelas relacionadas.
                // Linha 19 do SQL. Separa visualmente os trechos da consulta.
                // Linha 20 do SQL. Acrescenta os dados relacionados quando existem, preservando o registro principal.
                // Linha 21 do SQL. Define a correspondência entre as tabelas relacionadas.
                // Linha 22 do SQL. Separa visualmente os trechos da consulta.
                // Linha 23 do SQL. Acrescenta os dados relacionados quando existem, preservando o registro principal.
                // Linha 24 do SQL. Define a correspondência entre as tabelas relacionadas.
                // Linha 25 do SQL. Separa visualmente os trechos da consulta.
                // Linha 26 do SQL. Acrescenta os dados relacionados quando existem, preservando o registro principal.
                // Linha 27 do SQL. Define a correspondência entre as tabelas relacionadas.
                // Linha 28 do SQL. Exige também a condição indicada nesta linha.
                // Linha 29 do SQL. Separa visualmente os trechos da consulta.
                // Linha 30 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
                // Linha 31 do SQL. Define os critérios de ordenação do resultado.
                // Linha 32 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    SELECT
                        v.*,
                        m.nome AS marca,
                        mo.nome AS modelo,
                        s.nome AS status_anuncio,
                        f.imagem AS imagem,

                        (
                            SELECT COUNT(*)
                            FROM visualizacoes_anuncios va
                            WHERE va.veiculo_id = v.id
                        ) AS total_visualizacoes

                    FROM veiculos v

                    LEFT JOIN marca m
                        ON m.id = v.marca_id

                    LEFT JOIN modelo mo
                        ON mo.id = v.modelo_id

                    LEFT JOIN status_anuncio s
                        ON s.id = v.status_anuncio_id

                    LEFT JOIN fotos_veiculos f
                        ON f.veiculo_id = v.id
                       AND f.principal = 1

                    WHERE v.usuario_id = ?
                    ORDER BY v.id DESC
                `,
                // Compõe a operação com a expressão [usuarioId].
                [usuarioId]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Usa o valor de veiculos na expressão em andamento.
                veiculos
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida durante a operação anterior.
        } catch (erro) {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao buscar veículos do usuário:",
                // Compõe a operação com a expressão erro.sqlMessage || erro.message.
                erro.sqlMessage || erro.message
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Erro ao buscar anúncios do usuário."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================
// POST /api/veiculos/:id/visualizar
// REGISTRAR VISUALIZAÇÃO
// ==========================================

// Inicia o registro de uma rota HTTP POST para a operação indicada.
router.post(
    // Fornece o texto literal usado nesta operação.
    "/:id/visualizar",
    // Exige a autenticação da conta antes de executar a próxima etapa.
    authUser,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define veiculoId com o valor ou expressão indicada.
        const veiculoId =
            // Compõe a operação com a expressão Number(req.params.id);.
            Number(req.params.id);

        // Define usuarioId com o valor ou expressão indicada.
        const usuarioId =
            // Compõe a operação com a expressão usuarioAutenticadoId(req);.
            usuarioAutenticadoId(req);

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão !Number.isInteger(veiculoId).
            !Number.isInteger(veiculoId)
            // Compõe a operação com a expressão || veiculoId <= 0.
            || veiculoId <= 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "ID do veículo inválido."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (!usuarioId) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(401).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Usuário não autenticado."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Executa a consulta SQL no pool de conexões.
            const [[usuario]] = await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Seleciona os campos indicados para esta operação.
                // Linha 3 do SQL. Define a tabela de origem dos registros.
                // Linha 4 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
                // Linha 5 do SQL. Exige também a condição indicada nesta linha.
                // Linha 6 do SQL. Limita o número de registros retornados.
                // Linha 7 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    SELECT tipo
                    FROM usuarios
                    WHERE id = ?
                      AND deleted_at IS NULL
                    LIMIT 1
                `,
                // Compõe a operação com a expressão [usuarioId].
                [usuarioId]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (usuario?.tipo === "admin") {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(200).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: true,
                    // Define a propriedade ignorado com o valor indicado.
                    ignorado: true,
                    // Define a propriedade mensagem com o valor indicado.
                    mensagem:
                        // Fornece o texto literal usado nesta operação.
                        "Visualização de administrador ignorada."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Executa a consulta SQL no pool de conexões.
            const [[veiculo]] = await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Seleciona os campos indicados para esta operação.
                // Linha 3 do SQL. Define a tabela de origem dos registros.
                // Linha 4 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
                // Linha 5 do SQL. Limita o número de registros retornados.
                // Linha 6 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    SELECT usuario_id
                    FROM veiculos
                    WHERE id = ?
                    LIMIT 1
                `,
                // Compõe a operação com a expressão [veiculoId].
                [veiculoId]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!veiculo) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade mensagem com o valor indicado.
                    mensagem:
                        // Fornece o texto literal usado nesta operação.
                        "Veículo não encontrado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão Number(veiculo.usuario_id).
                Number(veiculo.usuario_id)
                // Compõe a operação com a expressão === usuarioId.
                === usuarioId
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(200).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: true,
                    // Define a propriedade ignorado com o valor indicado.
                    ignorado: true,
                    // Define a propriedade mensagem com o valor indicado.
                    mensagem:
                        // Fornece o texto literal usado nesta operação.
                        "Visualização do proprietário ignorada."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Executa a consulta SQL no pool de conexões.
            await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Insere o registro e ignora conflitos de chave conforme o comportamento SQL de IGNORE.
                // Linha 3 do SQL. Compõe a consulta SQL com (.
                // Linha 4 do SQL. Compõe a consulta SQL com veiculo_id,.
                // Linha 5 do SQL. Compõe a consulta SQL com usuario_id.
                // Linha 6 do SQL. Compõe a consulta SQL com ).
                // Linha 7 do SQL. Inicia os valores que serão preenchidos com os parâmetros fornecidos.
                // Linha 8 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    INSERT IGNORE INTO visualizacoes_anuncios
                    (
                        veiculo_id,
                        usuario_id
                    )
                    VALUES (?, ?)
                `,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Usa o valor de veiculoId na expressão em andamento.
                    veiculoId,
                    // Usa o valor de usuarioId na expressão em andamento.
                    usuarioId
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
                    "Visualização registrada com sucesso."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida durante a operação anterior.
        } catch (erro) {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao registrar visualização:",
                // Compõe a operação com a expressão erro.sqlMessage || erro.message.
                erro.sqlMessage || erro.message
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Erro interno ao registrar visualização."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================
// GET /api/veiculos/:id
// BUSCAR UM VEÍCULO
// ==========================================

// Inicia o registro de uma rota HTTP GET para consulta de veículos.
router.get(
    // Fornece o texto literal usado nesta operação.
    "/:id",
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define veiculoId com o valor ou expressão indicada.
        const veiculoId =
            // Compõe a operação com a expressão Number(req.params.id);.
            Number(req.params.id);

        // Verifica a condição antes de executar a ação ou o bloco seguinte.
        if (
            // Compõe a operação com a expressão !Number.isInteger(veiculoId).
            !Number.isInteger(veiculoId)
            // Compõe a operação com a expressão || veiculoId <= 0.
            || veiculoId <= 0
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(400).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "ID do veículo inválido."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Executa a consulta SQL no pool de conexões.
            const [veiculos] = await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Seleciona os campos indicados para esta operação.
                // Linha 3 do SQL. Compõe a consulta SQL com v.*,.
                // Linha 4 do SQL. Compõe a consulta SQL com m.nome AS marca,.
                // Linha 5 do SQL. Compõe a consulta SQL com mo.nome AS modelo,.
                // Linha 6 do SQL. Compõe a consulta SQL com f.imagem AS imagem.
                // Linha 7 do SQL. Separa visualmente os trechos da consulta.
                // Linha 8 do SQL. Define a tabela de origem dos registros.
                // Linha 9 do SQL. Separa visualmente os trechos da consulta.
                // Linha 10 do SQL. Acrescenta os dados relacionados quando existem, preservando o registro principal.
                // Linha 11 do SQL. Define a correspondência entre as tabelas relacionadas.
                // Linha 12 do SQL. Separa visualmente os trechos da consulta.
                // Linha 13 do SQL. Acrescenta os dados relacionados quando existem, preservando o registro principal.
                // Linha 14 do SQL. Define a correspondência entre as tabelas relacionadas.
                // Linha 15 do SQL. Separa visualmente os trechos da consulta.
                // Linha 16 do SQL. Acrescenta os dados relacionados quando existem, preservando o registro principal.
                // Linha 17 do SQL. Define a correspondência entre as tabelas relacionadas.
                // Linha 18 do SQL. Exige também a condição indicada nesta linha.
                // Linha 19 do SQL. Separa visualmente os trechos da consulta.
                // Linha 20 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
                // Linha 21 do SQL. Limita o número de registros retornados.
                // Linha 22 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    SELECT
                        v.*,
                        m.nome AS marca,
                        mo.nome AS modelo,
                        f.imagem AS imagem

                    FROM veiculos v

                    LEFT JOIN marca m
                        ON m.id = v.marca_id

                    LEFT JOIN modelo mo
                        ON mo.id = v.modelo_id

                    LEFT JOIN fotos_veiculos f
                        ON f.veiculo_id = v.id
                       AND f.principal = 1

                    WHERE v.id = ?
                    LIMIT 1
                `,
                // Compõe a operação com a expressão [veiculoId].
                [veiculoId]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!veiculos.length) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade mensagem com o valor indicado.
                    mensagem:
                        // Fornece o texto literal usado nesta operação.
                        "Veículo não encontrado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Define a propriedade veiculo com o valor indicado.
                veiculo:
                    // Compõe a operação com a expressão veiculos[0].
                    veiculos[0]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida durante a operação anterior.
        } catch (erro) {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao buscar veículo:",
                // Compõe a operação com a expressão erro.sqlMessage || erro.message.
                erro.sqlMessage || erro.message
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Erro ao buscar o veículo."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================
// PUT /api/veiculos/:id
// ATUALIZAR VEÍCULO
// ==========================================

// Inicia o registro da rota HTTP PUT de atualização do anúncio.
router.put(
    // Fornece o texto literal usado nesta operação.
    "/:id",
    // Exige a autenticação da conta antes de executar a próxima etapa.
    authUser,
    // Exige a autorização de proprietário ou administrador antes de alterar o anúncio.
    autorizarGerenciamento,
    // Processa e valida o arquivo de imagem antes do controlador.
    uploadImagem,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define veiculoId com o valor ou expressão indicada.
        const veiculoId =
            // Compõe a operação com a expressão Number(req.params.id);.
            Number(req.params.id);

        // Inicializa novaImagem com o valor ou expressão indicada.
        let novaImagem = null;
        // Inicializa imagemPersistida com o valor ou expressão indicada.
        let imagemPersistida = false;

        // Remove a nova imagem quando ela foi enviada ao Cloudinary e ainda não foi persistida no banco.
        async function descartarNovaImagem() {
            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão !novaImagem?.publicId.
                !novaImagem?.publicId
                // Compõe a operação com a expressão || imagemPersistida.
                || imagemPersistida
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Encerra esta execução da função sem prosseguir.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Inicia a operação cujas falhas serão tratadas no catch.
            try {
                // Solicita ao serviço a remoção da imagem indicada.
                await removerImagem(
                    // Compõe a operação com a expressão novaImagem.publicId.
                    novaImagem.publicId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Compõe a operação com a expressão novaImagem = null;.
                novaImagem = null;
            // Trata a falha ocorrida durante a operação anterior.
            } catch (erro) {
                // Registra a falha de limpeza para permitir o tratamento definido neste bloco.
                console.warn(
                    // Fornece o texto literal usado nesta operação.
                    "⚠️ Não foi possível limpar a nova imagem:",
                    // Compõe a operação com a expressão erro.message.
                    erro.message
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Executa a consulta SQL no pool de conexões.
            const [[atual]] = await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Seleciona os campos indicados para esta operação.
                // Linha 3 do SQL. Define a tabela de origem dos registros.
                // Linha 4 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
                // Linha 5 do SQL. Limita o número de registros retornados.
                // Linha 6 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    SELECT *
                    FROM veiculos
                    WHERE id = ?
                    LIMIT 1
                `,
                // Compõe a operação com a expressão [veiculoId].
                [veiculoId]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!atual) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade mensagem com o valor indicado.
                    mensagem:
                        // Fornece o texto literal usado nesta operação.
                        "Veículo não encontrado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define corpo com o valor ou expressão indicada.
            const corpo = req.body;

            // Define a verificação de presença de um campo no corpo da atualização.
            const enviado = (campo) => {
                // Retorna a expressão indicada e encerra esta execução da função.
                return corpo[campo] !== undefined;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            };

            // Define a leitura de um campo textual preservando o valor anterior quando o campo está ausente.
            const texto = (
                // Usa o valor de campo na expressão em andamento.
                campo,
                // Usa o valor de valorAntigo na expressão em andamento.
                valorAntigo
            // Define a função executada nesta operação.
            ) => {
                // Retorna a expressão indicada e encerra esta execução da função.
                return enviado(campo)
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? (
                        // Compõe a operação com a expressão String(.
                        String(
                            // Compõe a operação com a expressão corpo[campo].
                            corpo[campo]
                        // Remove espaços externos antes de usar o valor informado.
                        ).trim()
                        // Compõe a operação com a expressão || null.
                        || null
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                    // Seleciona o resultado alternativo da condição.
                    : valorAntigo;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            };

            // Define a conversão de um campo inteiro com tratamento de ausência e valor vazio.
            const inteiro = (
                // Usa o valor de campo na expressão em andamento.
                campo,
                // Usa o valor de valorAntigo na expressão em andamento.
                valorAntigo
            // Define a função executada nesta operação.
            ) => {
                // Verifica a condição antes de executar a ação ou o bloco seguinte.
                if (!enviado(campo)) {
                    // Retorna a expressão indicada e encerra esta execução da função.
                    return valorAntigo;
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Verifica a condição antes de executar a ação ou o bloco seguinte.
                if (
                    // Compõe a operação com a expressão String(.
                    String(
                        // Compõe a operação com a expressão corpo[campo].
                        corpo[campo]
                    // Remove espaços externos antes de usar o valor informado.
                    ).trim() === ""
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Retorna a expressão indicada e encerra esta execução da função.
                    return null;
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Define numero com o valor ou expressão indicada.
                const numero =
                    // Compõe a operação com a expressão Number(corpo[campo]);.
                    Number(corpo[campo]);

                // Retorna a expressão indicada e encerra esta execução da função.
                return Number.isInteger(numero)
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? numero
                    // Seleciona o resultado alternativo da condição.
                    : valorAntigo;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            };

            // Inicializa marcaId com o valor ou expressão indicada.
            let marcaId =
                // Compõe a operação com a expressão atual.marca_id;.
                atual.marca_id;

            // Inicializa modeloId com o valor ou expressão indicada.
            let modeloId =
                // Compõe a operação com a expressão atual.modelo_id;.
                atual.modelo_id;

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão enviado("marca").
                enviado("marca")
                // Compõe a operação com a expressão && enviado("modelo").
                && enviado("modelo")
                // Remove espaços externos antes de usar o valor informado.
                && String(corpo.marca).trim()
                // Remove espaços externos antes de usar o valor informado.
                && String(corpo.modelo).trim()
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ({
                    // Usa o valor de marcaId na expressão em andamento.
                    marcaId,
                    // Usa o valor de modeloId na expressão em andamento.
                    modeloId
                // Compõe a operação com a expressão } = await resolverMarcaModelo(.
                } = await resolverMarcaModelo(
                    // Compõe a operação com a expressão String(.
                    String(
                        // Compõe a operação com a expressão corpo.marca.
                        corpo.marca
                    // Remove espaços externos antes de usar o valor informado.
                    ).trim(),
                    // Compõe a operação com a expressão String(.
                    String(
                        // Compõe a operação com a expressão corpo.modelo.
                        corpo.modelo
                    // Remove espaços externos antes de usar o valor informado.
                    ).trim()
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ));
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Inicializa preco com o valor ou expressão indicada.
            let preco =
                // Compõe a operação com a expressão atual.preco;.
                atual.preco;

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (
                // Compõe a operação com a expressão enviado("preco").
                enviado("preco")
                // Remove espaços externos antes de usar o valor informado.
                && String(corpo.preco).trim()
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Define numero com o valor ou expressão indicada.
                const numero = Number(
                    // Compõe a operação com a expressão String(corpo.preco).
                    String(corpo.preco)
                        // Substitui os trechos de texto correspondentes ao padrão indicado.
                        .replace("R$", "")
                        // Remove espaços externos antes de usar o valor informado.
                        .trim()
                        // Substitui os trechos de texto correspondentes ao padrão indicado.
                        .replace(/\./g, "")
                        // Substitui os trechos de texto correspondentes ao padrão indicado.
                        .replace(",", ".")
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Verifica a condição antes de executar a ação ou o bloco seguinte.
                if (
                    // Compõe a operação com a expressão !Number.isFinite(numero).
                    !Number.isFinite(numero)
                    // Compõe a operação com a expressão || numero <= 0.
                    || numero <= 0
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                    return res.status(400).json({
                        // Define a propriedade sucesso com o valor indicado.
                        sucesso: false,
                        // Define a propriedade mensagem com o valor indicado.
                        mensagem:
                            // Fornece o texto literal usado nesta operação.
                            "O preço informado é inválido."
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    });
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Compõe a operação com a expressão preco =.
                preco =
                    // Compõe a operação com a expressão arredondarPreco(.
                    arredondarPreco(
                        // Usa o valor de numero na expressão em andamento.
                        numero,
                        // Usa o valor de 100 na expressão em andamento.
                        100
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Define combustivelId com o valor ou expressão indicada.
            const combustivelId =
                // Compõe a operação com a expressão enviado("combustivel").
                enviado("combustivel")
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? await resolverAuxiliar(
                        // Fornece o texto literal usado nesta operação.
                        "tipo_combustivel",
                        // Compõe a operação com a expressão corpo.combustivel,.
                        corpo.combustivel,
                        // Compõe a operação com a expressão atual.tipo_combustivel_id.
                        atual.tipo_combustivel_id
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                    // Seleciona o resultado alternativo da condição.
                    : atual.tipo_combustivel_id;

            // Define transmissaoId com o valor ou expressão indicada.
            const transmissaoId =
                // Compõe a operação com a expressão enviado("cambio").
                enviado("cambio")
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? await resolverAuxiliar(
                        // Fornece o texto literal usado nesta operação.
                        "tipo_transmissao",
                        // Compõe a operação com a expressão corpo.cambio,.
                        corpo.cambio,
                        // Compõe a operação com a expressão atual.tipo_transmissao_id.
                        atual.tipo_transmissao_id
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                    // Seleciona o resultado alternativo da condição.
                    : atual.tipo_transmissao_id;

            // Executa a consulta SQL no pool de conexões.
            await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Define a tabela cujos registros serão atualizados.
                // Linha 3 do SQL. Inicia a atribuição dos novos valores aos campos.
                // Linha 4 do SQL. Atribui ao campo marca_id o parâmetro fornecido separadamente.
                // Linha 5 do SQL. Atribui ao campo modelo_id o parâmetro fornecido separadamente.
                // Linha 6 do SQL. Atribui ao campo versao o parâmetro fornecido separadamente.
                // Linha 7 do SQL. Atribui ao campo ano_fabricacao o parâmetro fornecido separadamente.
                // Linha 8 do SQL. Atribui ao campo ano_modelo o parâmetro fornecido separadamente.
                // Linha 9 do SQL. Atribui ao campo preco o parâmetro fornecido separadamente.
                // Linha 10 do SQL. Atribui ao campo quilometragem o parâmetro fornecido separadamente.
                // Linha 11 do SQL. Atribui ao campo tipo_combustivel_id o parâmetro fornecido separadamente.
                // Linha 12 do SQL. Atribui ao campo tipo_transmissao_id o parâmetro fornecido separadamente.
                // Linha 13 do SQL. Atribui ao campo cor o parâmetro fornecido separadamente.
                // Linha 14 do SQL. Atribui ao campo portas o parâmetro fornecido separadamente.
                // Linha 15 do SQL. Atribui ao campo carroceria o parâmetro fornecido separadamente.
                // Linha 16 do SQL. Atribui ao campo descricao o parâmetro fornecido separadamente.
                // Linha 17 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
                // Linha 18 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    UPDATE veiculos
                    SET
                        marca_id = ?,
                        modelo_id = ?,
                        versao = ?,
                        ano_fabricacao = ?,
                        ano_modelo = ?,
                        preco = ?,
                        quilometragem = ?,
                        tipo_combustivel_id = ?,
                        tipo_transmissao_id = ?,
                        cor = ?,
                        portas = ?,
                        carroceria = ?,
                        descricao = ?
                    WHERE id = ?
                `,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                [
                    // Usa o valor de marcaId na expressão em andamento.
                    marcaId,
                    // Usa o valor de modeloId na expressão em andamento.
                    modeloId,

                    // Compõe a operação com a expressão texto(.
                    texto(
                        // Fornece o texto literal usado nesta operação.
                        "versao",
                        // Compõe a operação com a expressão atual.versao.
                        atual.versao
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ),

                    // Compõe a operação com a expressão inteiro(.
                    inteiro(
                        // Fornece o texto literal usado nesta operação.
                        "ano_fabricacao",
                        // Compõe a operação com a expressão atual.ano_fabricacao.
                        atual.ano_fabricacao
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ),

                    // Compõe a operação com a expressão inteiro(.
                    inteiro(
                        // Fornece o texto literal usado nesta operação.
                        "ano_modelo",
                        // Compõe a operação com a expressão atual.ano_modelo.
                        atual.ano_modelo
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ),

                    // Usa o valor de preco na expressão em andamento.
                    preco,

                    // Compõe a operação com a expressão inteiro(.
                    inteiro(
                        // Fornece o texto literal usado nesta operação.
                        "quilometragem",
                        // Compõe a operação com a expressão atual.quilometragem.
                        atual.quilometragem
                    // Compõe a operação com a expressão ) ?? 0,.
                    ) ?? 0,

                    // Usa o valor de combustivelId na expressão em andamento.
                    combustivelId,
                    // Usa o valor de transmissaoId na expressão em andamento.
                    transmissaoId,

                    // Compõe a operação com a expressão texto(.
                    texto(
                        // Fornece o texto literal usado nesta operação.
                        "cor",
                        // Compõe a operação com a expressão atual.cor.
                        atual.cor
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ),

                    // Compõe a operação com a expressão inteiro(.
                    inteiro(
                        // Fornece o texto literal usado nesta operação.
                        "portas",
                        // Compõe a operação com a expressão atual.portas.
                        atual.portas
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ),

                    // Compõe a operação com a expressão texto(.
                    texto(
                        // Fornece o texto literal usado nesta operação.
                        "carroceria",
                        // Compõe a operação com a expressão atual.carroceria.
                        atual.carroceria
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ),

                    // Compõe a operação com a expressão texto(.
                    texto(
                        // Fornece o texto literal usado nesta operação.
                        "descricao",
                        // Compõe a operação com a expressão atual.descricao.
                        atual.descricao
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ),

                    // Usa o valor de veiculoId na expressão em andamento.
                    veiculoId
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Inicializa imagem com o valor ou expressão indicada.
            let imagem = null;

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (req.file) {
                // Envia o buffer da imagem ao Cloudinary com as opções indicadas.
                novaImagem = await enviarImagem(
                    // Compõe a operação com a expressão req.file.buffer,.
                    req.file.buffer,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    {
                        // Define a propriedade pasta com o valor indicado.
                        pasta:
                            // Compõe a operação com a expressão `motorflex/veiculos/${veiculoId}`.
                            `motorflex/veiculos/${veiculoId}`
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Executa a consulta SQL no pool de conexões.
                const [fotos] = await db.query(
                    // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                    // Linha 2 do SQL. Seleciona os campos indicados para esta operação.
                    // Linha 3 do SQL. Compõe a consulta SQL com id,.
                    // Linha 4 do SQL. Compõe a consulta SQL com imagem.
                    // Linha 5 do SQL. Define a tabela de origem dos registros.
                    // Linha 6 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
                    // Linha 7 do SQL. Exige também a condição indicada nesta linha.
                    // Linha 8 do SQL. Define os critérios de ordenação do resultado.
                    // Linha 9 do SQL. Limita o número de registros retornados.
                    // Linha 10 do SQL. Abre ou fecha o texto SQL passado à consulta.
                    `
                        SELECT
                            id,
                            imagem
                        FROM fotos_veiculos
                        WHERE veiculo_id = ?
                          AND principal = 1
                        ORDER BY id
                        LIMIT 1
                    `,
                    // Compõe a operação com a expressão [veiculoId].
                    [veiculoId]
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Verifica a condição antes de executar a ação ou o bloco seguinte.
                if (fotos[0]) {
                    // Executa a consulta SQL no pool de conexões.
                    await db.query(
                        // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                        // Linha 2 do SQL. Define a tabela cujos registros serão atualizados.
                        // Linha 3 do SQL. Inicia a atribuição dos novos valores aos campos.
                        // Linha 4 do SQL. Atribui ao campo imagem o parâmetro fornecido separadamente.
                        // Linha 5 do SQL. Atribui ao campo nome_original o parâmetro fornecido separadamente.
                        // Linha 6 do SQL. Atribui ao campo mime_type o parâmetro fornecido separadamente.
                        // Linha 7 do SQL. Atribui ao campo tamanho_bytes o parâmetro fornecido separadamente.
                        // Linha 8 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
                        // Linha 9 do SQL. Abre ou fecha o texto SQL passado à consulta.
                        `
                            UPDATE fotos_veiculos
                            SET
                                imagem = ?,
                                nome_original = ?,
                                mime_type = ?,
                                tamanho_bytes = ?
                            WHERE id = ?
                        `,
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        [
                            // Compõe a operação com a expressão novaImagem.url,.
                            novaImagem.url,
                            // Compõe a operação com a expressão req.file.originalname,.
                            req.file.originalname,
                            // Compõe a operação com a expressão req.file.mimetype,.
                            req.file.mimetype,
                            // Compõe a operação com a expressão novaImagem.tamanho.
                            novaImagem.tamanho
                                // Compõe a operação com a expressão || req.file.size,.
                                || req.file.size,
                            // Compõe a operação com a expressão fotos[0].id.
                            fotos[0].id
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        ]
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                    // Compõe a operação com a expressão imagemPersistida = true;.
                    imagemPersistida = true;

                    // Aguarda a conclusão da operação assíncrona indicada.
                    await apagarImagemArmazenada(
                        // Compõe a operação com a expressão fotos[0].imagem.
                        fotos[0].imagem
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Executa o caminho alternativo da condição anterior.
                } else {
                    // Executa a consulta SQL no pool de conexões.
                    await db.query(
                        // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                        // Linha 2 do SQL. Define a tabela que receberá o novo registro.
                        // Linha 3 do SQL. Compõe a consulta SQL com (.
                        // Linha 4 do SQL. Compõe a consulta SQL com veiculo_id,.
                        // Linha 5 do SQL. Compõe a consulta SQL com imagem,.
                        // Linha 6 do SQL. Compõe a consulta SQL com nome_original,.
                        // Linha 7 do SQL. Compõe a consulta SQL com mime_type,.
                        // Linha 8 do SQL. Compõe a consulta SQL com tamanho_bytes,.
                        // Linha 9 do SQL. Compõe a consulta SQL com principal.
                        // Linha 10 do SQL. Compõe a consulta SQL com ).
                        // Linha 11 do SQL. Inicia os valores que serão preenchidos com os parâmetros fornecidos.
                        // Linha 12 do SQL. Compõe a consulta SQL com ?, ?, ?, ?, ?, 1.
                        // Linha 13 do SQL. Compõe a consulta SQL com ).
                        // Linha 14 do SQL. Abre ou fecha o texto SQL passado à consulta.
                        `
                            INSERT INTO fotos_veiculos
                            (
                                veiculo_id,
                                imagem,
                                nome_original,
                                mime_type,
                                tamanho_bytes,
                                principal
                            )
                            VALUES (
                                ?, ?, ?, ?, ?, 1
                            )
                        `,
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        [
                            // Usa o valor de veiculoId na expressão em andamento.
                            veiculoId,
                            // Compõe a operação com a expressão novaImagem.url,.
                            novaImagem.url,
                            // Compõe a operação com a expressão req.file.originalname,.
                            req.file.originalname,
                            // Compõe a operação com a expressão req.file.mimetype,.
                            req.file.mimetype,
                            // Compõe a operação com a expressão novaImagem.tamanho.
                            novaImagem.tamanho
                                // Compõe a operação com a expressão || req.file.size.
                                || req.file.size
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        ]
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                    // Compõe a operação com a expressão imagemPersistida = true;.
                    imagemPersistida = true;
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Compõe a operação com a expressão imagem =.
                imagem =
                    // Compõe a operação com a expressão novaImagem.url;.
                    novaImagem.url;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Anúncio atualizado com sucesso!",
                // Usa o valor de imagem na expressão em andamento.
                imagem
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida durante a operação anterior.
        } catch (erro) {
            // Aguarda a conclusão da operação assíncrona indicada.
            await descartarNovaImagem();

            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao atualizar veículo:",
                // Compõe a operação com a expressão erro.sqlMessage || erro.message.
                erro.sqlMessage || erro.message
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Compõe a operação com a expressão erro.codigo.
                    erro.codigo
                    // Compõe a operação com a expressão === "CLOUDINARY_NAO_CONFIGURADO".
                    === "CLOUDINARY_NAO_CONFIGURADO"
                        // Seleciona este resultado quando a condição é verdadeira.
                        ? "O armazenamento de imagens não está configurado."
                        // Seleciona o resultado alternativo da condição.
                        : "Erro interno ao atualizar o anúncio."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
);

// ==========================================
// DELETE /api/veiculos/:id
// EXCLUIR VEÍCULO
// ==========================================

// Inicia o registro da rota HTTP DELETE de exclusão do anúncio.
router.delete(
    // Fornece o texto literal usado nesta operação.
    "/:id",
    // Exige a autenticação da conta antes de executar a próxima etapa.
    authUser,
    // Exige a autorização de proprietário ou administrador antes de alterar o anúncio.
    autorizarGerenciamento,
    // Define a função executada nesta operação.
    async (req, res) => {
        // Define veiculoId com o valor ou expressão indicada.
        const veiculoId =
            // Compõe a operação com a expressão Number(req.params.id);.
            Number(req.params.id);

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Executa a consulta SQL no pool de conexões.
            const [fotos] = await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Seleciona os campos indicados para esta operação.
                // Linha 3 do SQL. Define a tabela de origem dos registros.
                // Linha 4 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
                // Linha 5 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    SELECT imagem
                    FROM fotos_veiculos
                    WHERE veiculo_id = ?
                `,
                // Compõe a operação com a expressão [veiculoId].
                [veiculoId]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Executa a consulta SQL no pool de conexões.
            await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Solicita a exclusão dos registros da tabela indicada conforme o filtro seguinte.
                // Linha 3 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
                // Linha 4 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    DELETE FROM fotos_veiculos
                    WHERE veiculo_id = ?
                `,
                // Compõe a operação com a expressão [veiculoId].
                [veiculoId]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Executa a consulta SQL no pool de conexões.
            await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Solicita a exclusão dos registros da tabela indicada conforme o filtro seguinte.
                // Linha 3 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
                // Linha 4 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    DELETE FROM visualizacoes_anuncios
                    WHERE veiculo_id = ?
                `,
                // Compõe a operação com a expressão [veiculoId].
                [veiculoId]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Executa a consulta SQL no pool de conexões.
            const [resultado] = await db.query(
                // Linha 1 do SQL. Abre ou fecha o texto SQL passado à consulta.
                // Linha 2 do SQL. Solicita a exclusão dos registros da tabela indicada conforme o filtro seguinte.
                // Linha 3 do SQL. Restringe os registros conforme o parâmetro ou condição indicado.
                // Linha 4 do SQL. Abre ou fecha o texto SQL passado à consulta.
                `
                    DELETE FROM veiculos
                    WHERE id = ?
                `,
                // Compõe a operação com a expressão [veiculoId].
                [veiculoId]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Verifica a condição antes de executar a ação ou o bloco seguinte.
            if (!resultado.affectedRows) {
                // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
                return res.status(404).json({
                    // Define a propriedade sucesso com o valor indicado.
                    sucesso: false,
                    // Define a propriedade mensagem com o valor indicado.
                    mensagem:
                        // Fornece o texto literal usado nesta operação.
                        "Veículo não encontrado."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Aguarda em conjunto as operações de remoção das imagens.
            await Promise.all(
                // Transforma cada item usando a função indicada.
                fotos.map((foto) => {
                    // Retorna a expressão indicada e encerra esta execução da função.
                    return apagarImagemArmazenada(
                        // Compõe a operação com a expressão foto.imagem.
                        foto.imagem
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                })
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(200).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: true,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Anúncio excluído com sucesso!"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Trata a falha ocorrida durante a operação anterior.
        } catch (erro) {
            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal usado nesta operação.
                "❌ Erro ao excluir veículo:",
                // Compõe a operação com a expressão erro.sqlMessage || erro.message.
                erro.sqlMessage || erro.message
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Envia a resposta JSON com o código HTTP indicado e encerra o controlador.
            return res.status(500).json({
                // Define a propriedade sucesso com o valor indicado.
                sucesso: false,
                // Define a propriedade mensagem com o valor indicado.
                mensagem:
                    // Fornece o texto literal usado nesta operação.
                    "Erro interno ao excluir o anúncio."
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