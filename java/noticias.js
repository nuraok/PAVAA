// ============================================================
// noticias.js — dados das notícias (só dados, sem layout)
// ============================================================
// Cada notícia é um objeto. Ao entrar no site, secoes.js sorteia algumas para mostrar.
//
// titulo, resumo -> textos do card
// fonte          -> de onde veio a notícia
// data           -> "AAAA-MM-DD" (ou null para não mostrar data)
// regiao         -> usada só para a cor da capa enquanto não há imagem
// imagem         -> endereço da imagem de capa (ou null: usa a cor da região)
// url            -> link da notícia (ou null: o card não vira link)
//
// ATENÇÃO: estes são EXEMPLOS escritos a partir do material do seminário, só para
// montar a estrutura. Troque por notícias reais, com fonte, data e link.

const NOTICIAS = [
    {
        id: "dia-consciencia-negra",
        titulo: "Dia da Consciência Negra lembra Zumbi dos Palmares",
        resumo: "Em 20 de novembro, o Brasil lembra Zumbi e o Quilombo dos Palmares, o maior quilombo do período colonial, na Serra da Barriga (AL).",
        fonte: "Portal Brasil Plural",
        data: null,
        regiao: "Nordeste",
        imagem: null,
        url: null
    },
    {
        id: "cirio-de-nazare",
        titulo: "Círio de Nazaré leva milhões de pessoas às ruas de Belém",
        resumo: "A procissão religiosa acontece em outubro e é Patrimônio Imaterial da Humanidade pela UNESCO desde 2013.",
        fonte: "Portal Brasil Plural",
        data: null,
        regiao: "Norte",
        imagem: null,
        url: null
    },
    {
        id: "festival-de-parintins",
        titulo: "Em Parintins, a cidade se divide entre vermelho e azul",
        resumo: "No fim de junho, os bois Garantido e Caprichoso disputam o festival, uma das maiores manifestações do boi-bumbá.",
        fonte: "Portal Brasil Plural",
        data: null,
        regiao: "Norte",
        imagem: null,
        url: null
    },
    {
        id: "cais-do-valongo",
        titulo: "Cais do Valongo é Patrimônio Mundial da UNESCO",
        resumo: "O cais, na região portuária do Rio, recebeu africanos escravizados e foi reconhecido pela UNESCO em 2017.",
        fonte: "Portal Brasil Plural",
        data: null,
        regiao: "Sudeste",
        imagem: null,
        url: null
    },
    {
        id: "frevo-patrimonio",
        titulo: "Frevo é Patrimônio Imaterial da Humanidade",
        resumo: "O ritmo rápido de Pernambuco, dançado com sombrinha colorida, foi reconhecido pela UNESCO em 2012.",
        fonte: "Portal Brasil Plural",
        data: null,
        regiao: "Nordeste",
        imagem: null,
        url: null
    },
    {
        id: "roda-de-capoeira",
        titulo: "A roda de capoeira é Patrimônio da Humanidade",
        resumo: "Mistura de luta, dança, música e jogo, a roda de capoeira foi reconhecida pela UNESCO em 2014.",
        fonte: "Portal Brasil Plural",
        data: null,
        regiao: "Nordeste",
        imagem: null,
        url: null
    }
];
