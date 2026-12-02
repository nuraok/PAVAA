// ============================================================
// sites.js — dados do carrossel de sites (só dados, sem layout)
// ============================================================
// nome      -> aparece embaixo da imagem
// url       -> endereço do site (abre em outra aba)
// descricao -> frase curta (aparece embaixo do nome)
// imagem    -> endereço da imagem do banner (ou null: usa a cor)
// cor       -> cor do banner enquanto não há imagem
//
// Confira os endereços antes de publicar: sites de governo mudam de lugar com frequência.

const SITES = [
    {
        nome: "Ministério da Cultura",
        url: "https://www.gov.br/cultura/pt-br",
        descricao: "Portal oficial do governo federal para a cultura",
        imagem: "../assets/imgs/",
        cor: "#84BA21"
    },
    {
        nome: "UNESCO",
        url: "https://www.unesco.org/pt",
        descricao: "Patrimônio Mundial e Imaterial da Humanidade",
        imagem: "../assets/imgs/unesco.png",
        cor: "#29A5E0"
    },
    {
        nome: "IPHAN",
        url: "https://www.gov.br/iphan/pt-br",
        descricao: "Instituto do Patrimônio Histórico e Artístico Nacional",
        imagem: "../assets/imgs/iphan.png",
        cor: "#EB7A0F"
    },
    {
        nome: "Funai",
        url: "https://www.gov.br/funai/pt-br",
        descricao: "Fundação Nacional dos Povos Indígenas",
        imagem: "../assets/imgs/funai.png",
        cor: "#E01B1E"
    },
    {
        nome: "Fundação Cultural Palmares",
        url: "https://www.gov.br/palmares/pt-br",
        descricao: "Cultura e história afro-brasileira",
        imagem: "../assets/imgs/",
        cor: "#F5C800"
    },
    {
        nome: "Ibram",
        url: "https://www.gov.br/museus/pt-br",
        descricao: "Instituto Brasileiro de Museus",
        imagem: "../assets/imgs/",
        cor: "#7c3aed"
    }
];
