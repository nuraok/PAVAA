// ============================================================
// biblioteca.js — dados dos conteúdos (só dados, sem layout)
// ============================================================
// Cada conteúdo é um objeto:
//
// tipo        -> "foto" | "video" | "audio"
// regiao      -> "Norte" | "Nordeste" | "Centro-Oeste" | "Sudeste" | "Sul"
//                ou null para conteúdo do Brasil todo (aparece como "Brasil" e é achado
//                pela busca por "brasil" ou "nacional")
// estado      -> sigla do estado (AM, PE, RJ...), usada ao clicar no mapa; null se não for de um estado
// categorias  -> uma ou mais categorias, escritas como CAT.nome (veja a lista logo abaixo)
// midia.capa  -> imagem de prévia (sempre aparece no card). Se for null,
//                o card usa a cor da região como capa provisória.
// midia.src   -> o conteúdo em si (arquivo ou link da foto/vídeo/áudio)
// midia.audio / midia.video -> faixas separadas, só se precisar
// proporcao   -> só vale enquanto não há capa real (dá altura variável no mosaico)
//
// As cores das regiões ficam em mapa.js (CORES_REGIAO), uma vez só para o site todo.

// Nomes das categorias: para renomear uma, troque só o texto aqui.
// A ordem daqui é a ordem do filtro da biblioteca.
const CAT = {
    indigenas: "Povos indígenas",
    afro: "Cultura afro-brasileira",
    musica: "Música",
    culinaria: "Culinária",
    tradicoes: "Tradições",
    artes: "Artes visuais",      // desenhos, HQs, literatura, arte de rua
    cinema: "Cinema",            // filmes, séries e animações
    moda: "Moda",
    natureza: "Fauna e flora",
    memes: "Memes",
    jogos: "Jogos",
    lingua: "Língua",
    pessoas: "Pessoas"
};

// Os itens abaixo são EXEMPLOS (sem mídia). Os que dizem "Espaço para..." são só reservas
// para mostrar a categoria: troque por conteúdo real, com crédito.

const conteudos = [
    {
        id: "yanomami-shabono",
        titulo: "Shabono Yanomami",
        tipo: "foto",
        regiao: "Norte",
        estado: "AM",
        categorias: [CAT.indigenas],
        proporcao: "4/5",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Grandes casas coletivas circulares onde vivem os Yanomami, entre o Amazonas e Roraima."
    },
    {
        id: "marabaixo",
        titulo: "Marabaixo",
        tipo: "video",
        regiao: "Norte",
        estado: "AP",
        categorias: [CAT.afro, CAT.tradicoes],
        proporcao: "16/10",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Celebração afro-amapaense com ladainhas, tambores (caixas) e dança em roda."
    },
    {
        id: "carimbo",
        titulo: "Carimbó",
        tipo: "audio",
        regiao: "Norte",
        estado: "PA",
        categorias: [CAT.musica],
        proporcao: "1/1",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Ritmo paraense com tambores, dança de roda e influência indígena e africana."
    },
    {
        id: "cirio-de-nazare",
        titulo: "Círio de Nazaré",
        tipo: "foto",
        regiao: "Norte",
        estado: "PA",
        categorias: [CAT.tradicoes],
        proporcao: "3/4",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Procissão religiosa de milhões de pessoas, em Belém, todo mês de outubro."
    },
    {
        id: "acaraje",
        titulo: "Acarajé",
        tipo: "foto",
        regiao: "Nordeste",
        estado: "BA",
        categorias: [CAT.culinaria, CAT.afro],
        proporcao: "1/1",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Bolinho de feijão-fradinho frito no azeite de dendê, vendido pelas baianas de acarajé."
    },
    {
        id: "frevo",
        titulo: "Frevo",
        tipo: "video",
        regiao: "Nordeste",
        estado: "PE",
        categorias: [CAT.musica, CAT.tradicoes],
        proporcao: "4/3",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Ritmo rápido de Pernambuco, dançado com sombrinha colorida."
    },
    {
        id: "luiz-gonzaga",
        titulo: "Luiz Gonzaga",
        tipo: "audio",
        regiao: "Nordeste",
        estado: "PE",
        categorias: [CAT.musica, CAT.pessoas],
        proporcao: "4/5",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Sanfoneiro e compositor, o \\\"Rei do Baião\\\", levou o baião e o forró para todo o Brasil."
    },
    {
        id: "kalunga",
        titulo: "Comunidade Kalunga",
        tipo: "foto",
        regiao: "Centro-Oeste",
        estado: "GO",
        categorias: [CAT.afro],
        proporcao: "3/2",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Quilombo tradicional na região da Chapada dos Veadeiros, em Goiás."
    },
    {
        id: "cais-do-valongo",
        titulo: "Cais do Valongo",
        tipo: "foto",
        regiao: "Sudeste",
        estado: "RJ",
        categorias: [CAT.afro],
        proporcao: "5/4",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Região portuária do Rio onde chegavam africanos escravizados. Patrimônio Mundial da UNESCO (2017)."
    },
    {
        id: "semana-farroupilha",
        titulo: "Semana Farroupilha",
        tipo: "foto",
        regiao: "Sul",
        estado: "RS",
        categorias: [CAT.tradicoes],
        proporcao: "4/5",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Celebra a tradição gaúcha em setembro, com desfiles e chimarrão."
    },
    {
        id: "grafite-sp",
        titulo: "Grafite em São Paulo",
        tipo: "foto",
        regiao: "Sudeste",
        estado: "SP",
        categorias: [CAT.artes],
        proporcao: "5/4",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "O grafite colore muros e becos de várias cidades; em São Paulo, o Beco do Batman, na Vila Madalena, é um dos pontos mais conhecidos."
    },
    {
        id: "abaporu",
        titulo: "Abaporu",
        tipo: "foto",
        regiao: "Sudeste",
        estado: "SP",
        categorias: [CAT.artes, CAT.pessoas],
        proporcao: "4/5",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Obra da pintora paulista Tarsila do Amaral, do Modernismo, uma das mais famosas da artista."
    },
    {
        id: "cordel-xilogravura",
        titulo: "Cordel e xilogravura",
        tipo: "foto",
        regiao: "Nordeste",
        estado: null,
        categorias: [CAT.artes],
        proporcao: "3/4",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Os folhetos de cordel costumam ter capas de xilogravura, técnica de entalhar a imagem na madeira, muito ligada à cultura do Nordeste."
    },
    {
        id: "quadrinhos-brasil",
        titulo: "Quadrinhos feitos no Brasil",
        tipo: "foto",
        regiao: null,
        estado: null,
        categorias: [CAT.artes],
        proporcao: "1/1",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Espaço para HQs, ilustrações e desenhos de artistas brasileiros. Troque por uma obra real, com o crédito do autor."
    },
    {
        id: "quarto-de-despejo",
        titulo: "Quarto de Despejo",
        tipo: "foto",
        regiao: "Sudeste",
        estado: "SP",
        categorias: [CAT.artes, CAT.pessoas, CAT.afro],
        proporcao: "3/4",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Diário de Carolina Maria de Jesus, escritora e catadora de papel, moradora de favela em São Paulo; publicado em 1960 e traduzido para vários idiomas."
    },
    {
        id: "machado-de-assis",
        titulo: "Machado de Assis",
        tipo: "foto",
        regiao: "Sudeste",
        estado: "RJ",
        categorias: [CAT.artes, CAT.pessoas],
        proporcao: "4/5",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Escritor carioca, autor de “Dom Casmurro” e primeiro presidente da Academia Brasileira de Letras."
    },
    {
        id: "animacao-brasileira",
        titulo: "Animações brasileiras",
        tipo: "video",
        regiao: null,
        estado: null,
        categorias: [CAT.cinema],
        proporcao: "16/10",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Espaço para animações e desenhos animados feitos no Brasil. Troque por um título real."
    },
    {
        id: "cinema-nacional",
        titulo: "Cinema nacional",
        tipo: "video",
        regiao: null,
        estado: null,
        categorias: [CAT.cinema],
        proporcao: "4/3",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Espaço para filmes e séries brasileiros. Troque por um título real, com ficha técnica."
    },
    {
        id: "trancas-turbantes",
        titulo: "Tranças e turbantes",
        tipo: "foto",
        regiao: null,
        estado: null,
        categorias: [CAT.moda, CAT.afro],
        proporcao: "4/5",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Penteados e turbantes têm origem em tradições africanas e fazem parte da identidade de muitas pessoas negras brasileiras."
    },
    {
        id: "renda-de-bilro",
        titulo: "Renda de bilro",
        tipo: "foto",
        regiao: "Nordeste",
        estado: null,
        categorias: [CAT.moda],
        proporcao: "1/1",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "A renda de bilro é um artesanato tradicional do Nordeste, usado em roupas, toalhas e enfeites."
    },
    {
        id: "pintura-kayapo",
        titulo: "Pintura corporal Kayapó",
        tipo: "foto",
        regiao: "Norte",
        estado: null,
        categorias: [CAT.indigenas, CAT.moda],
        proporcao: "3/4",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Os Kayapó são conhecidos pela pintura corporal e pelos adornos de penas."
    },
    {
        id: "acai",
        titulo: "Açaí",
        tipo: "foto",
        regiao: "Norte",
        estado: null,
        categorias: [CAT.natureza, CAT.culinaria],
        proporcao: "1/1",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Fruto da Amazônia, consumido tradicionalmente com farinha. No Norte costuma ser comido com peixe, e não como sobremesa."
    },
    {
        id: "pequi",
        titulo: "Pequi",
        tipo: "foto",
        regiao: "Centro-Oeste",
        estado: null,
        categorias: [CAT.natureza, CAT.culinaria],
        proporcao: "5/4",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Fruto do Cerrado, de cheiro forte, usado com arroz e frango. Não se deve morder o caroço, pois tem espinhos internos."
    },
    {
        id: "onca-pintada",
        titulo: "Onça-pintada",
        tipo: "foto",
        regiao: null,
        estado: null,
        categorias: [CAT.natureza],
        proporcao: "3/2",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Maior felino das Américas, vive em biomas brasileiros como a Amazônia e o Pantanal."
    },
    {
        id: "meme-exemplo",
        titulo: "Meme de exemplo",
        tipo: "foto",
        regiao: null,
        estado: null,
        categorias: [CAT.memes],
        proporcao: "1/1",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Espaço para memes e humor brasileiro, com curadoria e sem estereótipos. Troque por um meme real, com autoria."
    },
    {
        id: "piao-pipa-peteca",
        titulo: "Pião, pipa e peteca",
        tipo: "foto",
        regiao: null,
        estado: null,
        categorias: [CAT.jogos],
        proporcao: "5/4",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Brincadeiras tradicionais que passam de geração em geração. A peteca, por exemplo, tem origem indígena."
    },
    {
        id: "jogos-povos-indigenas",
        titulo: "Jogos dos Povos Indígenas",
        tipo: "video",
        regiao: null,
        estado: null,
        categorias: [CAT.jogos, CAT.indigenas],
        proporcao: "16/10",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Competições com modalidades tradicionais de vários povos, como a corrida de toras, praticada pelos Xavante."
    },
    {
        id: "roda-de-capoeira",
        titulo: "Roda de capoeira",
        tipo: "video",
        regiao: "Nordeste",
        estado: null,
        categorias: [CAT.afro, CAT.jogos],
        proporcao: "4/3",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Mistura de luta, dança, música e jogo. A roda de capoeira é Patrimônio Cultural Imaterial da Humanidade (UNESCO, 2014)."
    },
    {
        id: "palavras-tupi",
        titulo: "Palavras de origem tupi",
        tipo: "audio",
        regiao: null,
        estado: null,
        categorias: [CAT.lingua, CAT.indigenas],
        proporcao: "1/1",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Muitas palavras do nosso dia a dia vêm do tupi, como abacaxi, mandioca e jabuticaba."
    },
    {
        id: "palavras-africanas",
        titulo: "Palavras de origem africana",
        tipo: "audio",
        regiao: null,
        estado: null,
        categorias: [CAT.lingua, CAT.afro],
        proporcao: "1/1",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Palavras como samba, caçula e moleque vêm de línguas africanas faladas no Brasil colonial."
    },
    {
        id: "libras",
        titulo: "Libras",
        tipo: "video",
        regiao: null,
        estado: null,
        categorias: [CAT.lingua],
        proporcao: "4/3",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "A Língua Brasileira de Sinais é usada por comunidades surdas do país e é reconhecida por lei desde 2002."
    },
    {
        id: "yaathe",
        titulo: "Yaathe, a língua dos Fulni-ô",
        tipo: "audio",
        regiao: "Nordeste",
        estado: "PE",
        categorias: [CAT.lingua, CAT.indigenas],
        proporcao: "1/1",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Os Fulni-ô, de Águas Belas (PE), mantêm viva a língua nativa, algo raro entre os povos indígenas do Nordeste."
    },
    {
        id: "ailton-krenak",
        titulo: "Ailton Krenak",
        tipo: "foto",
        regiao: "Sudeste",
        estado: "MG",
        categorias: [CAT.pessoas, CAT.indigenas],
        proporcao: "3/4",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Líder indígena, escritor e ambientalista mineiro; foi o primeiro indígena na Academia Brasileira de Letras."
    },
    {
        id: "chico-mendes",
        titulo: "Chico Mendes",
        tipo: "foto",
        regiao: "Norte",
        estado: "AC",
        categorias: [CAT.pessoas],
        proporcao: "4/5",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Seringueiro e ambientalista do Acre; lutou pelas reservas extrativistas e foi assassinado em 1988."
    },
    {
        id: "cora-coralina",
        titulo: "Cora Coralina",
        tipo: "foto",
        regiao: "Centro-Oeste",
        estado: "GO",
        categorias: [CAT.pessoas, CAT.artes],
        proporcao: "3/4",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Poeta goiana, moradora da cidade de Goiás; publicou o primeiro livro aos 75 anos e também era doceira."
    },
    {
        id: "dona-onete",
        titulo: "Dona Onete",
        tipo: "audio",
        regiao: "Norte",
        estado: "PA",
        categorias: [CAT.pessoas, CAT.musica],
        proporcao: "1/1",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Cantora e compositora paraense do carimbó chamegado; ficou famosa em idade avançada, após longa carreira como professora."
    }
];
