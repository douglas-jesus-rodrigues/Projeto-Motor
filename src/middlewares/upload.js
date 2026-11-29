// Importa o middleware que processa arquivos enviados em requisições multipart/form-data.
const multer = require("multer");
// Importa as funções de composição de caminhos e extração de extensões de arquivos.
const path = require("path");

// Configuração de armazenamento corrigida para encontrar a pasta public/uploads na raiz
const storage = multer.diskStorage({
    // Define a função que informa ao Multer o diretório de destino de cada arquivo.
    destination: function (req, file, cb) {
        // Como o multer está em src/middlewares/, precisamos subir dois níveis para alcançar a pasta public na raiz
        // Retorna o caminho de uploads ao callback, usando null para indicar ausência de erro.
        cb(null, path.join(__dirname, "../../public/uploads"));
    // Encerra a função de destino e separa a configuração seguinte.
    },
    // Define a função que escolhe o nome usado para gravar o arquivo no disco.
    filename: function (req, file, cb) {
        // Gera um nome único baseado na data atual + ID aleatório + extensão original
        // Combina o instante em milissegundos com um inteiro aleatório para reduzir colisões de nomes.
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
        // Entrega o nome gerado com a extensão extraída do nome original do arquivo.
        cb(null, uniqueSuffix + path.extname(file.originalname));
    // Encerra a função que gera o nome do arquivo.
    }
// Encerra as opções e a criação do mecanismo de armazenamento em disco.
});

// Cria a instância do Multer com o armazenamento configurado para uso nas rotas.
const upload = multer({ storage: storage });

// Exporta a instância para que as rotas possam configurar os campos de upload aceitos.
module.exports = upload;
