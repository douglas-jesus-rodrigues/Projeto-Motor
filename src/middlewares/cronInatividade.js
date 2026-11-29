// Importa a biblioteca que agenda a execução periódica da rotina.
const cron = require('node-cron');
// Importa a biblioteca usada para enviar os avisos por SMTP.
const nodemailer = require('nodemailer');

// Importa o banco de dados de forma segura
// Reserva a referência ao banco para verificar sua disponibilidade antes das consultas.
let db;
// Inicia a operação cujas falhas serão tratadas no catch.
try {
    // Carrega o pool de conexões usado nas consultas de inatividade.
    db = require('../config/db');
// Trata a falha da operação anterior e permite o tratamento definido neste bloco.
} catch (err) {
    // Registra no console a operação que falhou e a mensagem do erro.
    console.error('❌ [CRON ERROR] Não foi possível carregar a conexão com o banco:', err.message);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Configuração do Nodemailer com verificação
// Cria o transportador SMTP com as opções de conexão e autenticação.
const transporter = nodemailer.createTransport({
    // Define o servidor SMTP do ambiente ou usa o servidor do Gmail como padrão.
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    // Converte a porta SMTP configurada para inteiro e usa 587 quando ausente.
    port: parseInt(process.env.EMAIL_PORT || '587'),
    // Ativa TLS desde o início da conexão quando EMAIL_PORT corresponde a 465.
    secure: process.env.EMAIL_PORT == 465,
    // Inicia as credenciais de autenticação SMTP.
    auth: {
        // Lê o usuário SMTP do ambiente ou usa texto vazio.
        user: process.env.EMAIL_USER || '',
        // Lê a senha SMTP do ambiente ou usa texto vazio.
        pass: process.env.EMAIL_PASS || ''
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
});

// Função para envio do e-mail
// Define o envio do aviso com o destinatário, o nome e os dias restantes informados.
async function enviarEmailAvisoInatividade(email, nome, diasRestantes) {
    // Verifica a condição antes de executar o bloco indicado.
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        // Registra a ausência de credenciais e o destinatário cujo envio será ignorado.
        console.warn(`⚠️ [EMAIL] Credenciais zeradas no .env. Envio ignorado para: ${email}`);
        // Encerra esta execução da função sem prosseguir com a operação.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Obtém o endereço da plataforma usado no botão do e-mail, com alternativa local.
    const urlLogin = process.env.URL_FRONTEND || 'http://localhost:4000';

    // Reúne o remetente, o destinatário, o assunto e o conteúdo do aviso.
    const mailOptions = {
        // Define o nome MotorFlex e o endereço SMTP configurado como remetente.
        from: `"MotorFlex" <${process.env.EMAIL_USER}>`,
        // Define o destinatário recebido pela função.
        to: email,
        // Inclui no assunto a quantidade de dias informada para a desativação.
        subject: `Aviso LGPD: Sua conta MotorFlex será desativada em ${diasRestantes} dias`,
        // Linha 1 do modelo. Inicia o modelo HTML do aviso de inatividade.
        // Linha 2 do modelo. Compõe a estrutura e o texto do aviso usando os dados informados à função.
        // Linha 3 do modelo. Compõe a estrutura e o texto do aviso usando os dados informados à função.
        // Linha 4 do modelo. Compõe a estrutura e o texto do aviso usando os dados informados à função.
        // Linha 5 do modelo. Compõe a estrutura e o texto do aviso usando os dados informados à função.
        // Linha 6 do modelo. Compõe a estrutura e o texto do aviso usando os dados informados à função.
        // Linha 7 do modelo. Fecha o elemento HTML indicado.
        // Linha 8 do modelo. Compõe a estrutura e o texto do aviso usando os dados informados à função.
        // Linha 9 do modelo. Compõe a estrutura e o texto do aviso usando os dados informados à função.
        // Linha 10 do modelo. Cria o botão com o endereço de acesso à plataforma.
        // Linha 11 do modelo. Fecha o elemento HTML indicado.
        // Linha 12 do modelo. Fecha o elemento HTML indicado.
        // Linha 13 do modelo. Encerra o modelo e a chamada quando aplicável.
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
                <h2 style="color: #2c3e50;">Olá, ${nome || 'Usuário'}!</h2>
                <p>Notamos que você não acessa sua conta no <strong>MotorFlex</strong> há bastante tempo.</p>
                <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0;">
                    <strong>Sua conta será desativada em ${diasRestantes} dias.</strong>
                </div>
                <p>Para mantê-la ativa, basta realizar o login na plataforma:</p>
                <div style="text-align: center; margin: 20px 0;">
                    <a href="${urlLogin}" style="background-color: #007bff; color: #ffffff; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Acessar Minha Conta</a>
                </div>
            </div>
        `
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };

    // Retorna a promessa de envio do aviso pelo transportador SMTP.
    return transporter.sendMail(mailOptions);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Função executora da rotina LGPD
// Define as etapas de aviso, desativação e exclusão das contas selecionadas por inatividade.
async function executarRotinaInatividade() {
    // Registra no console o andamento da verificação de inatividade.
    console.log('⏳ [LGPD - MOTORFLEX] Verificando contas inativas...');

    // Verifica a condição antes de executar o bloco indicado.
    if (!db) {
        // Registra no console a operação que falhou e a mensagem do erro.
        console.error('❌ [LGPD] Abortado: Banco de dados indisponível.');
        // Encerra esta execução da função sem prosseguir com a operação.
        return;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Inicia a operação cujas falhas serão tratadas no catch.
    try {
        // 1. AVISO DE 60 DIAS (1765 dias de inatividade)
        // Linha 1 do modelo. Inicia a consulta SQL desta etapa da verificação.
        // Linha 2 do modelo. Seleciona os identificadores e os dados necessários para esta etapa.
        // Linha 3 do modelo. Filtra as contas pelo status exigido nesta etapa.
        // Linha 4 do modelo. Exige que o último acesso seja anterior ao intervalo de dias indicado.
        // Linha 5 do modelo. Consulta ou atualiza a etapa do aviso de inatividade conforme a instrução SQL.
        // Linha 6 do modelo. Encerra o modelo e a chamada quando aplicável.
        const [usuarios60] = await db.query(`
            SELECT id, nome, email FROM usuarios 
            WHERE status = 'ativo' 
              AND ultimo_login <= NOW() - INTERVAL 1765 DAY
              AND aviso_inatividade_enviado = 'nenhum'
        `);

        // Percorre as contas selecionadas para processar esta etapa da rotina.
        for (const user of usuarios60) {
            // Inicia a operação cujas falhas serão tratadas no catch.
            try {
                // Aguarda o envio ou o retorno antecipado da função de aviso antes de atualizar a conta.
                await enviarEmailAvisoInatividade(user.email, user.nome, 60);
                // Linha 1 do modelo. Inicia a consulta SQL desta etapa da verificação.
                // Linha 2 do modelo. Define usuarios como tabela a atualizar.
                // Linha 3 do modelo. Consulta ou atualiza a etapa do aviso de inatividade conforme a instrução SQL.
                // Linha 4 do modelo. Grava o instante atual do servidor MySQL como data do aviso.
                // Linha 5 do modelo. Define o estado da conta correspondente à etapa de inatividade.
                // Linha 6 do modelo. Filtra as contas pelo status exigido nesta etapa.
                // Linha 7 do modelo. Fecha o SQL e fornece o identificador da conta como parâmetro separado.
                await db.query(`
                    UPDATE usuarios 
                    SET aviso_inatividade_enviado = '60_dias', 
                        data_ultimo_aviso = NOW(), 
                        status = 'inactive_warning' 
                    WHERE id = ?
                `, [user.id]);
                // Registra no banco o tipo de aviso associado à conta processada.
                await db.query(`INSERT INTO logs_avisos_inatividade (usuario_id, tipo_aviso) VALUES (?, '60_dias')`, [user.id]);
            // Trata a falha da operação anterior e permite o tratamento definido neste bloco.
            } catch (e) {
                // Registra no console a operação que falhou e a mensagem do erro.
                console.error(`❌ Erro no aviso de 60 dias (ID ${user.id}):`, e.message);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // 2. AVISO DE 30 DIAS (1795 dias de inatividade)
        // Linha 1 do modelo. Inicia a consulta SQL desta etapa da verificação.
        // Linha 2 do modelo. Seleciona os identificadores e os dados necessários para esta etapa.
        // Linha 3 do modelo. Filtra as contas pelo status exigido nesta etapa.
        // Linha 4 do modelo. Exige que o último acesso seja anterior ao intervalo de dias indicado.
        // Linha 5 do modelo. Consulta ou atualiza a etapa do aviso de inatividade conforme a instrução SQL.
        // Linha 6 do modelo. Encerra o modelo e a chamada quando aplicável.
        const [usuarios30] = await db.query(`
            SELECT id, nome, email FROM usuarios 
            WHERE status = 'inactive_warning' 
              AND ultimo_login <= NOW() - INTERVAL 1795 DAY
              AND aviso_inatividade_enviado = '60_dias'
        `);

        // Percorre as contas selecionadas para processar esta etapa da rotina.
        for (const user of usuarios30) {
            // Inicia a operação cujas falhas serão tratadas no catch.
            try {
                // Aguarda o envio ou o retorno antecipado da função de aviso antes de atualizar a conta.
                await enviarEmailAvisoInatividade(user.email, user.nome, 30);
                // Linha 1 do modelo. Inicia a consulta SQL desta etapa da verificação.
                // Linha 2 do modelo. Define usuarios como tabela a atualizar.
                // Linha 3 do modelo. Consulta ou atualiza a etapa do aviso de inatividade conforme a instrução SQL.
                // Linha 4 do modelo. Grava o instante atual do servidor MySQL como data do aviso.
                // Linha 5 do modelo. Filtra as contas pelo status exigido nesta etapa.
                // Linha 6 do modelo. Fecha o SQL e fornece o identificador da conta como parâmetro separado.
                await db.query(`
                    UPDATE usuarios 
                    SET aviso_inatividade_enviado = '30_dias', 
                        data_ultimo_aviso = NOW() 
                    WHERE id = ?
                `, [user.id]);
                // Registra no banco o tipo de aviso associado à conta processada.
                await db.query(`INSERT INTO logs_avisos_inatividade (usuario_id, tipo_aviso) VALUES (?, '30_dias')`, [user.id]);
            // Trata a falha da operação anterior e permite o tratamento definido neste bloco.
            } catch (e) {
                // Registra no console a operação que falhou e a mensagem do erro.
                console.error(`❌ Erro no aviso de 30 dias (ID ${user.id}):`, e.message);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // 3. AVISO DE 7 DIAS (1818 dias de inatividade)
        // Linha 1 do modelo. Inicia a consulta SQL desta etapa da verificação.
        // Linha 2 do modelo. Seleciona os identificadores e os dados necessários para esta etapa.
        // Linha 3 do modelo. Filtra as contas pelo status exigido nesta etapa.
        // Linha 4 do modelo. Exige que o último acesso seja anterior ao intervalo de dias indicado.
        // Linha 5 do modelo. Consulta ou atualiza a etapa do aviso de inatividade conforme a instrução SQL.
        // Linha 6 do modelo. Encerra o modelo e a chamada quando aplicável.
        const [usuarios7] = await db.query(`
            SELECT id, nome, email FROM usuarios 
            WHERE status = 'inactive_warning' 
              AND ultimo_login <= NOW() - INTERVAL 1818 DAY
              AND aviso_inatividade_enviado = '30_dias'
        `);

        // Percorre as contas selecionadas para processar esta etapa da rotina.
        for (const user of usuarios7) {
            // Inicia a operação cujas falhas serão tratadas no catch.
            try {
                // Aguarda o envio ou o retorno antecipado da função de aviso antes de atualizar a conta.
                await enviarEmailAvisoInatividade(user.email, user.nome, 7);
                // Linha 1 do modelo. Inicia a consulta SQL desta etapa da verificação.
                // Linha 2 do modelo. Define usuarios como tabela a atualizar.
                // Linha 3 do modelo. Consulta ou atualiza a etapa do aviso de inatividade conforme a instrução SQL.
                // Linha 4 do modelo. Grava o instante atual do servidor MySQL como data do aviso.
                // Linha 5 do modelo. Filtra as contas pelo status exigido nesta etapa.
                // Linha 6 do modelo. Fecha o SQL e fornece o identificador da conta como parâmetro separado.
                await db.query(`
                    UPDATE usuarios 
                    SET aviso_inatividade_enviado = '7_dias', 
                        data_ultimo_aviso = NOW() 
                    WHERE id = ?
                `, [user.id]);
                // Registra no banco o tipo de aviso associado à conta processada.
                await db.query(`INSERT INTO logs_avisos_inatividade (usuario_id, tipo_aviso) VALUES (?, '7_dias')`, [user.id]);
            // Trata a falha da operação anterior e permite o tratamento definido neste bloco.
            } catch (e) {
                // Registra no console a operação que falhou e a mensagem do erro.
                console.error(`❌ Erro no aviso de 7 dias (ID ${user.id}):`, e.message);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // 4. SOFT DELETE (5 Anos / 1825 Dias de inatividade)
        // Linha 1 do modelo. Inicia a consulta SQL desta etapa da verificação.
        // Linha 2 do modelo. Seleciona os identificadores e os dados necessários para esta etapa.
        // Linha 3 do modelo. Filtra as contas pelo status exigido nesta etapa.
        // Linha 4 do modelo. Exige que o último acesso seja anterior ao intervalo de dias indicado.
        // Linha 5 do modelo. Encerra o modelo e a chamada quando aplicável.
        const [softDeleteList] = await db.query(`
            SELECT id FROM usuarios 
            WHERE status = 'inactive_warning' 
              AND ultimo_login <= NOW() - INTERVAL 1825 DAY
        `);

        // Percorre as contas selecionadas para processar esta etapa da rotina.
        for (const user of softDeleteList) {
            // Linha 1 do modelo. Inicia a consulta SQL desta etapa da verificação.
            // Linha 2 do modelo. Define usuarios como tabela a atualizar.
            // Linha 3 do modelo. Define o estado da conta correspondente à etapa de inatividade.
            // Linha 4 do modelo. Marca o instante da exclusão lógica da conta.
            // Linha 5 do modelo. Substitui o valor de senha pelo marcador de conta excluída.
            // Linha 6 do modelo. Filtra as contas pelo status exigido nesta etapa.
            // Linha 7 do modelo. Fecha o SQL e fornece o identificador da conta como parâmetro separado.
            await db.query(`
                UPDATE usuarios 
                SET status = 'inactive_expired', 
                    deleted_at = NOW(), 
                    senha = 'DELETED_ACCOUNT' 
                WHERE id = ?
            `, [user.id]);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // 5. HARD DELETE (30 dias após o Soft Delete)
        // Linha 1 do modelo. Inicia a consulta SQL desta etapa da verificação.
        // Linha 2 do modelo. Seleciona os identificadores e os dados necessários para esta etapa.
        // Linha 3 do modelo. Filtra as contas pelo status exigido nesta etapa.
        // Linha 4 do modelo. Seleciona contas cuja exclusão lógica foi registrada há pelo menos trinta dias.
        // Linha 5 do modelo. Encerra o modelo e a chamada quando aplicável.
        const [hardDeleteList] = await db.query(`
            SELECT id FROM usuarios 
            WHERE status = 'inactive_expired' 
              AND deleted_at <= NOW() - INTERVAL 30 DAY
        `);

        // Percorre as contas selecionadas para processar esta etapa da rotina.
        for (const user of hardDeleteList) {
            // Linha 1 do modelo. Inicia a consulta SQL desta etapa da verificação.
            // Linha 2 do modelo. Inicia o registro de auditoria da exclusão definitiva.
            // Linha 3 do modelo. Define a ação de auditoria e reserva o identificador para o parâmetro.
            // Linha 4 do modelo. Fecha o SQL e fornece o identificador da conta como parâmetro separado.
            await db.query(`
                INSERT INTO audit_log (usuario_id, acao, tabela_afetada, registro_id) 
                VALUES (NULL, 'PURGA_HARD_DELETE_INATIVIDADE', 'usuarios', ?)
            `, [user.id]);
            // Solicita a exclusão física da conta pelo identificador fornecido como parâmetro.
            await db.query(`DELETE FROM usuarios WHERE id = ?`, [user.id]);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Registra no console o andamento da verificação de inatividade.
        console.log('✅ [LGPD - MOTORFLEX] Verificação concluída com sucesso.');
    // Trata a falha da operação anterior e permite o tratamento definido neste bloco.
    } catch (err) {
        // Registra no console a operação que falhou e a mensagem do erro.
        console.error('❌ Erro durante execução das consultas de inatividade:', err.message);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

// Agendamento diário automático às 03:00 da manhã
// Agenda a rotina diariamente às 03h no fuso usado pelo agendador, sem opção explícita de timezone.
cron.schedule('0 3 * * *', () => {
    // Inicia a execução assíncrona da rotina quando o horário agendado é atingido.
    executarRotinaInatividade();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
});

// Exporta a função para permitir sua execução por outros módulos.
module.exports = { executarRotinaInatividade };