// Registra a rota POST, processa um arquivo no campo foto e executa o controlador assíncrono.
app.post('/api/usuarios/upload-foto', upload.single('foto'), async (req, res) => {
    // Inicia o processamento com tratamento de possíveis falhas.
    try {
        // Lê o identificador do usuário no objeto req.user disponibilizado à requisição.
        const usuarioId = req.user.id; // ID obtido através do seu token de autenticação (JWT)
        // Obtém os metadados do arquivo processado pelo middleware de upload.
        const arquivo = req.file;

        // Confere se a requisição chegou sem um arquivo processado.
        if (!arquivo) {
            // Responde com HTTP 400 e encerra a operação quando o arquivo está ausente.
            return res.status(400).json({ erro: 'Nenhum arquivo enviado.' });
        // Encerra a validação de presença do arquivo.
        }

        // Caminho relativo ou URL que será salva no banco
        // Combina o diretório público de uploads com o nome atribuído ao arquivo salvo.
        const caminhoArquivo = `/uploads/${arquivo.filename}`;

        // 1. Inserir o registro na tabela 'arquivos_uploads' (Abordagem Completa)
        // Linha 1 do SQL. Inicia o texto da consulta armazenada em queryUploads.
        // Linha 2 do SQL. Define arquivos_uploads como a tabela que receberá o registro.
        // Linha 3 do SQL. Lista os campos de identificação, localização, formato e tamanho do arquivo.
        // Linha 4 do SQL. Define foto_perfil como tipo fixo e reserva os demais valores para os parâmetros.
        // Linha 5 do SQL. Encerra o texto da consulta.
        const queryUploads = `
            INSERT INTO arquivos_uploads 
            (usuario_id, tipo, caminho_arquivo, nome_original, nome_salvo, mime_type, extensao, tamanho_bytes) 
            VALUES (?, 'foto_perfil', ?, ?, ?, ?, ?, ?)
        `;
        
        // Executa a inclusão dos metadados e fornece os valores separados do texto SQL.
        await db.query(queryUploads, [
            // Associa o upload ao identificador do usuário da requisição.
            usuarioId,
            // Informa o caminho público usado para acessar a foto.
            caminhoArquivo,
            // Registra o nome original enviado pelo cliente.
            arquivo.originalname,
            // Registra o nome usado para armazenar o arquivo.
            arquivo.filename,
            // Registra o tipo MIME informado pelo middleware.
            arquivo.mimetype,
            // Extrai a extensão do nome original e remove o ponto inicial.
            path.extname(arquivo.originalname).replace('.', ''),
            // Registra o tamanho do arquivo em bytes.
            arquivo.size
        // Encerra a lista de parâmetros e a execução da inclusão.
        ]);

        // 2. Atualizar a tabela 'usuarios' com o caminho da nova foto
        // Define a atualização da coluna foto_perfil para a conta indicada pelo parâmetro id.
        const queryUsuario = `UPDATE usuarios SET foto_perfil = ? WHERE id = ?`;
        // Atualiza a conta usando o caminho da foto e o identificador como parâmetros separados.
        await db.query(queryUsuario, [caminhoArquivo, usuarioId]);

        // 3. Retornar a URL de sucesso para o front-end atualizar a tela
        // Envia a confirmação em JSON e encerra a execução deste controlador.
        return res.json({ 
            // Indica que as operações anteriores foram concluídas.
            sucesso: true, 
            // Define o aviso de sucesso apresentado pela interface.
            mensagem: 'Foto atualizada com sucesso!',
            // Retorna o endereço que a interface deve usar para exibir a foto.
            fotoUrl: caminhoArquivo 
        // Encerra a resposta JSON de sucesso.
        });

    // Recebe falhas lançadas ao processar os dados ou executar as consultas.
    } catch (error) {
        // Registra o objeto de erro no console do servidor.
        console.error(error);
        // Responde com HTTP 500 e uma mensagem geral sobre a falha do upload.
        return res.status(500).json({ erro: 'Erro interno ao processar o upload da foto.' });
    // Encerra o tratamento de falhas.
    }
// Encerra o controlador e o registro da rota de upload.
});
