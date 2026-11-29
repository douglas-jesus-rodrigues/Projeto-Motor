// Registra a função que responderá ao evento indicado.
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. NAVEGAÇÃO SPA (Single Page Application)
    // ==========================================
    // Define linksSpa com o valor ou expressão indicada.
    const linksSpa = document.querySelectorAll(".nav-link[data-target]");
    // Define secoes com o valor ou expressão indicada.
    const secoes = document.querySelectorAll(".page-section");
    // Define menuNavegacao com o valor ou expressão indicada.
    const menuNavegacao = document.getElementById("menuNavegacao");
    // Define btnMobile com o valor ou expressão indicada.
    const btnMobile = document.getElementById("btnMobile");

    // Ativa a seção escolhida, atualiza a navegação e controla a rolagem da página.
    function alternarSecao(targetId, rolarAoTopo = true) {
        // Remove a classe CSS que representa o estado visual anterior.
        secoes.forEach(sec => sec.classList.remove("active"));
        // Define secaoAlvo com o valor ou expressão indicada.
        const secaoAlvo = document.getElementById(`sec-${targetId}`);
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (secaoAlvo) secaoAlvo.classList.add("active");

        // Ativa ou desativa a classe CSS conforme a condição indicada.
        linksSpa.forEach(link => link.classList.toggle("active", link.dataset.target === targetId));

        // Home = uma tela só, sem rolagem (e sem rodapé). Sobre e Contato rolam normalmente.
        // Define ehHome com o valor ou expressão indicada.
        const ehHome = targetId === "home";
        // Ativa ou desativa a classe CSS conforme a condição indicada.
        document.documentElement.classList.toggle("tela-home", ehHome);
        // Ativa ou desativa a classe CSS conforme a condição indicada.
        document.body.classList.toggle("tela-home", ehHome);

        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (rolarAoTopo) window.scrollTo({ top: 0, behavior: "smooth" });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Obtém a seção indicada no fragmento da URL ou usa a página inicial.
    function secaoDaUrl() {
        // Define hash com o valor ou expressão indicada.
        const hash = window.location.hash.replace("#", "") || "home";
        // Retorna o resultado indicado e encerra esta execução da função.
        return document.getElementById(`sec-${hash}`) ? hash : "home";
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Executa a função indicada para cada item da coleção.
    linksSpa.forEach(link => {
        // Registra a função que responderá ao evento indicado.
        link.addEventListener("click", (e) => {
            // Impede a ação padrão do navegador para este evento.
            e.preventDefault();
            // Define targetId com o valor ou expressão indicada.
            const targetId = link.dataset.target;
            // Compõe a operação com a expressão alternarSecao(targetId);.
            alternarSecao(targetId);
            // Consulta ou atualiza o endereço usado na navegação do navegador.
            window.location.hash = targetId;

            // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
            if (menuNavegacao && menuNavegacao.classList.contains("active")) {
                // Remove a classe CSS que representa o estado visual anterior.
                menuNavegacao.classList.remove("active");
                // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
                if (btnMobile) btnMobile.classList.remove("active");
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Registra a função que responderá ao evento indicado.
    window.addEventListener("hashchange", () => alternarSecao(secaoDaUrl()));
    // Compõe a operação com a expressão alternarSecao(secaoDaUrl(), false);.
    alternarSecao(secaoDaUrl(), false);

    // ==========================================
    // UTILITÁRIOS GERAIS
    // ==========================================
    // Define IMAGEM_SEM_FOTO com o valor ou expressão indicada.
    const IMAGEM_SEM_FOTO = "/imagens/sem-foto.jpg";

    // Converte caracteres especiais em entidades antes de inserir valores no HTML.
    function escapeHTML(str) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return String(str ?? "").replace(/[&<>'"]/g,
            // Define a função utilizada nesta operação.
            tag => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[tag] || tag)
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // minúsculas e sem acentos (para busca tolerante: "tesla" acha "Tésla")
    // Remove acentos e diferenças entre maiúsculas e minúsculas para comparar textos.
    function normalizarTexto(str) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return String(str ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Converte o preço para reais ou mostra Consulte quando o valor é inválido.
    function formatarPreco(valor) {
        // Define n com o valor ou expressão indicada.
        const n = Number(valor);
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!isFinite(n)) return "Consulte";
        // Retorna o resultado indicado e encerra esta execução da função.
        return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Formata a quilometragem com separadores brasileiros e a unidade km.
    function formatarKm(km) {
        // Define n com o valor ou expressão indicada.
        const n = Number(km);
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!isFinite(n)) return "";
        // Retorna o resultado indicado e encerra esta execução da função.
        return n === 0 ? "0 km" : `${n.toLocaleString("pt-BR")} km`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Normaliza os caminhos de fotos e descarta valores vazios ou inválidos.
    function normalizarUrlFoto(valor) {
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (typeof valor !== "string") return null;

        // Inicializa src com o valor ou expressão indicada.
        let src = valor.trim();
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!src) return null;

        // Define invalidos com o valor ou expressão indicada.
        const invalidos = ["null", "undefined", "false", "0", "nan"];
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (invalidos.includes(src.toLowerCase())) return null;

        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (/^(data:image\/|blob:)/i.test(src)) return src;
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (/^(https?:)?\/\//i.test(src)) return src;

        // Substitui os trechos de texto correspondentes ao padrão informado.
        src = src.replace(/\\/g, "/").replace(/^\.\//, "");

        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (src.startsWith("/uploads/")) return src;
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (src.startsWith("uploads/")) return `/${src}`;
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (src.startsWith("/")) return src;

        // Retorna o resultado indicado e encerra esta execução da função.
        return `/uploads/${encodeURIComponent(src)}`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Monta o endereço de detalhes com o identificador codificado na URL.
    function urlDetalhes(id) {
        // Retorna o resultado indicado e encerra esta execução da função.
        return `/pages/detalhes-veiculo.html?id=${encodeURIComponent(id)}`;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Ativa a animação de saída e agenda a navegação para o destino.
    function irParaComTransicao(destino) {
        // Adiciona a classe CSS para ativar o estado visual indicado.
        document.body.classList.add("page-exit");
        // Agenda a execução da função após o intervalo indicado em milissegundos.
        setTimeout(() => {
            // Consulta ou atualiza o endereço usado na navegação do navegador.
            window.location.href = destino;
        // Compõe a operação com a expressão }, 300);.
        }, 300);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ==========================================
    // UTILITÁRIOS DE USUÁRIO (foto, nome da empresa, avatar)
    // ==========================================
    // Procura uma foto utilizável nos campos conhecidos do usuário.
    function obterFotoUsuario(usuario) {
        // Define candidatas com o valor ou expressão indicada.
        const candidatas = [usuario.fotoUrl, usuario.foto_perfil];
        // Percorre os itens ou índices indicados nesta repetição.
        for (const c of candidatas) {
            // Define url com o valor ou expressão indicada.
            const url = normalizarUrlFoto(c);
            // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
            if (url) return url;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
        // Retorna o resultado indicado e encerra esta execução da função.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Procura o nome empresarial nas estruturas de usuário aceitas.
    function obterNomeEmpresa(usuario) {
        // Define candidatas com o valor ou expressão indicada.
        const candidatas = [
            // Compõe a operação com a expressão usuario.empresa?.nome_empresa,.
            usuario.empresa?.nome_empresa,
            // Compõe a operação com a expressão usuario.empresa?.nomeEmpresa,.
            usuario.empresa?.nomeEmpresa,
            // Compõe a operação com a expressão usuario.nome_empresa,.
            usuario.nome_empresa,
            // Compõe a operação com a expressão usuario.nomeEmpresa,.
            usuario.nomeEmpresa,
            // Compõe a operação com a expressão typeof usuario.empresa === "string" ? usuario.empresa : null.
            typeof usuario.empresa === "string" ? usuario.empresa : null
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        ];
        // Percorre os itens ou índices indicados nesta repetição.
        for (const c of candidatas) {
            // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
            if (typeof c === "string" && c.trim()) return c.trim();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
        // Retorna o resultado indicado e encerra esta execução da função.
        return null;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Configura a foto do perfil e a inicial usada quando a foto está ausente ou falha.
    function aplicarAvatar(avatarImagem, avatarLetra, fotoUrl, nomeExibicao) {
        // Define mostrarLetra com o valor ou expressão indicada.
        const mostrarLetra = () => {
            // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
            if (avatarImagem) {
                // Compõe a operação com a expressão avatarImagem.style.display = "none";.
                avatarImagem.style.display = "none";
                // Remove o atributo indicado do elemento.
                avatarImagem.removeAttribute("src");
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
            // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
            if (avatarLetra) {
                // Atualiza o texto exibido pelo elemento.
                avatarLetra.textContent = (nomeExibicao || "?").charAt(0).toUpperCase();
                // Compõe a operação com a expressão avatarLetra.style.display = "flex";.
                avatarLetra.style.display = "flex";
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!avatarImagem || !fotoUrl) {
            // Compõe a operação com a expressão mostrarLetra();.
            mostrarLetra();
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Configura o tratamento de falha no carregamento da imagem.
        avatarImagem.onerror = () => {
            // Registra no console a mensagem e os detalhes indicados.
            console.warn("Avatar não carregou (possível 404):", fotoUrl);
            // Configura o tratamento de falha no carregamento da imagem.
            avatarImagem.onerror = null;
            // Compõe a operação com a expressão mostrarLetra();.
            mostrarLetra();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };
        // Configura a ação executada quando a imagem termina de carregar.
        avatarImagem.onload = () => {
            // Compõe a operação com a expressão avatarImagem.style.display = "block";.
            avatarImagem.style.display = "block";
            // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
            if (avatarLetra) avatarLetra.style.display = "none";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Define o endereço da imagem exibida.
        avatarImagem.src = fotoUrl;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ==========================================
    // 2. SESSÃO E PERFIL (nome/foto levam ao painel)
    // ==========================================
    // Define CHAVES_SESSAO com o valor ou expressão indicada.
    const CHAVES_SESSAO = ["usuario", "usuario_logado"];
    // Define CLASSES_PERFIL com o valor ou expressão indicada.
    const CLASSES_PERFIL = ["usuario-cliente", "usuario-empresa", "usuario-admin", "usuario-deslogado"];

    // Lê os dados da conta no armazenamento local ou de sessão e interpreta o JSON.
    function lerUsuarioLogado() {
        // Define bruto com o valor ou expressão indicada.
        const bruto =
            // Lê o valor salvo na chave indicada do armazenamento.
            localStorage.getItem("usuario") ||
            // Lê o valor salvo na chave indicada do armazenamento.
            localStorage.getItem("usuario_logado") ||
            // Lê o valor salvo na chave indicada do armazenamento.
            sessionStorage.getItem("usuario") ||
            // Lê o valor salvo na chave indicada do armazenamento.
            sessionStorage.getItem("usuario_logado");

        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!bruto || bruto === "undefined" || bruto === "null") return null;

        // Inicia o trecho cujas falhas serão tratadas no catch.
        try {
            // Define obj com o valor ou expressão indicada.
            const obj = JSON.parse(bruto);
            // Retorna o resultado indicado e encerra esta execução da função.
            return obj && typeof obj === "object" ? obj : null;
        // Trata uma falha na operação anterior com a alternativa indicada.
        } catch (e) {
            // Executa a função indicada para cada item da coleção.
            CHAVES_SESSAO.forEach(k => localStorage.removeItem(k));
            // Retorna o resultado indicado e encerra esta execução da função.
            return null;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Atualiza o cabeçalho, o avatar e o destino do painel conforme a conta encontrada.
    function iniciarSessao() {
        // Define acoesDeslogado com o valor ou expressão indicada.
        const acoesDeslogado = document.getElementById("acoesDeslogado");
        // Define perfilUsuario com o valor ou expressão indicada.
        const perfilUsuario = document.getElementById("perfilUsuario");
        // Define irPainel com o valor ou expressão indicada.
        const irPainel = document.getElementById("irPainel");
        // Define nomeUsuario com o valor ou expressão indicada.
        const nomeUsuario = document.getElementById("nomeUsuario");
        // Define avatarLetra com o valor ou expressão indicada.
        const avatarLetra = document.getElementById("avatarLetra");
        // Define avatarImagem com o valor ou expressão indicada.
        const avatarImagem = document.getElementById("avatarImagem");

        // Remove a classe CSS que representa o estado visual anterior.
        document.body.classList.remove(...CLASSES_PERFIL);

        // Define usuario com o valor ou expressão indicada.
        const usuario = lerUsuarioLogado();

        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!usuario) {
            // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
            if (acoesDeslogado) acoesDeslogado.style.display = "flex";
            // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
            if (perfilUsuario) perfilUsuario.style.display = "none";
            // Adiciona a classe CSS para ativar o estado visual indicado.
            document.body.classList.add("usuario-deslogado");
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (acoesDeslogado) acoesDeslogado.style.display = "none";
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (perfilUsuario) perfilUsuario.style.display = "block";

        // Painel (perfil) conforme o tipo de conta
        // Inicializa rotaPainel com o valor ou expressão indicada.
        let rotaPainel = "/pages/painel-cliente.html";
        // Inicializa tipoPerfilClass com o valor ou expressão indicada.
        let tipoPerfilClass = "usuario-cliente";

        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (usuario.tipo === "empresa") {
            // Compõe a operação com a expressão rotaPainel = "/pages/painel-empresa.html";.
            rotaPainel = "/pages/painel-empresa.html";
            // Compõe a operação com a expressão tipoPerfilClass = "usuario-empresa";.
            tipoPerfilClass = "usuario-empresa";
        // Testa uma condição alternativa quando a anterior não é atendida.
        } else if (["admin", "super_admin"].includes(usuario.tipo) || usuario.cargo === "admin") {
            // Compõe a operação com a expressão rotaPainel = "/pages/painel-admin.html";.
            rotaPainel = "/pages/painel-admin.html";
            // Compõe a operação com a expressão tipoPerfilClass = "usuario-admin";.
            tipoPerfilClass = "usuario-admin";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Adiciona a classe CSS para ativar o estado visual indicado.
        document.body.classList.add(tipoPerfilClass);
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (irPainel) irPainel.href = rotaPainel;

        // Conta empresa: sempre o nome da empresa (nunca o nome pessoal do dono)
        // Inicializa nomeExibicao com o valor ou expressão indicada.
        let nomeExibicao = "Minha Conta";
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (usuario.tipo === "empresa") {
            // Compõe a operação com a expressão nomeExibicao = obterNomeEmpresa(usuario) || "Minha Empresa";.
            nomeExibicao = obterNomeEmpresa(usuario) || "Minha Empresa";
        // Testa uma condição alternativa quando a anterior não é atendida.
        } else if (usuario.nome) {
            // Compõe a operação com a expressão nomeExibicao = String(usuario.nome).split(" ")[0];.
            nomeExibicao = String(usuario.nome).split(" ")[0];
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (nomeUsuario) nomeUsuario.textContent = nomeExibicao;
        // Compõe a operação com a expressão aplicarAvatar(avatarImagem, avatarLetra, obterFotoUsuario(usuario), nomeExibicao);.
        aplicarAvatar(avatarImagem, avatarLetra, obterFotoUsuario(usuario), nomeExibicao);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Atualiza a apresentação da conta no cabeçalho.
    iniciarSessao();

    // Registra a função que responderá ao evento indicado.
    window.addEventListener("storage", (e) => {
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (e.key === null || CHAVES_SESSAO.includes(e.key)) iniciarSessao();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Correção do botão "voltar" (BFCACHE)
    // Registra a função que responderá ao evento indicado.
    window.addEventListener("pageshow", (event) => {
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (event.persisted) {
            // Remove a classe CSS que representa o estado visual anterior.
            document.body.classList.remove("page-exit");
            // Atualiza a apresentação da conta no cabeçalho.
            iniciarSessao();
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // ==========================================
    // 3. VEÍCULOS DO BANCO DE DADOS (carrossel + busca + marcas)
    // ==========================================
    // Inicializa veiculos com o valor ou expressão indicada.
    let veiculos = [];
    // Inicializa veiculosCarregados com o valor ou expressão indicada.
    let veiculosCarregados = false;

    // Define btnBuscarRapido com o valor ou expressão indicada.
    const btnBuscarRapido = document.getElementById("btnBuscarRapido");
    // Define inputBuscaRapida com o valor ou expressão indicada.
    const inputBuscaRapida = document.getElementById("inputBuscaRapida");
    // Define sugestoesBusca com o valor ou expressão indicada.
    const sugestoesBusca = document.getElementById("sugestoesBusca");
    // Define track com o valor ou expressão indicada.
    const track = document.getElementById("carsTrack");

    // Converte os dados da API para a estrutura usada pelo carrossel e pela busca.
    function normalizarVeiculo(v) {
        // Define marca com o valor ou expressão indicada.
        const marca = String(v.marca_nome || v.marca || "").trim();
        // Define modelo com o valor ou expressão indicada.
        const modelo = String(v.modelo_nome || v.modelo || "").trim();
        // Define fotoReal com o valor ou expressão indicada.
        const fotoReal = normalizarUrlFoto(v.imagem);

        // Retorna o resultado indicado e encerra esta execução da função.
        return {
            // Define a propriedade id com o valor indicado.
            id: v.id,
            // Usa o valor de marca na expressão em andamento.
            marca,
            // Usa o valor de modelo na expressão em andamento.
            modelo,
            // Remove os espaços no início e no final do texto.
            nome: `${marca} ${modelo}`.trim(),
            // Remove os espaços no início e no final do texto.
            versao: v.versao ? String(v.versao).trim() : "",
            // Define a propriedade imagem com o valor indicado.
            imagem: fotoReal || IMAGEM_SEM_FOTO,
            // Define a propriedade temFoto com o valor indicado.
            temFoto: !!fotoReal,
            // Define a propriedade preco com o valor indicado.
            preco: Number(v.preco),
            // Define a propriedade ano com o valor indicado.
            ano: v.ano_modelo || v.ano_fabricacao || "",
            // Define a propriedade km com o valor indicado.
            km: v.quilometragem,
            // Define a propriedade carroceria com o valor indicado.
            carroceria: v.carroceria ? String(v.carroceria) : "",
            // Define a propriedade cor com o valor indicado.
            cor: v.cor ? String(v.cor) : "",
            // Define a propriedade criado com o valor indicado.
            criado: v.criado_em ? (Date.parse(v.criado_em) || 0) : 0,
            // Define a propriedade combustivelId com o valor indicado.
            combustivelId: v.tipo_combustivel_id ?? null,
            // Remove os espaços no início e no final do texto.
            combustivelNome: String(v.combustivel_nome || v.combustivel || "").trim()
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ---------- Combustível (ícone na foto do carro) ----------
    // Regra dos ícones na foto do carro:
    //   folha = combustível líquido (gasolina, etanol, flex, diesel)
    //   raio  = energia elétrica
    //   híbrido = os dois ícones juntos
    // Define ICONES com o valor ou expressão indicada.
    const ICONES = {
        // Define a propriedade raio com o valor indicado.
        raio:  { classe: "fa-bolt" },
        // Define a propriedade folha com o valor indicado.
        folha: { classe: "fa-leaf" }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };

    // Define COMBUSTIVEIS com o valor ou expressão indicada.
    const COMBUSTIVEIS = {
        // Define a propriedade gasolina com o valor indicado.
        gasolina: { rotulo: "Gasolina", grupo: "liquido",  icones: ["folha"],         descricao: "Combustível derivado do petróleo, o mais comum em veículos leves." },
        // Define a propriedade etanol com o valor indicado.
        etanol:   { rotulo: "Etanol",   grupo: "liquido",  icones: ["folha"],         descricao: "Biocombustível renovável, produzido a partir da cana-de-açúcar." },
        // Define a propriedade flex com o valor indicado.
        flex:     { rotulo: "Flex",     grupo: "liquido",  icones: ["folha"],         descricao: "Funciona com gasolina, etanol ou qualquer mistura dos dois." },
        // Define a propriedade diesel com o valor indicado.
        diesel:   { rotulo: "Diesel",   grupo: "liquido",  icones: ["folha"],         descricao: "Combustível mais denso, comum em veículos comerciais e de grande porte." },
        // Define a propriedade eletrico com o valor indicado.
        eletrico: { rotulo: "Elétrico", grupo: "eletrico", icones: ["raio"],          descricao: "Funciona só com energia elétrica de baterias, sem emissões diretas." },
        // Define a propriedade hibrido com o valor indicado.
        hibrido:  { rotulo: "Híbrido",  grupo: "hibrido",  icones: ["raio", "folha"], descricao: "Combina motor a combustão e motor elétrico para gastar menos." }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    };

    // Nomes por id (iguais aos do banco). /api/combustiveis atualiza esta lista se estiver disponível.
    // Define nomesCombustivel com o valor ou expressão indicada.
    const nomesCombustivel = { 1: "Gasolina", 2: "Etanol", 3: "Flex", 4: "Diesel", 5: "Elétrico", 6: "Híbrido" };

    // Consulta os nomes dos combustíveis e mantém os valores padrão se a consulta falhar.
    async function carregarCombustiveis() {
        // Inicia o trecho cujas falhas serão tratadas no catch.
        try {
            // Define r com o valor ou expressão indicada.
            const r = await fetch("/api/combustiveis");
            // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
            if (!r.ok) return;
            // Define lista com o valor ou expressão indicada.
            const lista = await r.json();
            // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
            if (Array.isArray(lista)) {
                // Executa a função indicada para cada item da coleção.
                lista.forEach(c => { if (c && c.id != null && c.nome) nomesCombustivel[c.id] = String(c.nome); });
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Trata uma falha na operação anterior com a alternativa indicada.
        } catch (e) { /* usa os nomes padrão acima */ }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Descobre o tipo pelo nome do combustível (ex.: "Elétrico", "Gasolina/Etanol", "Híbrido")
    // Identifica o combustível e obtém os ícones e a descrição do selo.
    function infoCombustivel(v) {
        // Define nome com o valor ou expressão indicada.
        const nome = normalizarTexto(v.combustivelNome || nomesCombustivel[v.combustivelId] || "");
        // Inicializa chave com o valor ou expressão indicada.
        let chave = null;

        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (nome.includes("hibrid")) chave = "hibrido";            // híbrido antes dos demais (pode citar gasolina/elétrico)
        // Testa uma condição alternativa quando a anterior não é atendida.
        else if (nome.includes("eletric")) chave = "eletrico";
        // Testa uma condição alternativa quando a anterior não é atendida.
        else if (nome.includes("flex") || (nome.includes("gasolina") && (nome.includes("etanol") || nome.includes("alcool")))) chave = "flex";
        // Testa uma condição alternativa quando a anterior não é atendida.
        else if (nome.includes("gasolina")) chave = "gasolina";
        // Testa uma condição alternativa quando a anterior não é atendida.
        else if (nome.includes("etanol") || nome.includes("alcool")) chave = "etanol";
        // Testa uma condição alternativa quando a anterior não é atendida.
        else if (nome.includes("diesel")) chave = "diesel";

        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!chave) return null;                                   // GNV e desconhecidos: sem selo
        // Define c com o valor ou expressão indicada.
        const c = COMBUSTIVEIS[chave];
        // Retorna o resultado indicado e encerra esta execução da função.
        return { grupo: c.grupo, icones: c.icones, titulo: `${c.rotulo}: ${c.descricao}` };
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Busca os veículos e os combustíveis e atualiza as áreas da página inicial.
    async function carregarVeiculos() {
        // Compõe a operação com a expressão renderizarEsqueletoCarrossel();.
        renderizarEsqueletoCarrossel();

        // Inicia o trecho cujas falhas serão tratadas no catch.
        try {
            // Inicia a consulta HTTP ao endereço indicado.
            const [resposta] = await Promise.all([fetch("/api/veiculos"), carregarCombustiveis()]);
            // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
            if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
            // Define dados com o valor ou expressão indicada.
            const dados = await resposta.json();

            // Define lista com o valor ou expressão indicada.
            const lista = Array.isArray(dados.veiculos) ? dados.veiculos : (Array.isArray(dados) ? dados : []);

            // Compõe a operação com a expressão veiculos = lista.
            veiculos = lista
                // Mantém somente os itens que atendem à condição indicada.
                .filter(v => v && v.id != null)
                // se a API informar o status do anúncio, mostra só os ativos (id 1)
                // Mantém somente os itens que atendem à condição indicada.
                .filter(v => v.status_anuncio_id == null || Number(v.status_anuncio_id) === 1)
                // Transforma os itens usando a função indicada.
                .map(normalizarVeiculo)
                // Mantém somente os itens que atendem à condição indicada.
                .filter(v => v.nome);
        // Trata uma falha na operação anterior com a alternativa indicada.
        } catch (erro) {
            // Registra no console a mensagem e os detalhes indicados.
            console.log("Não foi possível carregar os veículos:", erro.message);
            // Compõe a operação com a expressão veiculos = [];.
            veiculos = [];
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão veiculosCarregados = true;.
        veiculosCarregados = true;
        // Reconstrói os cartões do carrossel.
        renderizarCarrossel();
        // Atualiza os atalhos das marcas populares.
        renderizarMarcasRapidas();
        // Atualiza a quantidade exibida no destaque da página.
        atualizarBadgeHero();

        // se o usuário já estava digitando, atualiza as sugestões
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (inputBuscaRapida && document.activeElement === inputBuscaRapida) atualizarSugestoes();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ---------- Badge do hero ----------
    // Atualiza o aviso de quantidade de veículos disponíveis.
    function atualizarBadgeHero() {
        // Define badge com o valor ou expressão indicada.
        const badge = document.getElementById("heroBadge");
        // Define texto com o valor ou expressão indicada.
        const texto = document.getElementById("heroBadgeTexto");
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!badge || !texto || veiculos.length === 0) return;

        // Atualiza o texto exibido pelo elemento.
        texto.textContent = veiculos.length === 1
            // Seleciona este resultado quando a condição é verdadeira.
            ? "1 veículo disponível agora"
            // Seleciona o resultado alternativo da condição.
            : `${veiculos.length} veículos disponíveis agora`;
        // Atualiza a visibilidade do elemento conforme o estado atual.
        badge.hidden = false;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ---------- Marcas populares ----------
    // Conta as marcas e exibe atalhos para as cinco mais frequentes.
    function renderizarMarcasRapidas() {
        // Define box com o valor ou expressão indicada.
        const box = document.getElementById("marcasRapidas");
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!box || veiculos.length === 0) return;

        // Define contagem com o valor ou expressão indicada.
        const contagem = new Map();
        // Executa a função indicada para cada item da coleção.
        veiculos.forEach(v => {
            // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
            if (v.marca) contagem.set(v.marca, (contagem.get(v.marca) || 0) + 1);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Define top com o valor ou expressão indicada.
        const top = [...contagem.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([m]) => m);
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (top.length === 0) return;

        // Define a marcação HTML exibida dentro do elemento.
        box.innerHTML = `<span>Populares:</span>` + top.map(m =>
            // Compõe a operação com a expressão `<a class="chip-marca" href="/pages/catalogo.html?busca=${encodeURIComponent(m)}">${escapeHTML(m)}</a>`.
            `<a class="chip-marca" href="/pages/catalogo.html?busca=${encodeURIComponent(m)}">${escapeHTML(m)}</a>`
        // Compõe a operação com a expressão ).join("");.
        ).join("");
        // Atualiza a visibilidade do elemento conforme o estado atual.
        box.hidden = false;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ---------- Carrossel de destaques ----------
    // Exibe cartões provisórios enquanto o carrossel está carregando.
    function renderizarEsqueletoCarrossel() {
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!track) return;
        // Compõe a operação com a expressão track.className = "cars-track carregando";.
        track.className = "cars-track carregando";
        // Linha 1 do modelo. Compõe o conteúdo dinâmico com track.innerHTML = Array.from({ length: 6 }, () => `.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com <div class="car-card skeleton" aria-hidden="true">.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com <div class="car-imagem"></div>.
        // Linha 4 do modelo. Compõe o conteúdo dinâmico com <div class="car-info">.
        // Linha 5 do modelo. Compõe o conteúdo dinâmico com <div class="linha"></div>.
        // Linha 6 do modelo. Compõe o conteúdo dinâmico com <div class="linha curta"></div>.
        // Linha 7 do modelo. Compõe o conteúdo dinâmico com </div>.
        // Linha 8 do modelo. Compõe o conteúdo dinâmico com </div>.
        // Linha 9 do modelo. Compõe o conteúdo dinâmico com `).join("");.
        track.innerHTML = Array.from({ length: 6 }, () => `
            <div class="car-card skeleton" aria-hidden="true">
                <div class="car-imagem"></div>
                <div class="car-info">
                    <div class="linha"></div>
                    <div class="linha curta"></div>
                </div>
            </div>
        `).join("");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Monta o HTML de um cartão de veículo com foto, preço e combustível.
    function cardCarroHTML(v) {
        // Define km com o valor ou expressão indicada.
        const km = formatarKm(v.km);
        // Define comb com o valor ou expressão indicada.
        const comb = infoCombustivel(v);

        // Linha 1 do modelo. Compõe o conteúdo dinâmico com return `.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com <a href="${urlDetalhes(v.id)}" class="car-card" title="Ver detalhes de ${escapeHTML(v.nome)}">.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com <div class="car-imagem">.
        // Linha 4 do modelo. Compõe o conteúdo dinâmico com ${v.ano ? `<span class="car-tag">${escapeHTML(v.ano)}</span>` : ""}.
        // Linha 5 do modelo. Compõe o conteúdo dinâmico com ${comb ? `<span class="car-comb car-comb--${comb.grupo}" role="img" title="${escapeHTML(comb.titulo)}" aria-label="${escapeHTML(comb.titulo)}">${comb.icones.map(i => `<i class="fa-solid ${ICONES[i].classe} ic-${i}" aria-hidden="true"></i>`).join("")}</span>` : ""}.
        // Linha 6 do modelo. Compõe o conteúdo dinâmico com <img src="${escapeHTML(v.imagem)}" alt="${escapeHTML(v.nome)}" loading="lazy".
        // Linha 7 do modelo. Compõe o conteúdo dinâmico com onerror="this.onerror=null;this.src='${IMAGEM_SEM_FOTO}'">.
        // Linha 8 do modelo. Compõe o conteúdo dinâmico com </div>.
        // Linha 9 do modelo. Compõe o conteúdo dinâmico com <div class="car-info">.
        // Linha 10 do modelo. Compõe o conteúdo dinâmico com <h3 class="car-nome">${escapeHTML(v.nome)}</h3>.
        // Linha 11 do modelo. Compõe o conteúdo dinâmico com <p class="car-versao">${escapeHTML(v.versao)}</p>.
        // Linha 12 do modelo. Compõe o conteúdo dinâmico com <div class="car-rodape">.
        // Linha 13 do modelo. Compõe o conteúdo dinâmico com <div>.
        // Linha 14 do modelo. Compõe o conteúdo dinâmico com <div class="car-preco">${escapeHTML(formatarPreco(v.preco))}</div>.
        // Linha 15 do modelo. Compõe o conteúdo dinâmico com ${km ? `<div class="car-km">${escapeHTML(km)}</div>` : ""}.
        // Linha 16 do modelo. Compõe o conteúdo dinâmico com </div>.
        // Linha 17 do modelo. Compõe o conteúdo dinâmico com <span class="car-ver"><i class="fa-solid fa-arrow-right"></i></span>.
        // Linha 18 do modelo. Compõe o conteúdo dinâmico com </div>.
        // Linha 19 do modelo. Compõe o conteúdo dinâmico com </div>.
        // Linha 20 do modelo. Compõe o conteúdo dinâmico com </a>.
        // Linha 21 do modelo. Compõe o conteúdo dinâmico com `;.
        return `
            <a href="${urlDetalhes(v.id)}" class="car-card" title="Ver detalhes de ${escapeHTML(v.nome)}">
                <div class="car-imagem">
                    ${v.ano ? `<span class="car-tag">${escapeHTML(v.ano)}</span>` : ""}
                    ${comb ? `<span class="car-comb car-comb--${comb.grupo}" role="img" title="${escapeHTML(comb.titulo)}" aria-label="${escapeHTML(comb.titulo)}">${comb.icones.map(i => `<i class="fa-solid ${ICONES[i].classe} ic-${i}" aria-hidden="true"></i>`).join("")}</span>` : ""}
                    <img src="${escapeHTML(v.imagem)}" alt="${escapeHTML(v.nome)}" loading="lazy"
                         onerror="this.onerror=null;this.src='${IMAGEM_SEM_FOTO}'">
                </div>
                <div class="car-info">
                    <h3 class="car-nome">${escapeHTML(v.nome)}</h3>
                    <p class="car-versao">${escapeHTML(v.versao)}</p>
                    <div class="car-rodape">
                        <div>
                            <div class="car-preco">${escapeHTML(formatarPreco(v.preco))}</div>
                            ${km ? `<div class="car-km">${escapeHTML(km)}</div>` : ""}
                        </div>
                        <span class="car-ver"><i class="fa-solid fa-arrow-right"></i></span>
                    </div>
                </div>
            </a>
        `;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Seleciona os destaques e duplica os cartões para a animação contínua.
    function renderizarCarrossel() {
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!track) return;

        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (veiculos.length === 0) {
            // Compõe a operação com a expressão track.className = "cars-track parado";.
            track.className = "cars-track parado";
            // Define a marcação HTML exibida dentro do elemento.
            track.innerHTML = `<p class="carrossel-vazio">Nenhum veículo anunciado no momento. Volte em breve!</p>`;
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Destaques = anúncios mais recentes (com foto primeiro)
        // Define destaques com o valor ou expressão indicada.
        const destaques = [...veiculos]
            // Ordena os itens usando os critérios de comparação indicados.
            .sort((a, b) =>
                // Compõe a operação com a expressão (Number(b.temFoto) - Number(a.temFoto)) ||.
                (Number(b.temFoto) - Number(a.temFoto)) ||
                // Compõe a operação com a expressão (b.criado - a.criado) ||.
                (b.criado - a.criado) ||
                // Compõe a operação com a expressão (Number(b.id) - Number(a.id))).
                (Number(b.id) - Number(a.id)))
            // Seleciona o intervalo de itens indicado.
            .slice(0, 10);

        // Garante largura suficiente para o loop ficar contínuo em telas grandes
        // Define minimo com o valor ou expressão indicada.
        const minimo = Math.max(6, Math.ceil(window.innerWidth / 200) + 1);
        // Inicializa base com o valor ou expressão indicada.
        let base = destaques;
        // Repete a ação enquanto a condição indicada for verdadeira.
        while (base.length < minimo) base = base.concat(destaques);

        // Define html com o valor ou expressão indicada.
        const html = base.map(cardCarroHTML).join("");

        // Lista duplicada para o loop infinito (a animação anda -50%)
        // Compõe a operação com a expressão track.className = "cars-track";.
        track.className = "cars-track";
        // Define a marcação HTML exibida dentro do elemento.
        track.innerHTML = html + html;
        // Compõe a operação com a expressão track.style.setProperty("--duracao", `${base.length * 5}s`);.
        track.style.setProperty("--duracao", `${base.length * 5}s`);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // ==========================================
    // 4. BUSCA RÁPIDA (sugestões do banco -> detalhes do veículo)
    // ==========================================
    // Inicializa itemAtivo com o valor ou expressão indicada.
    let itemAtivo = -1;

    // Abre o catálogo com o termo digitado na busca rápida.
    function executarBusca() {
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!inputBuscaRapida) return;
        // Define termo com o valor ou expressão indicada.
        const termo = inputBuscaRapida.value.trim();
        // Compõe a operação com a expressão irParaComTransicao(.
        irParaComTransicao(
            // Compõe a operação com a expressão termo ? `/pages/catalogo.html?busca=${encodeURIComponent(termo)}` : "/pages/catalogo.html".
            termo ? `/pages/catalogo.html?busca=${encodeURIComponent(termo)}` : "/pages/catalogo.html"
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        );
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Marca os trechos digitados dentro do texto (ignorando acentos)
    // Marca as partes do texto que correspondem aos termos de busca.
    function destacarTexto(texto, termos) {
        // Define original com o valor ou expressão indicada.
        const original = String(texto ?? "");
        // Define norm com o valor ou expressão indicada.
        const norm = normalizarTexto(original);
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!termos.length || norm.length !== original.length) return escapeHTML(original);

        // Define marcados com o valor ou expressão indicada.
        const marcados = new Array(original.length).fill(false);
        // Executa a função indicada para cada item da coleção.
        termos.forEach(t => {
            // Inicializa i com o valor ou expressão indicada.
            let i = norm.indexOf(t);
            // Repete a ação enquanto a condição indicada for verdadeira.
            while (i !== -1) {
                // Percorre os itens ou índices indicados nesta repetição.
                for (let k = i; k < i + t.length; k++) marcados[k] = true;
                // Compõe a operação com a expressão i = norm.indexOf(t, i + t.length);.
                i = norm.indexOf(t, i + t.length);
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        });

        // Inicializa html com o valor ou expressão indicada.
        let html = "";
        // Inicializa buffer com o valor ou expressão indicada.
        let buffer = "";
        // Inicializa aberto com o valor ou expressão indicada.
        let aberto = false;
        // Define fechar com o valor ou expressão indicada.
        const fechar = () => {
            // Compõe a operação com a expressão html += aberto ? `<mark>${escapeHTML(buffer)}</mark>` : escapeHTML(buffer);.
            html += aberto ? `<mark>${escapeHTML(buffer)}</mark>` : escapeHTML(buffer);
            // Compõe a operação com a expressão buffer = "";.
            buffer = "";
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        };

        // Percorre os itens ou índices indicados nesta repetição.
        for (let i = 0; i < original.length; i++) {
            // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
            if (marcados[i] !== aberto) {
                // Compõe a operação com a expressão fechar();.
                fechar();
                // Compõe a operação com a expressão aberto = marcados[i];.
                aberto = marcados[i];
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
            // Compõe a operação com a expressão buffer += original[i];.
            buffer += original[i];
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
        // Compõe a operação com a expressão fechar();.
        fechar();
        // Retorna o resultado indicado e encerra esta execução da função.
        return html;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Todos os termos digitados precisam existir em marca/modelo/versão/carroceria/cor/ano
    // Busca os termos nos veículos e ordena os resultados por relevância.
    function buscarVeiculos(texto) {
        // Define termos com o valor ou expressão indicada.
        const termos = normalizarTexto(texto).split(/\s+/).filter(Boolean);
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (termos.length === 0) return { termos, itens: [], total: 0 };

        // Define consulta com o valor ou expressão indicada.
        const consulta = termos.join(" ");
        // Define achados com o valor ou expressão indicada.
        const achados = [];

        // Percorre os itens ou índices indicados nesta repetição.
        for (const v of veiculos) {
            // Define nome com o valor ou expressão indicada.
            const nome = normalizarTexto(v.nome);
            // Define palheiro com o valor ou expressão indicada.
            const palheiro = `${nome} ${normalizarTexto(v.versao)} ${normalizarTexto(v.carroceria)} ${normalizarTexto(v.cor)} ${v.ano}`;
            // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
            if (!termos.every(t => palheiro.includes(t))) continue;

            // Inicializa pontos com o valor ou expressão indicada.
            let pontos = 1;
            // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
            if (nome.startsWith(consulta)) pontos = 4;
            // Testa uma condição alternativa quando a anterior não é atendida.
            else if (nome.includes(consulta)) pontos = 3;
            // Testa uma condição alternativa quando a anterior não é atendida.
            else if (termos.every(t => nome.includes(t))) pontos = 2;

            // Compõe a operação com a expressão achados.push({ v, pontos });.
            achados.push({ v, pontos });
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Ordena os itens usando os critérios de comparação indicados.
        achados.sort((a, b) => b.pontos - a.pontos);
        // Retorna o resultado indicado e encerra esta execução da função.
        return { termos, itens: achados.slice(0, 6).map(a => a.v), total: achados.length };
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Controla a visibilidade e o estado acessível da lista de sugestões.
    function mostrarSugestoes(visivel) {
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!sugestoesBusca) return;
        // Atualiza a visibilidade do elemento conforme o estado atual.
        sugestoesBusca.hidden = !visivel;
        // Atualiza o atributo indicado no elemento.
        inputBuscaRapida?.setAttribute("aria-expanded", String(visivel));
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!visivel) itemAtivo = -1;
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Reconstrói as sugestões conforme o texto digitado e os veículos carregados.
    function atualizarSugestoes() {
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!sugestoesBusca || !inputBuscaRapida) return;

        // Define texto com o valor ou expressão indicada.
        const texto = inputBuscaRapida.value.trim();
        // Compõe a operação com a expressão itemAtivo = -1;.
        itemAtivo = -1;

        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (texto.length < 2) {
            // Atualiza a visibilidade da lista de sugestões.
            mostrarSugestoes(false);
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!veiculosCarregados) {
            // Define a marcação HTML exibida dentro do elemento.
            sugestoesBusca.innerHTML = `<li class="sugestao-carregando"><i class="fa-solid fa-circle-notch fa-spin"></i> Carregando veículos...</li>`;
            // Atualiza a visibilidade da lista de sugestões.
            mostrarSugestoes(true);
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Compõe a operação com a expressão const { termos, itens, total } = buscarVeiculos(texto);.
        const { termos, itens, total } = buscarVeiculos(texto);

        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (itens.length === 0) {
            // Linha 1 do modelo. Compõe o conteúdo dinâmico com sugestoesBusca.innerHTML = `.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com <li class="sugestao-vazio">Nenhum veículo encontrado para “${escapeHTML(texto)}”.</li>.
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com <li><a class="sugestao-rodape" href="/pages/catalogo.html?busca=${encodeURIComponent(texto)}">.
            // Linha 4 do modelo. Compõe o conteúdo dinâmico com Buscar no catálogo <i class="fa-solid fa-arrow-right"></i>.
            // Linha 5 do modelo. Compõe o conteúdo dinâmico com </a></li>`;.
            sugestoesBusca.innerHTML = `
                <li class="sugestao-vazio">Nenhum veículo encontrado para “${escapeHTML(texto)}”.</li>
                <li><a class="sugestao-rodape" href="/pages/catalogo.html?busca=${encodeURIComponent(texto)}">
                    Buscar no catálogo <i class="fa-solid fa-arrow-right"></i>
                </a></li>`;
            // Atualiza a visibilidade da lista de sugestões.
            mostrarSugestoes(true);
            // Encerra esta execução da função sem retornar um valor.
            return;
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }

        // Define linhas com o valor ou expressão indicada.
        const linhas = itens.map(v => {
            // Define sub com o valor ou expressão indicada.
            const sub = [v.versao, v.ano, formatarKm(v.km)].filter(Boolean).join(" • ");
            // Linha 1 do modelo. Compõe o conteúdo dinâmico com return `.
            // Linha 2 do modelo. Compõe o conteúdo dinâmico com <li role="option">.
            // Linha 3 do modelo. Compõe o conteúdo dinâmico com <a class="sugestao-item" href="${urlDetalhes(v.id)}">.
            // Linha 4 do modelo. Compõe o conteúdo dinâmico com <img src="${escapeHTML(v.imagem)}" alt="" class="sugestao-img".
            // Linha 5 do modelo. Compõe o conteúdo dinâmico com onerror="this.onerror=null;this.src='${IMAGEM_SEM_FOTO}'">.
            // Linha 6 do modelo. Compõe o conteúdo dinâmico com <div class="sugestao-texto">.
            // Linha 7 do modelo. Compõe o conteúdo dinâmico com <div class="sugestao-nome">${destacarTexto(v.nome, termos)}</div>.
            // Linha 8 do modelo. Compõe o conteúdo dinâmico com <div class="sugestao-sub">${destacarTexto(sub, termos)}</div>.
            // Linha 9 do modelo. Compõe o conteúdo dinâmico com </div>.
            // Linha 10 do modelo. Compõe o conteúdo dinâmico com <span class="sugestao-preco">${escapeHTML(formatarPreco(v.preco))}</span>.
            // Linha 11 do modelo. Compõe o conteúdo dinâmico com </a>.
            // Linha 12 do modelo. Compõe o conteúdo dinâmico com </li>`;.
            return `
                <li role="option">
                    <a class="sugestao-item" href="${urlDetalhes(v.id)}">
                        <img src="${escapeHTML(v.imagem)}" alt="" class="sugestao-img"
                             onerror="this.onerror=null;this.src='${IMAGEM_SEM_FOTO}'">
                        <div class="sugestao-texto">
                            <div class="sugestao-nome">${destacarTexto(v.nome, termos)}</div>
                            <div class="sugestao-sub">${destacarTexto(sub, termos)}</div>
                        </div>
                        <span class="sugestao-preco">${escapeHTML(formatarPreco(v.preco))}</span>
                    </a>
                </li>`;
        // Compõe a operação com a expressão }).join("");.
        }).join("");

        // Define rotuloRodape com o valor ou expressão indicada.
        const rotuloRodape = total > itens.length
            // Seleciona este resultado quando a condição é verdadeira.
            ? `Ver todos os ${total} resultados no catálogo`
            // Seleciona o resultado alternativo da condição.
            : "Ver no catálogo";

        // Linha 1 do modelo. Compõe o conteúdo dinâmico com sugestoesBusca.innerHTML = linhas + `.
        // Linha 2 do modelo. Compõe o conteúdo dinâmico com <li><a class="sugestao-rodape" href="/pages/catalogo.html?busca=${encodeURIComponent(texto)}">.
        // Linha 3 do modelo. Compõe o conteúdo dinâmico com ${rotuloRodape} <i class="fa-solid fa-arrow-right"></i>.
        // Linha 4 do modelo. Compõe o conteúdo dinâmico com </a></li>`;.
        sugestoesBusca.innerHTML = linhas + `
            <li><a class="sugestao-rodape" href="/pages/catalogo.html?busca=${encodeURIComponent(texto)}">
                ${rotuloRodape} <i class="fa-solid fa-arrow-right"></i>
            </a></li>`;

        // Atualiza a visibilidade da lista de sugestões.
        mostrarSugestoes(true);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Move a seleção do teclado pela lista de sugestões de forma circular.
    function moverSelecao(direcao) {
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!sugestoesBusca || sugestoesBusca.hidden) return;
        // Define itens com o valor ou expressão indicada.
        const itens = [...sugestoesBusca.querySelectorAll(".sugestao-item, .sugestao-rodape")];
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (itens.length === 0) return;

        // Compõe a operação com a expressão itemAtivo = (itemAtivo + direcao + itens.length) % itens.length;.
        itemAtivo = (itemAtivo + direcao + itens.length) % itens.length;
        // Ativa ou desativa a classe CSS conforme a condição indicada.
        itens.forEach((el, i) => el.classList.toggle("ativo", i === itemAtivo));
        // Rola o contêiner para manter o item selecionado visível.
        itens[itemAtivo].scrollIntoView({ block: "nearest" });
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    }

    // Registra a função que responderá ao evento indicado.
    btnBuscarRapido?.addEventListener("click", executarBusca);

    // Inicializa debounceBusca com o valor ou expressão indicada.
    let debounceBusca;
// Registra a função que responderá ao evento indicado.
inputBuscaRapida?.addEventListener("input", () => {
    // Cancela a execução anteriormente agendada.
    clearTimeout(debounceBusca);
    // Agenda a execução da função após o intervalo indicado em milissegundos.
    debounceBusca = setTimeout(atualizarSugestoes, 120);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
});
    // Registra a função que responderá ao evento indicado.
    inputBuscaRapida?.addEventListener("focus", () => {
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (inputBuscaRapida.value.trim().length >= 2) atualizarSugestoes();
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Registra a função que responderá ao evento indicado.
    inputBuscaRapida?.addEventListener("keydown", (e) => {
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (e.key === "ArrowDown") {
            // Impede a ação padrão do navegador para este evento.
            e.preventDefault();
            // Move a seleção pelo número de posições indicado.
            moverSelecao(1);
        // Testa uma condição alternativa quando a anterior não é atendida.
        } else if (e.key === "ArrowUp") {
            // Impede a ação padrão do navegador para este evento.
            e.preventDefault();
            // Move a seleção pelo número de posições indicado.
            moverSelecao(-1);
        // Testa uma condição alternativa quando a anterior não é atendida.
        } else if (e.key === "Escape") {
            // Atualiza a visibilidade da lista de sugestões.
            mostrarSugestoes(false);
        // Testa uma condição alternativa quando a anterior não é atendida.
        } else if (e.key === "Enter") {
            // Impede a ação padrão do navegador para este evento.
            e.preventDefault();
            // Define ativo com o valor ou expressão indicada.
            const ativo = sugestoesBusca?.querySelector(".ativo");
            // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
            if (ativo) {
                // Compõe a operação com a expressão ativo.click(); // vai para o detalhes do veículo escolhido (ou catálogo).
                ativo.click(); // vai para o detalhes do veículo escolhido (ou catálogo)
            // Executa o caminho alternativo da condição anterior.
            } else {
                // Atualiza a visibilidade da lista de sugestões.
                mostrarSugestoes(false);
                // Compõe a operação com a expressão executarBusca();.
                executarBusca();
            // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
            }
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Registra a função que responderá ao evento indicado.
    document.addEventListener("click", (e) => {
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (inputBuscaRapida && sugestoesBusca &&
            // Compõe a operação com a expressão !inputBuscaRapida.contains(e.target) && !sugestoesBusca.contains(e.target)) {.
            !inputBuscaRapida.contains(e.target) && !sugestoesBusca.contains(e.target)) {
            // Atualiza a visibilidade da lista de sugestões.
            mostrarSugestoes(false);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // ==========================================
    // 5. MENU MOBILE E CABEÇALHO DINÂMICO (SCROLL)
    // ==========================================
    // Define header com o valor ou expressão indicada.
    const header = document.querySelector("header");

    // Registra a função que responderá ao evento indicado.
    btnMobile?.addEventListener("click", () => {
        // Ativa ou desativa a classe CSS conforme a condição indicada.
        menuNavegacao?.classList.toggle("active");
        // Ativa ou desativa a classe CSS conforme a condição indicada.
        btnMobile.classList.toggle("active");
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // Inicializa headerRolado com o valor ou expressão indicada.
    let headerRolado = false;
// Registra a função que responderá ao evento indicado.
window.addEventListener("scroll", () => {
    // Define rolado com o valor ou expressão indicada.
    const rolado = window.scrollY > 50;
    // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
    if (rolado === headerRolado) return;
    // Compõe a operação com a expressão headerRolado = rolado;.
    headerRolado = rolado;
    // Ativa ou desativa a classe CSS conforme a condição indicada.
    header?.classList.toggle("rolado", rolado);
// Compõe a operação com a expressão }, { passive: true });.
}, { passive: true });

    // ==========================================
    // 6. ANIMAÇÃO DE FUMAÇA NO BOTÃO DO CATÁLOGO
    // ==========================================
    // Define btnVerCatalogo com o valor ou expressão indicada.
    const btnVerCatalogo = document.getElementById("btnVerCatalogo");
    // Registra a função que responderá ao evento indicado.
    btnVerCatalogo?.addEventListener("click", (e) => {
        // Define r com o valor ou expressão indicada.
        const r = e.currentTarget.getBoundingClientRect();
        // Percorre os itens ou índices indicados nesta repetição.
        for (let i = 0; i < 16; i++) {
            // Define p com o valor ou expressão indicada.
            const p = document.createElement("div");
            // Compõe a operação com a expressão p.className = "smoke-particle";.
            p.className = "smoke-particle";
            // Define a com o valor ou expressão indicada.
            const a = Math.random() * Math.PI * 2;
            // Define d com o valor ou expressão indicada.
            const d = Math.random() * 140 + 50;
            // Compõe a operação com a expressão p.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;width:${Math.random() * 70 + 40}px;height:${Math.random() * 70 + 40}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - Math.random() * 60}px;--scale:${(Math.random() * 1.6 + 1.8).toFixed(2)}`;.
            p.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;width:${Math.random() * 70 + 40}px;height:${Math.random() * 70 + 40}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - Math.random() * 60}px;--scale:${(Math.random() * 1.6 + 1.8).toFixed(2)}`;
            // Insere o elemento criado no conteúdo do elemento pai.
            document.body.appendChild(p);
            // Agenda a execução da função após o intervalo indicado em milissegundos.
            setTimeout(() => p.remove(), 1200);
        // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
        }
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // ==========================================
    // 7. TRANSIÇÃO ENTRE PÁGINAS (FADE OUT)
    // Delegação de evento: funciona também para os cards e sugestões criados pelo JS
    // ==========================================
    // Registra a função que responderá ao evento indicado.
    document.addEventListener("click", (e) => {
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (e.defaultPrevented) return; // já tratado (ex.: links da SPA)

        // Define link com o valor ou expressão indicada.
        const link = e.target.closest("a[href]");
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!link) return;

        // Define href com o valor ou expressão indicada.
        const href = link.getAttribute("href");
        // Define alvo com o valor ou expressão indicada.
        const alvo = link.getAttribute("target");

        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (link.dataset.target) return;
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (alvo === "_blank") return;
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (link.hasAttribute("download")) return;
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (!href || href.startsWith("#")) return;
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (/^(javascript:|mailto:|tel:)/i.test(href)) return;
        // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;

        // Impede a ação padrão do navegador para este evento.
        e.preventDefault();
        // Compõe a operação com a expressão irParaComTransicao(href);.
        irParaComTransicao(href);
    // Fecha ou delimita a estrutura iniciada nas linhas anteriores.
    });

    // ==========================================
    // 8. INICIALIZAÇÃO
    // ==========================================

    // Define heroBanner com o valor ou expressão indicada.
    const heroBanner = document.querySelector(".hero-banner");
// Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
if (track && heroBanner && "IntersectionObserver" in window) {
    // Define a função utilizada nesta operação.
    new IntersectionObserver(([entrada]) => {
        // Ativa ou desativa a classe CSS conforme a condição indicada.
        track.classList.toggle("pausado", !entrada.isIntersecting);
    // Compõe a operação com a expressão }).observe(heroBanner);.
    }).observe(heroBanner);
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
}

    // Define anoAtual com o valor ou expressão indicada.
    const anoAtual = document.getElementById("anoAtual");
    // Verifica a condição indicada antes de executar a ação ou o bloco seguinte.
    if (anoAtual) anoAtual.textContent = new Date().getFullYear();

    // Inicia a consulta dos veículos que alimentam a página.
    carregarVeiculos();
// Fecha ou delimita a estrutura iniciada nas linhas anteriores.
});