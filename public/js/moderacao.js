// Inicia a função que isola o estado e as funções desta página.
(() => {
    // Ativa o modo estrito do JavaScript.
    "use strict";

    // Define API com o valor ou expressão indicada.
    const API =
        // Fornece o texto literal utilizado nesta operação.
        "/api/moderacao/denuncias";

    // Define LOGIN com o valor ou expressão indicada.
    const LOGIN =
        // Fornece o texto literal utilizado nesta operação.
        "/pages/login.html";

    // Define LIMITE com o valor ou expressão indicada.
    const LIMITE = 9;
    // Define TIMEOUT com o valor ou expressão indicada.
    const TIMEOUT = 15000;

    // Define $ com o valor ou expressão indicada.
    const $ = (id) =>
        // Compõe a operação com a expressão document.getElementById(id);.
        document.getElementById(id);

    // Define formatarNumero com o valor ou expressão indicada.
    const formatarNumero =
        // Compõe a operação com a expressão new Intl.NumberFormat("pt-BR");.
        new Intl.NumberFormat("pt-BR");

    // Define formatarData com o valor ou expressão indicada.
    const formatarData =
        // Compõe a operação com a expressão new Intl.DateTimeFormat(.
        new Intl.DateTimeFormat(
            // Fornece o texto literal utilizado nesta operação.
            "pt-BR",
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade dateStyle com o valor indicado.
                dateStyle: "medium",
                // Define a propriedade timeStyle com o valor indicado.
                timeStyle: "short"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

    // Define estado com o valor ou expressão indicada.
    const estado = {
        // Define a propriedade pagina com o valor indicado.
        pagina: 1,
        // Define a propriedade totalPaginas com o valor indicado.
        totalPaginas: 1,
        // Define a propriedade total com o valor indicado.
        total: 0,
        // Define a propriedade busca com o valor indicado.
        busca: "",
        // Define a propriedade motivo com o valor indicado.
        motivo: "",
        // Define a propriedade ordem com o valor indicado.
        ordem: "mais_antigas",
        // Define a propriedade carregando com o valor indicado.
        carregando: false,
        // Define a propriedade controle com o valor indicado.
        controle: null,
        // Define a propriedade denuncia com o valor indicado.
        denuncia: null,
        // Define a propriedade acao com o valor indicado.
        acao: null
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };

    // Converte caracteres especiais em entidades HTML antes de exibir valores nos modelos.
    function escapar(valor) {
        // Define caracteres com o valor ou expressão indicada.
        const caracteres = {
            // Fornece o texto literal utilizado nesta operação.
            "&": "&amp;",
            // Fornece o texto literal utilizado nesta operação.
            "<": "&lt;",
            // Fornece o texto literal utilizado nesta operação.
            ">": "&gt;",
            // Fornece o texto literal utilizado nesta operação.
            '"': "&quot;",
            // Fornece o texto literal utilizado nesta operação.
            "'": "&#39;"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Retorna o resultado indicado e encerra esta execução da função.
        return String(valor ?? "")
            // Substitui os trechos de texto correspondentes ao padrão informado.
            .replace(
                // Compõe a operação com a expressão /[&<>"']/g,.
                /[&<>"']/g,
                // Define a função executada nesta operação.
                (caractere) =>
                    // Compõe a operação com a expressão caracteres[caractere].
                    caracteres[caractere]
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Remove acentos, diferenças de caixa e espaços externos para comparar textos.
    function normalizar(valor) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return String(valor ?? "")
            // Continua a expressão com o método ou propriedade indicado.
            .normalize("NFD")
            // Substitui os trechos de texto correspondentes ao padrão informado.
            .replace(
                // Compõe a operação com a expressão /[\u0300-\u036f]/g,.
                /[\u0300-\u036f]/g,
                // Fornece o texto literal utilizado nesta operação.
                ""
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
            // Continua a expressão com o método ou propriedade indicado.
            .toLowerCase()
            // Continua a expressão com o método ou propriedade indicado.
            .trim();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Procura a conta salva nos formatos e armazenamentos aceitos pela aplicação.
    function lerUsuario() {
        // Define armazenamentos com o valor ou expressão indicada.
        const armazenamentos = [
            // Usa o valor de localStorage na expressão em andamento.
            localStorage,
            // Usa o valor de sessionStorage na expressão em andamento.
            sessionStorage
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ];

        // Define chaves com o valor ou expressão indicada.
        const chaves = [
            // Fornece o texto literal utilizado nesta operação.
            "usuario",
            // Fornece o texto literal utilizado nesta operação.
            "usuario_logado"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ];

        // Percorre os itens indicados nesta repetição.
        for (
            // Define armazenamento com o valor ou expressão indicada.
            const armazenamento
            // Compõe a operação com a expressão of armazenamentos.
            of armazenamentos
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Percorre os itens indicados nesta repetição.
            for (const chave of chaves) {
                // Define bruto com o valor ou expressão indicada.
                const bruto =
                    // Lê o valor da chave indicada no armazenamento.
                    armazenamento.getItem(
                        // Usa o valor de chave na expressão em andamento.
                        chave
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Verifica a condição antes de executar o bloco seguinte.
                if (
                    // Compõe a operação com a expressão !bruto ||.
                    !bruto ||
                    // Compõe a operação com a expressão bruto === "undefined" ||.
                    bruto === "undefined" ||
                    // Compõe a operação com a expressão bruto === "null".
                    bruto === "null"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Avança para a próxima chave de armazenamento.
                    continue;
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Inicia a operação cujas falhas serão tratadas no catch.
                try {
                    // Define objeto com o valor ou expressão indicada.
                    const objeto =
                        // Interpreta o texto salvo como um valor JavaScript.
                        JSON.parse(bruto);

                    // Define usuario com o valor ou expressão indicada.
                    const usuario =
                        // Compõe a operação com a expressão objeto?.usuario ||.
                        objeto?.usuario ||
                        // Compõe a operação com a expressão objeto?.user ||.
                        objeto?.user ||
                        // Compõe a operação com a expressão objeto?.dados?.usuario ||.
                        objeto?.dados?.usuario ||
                        // Compõe a operação com a expressão objeto?.data?.usuario ||.
                        objeto?.data?.usuario ||
                        // Usa o valor de objeto na expressão em andamento.
                        objeto;

                    // Verifica a condição antes de executar o bloco seguinte.
                    if (
                        // Compõe a operação com a expressão usuario &&.
                        usuario &&
                        // Compõe a operação com a expressão typeof usuario ===.
                        typeof usuario ===
                            // Fornece o texto literal utilizado nesta operação.
                            "object"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ) {
                        // Retorna o resultado indicado e encerra esta execução da função.
                        return usuario;
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Trata uma falha na operação anterior.
                } catch {
                    // Continua procurando.
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna o resultado indicado e encerra esta execução da função.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Confere se o tipo ou cargo da conta corresponde a um perfil administrativo reconhecido.
    function ehAdmin(usuario) {
        // Define permitidos com o valor ou expressão indicada.
        const permitidos = [
            // Fornece o texto literal utilizado nesta operação.
            "admin",
            // Fornece o texto literal utilizado nesta operação.
            "super_admin",
            // Fornece o texto literal utilizado nesta operação.
            "superadmin"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ];

        // Retorna o resultado indicado e encerra esta execução da função.
        return (
            // Compõe a operação com a expressão permitidos.includes(.
            permitidos.includes(
                // Compõe a operação com a expressão normalizar(usuario?.tipo).
                normalizar(usuario?.tipo)
            // Compõe a operação com a expressão ) ||.
            ) ||
            // Compõe a operação com a expressão permitidos.includes(.
            permitidos.includes(
                // Compõe a operação com a expressão normalizar(usuario?.cargo).
                normalizar(usuario?.cargo)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Obtém o token nos armazenamentos local ou de sessão.
    function token() {
        // Retorna o resultado indicado e encerra esta execução da função.
        return (
            // Lê o valor da chave indicada no armazenamento.
            localStorage.getItem("token") ||
            // Lê o valor da chave indicada no armazenamento.
            sessionStorage.getItem("token") ||
            // Fornece o texto literal utilizado nesta operação.
            ""
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Remove os dados da conta e o token dos dois armazenamentos.
    function limparSessao() {
        // Define chaves com o valor ou expressão indicada.
        const chaves = [
            // Fornece o texto literal utilizado nesta operação.
            "usuario",
            // Fornece o texto literal utilizado nesta operação.
            "usuario_logado",
            // Fornece o texto literal utilizado nesta operação.
            "token"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ];

        // Executa a função indicada para cada item da coleção.
        chaves.forEach((chave) => {
            // Remove a chave indicada do armazenamento.
            localStorage.removeItem(chave);
            // Remove a chave indicada do armazenamento.
            sessionStorage.removeItem(chave);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Normaliza o caminho da foto e descarta valores vazios ou de tipo inválido.
    function fotoValida(valor) {
        // Verifica a condição antes de executar o bloco seguinte.
        if (
            // Compõe a operação com a expressão typeof valor !== "string" ||.
            typeof valor !== "string" ||
            // Compõe a operação com a expressão !valor.trim().
            !valor.trim()
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return null;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define origem com o valor ou expressão indicada.
        const origem = valor
            // Continua a expressão com o método ou propriedade indicado.
            .trim()
            // Substitui os trechos de texto correspondentes ao padrão informado.
            .replace(/\\/g, "/");

        // Verifica a condição antes de executar o bloco seguinte.
        if (
            // Compõe a operação com a expressão /^(https?:\/\/|data:image\/|blob:|\/)/i.
            /^(https?:\/\/|data:image\/|blob:|\/)/i
                // Continua a expressão com o método ou propriedade indicado.
                .test(origem)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return origem;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (
            // Compõe a operação com a expressão origem.startsWith(.
            origem.startsWith(
                // Fornece o texto literal utilizado nesta operação.
                "uploads/"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return `/${origem}`;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define caminho com o valor ou expressão indicada.
        const caminho = origem
            // Continua a expressão com o método ou propriedade indicado.
            .split("/")
            // Transforma cada item usando a função indicada.
            .map(encodeURIComponent)
            // Continua a expressão com o método ou propriedade indicado.
            .join("/");

        // Retorna o resultado indicado e encerra esta execução da função.
        return `/uploads/${caminho}`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Escolhe a imagem do anúncio entre os campos aceitos ou usa a foto padrão.
    function urlImagem(item) {
        // Define imagem com o valor ou expressão indicada.
        const imagem =
            // Compõe a operação com a expressão item.imagem ||.
            item.imagem ||
            // Compõe a operação com a expressão item.imagem_principal ||.
            item.imagem_principal ||
            // Compõe a operação com a expressão item.imagem_url ||.
            item.imagem_url ||
            // Compõe a operação com a expressão item.foto ||.
            item.foto ||
            // Compõe a operação com a expressão item.veiculo?.imagem;.
            item.veiculo?.imagem;

        // Retorna o resultado indicado e encerra esta execução da função.
        return (
            // Compõe a operação com a expressão fotoValida(imagem) ||.
            fotoValida(imagem) ||
            // Fornece o texto literal utilizado nesta operação.
            "/imagens/sem-foto.jpg"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Converte a categoria da denúncia em um rótulo legível.
    function textoMotivo(valor) {
        // Define chave com o valor ou expressão indicada.
        const chave = normalizar(valor)
            // Substitui os trechos de texto correspondentes ao padrão informado.
            .replace(/\s+/g, "_");

        // Define rotulos com o valor ou expressão indicada.
        const rotulos = {
            // Define a propriedade fraude com o valor indicado.
            fraude:
                // Fornece o texto literal utilizado nesta operação.
                "Possível fraude",

            // Define a propriedade conteudo_inadequado com o valor indicado.
            conteudo_inadequado:
                // Fornece o texto literal utilizado nesta operação.
                "Conteúdo inadequado",

            // Define a propriedade informacao_falsa com o valor indicado.
            informacao_falsa:
                // Fornece o texto literal utilizado nesta operação.
                "Informação incorreta",

            // Define a propriedade duplicado com o valor indicado.
            duplicado:
                // Fornece o texto literal utilizado nesta operação.
                "Anúncio duplicado",

            // Define a propriedade outro com o valor indicado.
            outro:
                // Fornece o texto literal utilizado nesta operação.
                "Outro motivo"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Retorna o resultado indicado e encerra esta execução da função.
        return (
            // Compõe a operação com a expressão rotulos[chave] ||.
            rotulos[chave] ||
            // Compõe a operação com a expressão valor ||.
            valor ||
            // Fornece o texto literal utilizado nesta operação.
            "Motivo não informado"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Combina os nomes disponíveis de marca e modelo para identificar o anúncio.
    function nomeVeiculo(item) {
        // Define marca com o valor ou expressão indicada.
        const marca =
            // Compõe a operação com a expressão item.marca_nome ||.
            item.marca_nome ||
            // Compõe a operação com a expressão item.marca ||.
            item.marca ||
            // Compõe a operação com a expressão item.veiculo?.marca;.
            item.veiculo?.marca;

        // Define modelo com o valor ou expressão indicada.
        const modelo =
            // Compõe a operação com a expressão item.modelo_nome ||.
            item.modelo_nome ||
            // Compõe a operação com a expressão item.modelo ||.
            item.modelo ||
            // Compõe a operação com a expressão item.veiculo?.modelo;.
            item.veiculo?.modelo;

        // Retorna o resultado indicado e encerra esta execução da função.
        return (
            // Compõe a operação com a expressão [marca, modelo].
            [marca, modelo]
                // Mantém os itens que atendem à condição indicada.
                .filter(Boolean)
                // Continua a expressão com o método ou propriedade indicado.
                .join(" ") ||
            // Fornece o texto literal utilizado nesta operação.
            "Veículo"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Formata uma data válida ou informa que a data não foi fornecida.
    function dataSegura(valor) {
        // Define data com o valor ou expressão indicada.
        const data = new Date(valor);

        // Verifica a condição antes de executar o bloco seguinte.
        if (
            // Compõe a operação com a expressão Number.isNaN(.
            Number.isNaN(
                // Compõe a operação com a expressão data.getTime().
                data.getTime()
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Retorna o resultado indicado e encerra esta execução da função.
            return "Data não informada";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna o resultado indicado e encerra esta execução da função.
        return formatarData.format(data);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Exibe um aviso temporário e mantém no máximo três avisos na tela.
    function toast(
        // Usa o valor de mensagem na expressão em andamento.
        mensagem,
        // Compõe a operação com a expressão tipo = "ok".
        tipo = "ok"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Define area com o valor ou expressão indicada.
        const area = $("toastArea");

        // Verifica a condição antes de executar o bloco seguinte.
        if (!area) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Repete o bloco enquanto a condição indicada for verdadeira.
        while (
            // Compõe a operação com a expressão area.children.length >= 3.
            area.children.length >= 3
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Compõe a operação com a expressão area.firstElementChild.remove();.
            area.firstElementChild.remove();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define elemento com o valor ou expressão indicada.
        const elemento =
            // Compõe a operação com a expressão document.createElement("div");.
            document.createElement("div");

        // Compõe a operação com a expressão elemento.className =.
        elemento.className =
            // Linha 1 do modelo. Compõe o conteúdo dinâmico com `toast${.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com tipo === "ok".
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com ? "".
            // Linha 4 do modelo. Compõe o conteúdo dinâmico com : ` ${tipo}`.
            // Linha 5 do modelo. Compõe o conteúdo dinâmico com }`;.
            `toast${
                tipo === "ok"
                    ? ""
                    : ` ${tipo}`
            }`;

        // Atualiza o texto exibido pelo elemento.
        elemento.textContent =
            // Usa o valor de mensagem na expressão em andamento.
            mensagem;

        // Acrescenta o elemento criado ao conteúdo do elemento pai.
        area.appendChild(elemento);

        // Agenda a atualização visual para o próximo quadro do navegador.
        requestAnimationFrame(() => {
            // Adiciona a classe CSS para ativar o estado visual indicado.
            elemento.classList.add("on");
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Agenda a função para depois do intervalo informado em milissegundos.
        setTimeout(() => {
            // Remove a classe CSS associada ao estado visual indicado.
            elemento.classList.remove(
                // Fornece o texto literal utilizado nesta operação.
                "on"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Agenda a função para depois do intervalo informado em milissegundos.
            setTimeout(() => {
                // Compõe a operação com a expressão elemento.remove();.
                elemento.remove();
            // Compõe a operação com a expressão }, 250);.
            }, 250);
        // Compõe a operação com a expressão }, 3200);.
        }, 3200);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Abre o modal, guarda o foco anterior e ativa o bloqueio de rolagem.
    function abrirModal(modal) {
        // Verifica a condição antes de executar o bloco seguinte.
        if (!modal) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão modal._focoAnterior =.
        modal._focoAnterior =
            // Compõe a operação com a expressão document.activeElement;.
            document.activeElement;

        // Consulta ou atualiza a visibilidade do elemento.
        modal.hidden = false;

        // Adiciona a classe CSS para ativar o estado visual indicado.
        document.body.classList.add(
            // Fornece o texto literal utilizado nesta operação.
            "travado"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Oculta o modal, remove o bloqueio de rolagem e restaura o foco anterior.
    function fecharModal(modal) {
        // Verifica a condição antes de executar o bloco seguinte.
        if (!modal) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Consulta ou atualiza a visibilidade do elemento.
        modal.hidden = true;

        // Remove a classe CSS associada ao estado visual indicado.
        document.body.classList.remove(
            // Fornece o texto literal utilizado nesta operação.
            "travado"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Restaura ou move o foco de teclado para o elemento indicado.
        modal._focoAnterior?.focus?.();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Preenche o perfil administrativo e configura o menu da conta.
    function configurarCabecalho(
        // Usa o valor de usuario na expressão em andamento.
        usuario
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Define nome com o valor ou expressão indicada.
        const nome =
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            [
                // Compõe a operação com a expressão usuario.nome,.
                usuario.nome,
                // Compõe a operação com a expressão usuario.sobrenome.
                usuario.sobrenome
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ]
                // Mantém os itens que atendem à condição indicada.
                .filter(Boolean)
                // Continua a expressão com o método ou propriedade indicado.
                .join(" ") ||
            // Fornece o texto literal utilizado nesta operação.
            "Administrador";

        // Define primeiroNome com o valor ou expressão indicada.
        const primeiroNome =
            // Compõe a operação com a expressão nome.split(/\s+/)[0];.
            nome.split(/\s+/)[0];

        // Atualiza o texto exibido pelo elemento.
        $("miniNome").textContent =
            // Usa o valor de primeiroNome na expressão em andamento.
            primeiroNome;

        // Atualiza o texto exibido pelo elemento.
        $("ddNome").textContent =
            // Usa o valor de nome na expressão em andamento.
            nome;

        // Atualiza o texto exibido pelo elemento.
        $("ddEmail").textContent =
            // Compõe a operação com a expressão usuario.email || "";.
            usuario.email || "";

        // Define avatar com o valor ou expressão indicada.
        const avatar =
            // Compõe a operação com a expressão $("avatarMini");.
            $("avatarMini");

        // Atualiza o texto exibido pelo elemento.
        avatar.textContent =
            // Usa o valor de primeiroNome na expressão em andamento.
            primeiroNome
                // Continua a expressão com o método ou propriedade indicado.
                .charAt(0)
                // Continua a expressão com o método ou propriedade indicado.
                .toUpperCase();

        // Define foto com o valor ou expressão indicada.
        const foto = fotoValida(
            // Compõe a operação com a expressão usuario.foto_perfil ||.
            usuario.foto_perfil ||
            // Compõe a operação com a expressão usuario.foto_url ||.
            usuario.foto_url ||
            // Compõe a operação com a expressão usuario.fotoUrl.
            usuario.fotoUrl
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar o bloco seguinte.
        if (foto) {
            // Define imagem com o valor ou expressão indicada.
            const imagem =
                // Compõe a operação com a expressão new Image();.
                new Image();

            // Compõe a operação com a expressão imagem.alt = "";.
            imagem.alt = "";

            // Registra a função que responderá ao evento indicado.
            imagem.addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "load",
                // Define a função executada nesta operação.
                () => {
                    // Atualiza o texto exibido pelo elemento.
                    avatar.textContent = "";
                    // Acrescenta o elemento criado ao conteúdo do elemento pai.
                    avatar.appendChild(
                        // Usa o valor de imagem na expressão em andamento.
                        imagem
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                },
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {
                    // Define a propriedade once com o valor indicado.
                    once: true
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão imagem.src = foto;.
            imagem.src = foto;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define botao com o valor ou expressão indicada.
        const botao =
            // Compõe a operação com a expressão $("btnConfig");.
            $("btnConfig");

        // Define menu com o valor ou expressão indicada.
        const menu =
            // Compõe a operação com a expressão $("menuConfig");.
            $("menuConfig");

        // Define alternar com o valor ou expressão indicada.
        const alternar = (abrir) => {
            // Define aberto com o valor ou expressão indicada.
            const aberto =
                // Compõe a operação com a expressão abrir ??.
                abrir ??
                // Compõe a operação com a expressão !menu.classList.contains(.
                !menu.classList.contains(
                    // Fornece o texto literal utilizado nesta operação.
                    "mostrar"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Ativa ou desativa a classe CSS conforme a condição indicada.
            menu.classList.toggle(
                // Fornece o texto literal utilizado nesta operação.
                "mostrar",
                // Usa o valor de aberto na expressão em andamento.
                aberto
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define o atributo indicado no elemento.
            botao.setAttribute(
                // Fornece o texto literal utilizado nesta operação.
                "aria-expanded",
                // Compõe a operação com a expressão String(aberto).
                String(aberto)
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Registra a função que responderá ao evento indicado.
        botao.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "click",
            // Define a função executada nesta operação.
            (evento) => {
                // Impede que o evento alcance os elementos ancestrais.
                evento.stopPropagation();
                // Executa alternar para atualizar esta etapa da página.
                alternar();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Registra a função que responderá ao evento indicado.
        document.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "click",
            // Define a função executada nesta operação.
            (evento) => {
                // Verifica a condição antes de executar o bloco seguinte.
                if (
                    // Compõe a operação com a expressão !menu.contains(.
                    !menu.contains(
                        // Compõe a operação com a expressão evento.target.
                        evento.target
                    // Compõe a operação com a expressão ) &&.
                    ) &&
                    // Compõe a operação com a expressão !botao.contains(.
                    !botao.contains(
                        // Compõe a operação com a expressão evento.target.
                        evento.target
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Compõe a operação com a expressão alternar(false);.
                    alternar(false);
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão $("gatilhoSair").
        $("gatilhoSair")
            // Registra a função que responderá ao evento indicado.
            .addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "click",
                // Define a função executada nesta operação.
                () => {
                    // Compõe a operação com a expressão alternar(false);.
                    alternar(false);

                    // Compõe a operação com a expressão abrirModal(.
                    abrirModal(
                        // Compõe a operação com a expressão $("modalSair").
                        $("modalSair")
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Aplica o tema visual e configura a alternância entre claro e escuro.
    function configurarTema() {
        // Define aplicar com o valor ou expressão indicada.
        const aplicar = (tema) => {
            // Usa o valor de document na expressão em andamento.
            document
                // Continua a expressão com o método ou propriedade indicado.
                .documentElement
                // Continua a expressão com o método ou propriedade indicado.
                .dataset
                // Continua a expressão com o método ou propriedade indicado.
                .tema = tema;

            // Grava a preferência na chave indicada do armazenamento.
            localStorage.setItem(
                // Fornece o texto literal utilizado nesta operação.
                "mf_admin_tema",
                // Usa o valor de tema na expressão em andamento.
                tema
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Usa o valor de document na expressão em andamento.
            document
                // Continua a expressão com o método ou propriedade indicado.
                .querySelector(
                    // Fornece o texto literal utilizado nesta operação.
                    'meta[name="theme-color"]'
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
                // Define o atributo indicado no elemento.
                ?.setAttribute(
                    // Fornece o texto literal utilizado nesta operação.
                    "content",
                    // Compõe a operação com a expressão tema === "claro".
                    tema === "claro"
                        // Seleciona este resultado quando a condição é verdadeira.
                        ? "#f3f5f8"
                        // Seleciona o resultado alternativo da condição.
                        : "#08080b"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Compõe a operação com a expressão aplicar(.
        aplicar(
            // Usa o valor de document na expressão em andamento.
            document
                // Continua a expressão com o método ou propriedade indicado.
                .documentElement
                // Continua a expressão com o método ou propriedade indicado.
                .dataset
                // Continua a expressão com o método ou propriedade indicado.
                .tema === "claro"
                // Seleciona este resultado quando a condição é verdadeira.
                ? "claro"
                // Seleciona o resultado alternativo da condição.
                : "escuro"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Registra a função que responderá ao evento indicado.
        $("btnTema").addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "click",
            // Define a função executada nesta operação.
            () => {
                // Compõe a operação com a expressão aplicar(.
                aplicar(
                    // Usa o valor de document na expressão em andamento.
                    document
                        // Continua a expressão com o método ou propriedade indicado.
                        .documentElement
                        // Continua a expressão com o método ou propriedade indicado.
                        .dataset
                        // Continua a expressão com o método ou propriedade indicado.
                        .tema === "claro"
                        // Seleciona este resultado quando a condição é verdadeira.
                        ? "escuro"
                        // Seleciona o resultado alternativo da condição.
                        : "claro"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Monta os cabeçalhos da API e acrescenta a autenticação quando há um token.
    function cabecalhos() {
        // Define headers com o valor ou expressão indicada.
        const headers = {
            // Define a propriedade Accept com o valor indicado.
            Accept: "application/json"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Define jwt com o valor ou expressão indicada.
        const jwt = token();

        // Verifica a condição antes de executar o bloco seguinte.
        if (jwt) {
            // Compõe a operação com a expressão headers.Authorization =.
            headers.Authorization =
                // Compõe a operação com a expressão `Bearer ${jwt}`;.
                `Bearer ${jwt}`;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Retorna o resultado indicado e encerra esta execução da função.
        return headers;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Executa a requisição, interpreta a resposta e trata falhas HTTP e cancelamentos.
    async function requisitar(
        // Usa o valor de url na expressão em andamento.
        url,
        // Compõe a operação com a expressão opcoes = {}.
        opcoes = {}
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Define controle com o valor ou expressão indicada.
        const controle =
            // Compõe a operação com a expressão new AbortController();.
            new AbortController();

        // Define limite com o valor ou expressão indicada.
        const limite = setTimeout(
            // Cancela a consulta anterior ainda em andamento.
            () => controle.abort(),
            // Usa o valor de TIMEOUT na expressão em andamento.
            TIMEOUT
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Define resposta com o valor ou expressão indicada.
            const resposta = await fetch(
                // Usa o valor de url na expressão em andamento.
                url,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {
                    // Define a propriedade credentials com o valor indicado.
                    credentials:
                        // Fornece o texto literal utilizado nesta operação.
                        "same-origin",

                    // Define a propriedade cache com o valor indicado.
                    cache:
                        // Fornece o texto literal utilizado nesta operação.
                        "no-store",

                    // Continua a expressão com o método ou propriedade indicado.
                    ...opcoes,

                    // Define a propriedade headers com o valor indicado.
                    headers: {
                        // Continua a expressão com o método ou propriedade indicado.
                        ...cabecalhos(),
                        // Continua a expressão com o método ou propriedade indicado.
                        ...(opcoes.headers || {})
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    },

                    // Define a propriedade signal com o valor indicado.
                    signal:
                        // Compõe a operação com a expressão opcoes.signal ||.
                        opcoes.signal ||
                        // Compõe a operação com a expressão controle.signal.
                        controle.signal
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Inicializa corpo com o valor ou expressão indicada.
            let corpo = null;

            // Inicia a operação cujas falhas serão tratadas no catch.
            try {
                // Compõe a operação com a expressão corpo =.
                corpo =
                    // Aguarda a conclusão da operação assíncrona indicada.
                    await resposta.json();
            // Trata uma falha na operação anterior.
            } catch {
                // Resposta sem JSON.
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Verifica a condição antes de executar o bloco seguinte.
            if (
                // Compõe a operação com a expressão !resposta.ok ||.
                !resposta.ok ||
                // Compõe a operação com a expressão corpo?.sucesso === false.
                corpo?.sucesso === false
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Define erro com o valor ou expressão indicada.
                const erro =
                    // Compõe a operação com a expressão new Error(.
                    new Error(
                        // Compõe a operação com a expressão corpo?.mensagem ||.
                        corpo?.mensagem ||
                        // Compõe a operação com a expressão corpo?.erro ||.
                        corpo?.erro ||
                        // Compõe a operação com a expressão `Falha HTTP ${resposta.status}.`.
                        `Falha HTTP ${resposta.status}.`
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Compõe a operação com a expressão erro.status =.
                erro.status =
                    // Compõe a operação com a expressão resposta.status;.
                    resposta.status;

                // Lança o erro indicado para o tratamento de falhas.
                throw erro;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Retorna o resultado indicado e encerra esta execução da função.
            return corpo || {};
        // Trata uma falha na operação anterior.
        } catch (erro) {
            // Verifica a condição antes de executar o bloco seguinte.
            if (
                // Compõe a operação com a expressão erro.name ===.
                erro.name ===
                // Fornece o texto literal utilizado nesta operação.
                "AbortError"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Lança o erro indicado para o tratamento de falhas.
                throw new Error(
                    // Fornece o texto literal utilizado nesta operação.
                    "O servidor demorou para responder."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Lança o erro indicado para o tratamento de falhas.
            throw erro;
        // Executa a finalização após sucesso ou falha.
        } finally {
            // Cancela o temporizador indicado.
            clearTimeout(limite);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Exibe cartões provisórios e sinaliza que a lista está carregando.
    function skeleton() {
        // Atualiza a marcação HTML exibida pelo elemento.
        $("listaDenuncias").innerHTML =
            // Compõe a operação com a expressão Array.from(.
            Array.from(
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {
                    // Define a propriedade length com o valor indicado.
                    length: 6
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                },
                // Define a função executada nesta operação.
                () => (
                    // Fornece o texto literal utilizado nesta operação.
                    '<div class="skeleton-card" ' +
                    // Fornece o texto literal utilizado nesta operação.
                    'aria-hidden="true"></div>'
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
            // Compõe a operação com a expressão ).join("");.
            ).join("");

        // Compõe a operação com a expressão $("listaDenuncias").
        $("listaDenuncias")
            // Define o atributo indicado no elemento.
            .setAttribute(
                // Fornece o texto literal utilizado nesta operação.
                "aria-busy",
                // Fornece o texto literal utilizado nesta operação.
                "true"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Atualiza os contadores de denúncias pendentes e decisões registradas.
    function atualizarMetricas(
        // Compõe a operação com a expressão resumo = {}.
        resumo = {}
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Define pendentes com o valor ou expressão indicada.
        const pendentes = Number(
            // Compõe a operação com a expressão resumo.pendentes ??.
            resumo.pendentes ??
            // Compõe a operação com a expressão estado.total.
            estado.total
        // Compõe a operação com a expressão ) || 0;.
        ) || 0;

        // Define resolvidasHoje com o valor ou expressão indicada.
        const resolvidasHoje = Number(
            // Compõe a operação com a expressão resumo.resolvidas_hoje.
            resumo.resolvidas_hoje
        // Compõe a operação com a expressão ) || 0;.
        ) || 0;

        // Define mantidos com o valor ou expressão indicada.
        const mantidos = Number(
            // Compõe a operação com a expressão resumo.mantidos.
            resumo.mantidos
        // Compõe a operação com a expressão ) || 0;.
        ) || 0;

        // Define removidos com o valor ou expressão indicada.
        const removidos = Number(
            // Compõe a operação com a expressão resumo.removidos ??.
            resumo.removidos ??
            // Compõe a operação com a expressão resumo.restringidos.
            resumo.restringidos
        // Compõe a operação com a expressão ) || 0;.
        ) || 0;

        // Atualiza o texto exibido pelo elemento.
        $("totalPendentes").textContent =
            // Compõe a operação com a expressão formatarNumero.format(.
            formatarNumero.format(
                // Usa o valor de pendentes na expressão em andamento.
                pendentes
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Atualiza o texto exibido pelo elemento.
        $("totalResolvidasHoje").textContent =
            // Compõe a operação com a expressão formatarNumero.format(.
            formatarNumero.format(
                // Usa o valor de resolvidasHoje na expressão em andamento.
                resolvidasHoje
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Atualiza o texto exibido pelo elemento.
        $("totalMantidos").textContent =
            // Compõe a operação com a expressão formatarNumero.format(.
            formatarNumero.format(
                // Usa o valor de mantidos na expressão em andamento.
                mantidos
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Atualiza o texto exibido pelo elemento.
        $("totalRemovidos").textContent =
            // Compõe a operação com a expressão formatarNumero.format(.
            formatarNumero.format(
                // Usa o valor de removidos na expressão em andamento.
                removidos
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

        // Monta os cartões das denúncias ou a mensagem de lista vazia.
        function renderizarCards(lista) {
        // Define container com o valor ou expressão indicada.
        const container =
            // Compõe a operação com a expressão $("listaDenuncias");.
            $("listaDenuncias");

        // Define o atributo indicado no elemento.
        container.setAttribute(
            // Fornece o texto literal utilizado nesta operação.
            "aria-busy",
            // Fornece o texto literal utilizado nesta operação.
            "false"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Verifica a condição antes de executar o bloco seguinte.
        if (!lista.length) {
            // Linha 1 do modelo. Compõe o conteúdo dinâmico com container.innerHTML = `.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com <div class="vazio">.
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com <div>.
            // Linha 4 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid fa-shield-circle-check"></i>.
            // Linha 5 do modelo. Compõe o conteúdo dinâmico com .
            // Linha 6 do modelo. Compõe o conteúdo dinâmico com <h3>.
            // Linha 7 do modelo. Compõe o conteúdo dinâmico com Nenhuma denúncia encontrada.
            // Linha 8 do modelo. Compõe o conteúdo dinâmico com </h3>.
            // Linha 9 do modelo. Compõe o conteúdo dinâmico com .
            // Linha 10 do modelo. Compõe o conteúdo dinâmico com <p>.
            // Linha 11 do modelo. Compõe o conteúdo dinâmico com A fila está limpa ou nenhum.
            // Linha 12 do modelo. Compõe o conteúdo dinâmico com registro corresponde aos filtros..
            // Linha 13 do modelo. Compõe o conteúdo dinâmico com </p>.
            // Linha 14 do modelo. Compõe o conteúdo dinâmico com </div>.
            // Linha 15 do modelo. Compõe o conteúdo dinâmico com </div>.
            // Linha 16 do modelo. Compõe o conteúdo dinâmico com `;.
            container.innerHTML = `
                <div class="vazio">
                    <div>
                        <i class="fa-solid fa-shield-circle-check"></i>

                        <h3>
                            Nenhuma denúncia encontrada
                        </h3>

                        <p>
                            A fila está limpa ou nenhum
                            registro corresponde aos filtros.
                        </p>
                    </div>
                </div>
            `;

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Atualiza a marcação HTML exibida pelo elemento.
        container.innerHTML = lista
            // Transforma cada item usando a função indicada.
            .map((item) => {
                // Define denunciaId com o valor ou expressão indicada.
                const denunciaId =
                    // Compõe a operação com a expressão item.denuncia_id ||.
                    item.denuncia_id ||
                    // Compõe a operação com a expressão item.id;.
                    item.id;

                // Define veiculoId com o valor ou expressão indicada.
                const veiculoId =
                    // Compõe a operação com a expressão item.veiculo_id ||.
                    item.veiculo_id ||
                    // Compõe a operação com a expressão item.veiculo?.id ||.
                    item.veiculo?.id ||
                    // Compõe a operação com a expressão item.anuncio_id;.
                    item.anuncio_id;

                // Define titulo com o valor ou expressão indicada.
                const titulo =
                    // Compõe a operação com a expressão nomeVeiculo(item);.
                    nomeVeiculo(item);

                // Define motivo com o valor ou expressão indicada.
                const motivo =
                    // Compõe a operação com a expressão textoMotivo(.
                    textoMotivo(
                        // Compõe a operação com a expressão item.motivo ||.
                        item.motivo ||
                        // Compõe a operação com a expressão item.categoria.
                        item.categoria
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Define descricao com o valor ou expressão indicada.
                const descricao =
                    // Compõe a operação com a expressão item.descricao ||.
                    item.descricao ||
                    // Compõe a operação com a expressão item.detalhes ||.
                    item.detalhes ||
                    // Compõe a operação com a expressão item.mensagem ||.
                    item.mensagem ||
                    // Usa o valor de motivo na expressão em andamento.
                    motivo;

                // Define ano com o valor ou expressão indicada.
                const ano =
                    // Compõe a operação com a expressão item.ano_modelo ||.
                    item.ano_modelo ||
                    // Compõe a operação com a expressão item.ano_fabricacao ||.
                    item.ano_fabricacao ||
                    // Compõe a operação com a expressão item.veiculo?.ano;.
                    item.veiculo?.ano;

                // Define preco com o valor ou expressão indicada.
                const preco =
                    // Compõe a operação com a expressão Number(.
                    Number(
                        // Compõe a operação com a expressão item.preco ||.
                        item.preco ||
                        // Compõe a operação com a expressão item.veiculo?.preco.
                        item.veiculo?.preco
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

                // Define precoTexto com o valor ou expressão indicada.
                const precoTexto =
                    // Compõe a operação com a expressão Number.isFinite(preco).
                    Number.isFinite(preco)
                        // Seleciona este resultado quando a condição é verdadeira.
                        ? preco.toLocaleString(
                            // Fornece o texto literal utilizado nesta operação.
                            "pt-BR",
                            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                            {
                                // Define a propriedade style com o valor indicado.
                                style:
                                    // Fornece o texto literal utilizado nesta operação.
                                    "currency",

                                // Define a propriedade currency com o valor indicado.
                                currency:
                                    // Fornece o texto literal utilizado nesta operação.
                                    "BRL",

                                // Define a propriedade maximumFractionDigits com o valor indicado.
                                maximumFractionDigits:
                                    // Usa o valor de 0 na expressão em andamento.
                                    0
                            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                            }
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        )
                        // Seleciona o resultado alternativo da condição.
                        : "Preço não informado";

                // Linha 1 do modelo. Compõe o conteúdo dinâmico com return `.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com <article.
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com class="card-denuncia".
                // Linha 4 do modelo. Compõe o conteúdo dinâmico com data-denuncia-id="${escapar(denunciaId)}".
                // Linha 5 do modelo. Compõe o conteúdo dinâmico com >.
                // Linha 6 do modelo. Compõe o conteúdo dinâmico com <div class="card-imagem">.
                // Linha 7 do modelo. Compõe o conteúdo dinâmico com <img.
                // Linha 8 do modelo. Compõe o conteúdo dinâmico com src="${escapar(urlImagem(item))}".
                // Linha 9 do modelo. Compõe o conteúdo dinâmico com alt="Imagem do anúncio ${escapar(titulo)}".
                // Linha 10 do modelo. Compõe o conteúdo dinâmico com loading="lazy".
                // Linha 11 do modelo. Compõe o conteúdo dinâmico com data-fallback.
                // Linha 12 do modelo. Compõe o conteúdo dinâmico com >.
                // Linha 13 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 14 do modelo. Compõe o conteúdo dinâmico com <span class="status-denuncia">.
                // Linha 15 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid fa-clock"></i>.
                // Linha 16 do modelo. Compõe o conteúdo dinâmico com Pendente.
                // Linha 17 do modelo. Compõe o conteúdo dinâmico com </span>.
                // Linha 18 do modelo. Compõe o conteúdo dinâmico com </div>.
                // Linha 19 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 20 do modelo. Compõe o conteúdo dinâmico com <div class="card-corpo">.
                // Linha 21 do modelo. Compõe o conteúdo dinâmico com <div class="card-topo">.
                // Linha 22 do modelo. Compõe o conteúdo dinâmico com <span class="codigo">.
                // Linha 23 do modelo. Compõe o conteúdo dinâmico com Denúncia #${escapar(denunciaId)}.
                // Linha 24 do modelo. Compõe o conteúdo dinâmico com </span>.
                // Linha 25 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 26 do modelo. Compõe o conteúdo dinâmico com <time class="data-denuncia">.
                // Linha 27 do modelo. Compõe o conteúdo dinâmico com ${escapar(.
                // Linha 28 do modelo. Compõe o conteúdo dinâmico com dataSegura(.
                // Linha 29 do modelo. Compõe o conteúdo dinâmico com item.criado_em ||.
                // Linha 30 do modelo. Compõe o conteúdo dinâmico com item.denunciado_em.
                // Linha 31 do modelo. Compõe o conteúdo dinâmico com ).
                // Linha 32 do modelo. Compõe o conteúdo dinâmico com )}.
                // Linha 33 do modelo. Compõe o conteúdo dinâmico com </time>.
                // Linha 34 do modelo. Compõe o conteúdo dinâmico com </div>.
                // Linha 35 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 36 do modelo. Compõe o conteúdo dinâmico com <h3 title="${escapar(titulo)}">.
                // Linha 37 do modelo. Compõe o conteúdo dinâmico com ${escapar(titulo)}.
                // Linha 38 do modelo. Compõe o conteúdo dinâmico com </h3>.
                // Linha 39 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 40 do modelo. Compõe o conteúdo dinâmico com <div class="veiculo-meta">.
                // Linha 41 do modelo. Compõe o conteúdo dinâmico com <span>.
                // Linha 42 do modelo. Compõe o conteúdo dinâmico com ${escapar(.
                // Linha 43 do modelo. Compõe o conteúdo dinâmico com ano ||.
                // Linha 44 do modelo. Compõe o conteúdo dinâmico com "Ano não informado".
                // Linha 45 do modelo. Compõe o conteúdo dinâmico com )}.
                // Linha 46 do modelo. Compõe o conteúdo dinâmico com </span>.
                // Linha 47 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 48 do modelo. Compõe o conteúdo dinâmico com <span>•</span>.
                // Linha 49 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 50 do modelo. Compõe o conteúdo dinâmico com <span>.
                // Linha 51 do modelo. Compõe o conteúdo dinâmico com ${escapar(precoTexto)}.
                // Linha 52 do modelo. Compõe o conteúdo dinâmico com </span>.
                // Linha 53 do modelo. Compõe o conteúdo dinâmico com </div>.
                // Linha 54 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 55 do modelo. Compõe o conteúdo dinâmico com <div class="motivo-box">.
                // Linha 56 do modelo. Compõe o conteúdo dinâmico com <small>.
                // Linha 57 do modelo. Compõe o conteúdo dinâmico com ${escapar(motivo)}.
                // Linha 58 do modelo. Compõe o conteúdo dinâmico com </small>.
                // Linha 59 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 60 do modelo. Compõe o conteúdo dinâmico com <p>.
                // Linha 61 do modelo. Compõe o conteúdo dinâmico com ${escapar(descricao)}.
                // Linha 62 do modelo. Compõe o conteúdo dinâmico com </p>.
                // Linha 63 do modelo. Compõe o conteúdo dinâmico com </div>.
                // Linha 64 do modelo. Compõe o conteúdo dinâmico com </div>.
                // Linha 65 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 66 do modelo. Compõe o conteúdo dinâmico com <div class="card-rodape">.
                // Linha 67 do modelo. Compõe o conteúdo dinâmico com <button.
                // Linha 68 do modelo. Compõe o conteúdo dinâmico com type="button".
                // Linha 69 do modelo. Compõe o conteúdo dinâmico com class="btn-decisao btn-manter".
                // Linha 70 do modelo. Compõe o conteúdo dinâmico com data-acao="manter".
                // Linha 71 do modelo. Compõe o conteúdo dinâmico com data-id="${escapar(denunciaId)}".
                // Linha 72 do modelo. Compõe o conteúdo dinâmico com data-veiculo-id="${escapar(veiculoId || "")}".
                // Linha 73 do modelo. Compõe o conteúdo dinâmico com >.
                // Linha 74 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid fa-check"></i>.
                // Linha 75 do modelo. Compõe o conteúdo dinâmico com Manter.
                // Linha 76 do modelo. Compõe o conteúdo dinâmico com </button>.
                // Linha 77 do modelo. Compõe o conteúdo dinâmico com .
                // Linha 78 do modelo. Compõe o conteúdo dinâmico com <button.
                // Linha 79 do modelo. Compõe o conteúdo dinâmico com type="button".
                // Linha 80 do modelo. Compõe o conteúdo dinâmico com class="btn-decisao btn-restringir".
                // Linha 81 do modelo. Compõe o conteúdo dinâmico com data-acao="restringir".
                // Linha 82 do modelo. Compõe o conteúdo dinâmico com data-id="${escapar(denunciaId)}".
                // Linha 83 do modelo. Compõe o conteúdo dinâmico com data-veiculo-id="${escapar(veiculoId || "")}".
                // Linha 84 do modelo. Compõe o conteúdo dinâmico com >.
                // Linha 85 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid fa-ban"></i>.
                // Linha 86 do modelo. Compõe o conteúdo dinâmico com Restringir.
                // Linha 87 do modelo. Compõe o conteúdo dinâmico com </button>.
                // Linha 88 do modelo. Compõe o conteúdo dinâmico com </div>.
                // Linha 89 do modelo. Compõe o conteúdo dinâmico com </article>.
                // Linha 90 do modelo. Compõe o conteúdo dinâmico com `;.
                return `
                    <article
                        class="card-denuncia"
                        data-denuncia-id="${escapar(denunciaId)}"
                    >
                        <div class="card-imagem">
                            <img
                                src="${escapar(urlImagem(item))}"
                                alt="Imagem do anúncio ${escapar(titulo)}"
                                loading="lazy"
                                data-fallback
                            >

                            <span class="status-denuncia">
                                <i class="fa-solid fa-clock"></i>
                                Pendente
                            </span>
                        </div>

                        <div class="card-corpo">
                            <div class="card-topo">
                                <span class="codigo">
                                    Denúncia #${escapar(denunciaId)}
                                </span>

                                <time class="data-denuncia">
                                    ${escapar(
                                        dataSegura(
                                            item.criado_em ||
                                            item.denunciado_em
                                        )
                                    )}
                                </time>
                            </div>

                            <h3 title="${escapar(titulo)}">
                                ${escapar(titulo)}
                            </h3>

                            <div class="veiculo-meta">
                                <span>
                                    ${escapar(
                                        ano ||
                                        "Ano não informado"
                                    )}
                                </span>

                                <span>•</span>

                                <span>
                                    ${escapar(precoTexto)}
                                </span>
                            </div>

                            <div class="motivo-box">
                                <small>
                                    ${escapar(motivo)}
                                </small>

                                <p>
                                    ${escapar(descricao)}
                                </p>
                            </div>
                        </div>

                        <div class="card-rodape">
                            <button
                                type="button"
                                class="btn-decisao btn-manter"
                                data-acao="manter"
                                data-id="${escapar(denunciaId)}"
                                data-veiculo-id="${escapar(veiculoId || "")}"
                            >
                                <i class="fa-solid fa-check"></i>
                                Manter
                            </button>

                            <button
                                type="button"
                                class="btn-decisao btn-restringir"
                                data-acao="restringir"
                                data-id="${escapar(denunciaId)}"
                                data-veiculo-id="${escapar(veiculoId || "")}"
                            >
                                <i class="fa-solid fa-ban"></i>
                                Restringir
                            </button>
                        </div>
                    </article>
                `;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            })
            // Continua a expressão com o método ou propriedade indicado.
            .join("");

        // Usa o valor de container na expressão em andamento.
        container
            // Continua a expressão com o método ou propriedade indicado.
            .querySelectorAll(
                // Fornece o texto literal utilizado nesta operação.
                "img[data-fallback]"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            )
            // Executa a função indicada para cada item da coleção.
            .forEach((imagem) => {
                // Registra a função que responderá ao evento indicado.
                imagem.addEventListener(
                    // Fornece o texto literal utilizado nesta operação.
                    "error",
                    // Define a função executada nesta operação.
                    () => {
                        // Compõe a operação com a expressão imagem.src =.
                        imagem.src =
                            // Fornece o texto literal utilizado nesta operação.
                            "/imagens/sem-foto.jpg";

                        // Compõe a operação com a expressão imagem.removeAttribute(.
                        imagem.removeAttribute(
                            // Fornece o texto literal utilizado nesta operação.
                            "data-fallback"
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    },
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    {
                        // Define a propriedade once com o valor indicado.
                        once: true
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Atualiza os botões e os textos da paginação conforme o estado atual.
    function atualizarPaginacao() {
        // Define navegacao com o valor ou expressão indicada.
        const navegacao =
            // Compõe a operação com a expressão $("paginacaoContainer");.
            $("paginacaoContainer");

        // Consulta ou atualiza a visibilidade do elemento.
        navegacao.hidden =
            // Compõe a operação com a expressão estado.totalPaginas <= 1;.
            estado.totalPaginas <= 1;

        // Define se o controle pode receber interação.
        $("btnPagAnterior").disabled =
            // Compõe a operação com a expressão estado.pagina <= 1 ||.
            estado.pagina <= 1 ||
            // Compõe a operação com a expressão estado.carregando;.
            estado.carregando;

        // Define se o controle pode receber interação.
        $("btnPagProxima").disabled =
            // Compõe a operação com a expressão estado.pagina >=.
            estado.pagina >=
                // Compõe a operação com a expressão estado.totalPaginas ||.
                estado.totalPaginas ||
            // Compõe a operação com a expressão estado.carregando;.
            estado.carregando;

        // Atualiza o texto exibido pelo elemento.
        $("infoPagina").textContent =
            // Compõe a operação com a expressão `Página ${estado.pagina} de ` +.
            `Página ${estado.pagina} de ` +
            // Compõe a operação com a expressão `${estado.totalPaginas}`;.
            `${estado.totalPaginas}`;

        // Atualiza o texto exibido pelo elemento.
        $("resultadoContagem").textContent =
            // Linha 1 do modelo. Compõe o conteúdo dinâmico com `${formatarNumero.format(.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com estado.total.
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com )} denúncia(s)`;.
            `${formatarNumero.format(
                estado.total
            )} denúncia(s)`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Consulta a fila com os filtros atuais e atualiza cartões, métricas e paginação.
    async function carregarDenuncias(
        // Compõe a operação com a expressão pagina = 1,.
        pagina = 1,
        // Compõe a operação com a expressão manual = false.
        manual = false
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Verifica a condição antes de executar o bloco seguinte.
        if (estado.carregando) {
            // Cancela a consulta anterior ainda em andamento.
            estado.controle?.abort();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão estado.controle =.
        estado.controle =
            // Compõe a operação com a expressão new AbortController();.
            new AbortController();

        // Compõe a operação com a expressão estado.carregando = true;.
        estado.carregando = true;

        // Executa skeleton para atualizar esta etapa da página.
        skeleton();

        // Consulta ou atualiza a visibilidade do elemento.
        $("avisoErro").hidden = true;

        // Define se o controle pode receber interação.
        $("btnAtualizar").disabled =
            // Usa o valor de true na expressão em andamento.
            true;

        // Adiciona a classe CSS para ativar o estado visual indicado.
        $("btnAtualizar").classList.add(
            // Fornece o texto literal utilizado nesta operação.
            "girando"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Atualiza o texto exibido pelo elemento.
        $("atualizadoEm").textContent =
            // Fornece o texto literal utilizado nesta operação.
            "Atualizando…";

        // Remove a classe CSS associada ao estado visual indicado.
        $("atualizadoEm").classList.remove(
            // Fornece o texto literal utilizado nesta operação.
            "erro"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define parametros com o valor ou expressão indicada.
        const parametros =
            // Compõe a operação com a expressão new URLSearchParams({.
            new URLSearchParams({
                // Define a propriedade pagina com o valor indicado.
                pagina:
                    // Compõe a operação com a expressão String(pagina),.
                    String(pagina),

                // Define a propriedade limite com o valor indicado.
                limite:
                    // Compõe a operação com a expressão String(LIMITE),.
                    String(LIMITE),

                // Define a propriedade ordem com o valor indicado.
                ordem:
                    // Compõe a operação com a expressão estado.ordem.
                    estado.ordem
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            });

        // Verifica a condição antes de executar o bloco seguinte.
        if (estado.busca) {
            // Compõe a operação com a expressão parametros.set(.
            parametros.set(
                // Fornece o texto literal utilizado nesta operação.
                "busca",
                // Compõe a operação com a expressão estado.busca.
                estado.busca
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (estado.motivo) {
            // Compõe a operação com a expressão parametros.set(.
            parametros.set(
                // Fornece o texto literal utilizado nesta operação.
                "motivo",
                // Compõe a operação com a expressão estado.motivo.
                estado.motivo
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Define dados com o valor ou expressão indicada.
            const dados =
                // Aguarda a conclusão da operação assíncrona indicada.
                await requisitar(
                    // Compõe a operação com a expressão `${API}?${parametros}`,.
                    `${API}?${parametros}`,
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    {
                        // Define a propriedade signal com o valor indicado.
                        signal:
                            // Compõe a operação com a expressão estado.controle.
                            estado.controle
                                // Continua a expressão com o método ou propriedade indicado.
                                .signal
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Define lista com o valor ou expressão indicada.
            const lista =
                // Compõe a operação com a expressão Array.isArray(dados).
                Array.isArray(dados)
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? dados
                    // Seleciona o resultado alternativo da condição.
                    : (
                        // Compõe a operação com a expressão dados.denuncias ||.
                        dados.denuncias ||
                        // Compõe a operação com a expressão dados.dados.
                        dados.dados
                            // Seleciona este resultado quando a condição é verdadeira.
                            ?.denuncias ||
                        // Compõe a operação com a expressão dados.dados ||.
                        dados.dados ||
                        // Compõe a operação com a expressão dados.data ||.
                        dados.data ||
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        []
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

            // Compõe a operação com a expressão estado.pagina =.
            estado.pagina =
                // Compõe a operação com a expressão Number(.
                Number(
                    // Compõe a operação com a expressão dados.pagina ||.
                    dados.pagina ||
                    // Compõe a operação com a expressão dados.paginacao.
                    dados.paginacao
                        // Seleciona este resultado quando a condição é verdadeira.
                        ?.pagina ||
                    // Usa o valor de pagina na expressão em andamento.
                    pagina
                // Compõe a operação com a expressão ) || 1;.
                ) || 1;

            // Compõe a operação com a expressão estado.total =.
            estado.total =
                // Compõe a operação com a expressão Number(.
                Number(
                    // Compõe a operação com a expressão dados.total ||.
                    dados.total ||
                    // Compõe a operação com a expressão dados.paginacao.
                    dados.paginacao
                        // Seleciona este resultado quando a condição é verdadeira.
                        ?.total ||
                    // Compõe a operação com a expressão lista.length.
                    lista.length
                // Compõe a operação com a expressão ) || 0;.
                ) || 0;

            // Compõe a operação com a expressão estado.totalPaginas =.
            estado.totalPaginas =
                // Compõe a operação com a expressão Math.max(.
                Math.max(
                    // Usa o valor de 1 na expressão em andamento.
                    1,
                    // Compõe a operação com a expressão Number(.
                    Number(
                        // Compõe a operação com a expressão dados.totalPaginas ||.
                        dados.totalPaginas ||
                        // Compõe a operação com a expressão dados.total_paginas ||.
                        dados.total_paginas ||
                        // Compõe a operação com a expressão dados.paginacao.
                        dados.paginacao
                            // Seleciona este resultado quando a condição é verdadeira.
                            ?.total_paginas ||
                        // Compõe a operação com a expressão Math.ceil(.
                        Math.ceil(
                            // Compõe a operação com a expressão estado.total /.
                            estado.total /
                            // Usa o valor de LIMITE na expressão em andamento.
                            LIMITE
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        )
                    // Compõe a operação com a expressão ) || 1.
                    ) || 1
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Compõe a operação com a expressão renderizarCards(.
            renderizarCards(
                // Compõe a operação com a expressão Array.isArray(lista).
                Array.isArray(lista)
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? lista
                    // Seleciona o resultado alternativo da condição.
                    : []
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão atualizarMetricas(.
            atualizarMetricas(
                // Compõe a operação com a expressão dados.resumo ||.
                dados.resumo ||
                // Compõe a operação com a expressão dados.metricas ||.
                dados.metricas ||
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {}
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Define horario com o valor ou expressão indicada.
            const horario =
                // Compõe a operação com a expressão new Date().
                new Date()
                    // Continua a expressão com o método ou propriedade indicado.
                    .toLocaleTimeString(
                        // Fornece o texto literal utilizado nesta operação.
                        "pt-BR",
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        {
                            // Define a propriedade hour com o valor indicado.
                            hour: "2-digit",
                            // Define a propriedade minute com o valor indicado.
                            minute: "2-digit"
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        }
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

            // Atualiza o texto exibido pelo elemento.
            $("atualizadoEm").textContent =
                // Compõe a operação com a expressão `Atualizado às ${horario}`;.
                `Atualizado às ${horario}`;

            // Verifica a condição antes de executar o bloco seguinte.
            if (manual) {
                // Compõe a operação com a expressão toast(.
                toast(
                    // Fornece o texto literal utilizado nesta operação.
                    "Fila atualizada"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Trata uma falha na operação anterior.
        } catch (erro) {
            // Verifica a condição antes de executar o bloco seguinte.
            if (
                // Compõe a operação com a expressão erro.name ===.
                erro.name ===
                // Fornece o texto literal utilizado nesta operação.
                "AbortError"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Encerra esta execução da função sem retornar um valor.
                return;
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Registra no console os detalhes da falha.
            console.error(
                // Fornece o texto literal utilizado nesta operação.
                "Falha ao carregar a moderação:",
                // Compõe a operação com a expressão erro.message.
                erro.message
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Linha 1 do modelo. Compõe o conteúdo dinâmico com $("listaDenuncias").innerHTML = `.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com <div class="vazio">.
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com <div>.
            // Linha 4 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid fa-triangle-exclamation"></i>.
            // Linha 5 do modelo. Compõe o conteúdo dinâmico com .
            // Linha 6 do modelo. Compõe o conteúdo dinâmico com <h3>.
            // Linha 7 do modelo. Compõe o conteúdo dinâmico com Falha ao carregar.
            // Linha 8 do modelo. Compõe o conteúdo dinâmico com </h3>.
            // Linha 9 do modelo. Compõe o conteúdo dinâmico com .
            // Linha 10 do modelo. Compõe o conteúdo dinâmico com <p>.
            // Linha 11 do modelo. Compõe o conteúdo dinâmico com Tente novamente em instantes..
            // Linha 12 do modelo. Compõe o conteúdo dinâmico com </p>.
            // Linha 13 do modelo. Compõe o conteúdo dinâmico com </div>.
            // Linha 14 do modelo. Compõe o conteúdo dinâmico com </div>.
            // Linha 15 do modelo. Compõe o conteúdo dinâmico com `;.
            $("listaDenuncias").innerHTML = `
                <div class="vazio">
                    <div>
                        <i class="fa-solid fa-triangle-exclamation"></i>

                        <h3>
                            Falha ao carregar
                        </h3>

                        <p>
                            Tente novamente em instantes.
                        </p>
                    </div>
                </div>
            `;

            // Atualiza o texto exibido pelo elemento.
            $("avisoErroTexto").textContent =
                // Compõe a operação com a expressão erro.status === 403.
                erro.status === 403
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? (
                        // Fornece o texto literal utilizado nesta operação.
                        "Sua conta não possui " +
                        // Fornece o texto literal utilizado nesta operação.
                        "permissão de moderação."
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                    // Seleciona o resultado alternativo da condição.
                    : (
                        // Compõe a operação com a expressão erro.message ||.
                        erro.message ||
                        // Fornece o texto literal utilizado nesta operação.
                        "Não foi possível carregar as denúncias."
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );

            // Consulta ou atualiza a visibilidade do elemento.
            $("avisoErro").hidden =
                // Usa o valor de false na expressão em andamento.
                false;

            // Atualiza o texto exibido pelo elemento.
            $("atualizadoEm").textContent =
                // Fornece o texto literal utilizado nesta operação.
                "Falha ao atualizar";

            // Adiciona a classe CSS para ativar o estado visual indicado.
            $("atualizadoEm").classList.add(
                // Fornece o texto literal utilizado nesta operação.
                "erro"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Executa a finalização após sucesso ou falha.
        } finally {
            // Compõe a operação com a expressão estado.carregando =.
            estado.carregando =
                // Usa o valor de false na expressão em andamento.
                false;

            // Compõe a operação com a expressão $("listaDenuncias").
            $("listaDenuncias")
                // Define o atributo indicado no elemento.
                .setAttribute(
                    // Fornece o texto literal utilizado nesta operação.
                    "aria-busy",
                    // Fornece o texto literal utilizado nesta operação.
                    "false"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Define se o controle pode receber interação.
            $("btnAtualizar").disabled =
                // Usa o valor de false na expressão em andamento.
                false;

            // Compõe a operação com a expressão $("btnAtualizar").
            $("btnAtualizar")
                // Remove a classe CSS associada ao estado visual indicado.
                .classList.remove(
                    // Fornece o texto literal utilizado nesta operação.
                    "girando"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

            // Executa atualizarPaginacao para atualizar esta etapa da página.
            atualizarPaginacao();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

        // Atualiza o contador da justificativa e habilita a confirmação a partir de dez caracteres.
        function atualizarConfirmacao() {
        // Define campo com o valor ou expressão indicada.
        const campo =
            // Compõe a operação com a expressão $("justificativaAcao");.
            $("justificativaAcao");

        // Define justificativa com o valor ou expressão indicada.
        const justificativa =
            // Compõe a operação com a expressão campo.value.trim();.
            campo.value.trim();

        // Atualiza o texto exibido pelo elemento.
        $("contadorJustificativa").textContent =
            // Compõe a operação com a expressão String(campo.value.length);.
            String(campo.value.length);

        // Define se o controle pode receber interação.
        $("btnConfirmarAcao").disabled =
            // Compõe a operação com a expressão justificativa.length < 10;.
            justificativa.length < 10;

        // Consulta ou atualiza a visibilidade do elemento.
        $("erroModal").hidden =
            // Usa o valor de true na expressão em andamento.
            true;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Prepara o modal com a denúncia selecionada e a ação de manter ou restringir.
    function abrirDecisao(botao) {
        // Define card com o valor ou expressão indicada.
        const card =
            // Compõe a operação com a expressão botao.closest(.
            botao.closest(
                // Fornece o texto literal utilizado nesta operação.
                ".card-denuncia"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Define acao com o valor ou expressão indicada.
        const acao =
            // Compõe a operação com a expressão botao.dataset.acao;.
            botao.dataset.acao;

        // Compõe a operação com a expressão estado.acao = acao;.
        estado.acao = acao;

        // Compõe a operação com a expressão estado.denuncia = {.
        estado.denuncia = {
            // Define a propriedade id com o valor indicado.
            id:
                // Compõe a operação com a expressão botao.dataset.id,.
                botao.dataset.id,

            // Define a propriedade veiculoId com o valor indicado.
            veiculoId:
                // Compõe a operação com a expressão botao.dataset.veiculoId,.
                botao.dataset.veiculoId,

            // Define a propriedade titulo com o valor indicado.
            titulo:
                // Usa o valor de card na expressão em andamento.
                card
                    // Continua a expressão com o método ou propriedade indicado.
                    .querySelector("h3")
                    // Atualiza o texto exibido pelo elemento.
                    ?.textContent ||
                // Fornece o texto literal utilizado nesta operação.
                "Veículo",

            // Define a propriedade motivo com o valor indicado.
            motivo:
                // Usa o valor de card na expressão em andamento.
                card
                    // Continua a expressão com o método ou propriedade indicado.
                    .querySelector(
                        // Fornece o texto literal utilizado nesta operação.
                        ".motivo-box small"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    )
                    // Atualiza o texto exibido pelo elemento.
                    ?.textContent ||
                // Fornece o texto literal utilizado nesta operação.
                "Não informado"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Define restringir com o valor ou expressão indicada.
        const restringir =
            // Compõe a operação com a expressão acao === "restringir";.
            acao === "restringir";

        // Compõe a operação com a expressão $("iconeModalAcao").
        $("iconeModalAcao")
            // Ativa ou desativa a classe CSS conforme a condição indicada.
            .classList.toggle(
                // Fornece o texto literal utilizado nesta operação.
                "restringir",
                // Usa o valor de restringir na expressão em andamento.
                restringir
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Linha 1 do modelo. Compõe o conteúdo dinâmico com $("iconeModalAcao").innerHTML = `.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com <i class="fa-solid ${.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com restringir.
        // Linha 4 do modelo. Compõe o conteúdo dinâmico com ? "fa-ban".
        // Linha 5 do modelo. Compõe o conteúdo dinâmico com : "fa-shield-circle-check".
        // Linha 6 do modelo. Compõe o conteúdo dinâmico com }"></i>.
        // Linha 7 do modelo. Compõe o conteúdo dinâmico com `;.
        $("iconeModalAcao").innerHTML = `
            <i class="fa-solid ${
                restringir
                    ? "fa-ban"
                    : "fa-shield-circle-check"
            }"></i>
        `;

        // Atualiza o texto exibido pelo elemento.
        $("tituloModalAcao").textContent =
            // Usa o valor de restringir na expressão em andamento.
            restringir
                // Seleciona este resultado quando a condição é verdadeira.
                ? "Restringir anúncio"
                // Seleciona o resultado alternativo da condição.
                : "Manter anúncio ativo";

        // Atualiza o texto exibido pelo elemento.
        $("textoModalAcao").textContent =
            // Usa o valor de restringir na expressão em andamento.
            restringir
                // Seleciona este resultado quando a condição é verdadeira.
                ? (
                    // Fornece o texto literal utilizado nesta operação.
                    "O anúncio será ocultado do catálogo " +
                    // Fornece o texto literal utilizado nesta operação.
                    "e deixará de aparecer para os visitantes."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                )
                // Seleciona o resultado alternativo da condição.
                : (
                    // Fornece o texto literal utilizado nesta operação.
                    "A denúncia será encerrada e o anúncio " +
                    // Fornece o texto literal utilizado nesta operação.
                    "continuará disponível."
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

        // Linha 1 do modelo. Compõe o conteúdo dinâmico com $("resumoDecisao").innerHTML = `.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com <div>.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com <dt>Denúncia</dt>.
        // Linha 4 do modelo. Compõe o conteúdo dinâmico com .
        // Linha 5 do modelo. Compõe o conteúdo dinâmico com <dd>.
        // Linha 6 do modelo. Compõe o conteúdo dinâmico com #${escapar(.
        // Linha 7 do modelo. Compõe o conteúdo dinâmico com estado.denuncia.id.
        // Linha 8 do modelo. Compõe o conteúdo dinâmico com )}.
        // Linha 9 do modelo. Compõe o conteúdo dinâmico com </dd>.
        // Linha 10 do modelo. Compõe o conteúdo dinâmico com </div>.
        // Linha 11 do modelo. Compõe o conteúdo dinâmico com .
        // Linha 12 do modelo. Compõe o conteúdo dinâmico com <div>.
        // Linha 13 do modelo. Compõe o conteúdo dinâmico com <dt>Veículo</dt>.
        // Linha 14 do modelo. Compõe o conteúdo dinâmico com .
        // Linha 15 do modelo. Compõe o conteúdo dinâmico com <dd>.
        // Linha 16 do modelo. Compõe o conteúdo dinâmico com ${escapar(.
        // Linha 17 do modelo. Compõe o conteúdo dinâmico com estado.denuncia.titulo.
        // Linha 18 do modelo. Compõe o conteúdo dinâmico com )}.
        // Linha 19 do modelo. Compõe o conteúdo dinâmico com </dd>.
        // Linha 20 do modelo. Compõe o conteúdo dinâmico com </div>.
        // Linha 21 do modelo. Compõe o conteúdo dinâmico com .
        // Linha 22 do modelo. Compõe o conteúdo dinâmico com <div>.
        // Linha 23 do modelo. Compõe o conteúdo dinâmico com <dt>Motivo reportado</dt>.
        // Linha 24 do modelo. Compõe o conteúdo dinâmico com .
        // Linha 25 do modelo. Compõe o conteúdo dinâmico com <dd>.
        // Linha 26 do modelo. Compõe o conteúdo dinâmico com ${escapar(.
        // Linha 27 do modelo. Compõe o conteúdo dinâmico com estado.denuncia.motivo.
        // Linha 28 do modelo. Compõe o conteúdo dinâmico com )}.
        // Linha 29 do modelo. Compõe o conteúdo dinâmico com </dd>.
        // Linha 30 do modelo. Compõe o conteúdo dinâmico com </div>.
        // Linha 31 do modelo. Compõe o conteúdo dinâmico com .
        // Linha 32 do modelo. Compõe o conteúdo dinâmico com <div>.
        // Linha 33 do modelo. Compõe o conteúdo dinâmico com <dt>Decisão</dt>.
        // Linha 34 do modelo. Compõe o conteúdo dinâmico com .
        // Linha 35 do modelo. Compõe o conteúdo dinâmico com <dd>.
        // Linha 36 do modelo. Compõe o conteúdo dinâmico com ${.
        // Linha 37 do modelo. Compõe o conteúdo dinâmico com restringir.
        // Linha 38 do modelo. Compõe o conteúdo dinâmico com ? "Restringir".
        // Linha 39 do modelo. Compõe o conteúdo dinâmico com : "Manter".
        // Linha 40 do modelo. Compõe o conteúdo dinâmico com }.
        // Linha 41 do modelo. Compõe o conteúdo dinâmico com </dd>.
        // Linha 42 do modelo. Compõe o conteúdo dinâmico com </div>.
        // Linha 43 do modelo. Compõe o conteúdo dinâmico com `;.
        $("resumoDecisao").innerHTML = `
            <div>
                <dt>Denúncia</dt>

                <dd>
                    #${escapar(
                        estado.denuncia.id
                    )}
                </dd>
            </div>

            <div>
                <dt>Veículo</dt>

                <dd>
                    ${escapar(
                        estado.denuncia.titulo
                    )}
                </dd>
            </div>

            <div>
                <dt>Motivo reportado</dt>

                <dd>
                    ${escapar(
                        estado.denuncia.motivo
                    )}
                </dd>
            </div>

            <div>
                <dt>Decisão</dt>

                <dd>
                    ${
                        restringir
                            ? "Restringir"
                            : "Manter"
                    }
                </dd>
            </div>
        `;

        // Compõe a operação com a expressão $("justificativaAcao").value =.
        $("justificativaAcao").value =
            // Fornece o texto literal utilizado nesta operação.
            "";

        // Compõe a operação com a expressão $("btnConfirmarAcao").
        $("btnConfirmarAcao")
            // Ativa ou desativa a classe CSS conforme a condição indicada.
            .classList.toggle(
                // Fornece o texto literal utilizado nesta operação.
                "restringir",
                // Usa o valor de restringir na expressão em andamento.
                restringir
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Atualiza o texto exibido pelo elemento.
        $("btnConfirmarAcao").textContent =
            // Usa o valor de restringir na expressão em andamento.
            restringir
                // Seleciona este resultado quando a condição é verdadeira.
                ? "Confirmar restrição"
                // Seleciona o resultado alternativo da condição.
                : "Confirmar manutenção";

        // Executa atualizarConfirmacao para atualizar esta etapa da página.
        atualizarConfirmacao();

        // Compõe a operação com a expressão abrirModal(.
        abrirModal(
            // Compõe a operação com a expressão $("modalAcaoModeracao").
            $("modalAcaoModeracao")
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Agenda a função para depois do intervalo informado em milissegundos.
        setTimeout(
            // Define a função executada nesta operação.
            () => {
                // Compõe a operação com a expressão $("justificativaAcao").
                $("justificativaAcao")
                    // Restaura ou move o foco de teclado para o elemento indicado.
                    .focus();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Usa o valor de 30 na expressão em andamento.
            30
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Valida a justificativa e solicita o registro da decisão de moderação.
    async function confirmarDecisao() {
        // Verifica a condição antes de executar o bloco seguinte.
        if (
            // Compõe a operação com a expressão !estado.denuncia ||.
            !estado.denuncia ||
            // Compõe a operação com a expressão !estado.acao.
            !estado.acao
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define justificativa com o valor ou expressão indicada.
        const justificativa =
            // Compõe a operação com a expressão $("justificativaAcao").
            $("justificativaAcao")
                // Continua a expressão com o método ou propriedade indicado.
                .value
                // Continua a expressão com o método ou propriedade indicado.
                .trim();

        // Verifica a condição antes de executar o bloco seguinte.
        if (
            // Compõe a operação com a expressão justificativa.length < 10.
            justificativa.length < 10
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ) {
            // Atualiza o texto exibido pelo elemento.
            $("erroModal").textContent =
                // Fornece o texto literal utilizado nesta operação.
                "Informe uma justificativa com pelo menos 10 caracteres.";

            // Consulta ou atualiza a visibilidade do elemento.
            $("erroModal").hidden =
                // Usa o valor de false na expressão em andamento.
                false;

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define botao com o valor ou expressão indicada.
        const botao =
            // Compõe a operação com a expressão $("btnConfirmarAcao");.
            $("btnConfirmarAcao");

        // Define se o controle pode receber interação.
        botao.disabled = true;
        // Atualiza o texto exibido pelo elemento.
        botao.textContent =
            // Fornece o texto literal utilizado nesta operação.
            "Registrando…";

        // Inicia a operação cujas falhas serão tratadas no catch.
        try {
            // Aguarda a conclusão da operação assíncrona indicada.
            await requisitar(
                // Linha 1 do modelo. Compõe o conteúdo dinâmico com `${API}/${encodeURIComponent(.
                // Linha 2 do modelo. Compõe o conteúdo dinâmico com estado.denuncia.id.
                // Linha 3 do modelo. Compõe o conteúdo dinâmico com )}/resolver`,.
                `${API}/${encodeURIComponent(
                    estado.denuncia.id
                )}/resolver`,
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                {
                    // Define a propriedade method com o valor indicado.
                    method: "POST",

                    // Define a propriedade headers com o valor indicado.
                    headers: {
                        // Fornece o texto literal utilizado nesta operação.
                        "Content-Type":
                            // Fornece o texto literal utilizado nesta operação.
                            "application/json"
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    },

                    // Converte os dados da decisão em texto JSON para a API.
                    body: JSON.stringify({
                        // Define a propriedade acao com o valor indicado.
                        acao:
                            // Compõe a operação com a expressão estado.acao,.
                            estado.acao,

                        // Usa o valor de justificativa na expressão em andamento.
                        justificativa,

                        // Define a propriedade veiculo_id com o valor indicado.
                        veiculo_id:
                            // Compõe a operação com a expressão estado.denuncia.
                            estado.denuncia
                                // Continua a expressão com o método ou propriedade indicado.
                                .veiculoId ||
                            // Usa o valor de null na expressão em andamento.
                            null,

                        // Define a propriedade origem com o valor indicado.
                        origem:
                            // Fornece o texto literal utilizado nesta operação.
                            "painel_moderacao",

                        // Define a propriedade dados_minimizados com o valor indicado.
                        dados_minimizados:
                            // Usa o valor de true na expressão em andamento.
                            true
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    })
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Compõe a operação com a expressão fecharModal(.
            fecharModal(
                // Compõe a operação com a expressão $("modalAcaoModeracao").
                $("modalAcaoModeracao")
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Verifica a condição antes de executar o bloco seguinte.
            if (
                // Compõe a operação com a expressão estado.acao ===.
                estado.acao ===
                // Fornece o texto literal utilizado nesta operação.
                "restringir"
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            ) {
                // Compõe a operação com a expressão toast(.
                toast(
                    // Fornece o texto literal utilizado nesta operação.
                    "Anúncio restringido e decisão registrada"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Executa o caminho alternativo da condição anterior.
            } else {
                // Compõe a operação com a expressão toast(.
                toast(
                    // Fornece o texto literal utilizado nesta operação.
                    "Denúncia encerrada e anúncio mantido"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }

            // Aguarda a conclusão da operação assíncrona indicada.
            await carregarDenuncias(
                // Compõe a operação com a expressão estado.pagina.
                estado.pagina
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Trata uma falha na operação anterior.
        } catch (erro) {
            // Atualiza o texto exibido pelo elemento.
            $("erroModal").textContent =
                // Compõe a operação com a expressão erro.message ||.
                erro.message ||
                // Fornece o texto literal utilizado nesta operação.
                "Não foi possível registrar a decisão.";

            // Consulta ou atualiza a visibilidade do elemento.
            $("erroModal").hidden =
                // Usa o valor de false na expressão em andamento.
                false;

            // Define se o controle pode receber interação.
            botao.disabled = false;

            // Atualiza o texto exibido pelo elemento.
            botao.textContent =
                // Compõe a operação com a expressão estado.acao ===.
                estado.acao ===
                // Fornece o texto literal utilizado nesta operação.
                "restringir"
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? "Confirmar restrição"
                    // Seleciona o resultado alternativo da condição.
                    : "Confirmar manutenção";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Registra as ações de busca, filtros, paginação, decisões, saída e teclado.
    function configurarEventos() {
        // Inicializa atrasoBusca com o valor ou expressão indicada.
        let atrasoBusca;

        // Registra a função que responderá ao evento indicado.
        $("campoBusca").addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "input",
            // Define a função executada nesta operação.
            (evento) => {
                // Cancela o temporizador indicado.
                clearTimeout(
                    // Usa o valor de atrasoBusca na expressão em andamento.
                    atrasoBusca
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );

                // Agenda a função para depois do intervalo informado em milissegundos.
                atrasoBusca = setTimeout(
                    // Define a função executada nesta operação.
                    () => {
                        // Compõe a operação com a expressão estado.busca =.
                        estado.busca =
                            // Usa o valor de evento na expressão em andamento.
                            evento
                                // Continua a expressão com o método ou propriedade indicado.
                                .target
                                // Continua a expressão com o método ou propriedade indicado.
                                .value
                                // Continua a expressão com o método ou propriedade indicado.
                                .trim();

                        // Compõe a operação com a expressão carregarDenuncias(1);.
                        carregarDenuncias(1);
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    },
                    // Usa o valor de 350 na expressão em andamento.
                    350
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Registra a função que responderá ao evento indicado.
        $("filtroMotivo").addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "change",
            // Define a função executada nesta operação.
            (evento) => {
                // Compõe a operação com a expressão estado.motivo =.
                estado.motivo =
                    // Compõe a operação com a expressão evento.target.value;.
                    evento.target.value;

                // Compõe a operação com a expressão carregarDenuncias(1);.
                carregarDenuncias(1);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Registra a função que responderá ao evento indicado.
        $("filtroOrdem").addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "change",
            // Define a função executada nesta operação.
            (evento) => {
                // Compõe a operação com a expressão estado.ordem =.
                estado.ordem =
                    // Compõe a operação com a expressão evento.target.value;.
                    evento.target.value;

                // Compõe a operação com a expressão carregarDenuncias(1);.
                carregarDenuncias(1);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Compõe a operação com a expressão $("btnLimparFiltros").
        $("btnLimparFiltros")
            // Registra a função que responderá ao evento indicado.
            .addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "click",
                // Define a função executada nesta operação.
                () => {
                    // Compõe a operação com a expressão $("formFiltros").
                    $("formFiltros")
                        // Continua a expressão com o método ou propriedade indicado.
                        .reset();

                    // Compõe a operação com a expressão estado.busca = "";.
                    estado.busca = "";
                    // Compõe a operação com a expressão estado.motivo = "";.
                    estado.motivo = "";
                    // Compõe a operação com a expressão estado.ordem =.
                    estado.ordem =
                        // Fornece o texto literal utilizado nesta operação.
                        "mais_antigas";

                    // Compõe a operação com a expressão carregarDenuncias(1);.
                    carregarDenuncias(1);
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Compõe a operação com a expressão $("btnAtualizar").
        $("btnAtualizar")
            // Registra a função que responderá ao evento indicado.
            .addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "click",
                // Define a função executada nesta operação.
                () => {
                    // Compõe a operação com a expressão carregarDenuncias(.
                    carregarDenuncias(
                        // Compõe a operação com a expressão estado.pagina,.
                        estado.pagina,
                        // Usa o valor de true na expressão em andamento.
                        true
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Compõe a operação com a expressão $("btnTentar").
        $("btnTentar")
            // Registra a função que responderá ao evento indicado.
            .addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "click",
                // Define a função executada nesta operação.
                () => {
                    // Compõe a operação com a expressão carregarDenuncias(.
                    carregarDenuncias(
                        // Compõe a operação com a expressão estado.pagina,.
                        estado.pagina,
                        // Usa o valor de true na expressão em andamento.
                        true
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Compõe a operação com a expressão $("btnPagAnterior").
        $("btnPagAnterior")
            // Registra a função que responderá ao evento indicado.
            .addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "click",
                // Define a função executada nesta operação.
                () => {
                    // Verifica a condição antes de executar o bloco seguinte.
                    if (
                        // Compõe a operação com a expressão estado.pagina > 1.
                        estado.pagina > 1
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ) {
                        // Compõe a operação com a expressão carregarDenuncias(.
                        carregarDenuncias(
                            // Compõe a operação com a expressão estado.pagina - 1.
                            estado.pagina - 1
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Compõe a operação com a expressão $("btnPagProxima").
        $("btnPagProxima")
            // Registra a função que responderá ao evento indicado.
            .addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "click",
                // Define a função executada nesta operação.
                () => {
                    // Verifica a condição antes de executar o bloco seguinte.
                    if (
                        // Compõe a operação com a expressão estado.pagina <.
                        estado.pagina <
                        // Compõe a operação com a expressão estado.totalPaginas.
                        estado.totalPaginas
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ) {
                        // Compõe a operação com a expressão carregarDenuncias(.
                        carregarDenuncias(
                            // Compõe a operação com a expressão estado.pagina + 1.
                            estado.pagina + 1
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Compõe a operação com a expressão $("listaDenuncias").
        $("listaDenuncias")
            // Registra a função que responderá ao evento indicado.
            .addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "click",
                // Define a função executada nesta operação.
                (evento) => {
                    // Define botao com o valor ou expressão indicada.
                    const botao =
                        // Compõe a operação com a expressão evento.target.closest(.
                        evento.target.closest(
                            // Fornece o texto literal utilizado nesta operação.
                            "[data-acao]"
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );

                    // Verifica a condição antes de executar o bloco seguinte.
                    if (botao) {
                        // Compõe a operação com a expressão abrirDecisao(.
                        abrirDecisao(
                            // Usa o valor de botao na expressão em andamento.
                            botao
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Compõe a operação com a expressão $("justificativaAcao").
        $("justificativaAcao")
            // Registra a função que responderá ao evento indicado.
            .addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "input",
                // Usa o valor de atualizarConfirmacao na expressão em andamento.
                atualizarConfirmacao
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Compõe a operação com a expressão $("btnConfirmarAcao").
        $("btnConfirmarAcao")
            // Registra a função que responderá ao evento indicado.
            .addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "click",
                // Usa o valor de confirmarDecisao na expressão em andamento.
                confirmarDecisao
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        [
            // Fornece o texto literal utilizado nesta operação.
            "btnCancelarAcao",
            // Fornece o texto literal utilizado nesta operação.
            "btnFecharModal"
        // Executa a função indicada para cada item da coleção.
        ].forEach((id) => {
            // Registra a função que responderá ao evento indicado.
            $(id).addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "click",
                // Define a função executada nesta operação.
                () => {
                    // Compõe a operação com a expressão fecharModal(.
                    fecharModal(
                        // Compõe a operação com a expressão $("modalAcaoModeracao").
                        $("modalAcaoModeracao")
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Compõe a operação com a expressão $("modalAcaoModeracao").
        $("modalAcaoModeracao")
            // Registra a função que responderá ao evento indicado.
            .addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "mousedown",
                // Define a função executada nesta operação.
                (evento) => {
                    // Verifica a condição antes de executar o bloco seguinte.
                    if (
                        // Compõe a operação com a expressão evento.target ===.
                        evento.target ===
                        // Compõe a operação com a expressão evento.currentTarget.
                        evento.currentTarget
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ) {
                        // Compõe a operação com a expressão fecharModal(.
                        fecharModal(
                            // Compõe a operação com a expressão evento.currentTarget.
                            evento.currentTarget
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Compõe a operação com a expressão $("btnCancelarSair").
        $("btnCancelarSair")
            // Registra a função que responderá ao evento indicado.
            .addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "click",
                // Define a função executada nesta operação.
                () => {
                    // Compõe a operação com a expressão fecharModal(.
                    fecharModal(
                        // Compõe a operação com a expressão $("modalSair").
                        $("modalSair")
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Compõe a operação com a expressão $("btnConfirmarSair").
        $("btnConfirmarSair")
            // Registra a função que responderá ao evento indicado.
            .addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "click",
                // Define a função executada nesta operação.
                () => {
                    // Executa limparSessao para atualizar esta etapa da página.
                    limparSessao();

                    // Abre o destino substituindo a entrada atual no histórico.
                    window.location.replace(
                        // Usa o valor de LOGIN na expressão em andamento.
                        LOGIN
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Compõe a operação com a expressão $("modalSair").
        $("modalSair")
            // Registra a função que responderá ao evento indicado.
            .addEventListener(
                // Fornece o texto literal utilizado nesta operação.
                "mousedown",
                // Define a função executada nesta operação.
                (evento) => {
                    // Verifica a condição antes de executar o bloco seguinte.
                    if (
                        // Compõe a operação com a expressão evento.target ===.
                        evento.target ===
                        // Compõe a operação com a expressão evento.currentTarget.
                        evento.currentTarget
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    ) {
                        // Compõe a operação com a expressão fecharModal(.
                        fecharModal(
                            // Compõe a operação com a expressão evento.currentTarget.
                            evento.currentTarget
                        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                        );
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    }
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

        // Registra a função que responderá ao evento indicado.
        document.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "keydown",
            // Define a função executada nesta operação.
            (evento) => {
                // Verifica a condição antes de executar o bloco seguinte.
                if (
                    // Compõe a operação com a expressão evento.key !==.
                    evento.key !==
                    // Fornece o texto literal utilizado nesta operação.
                    "Escape"
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Encerra esta execução da função sem retornar um valor.
                    return;
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }

                // Verifica a condição antes de executar o bloco seguinte.
                if (
                    // Compõe a operação com a expressão !$("modalAcaoModeracao").
                    !$("modalAcaoModeracao")
                        // Consulta ou atualiza a visibilidade do elemento.
                        .hidden
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Compõe a operação com a expressão fecharModal(.
                    fecharModal(
                        // Compõe a operação com a expressão $("modalAcaoModeracao").
                        $("modalAcaoModeracao")
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Testa a condição alternativa quando a anterior não foi atendida.
                } else if (
                    // Compõe a operação com a expressão !$("modalSair").
                    !$("modalSair")
                        // Consulta ou atualiza a visibilidade do elemento.
                        .hidden
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                ) {
                    // Compõe a operação com a expressão fecharModal(.
                    fecharModal(
                        // Compõe a operação com a expressão $("modalSair").
                        $("modalSair")
                    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                    );
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                }
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );

        // Define topbar com o valor ou expressão indicada.
        const topbar =
            // Compõe a operação com a expressão $("topbar");.
            $("topbar");

        // Registra a função que responderá ao evento indicado.
        window.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "scroll",
            // Define a função executada nesta operação.
            () => {
                // Ativa ou desativa a classe CSS conforme a condição indicada.
                topbar.classList.toggle(
                    // Fornece o texto literal utilizado nesta operação.
                    "rolou",
                    // Compõe a operação com a expressão window.scrollY > 8.
                    window.scrollY > 8
                // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
                );
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            },
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade passive com o valor indicado.
                passive: true
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Confere a conta e prepara o cabeçalho, o tema e a consulta inicial das denúncias.
    function iniciar() {
        // Define usuario com o valor ou expressão indicada.
        const usuario =
            // Executa lerUsuario para atualizar esta etapa da página.
            lerUsuario();

        // Verifica a condição antes de executar o bloco seguinte.
        if (!usuario) {
            // Abre o destino substituindo a entrada atual no histórico.
            window.location.replace(
                // Usa o valor de LOGIN na expressão em andamento.
                LOGIN
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição antes de executar o bloco seguinte.
        if (!ehAdmin(usuario)) {
            // Define destino com o valor ou expressão indicada.
            const destino =
                // Compõe a operação com a expressão normalizar(.
                normalizar(
                    // Compõe a operação com a expressão usuario.tipo.
                    usuario.tipo
                // Compõe a operação com a expressão ) === "empresa".
                ) === "empresa"
                    // Seleciona este resultado quando a condição é verdadeira.
                    ? "/pages/painel-empresa.html"
                    // Seleciona o resultado alternativo da condição.
                    : "/pages/painel-cliente.html";

            // Abre o destino substituindo a entrada atual no histórico.
            window.location.replace(
                // Usa o valor de destino na expressão em andamento.
                destino
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            );

            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão configurarCabecalho(usuario);.
        configurarCabecalho(usuario);
        // Executa configurarTema para atualizar esta etapa da página.
        configurarTema();
        // Executa configurarEventos para atualizar esta etapa da página.
        configurarEventos();
        // Compõe a operação com a expressão carregarDenuncias(1);.
        carregarDenuncias(1);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Verifica a condição antes de executar o bloco seguinte.
    if (
        // Compõe a operação com a expressão document.readyState ===.
        document.readyState ===
        // Fornece o texto literal utilizado nesta operação.
        "loading"
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    ) {
        // Registra a função que responderá ao evento indicado.
        document.addEventListener(
            // Fornece o texto literal utilizado nesta operação.
            "DOMContentLoaded",
            // Usa o valor de iniciar na expressão em andamento.
            iniciar,
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            {
                // Define a propriedade once com o valor indicado.
                once: true
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Executa o caminho alternativo da condição anterior.
    } else {
        // Executa iniciar para atualizar esta etapa da página.
        iniciar();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }
// Fecha e executa imediatamente a função principal deste arquivo.
})();