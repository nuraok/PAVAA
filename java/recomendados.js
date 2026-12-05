// ============================================================
// recomendados.js — sorteio dos recomendados + clique no mapa (só a lógica)
// Quem desenha os blocos é a barra da busca (busca.js).
// depende de: mapa.js (estadosBrasil), biblioteca.js, comum.js (window.BP)
//
//  - ao carregar: sorteia 1 de cada tipo + 1 extra
//  - ao clicar num estado: mostra o que é do estado; se faltar tipo (ou o estado
//    não tiver nada), completa com a região e depois com o resto
//  - clicar de novo no mesmo estado limpa a seleção e volta ao sorteio
//  - avisa com o evento "recomendados:mudou" (detail.origem: 'inicio' | 'mapa')
// ============================================================
(() => {
    const mapa = document.getElementById('mapa');
    const TIPOS = window.BP.ORDEM_TIPOS;
    const LINHA = 5;     // blocos da primeira linha
    const MAXIMO = 10;

    // cada estado do SVG tem a classe sm_state_BR + sigla (ex.: sm_state_BRSP)
    const ufDoCaminho = (caminho) => {
        const classe = [...caminho.classList].find((c) => /^sm_state_BR[A-Z]{2}$/.test(c));
        return classe ? classe.slice(-2) : null;
    };
    const caminhoDoEstado = (uf) => mapa.querySelector(`path.sm_state_BR${uf}`);

    function embaralhar(lista) {
        const a = [...lista];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    function escolher(uf) {
        const regiao = uf ? estadosBrasil[uf].regiao : null;

        const doEstado = uf ? embaralhar(conteudos.filter((c) => c.estado === uf)) : [];
        const daRegiao = uf ? embaralhar(conteudos.filter((c) => c.regiao === regiao && c.estado !== uf)) : [];
        const resto = embaralhar(conteudos.filter((c) => !doEstado.includes(c) && !daRegiao.includes(c)));
        const prioridade = [...doEstado, ...daRegiao, ...resto];

        // com estado escolhido a ordem é fixa: 1º o estado, 2º a região, 3º o Brasil em geral, 4º o resto
        if (uf) {
            const { regiaoDe, REGIAO_NACIONAL } = window.BP;
            const nacionais = resto.filter((c) => regiaoDe(c) === REGIAO_NACIONAL);
            const outros = resto.filter((c) => !nacionais.includes(c));
            return [...doEstado, ...daRegiao, ...nacionais, ...outros].slice(0, Math.max(LINHA, Math.min(doEstado.length, MAXIMO)));
        }

        // 1) tudo o que é do estado
        const escolhidos = doEstado.slice(0, MAXIMO);

        // 2) garante pelo menos um de cada tipo
        TIPOS.forEach((tipo) => {
            if (escolhidos.some((i) => i.tipo === tipo)) return;
            const item = prioridade.find((i) => i.tipo === tipo && !escolhidos.includes(i));
            if (item) escolhidos.push(item);
        });

        // 3) completa a primeira linha
        for (const item of prioridade) {
            if (escolhidos.length >= LINHA) break;
            if (!escolhidos.includes(item)) escolhidos.push(item);
        }

        // organiza por tipo para a barra ficar legível
        return escolhidos.sort((a, b) => TIPOS.indexOf(a.tipo) - TIPOS.indexOf(b.tipo));
    }

    let ufAtual = null;
    let itens = [];

    function rotulo() {
        if (!ufAtual) return 'Recomendados';
        const estado = estadosBrasil[ufAtual];
        return conteudos.some((c) => c.estado === ufAtual)
            ? `Recomendados para ${estado.nome}`
            : `Ainda não há conteúdo de ${estado.nome}. Mostrando ${estado.regiao} e outros destaques`;
    }

    function sortear(origem) {
        itens = escolher(ufAtual);
        document.dispatchEvent(new CustomEvent('recomendados:mudou', { detail: { origem, uf: ufAtual } }));
    }

    function selecionar(uf) {
        mapa.querySelectorAll('path.selecionado').forEach((p) => p.classList.remove('selecionado'));
        ufAtual = ufAtual === uf ? null : uf;
        if (ufAtual) caminhoDoEstado(ufAtual).classList.add('selecionado');
        sortear('mapa');
    }

    mapa.addEventListener('click', (e) => {
        const caminho = e.target.closest('path.sm_state');
        const uf = caminho && ufDoCaminho(caminho);
        if (uf && estadosBrasil[uf]) selecionar(uf);
    });

    // barra de recomendados minimizada: o mapa sobe e aproveita o espaço (evento "barra:mudou", busca.js)
    document.addEventListener('barra:mudou', (e) => {
        const minimizada = e.detail.minimizada;
        // (os recomendados agora são um painel suspenso: o mapa não precisa mais se mexer)
    });

    window.BP.recomendados = {
        itens: () => itens,
        rotulo,
        temEstado: () => ufAtual !== null,
        limpar: () => { if (ufAtual) selecionar(ufAtual); }
    };

    sortear('inicio');
})();
