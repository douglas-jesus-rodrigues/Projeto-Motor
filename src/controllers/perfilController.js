// Importa o pool de conexões MySQL com suporte a Promises.
const db = require("../config/db");
// Importa as funções de composição de caminhos e leitura de extensões.
const path = require("path");
// Importa as operações de arquivos usadas na remoção da foto.
const fs = require("fs");

// Exporta o controlador assíncrono de consulta dos dados do perfil.
exports.obterPerfil = async (req, res) => {
    // Reserva a referência da conexão para devolvê-la ao pool na finalização.
    let conn;
    // Inicia a operação com tratamento de possíveis falhas.
    try {
        // Prioriza o identificador da sessão e usa o parâmetro id da consulta como alternativa.
        const usuarioId = req.session?.usuario?.id || req.query.id; 

        // Verifica se o identificador da conta está ausente ou vazio.
        if (!usuarioId) {
            // Encerra a requisição com HTTP 401 e uma resposta JSON.
            return res.status(401).json({
                // Indica ao cliente que a operação falhou.
                sucesso: false,
                // Define o aviso para a ausência de identificação da conta.
                mensagem: "Usuário não autenticado."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Obtém uma conexão do pool para realizar as consultas deste controlador.
        conn = await db.getConnection();

        // Executa a consulta e extrai a lista de registros retornados pelo MySQL.
        const [rows] = await conn.query(
            // Linha 1 do SQL. Abre o texto SQL da consulta de perfil.
            // Linha 2 do SQL. Inicia a seleção dos dados de usuário e empresa.
            // Linha 3 do SQL. Seleciona a identificação, os contatos, o documento, o tipo e a foto da conta.
            // Linha 4 do SQL. Seleciona os dados empresariais relacionados à conta.
            // Linha 5 do SQL. Define usuarios como tabela principal com o apelido u.
            // Linha 6 do SQL. Acrescenta os dados empresariais quando existem, preservando contas sem empresa.
            // Linha 7 do SQL. Restringe o resultado ao identificador fornecido separadamente.
            // Linha 8 do SQL. Fecha o texto SQL e separa a lista de parâmetros.
            `
            SELECT 
                u.id, u.nome, u.sobrenome, u.email, u.telefone, u.cpf, u.tipo, u.foto_perfil,
                e.cnpj, e.nome_empresa, e.razao_social, e.inscricao_estadual, e.site
            FROM usuarios u
            LEFT JOIN empresas e ON u.id = e.usuario_id
            WHERE u.id = ?
            `,
            // Fornece o identificador separadamente para preencher o parâmetro da consulta.
            [usuarioId]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Detecta quando a consulta não encontrou o usuário.
        if (rows.length === 0) {
            // Encerra a requisição com HTTP 404 e uma resposta JSON.
            return res.status(404).json({
                // Indica ao cliente que a operação falhou.
                sucesso: false,
                // Define a mensagem para a conta ausente no resultado.
                mensagem: "Usuário não encontrado."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Seleciona o primeiro registro com os dados da conta e da empresa.
        const dadosPerfil = rows[0];

        // Encerra a requisição com HTTP 200 e os dados de sucesso.
        return res.status(200).json({
            // Indica que a operação foi concluída.
            sucesso: true,
            // Inclui os dados consultados no objeto de usuário da resposta.
            usuario: dadosPerfil
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

    // Recebe as falhas lançadas durante o processamento da operação.
    } catch (erro) {
        // Registra os detalhes da falha na consulta do perfil.
        console.error("Erro ao buscar perfil no banco:", erro);
        // Encerra a requisição com HTTP 500 e uma mensagem de falha interna.
        return res.status(500).json({
            // Indica ao cliente que a operação falhou.
            sucesso: false,
            // Define o aviso de falha no carregamento do perfil.
            mensagem: "Erro interno no servidor ao carregar perfil."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Executa a finalização após sucesso, retorno antecipado ou falha.
    } finally {
        // Devolve a conexão ao pool quando ela chegou a ser obtida.
        if (conn) conn.release();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// Exporta o controlador que registra o arquivo recebido e atualiza a foto da conta.
exports.atualizarFotoPerfil = async (req, res) => {
    // Reserva a referência da conexão para devolvê-la ao pool na finalização.
    let conn;
    // Inicia a operação com tratamento de possíveis falhas.
    try {
        // Prioriza o identificador da sessão e usa usuarioId do corpo da requisição como alternativa.
        const usuarioId = req.session?.usuario?.id || req.body.usuarioId;
        // Obtém os dados do arquivo disponibilizados pelo middleware de upload.
        const arquivo = req.file;

        // Verifica se o identificador da conta está ausente ou vazio.
        if (!usuarioId) {
            // Encerra a requisição com HTTP 401 e uma resposta JSON.
            return res.status(401).json({
                // Indica ao cliente que a operação falhou.
                sucesso: false,
                // Define o aviso para a ausência de identificação da conta.
                mensagem: "Usuário não autenticado."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica se a requisição chegou sem um arquivo de foto.
        if (!arquivo) {
            // Encerra a requisição com HTTP 400 para informar uma entrada incompleta.
            return res.status(400).json({
                // Indica ao cliente que a operação falhou.
                sucesso: false,
                // Define o aviso de ausência do arquivo na requisição.
                mensagem: "Nenhum arquivo enviado."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Obtém uma conexão do pool para realizar as consultas deste controlador.
        conn = await db.getConnection();
        // Monta o caminho público com o nome atribuído ao arquivo salvo.
        const caminhoArquivo = `/uploads/${arquivo.filename}`;

        // Linha 1 do SQL. Inicia a consulta que registra os metadados do arquivo enviado.
        // Linha 2 do SQL. Define a tabela que receberá o registro do upload.
        // Linha 3 do SQL. Lista as colunas de identificação, localização, formato e tamanho do upload.
        // Linha 4 do SQL. Define o tipo fixo foto_perfil e reserva os demais valores para os parâmetros.
        // Linha 5 do SQL. Fecha a consulta SQL armazenada na constante.
        const queryUploads = `
            INSERT INTO arquivos_uploads 
            (usuario_id, tipo, caminho_arquivo, nome_original, nome_salvo, mime_type, extensao, tamanho_bytes) 
            VALUES (?, 'foto_perfil', ?, ?, ?, ?, ?, ?)
        `;
        
        // Registra os metadados do upload usando os valores fornecidos na lista seguinte.
        await conn.query(queryUploads, [
            // Associa o registro de upload à conta identificada.
            usuarioId,
            // Informa o caminho público do arquivo no registro de upload.
            caminhoArquivo,
            // Informa o nome original enviado pelo navegador.
            arquivo.originalname,
            // Informa o nome usado pelo middleware para salvar o arquivo.
            arquivo.filename,
            // Informa o tipo MIME registrado pelo middleware de upload.
            arquivo.mimetype,
            // Extrai a extensão do nome original e remove seu ponto inicial.
            path.extname(arquivo.originalname).replace(".", ""),
            // Informa o tamanho do arquivo em bytes.
            arquivo.size
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ]);

        // Define a consulta que altera a referência de foto da conta indicada.
        const queryUsuario = `UPDATE usuarios SET foto_perfil = ? WHERE id = ?`;
        // Atualiza a foto no banco com o caminho e o identificador fornecidos como parâmetros.
        await conn.query(queryUsuario, [caminhoArquivo, usuarioId]);

        // Confere se existe um objeto de usuário na sessão desta requisição.
        if (req.session?.usuario) {
            // Atualiza a foto também no objeto de usuário da sessão.
            req.session.usuario.foto_perfil = caminhoArquivo;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Encerra a requisição com HTTP 200 e os dados de sucesso.
        return res.status(200).json({
            // Indica que a operação foi concluída.
            sucesso: true,
            // Define a confirmação de atualização enviada ao cliente.
            mensagem: "Foto de perfil atualizada com sucesso!",
            // Retorna o caminho público da nova foto para a interface.
            fotoUrl: caminhoArquivo
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

    // Recebe as falhas lançadas durante o processamento da operação.
    } catch (erro) {
        // Registra os detalhes da falha ao atualizar a foto.
        console.error("Erro ao atualizar foto de perfil:", erro);
        // Encerra a requisição com HTTP 500 e uma mensagem de falha interna.
        return res.status(500).json({
            // Indica ao cliente que a operação falhou.
            sucesso: false,
            // Define o aviso de falha no salvamento da foto.
            mensagem: "Erro interno no servidor ao salvar a foto."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Executa a finalização após sucesso, retorno antecipado ou falha.
    } finally {
        // Devolve a conexão ao pool quando ela chegou a ser obtida.
        if (conn) conn.release();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};

// Exporta o controlador que remove o arquivo da foto e limpa sua referência na conta.
exports.removerFotoPerfil = async (req, res) => {
    // Reserva a referência da conexão para devolvê-la ao pool na finalização.
    let conn;
    // Inicia a operação com tratamento de possíveis falhas.
    try {
        // Prioriza o identificador da sessão e usa usuarioId do corpo da requisição como alternativa.
        const usuarioId = req.session?.usuario?.id || req.body.usuarioId;

        // Verifica se o identificador da conta está ausente ou vazio.
        if (!usuarioId) {
            // Encerra a requisição com HTTP 401 e uma resposta JSON.
            return res.status(401).json({
                // Indica ao cliente que a operação falhou.
                sucesso: false,
                // Define o aviso para a ausência de identificação da conta.
                mensagem: "Usuário não autenticado."
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Obtém uma conexão do pool para realizar as consultas deste controlador.
        conn = await db.getConnection();

        // 1. Busca a foto atual para excluir o arquivo físico da pasta
        // Executa a consulta e extrai a lista de registros retornados pelo MySQL.
        const [rows] = await conn.query(
            // Consulta o caminho da foto atual da conta indicada no parâmetro.
            `SELECT foto_perfil FROM usuarios WHERE id = ?`,
            // Fornece o identificador separadamente para preencher o parâmetro da consulta.
            [usuarioId]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Continua a remoção física quando a conta possui uma referência de foto preenchida.
        if (rows.length > 0 && rows[0].foto_perfil) {
            // Obtém o caminho da foto armazenado no registro da conta.
            const caminhoRelativo = rows[0].foto_perfil; // Ex: /uploads/arquivo.jpg
            // Combina o diretório público com o caminho salvo para localizar o arquivo no disco.
            const caminhoFisico = path.join(__dirname, "../../public", caminhoRelativo);

            // Verifica de forma síncrona se o arquivo existe no caminho calculado.
            if (fs.existsSync(caminhoFisico)) {
                // Exclui de forma síncrona o arquivo encontrado no disco.
                fs.unlinkSync(caminhoFisico);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // 2. Define a coluna como NULL no banco
        // Executa a atualização da referência da foto no banco.
        await conn.query(
            // Limpa a coluna de foto da conta indicada pelo parâmetro.
            `UPDATE usuarios SET foto_perfil = NULL WHERE id = ?`,
            // Fornece o identificador separadamente para preencher o parâmetro da consulta.
            [usuarioId]
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Confere se existe um objeto de usuário na sessão desta requisição.
        if (req.session?.usuario) {
            // Limpa a referência de foto no objeto da sessão.
            req.session.usuario.foto_perfil = null;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Encerra a requisição com HTTP 200 e os dados de sucesso.
        return res.status(200).json({
            // Indica que a operação foi concluída.
            sucesso: true,
            // Define a confirmação de remoção enviada ao cliente.
            mensagem: "Foto de perfil removida com sucesso!"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

    // Recebe as falhas lançadas durante o processamento da operação.
    } catch (erro) {
        // Registra os detalhes da falha ao remover a foto.
        console.error("Erro ao remover foto de perfil:", erro);
        // Encerra a requisição com HTTP 500 e uma mensagem de falha interna.
        return res.status(500).json({
            // Indica ao cliente que a operação falhou.
            sucesso: false,
            // Define o aviso de falha na remoção da foto.
            mensagem: "Erro interno no servidor ao remover a foto."
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Executa a finalização após sucesso, retorno antecipado ou falha.
    } finally {
        // Devolve a conexão ao pool quando ela chegou a ser obtida.
        if (conn) conn.release();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
};