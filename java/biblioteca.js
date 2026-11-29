// ============================================================
// biblioteca.js — dados dos conteúdos (só dados, sem layout)
// ============================================================
// Cada conteúdo é um objeto. Tipos aceitos: "foto" | "imagem" | "video" | "audio"
//
// midia.capa  -> imagem de prévia (sempre aparece no card). Se for null,
//                o card usa a cor da região como capa provisória.
// midia.src   -> o conteúdo em si (arquivo ou link da foto/imagem/vídeo/áudio)
// midia.audio / midia.video -> faixas separadas, só se precisar
// estado      -> sigla do estado (AM, PE, RJ...), usada ao clicar no mapa
// proporcao   -> só vale enquanto não há capa real (dá altura variável no mosaico)

const CORES_REGIAO = {
    "Norte": "#84BA21",
    "Nordeste": "#29A5E0",
    "Centro-Oeste": "#F5C800",
    "Sudeste": "#EB7A0F",
    "Sul": "#E01B1E"
};

const conteudos = [
    {
        id: "yanomami-shabono",
        titulo: "Shabono Yanomami",
        tipo: "foto",
        regiao: "Norte",
        estado: "AM",
        categoria: "Povos indígenas",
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
        categoria: "Cultura afro-brasileira",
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
        categoria: "Música",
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
        categoria: "Festas e tradições",
        proporcao: "3/4",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Procissão religiosa de milhões de pessoas, em Belém, todo mês de outubro."
    },
    {
        id: "acaraje",
        titulo: "Acarajé",
        tipo: "imagem",
        regiao: "Nordeste",
        estado: "BA",
        categoria: "Culinária",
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
        categoria: "Música",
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
        categoria: "Personalidades",
        proporcao: "4/5",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Sanfoneiro e compositor, o \"Rei do Baião\", levou o baião e o forró para todo o Brasil."
    },
    {
        id: "kalunga",
        titulo: "Comunidade Kalunga",
        tipo: "foto",
        regiao: "Centro-Oeste",
        estado: "GO",
        categoria: "Cultura afro-brasileira",
        proporcao: "3/2",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Quilombo tradicional na região da Chapada dos Veadeiros, em Goiás."
    },
    {
        id: "cais-do-valongo",
        titulo: "Cais do Valongo",
        tipo: "imagem",
        regiao: "Sudeste",
        estado: "RJ",
        categoria: "Cultura afro-brasileira",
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
        categoria: "Festas e tradições",
        proporcao: "4/5",
        midia: { capa: null, src: null, audio: null, video: null },
        descricao: "Celebra a tradição gaúcha em setembro, com desfiles e chimarrão."
    }
];
