// ============================================================
// busca.js — busca do header: blocos recomendados + sugestões escritas
// depende de: biblioteca.js (conteudos, CORES_REGIAO) e modal.js (window.BP)
//
// Regras:
//  - vazio ............ 1 bloco de cada tipo (recomendados)
//  - tipo exato ....... (ex.: "imagem") só os itens daquele tipo
//  - qualquer outra ... itens que combinam com título, tipo, região ou categoria;
//                       nos blocos aparece 1 de cada tipo (o mais relevante)
//  - Enter / "ver todos" abre a biblioteca só com os resultados
// ============================================================
(() => {
    const input = document.getElementById('busca');
    const painel = document.getElementById('busca-painel');
    const blocos = document.getElementById('busca-blocos');
    const sugestoes = document.getElementById('busca-sugestoes');
    const { icone, capaHTML, esc, ROTULOS, FOCO } = window.BP;

    // ---------- texto ----------
    const norm = (t) =>
        String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

    const ORDEM_TIPOS = ['video', 'imagem', 'foto', 'audio'];
    const ALIAS_TIPO = {
        video: ['video', 'videos'],
        imagem: ['imagem', 'imagens'],
        foto: ['foto', 'fotos', 'fotografia', 'fotografias'],
        audio: ['audio', 'audios']
    };

    const tipoExato = (q) => ORDEM_TIPOS.find((t) => ALIAS_TIPO[t].includes(q)) || null;

    // ---------- busca ----------
    function pontuar(item, q) {
        const titulo = norm(item.titulo);
        const regiao = norm(item.regiao);
        const categoria = norm(item.categoria);
        const tipo = ALIAS_TIPO[item.tipo].join(' ');
        const tudo = `${titulo} | ${regiao} | ${categoria} | ${tipo}`;

        const palavras = q.split(/\s+/).filter(Boolean);
        if (!palavras.every((p) => tudo.includes(p))) return 0;

        if (titulo === q) return 4;
        if (titulo.includes(q)) return 3;
        if (regiao === q || categoria === q) return 2;
        return 1;
    }

    function buscar(texto) {
        const q = norm(texto);
        if (!q) return { modo: 'recomendados', itens: conteudos };

        const tipo = tipoExato(q);
        if (tipo) return { modo: 'tipo', itens: conteudos.filter((i) => i.tipo === tipo) };

        const itens = conteudos
            .map((item) => ({ item, pontos: pontuar(item, q) }))
            .filter((x) => x.pontos > 0)
            .sort((a, b) => b.pontos - a.pontos)
            .map((x) => x.item);
        return { modo: 'geral', itens };
    }

    // 1 de cada tipo, o mais relevante primeiro
    const umPorTipo = (itens) =>
        ORDEM_TIPOS.map((t) => itens.find((i) => i.tipo === t)).filter(Boolean);

    // ---------- sugestões escritas ----------
    const REGIOES = Object.keys(CORES_REGIAO);
    const CATEGORIAS = [...new Set(conteudos.map((c) => c.categoria))];
    const VOCABULARIO = [
        ...ORDEM_TIPOS.map((t) => ({ texto: ROTULOS[t], especie: 'tipo' })),
        ...REGIOES.map((r) => ({ texto: r, especie: 'região' })),
        ...CATEGORIAS.map((c) => ({ texto: c, especie: 'categoria' })),
        ...conteudos.map((i) => ({ texto: i.titulo, especie: 'título' }))
    ];

    function sugerir(texto) {
        const q = norm(texto);
        if (!q) return VOCABULARIO.filter((v) => v.especie !== 'título');
        return VOCABULARIO
            .filter((v) => norm(v.texto).includes(q))
            .sort((a, b) => Number(!norm(a.texto).startsWith(q)) - Number(!norm(b.texto).startsWith(q)))
            .slice(0, 8);
    }

    // ---------- desenho ----------
    const quadrado = (item) => `
        <button type="button" data-id="${esc(item.id)}" title="${esc(item.titulo)}"
            class="relative aspect-square rounded-xl overflow-hidden bg-stone-200 cursor-pointer ${FOCO}">
            ${capaHTML(item, true)}
            <span class="absolute top-1.5 left-1.5 grid place-items-center p-1 rounded-full bg-black/70 text-white" title="${ROTULOS[item.tipo]}">${icone(item.tipo, 'size-3.5')}</span>
            <span class="absolute inset-x-0 bottom-0 px-1.5 pt-5 pb-1 bg-linear-to-t from-black/75 to-transparent text-white text-xs font-semibold text-left truncate">${esc(item.titulo)}</span>
        </button>`;

    let atual = { modo: 'recomendados', itens: [], texto: '' };

    function atualizar() {
        const texto = input.value;
        const r = buscar(texto);
        atual = { ...r, texto };

        const mostrados = r.modo === 'tipo' ? r.itens : umPorTipo(r.itens);
        const rotulo = r.modo === 'recomendados' ? 'Recomendados' : 'Resultados';

        let rodape = '';
        if (r.modo === 'recomendados') {
            rodape = 'Ver toda a biblioteca';
        } else if (r.itens.length > mostrados.length) {
            rodape = `Ver todos os ${r.itens.length} resultados`;
        }

        const corpo = mostrados.length
            ? `<div class="grid grid-cols-4 gap-2 max-h-72 overflow-y-auto">${mostrados.map(quadrado).join('')}</div>`
            : `<p class="py-8 text-center text-sm text-stone-600">Nada encontrado para “${esc(texto.trim())}”.</p>`;

        blocos.innerHTML = `
            <p class="mb-2 text-xs text-stone-500">${rotulo}</p>
            ${corpo}
            ${rodape ? `<button type="button" data-ver-todos class="mt-2 w-full rounded-lg py-1.5 text-sm font-semibold hover:bg-stone-100 cursor-pointer ${FOCO}">${rodape}</button>` : ''}`;

        const lista = sugerir(texto);
        sugestoes.innerHTML = `
            <p class="mb-1 text-xs text-stone-500">Sugestões</p>
            <div class="max-h-72 overflow-y-auto">
                ${lista.length ? lista.map((v) => `
                    <button type="button" data-termo="${esc(v.texto)}"
                        class="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-stone-100 cursor-pointer ${FOCO}">
                        <span class="truncate">${esc(v.texto)}</span>
                        <span class="shrink-0 text-xs text-stone-500">${v.especie}</span>
                    </button>`).join('') : '<p class="px-2 py-3 text-sm text-stone-600">Sem sugestões.</p>'}
            </div>`;
    }

    // ---------- abrir / fechar ----------
    const estaAberto = () => !painel.classList.contains('hidden');

    function abrir() {
        atualizar();
        painel.classList.remove('hidden');
        painel.classList.add('flex');
    }

    function fechar() {
        painel.classList.add('hidden');
        painel.classList.remove('flex');
    }

    function verTodos() {
        const { modo, itens, texto } = atual;
        if (itens.length === 0) return;
        const titulo = modo === 'recomendados' ? null : `Resultados para “${texto.trim()}”`;
        fechar();
        window.BP.abrirBiblioteca(itens, titulo);
    }

    // ---------- eventos ----------
    input.addEventListener('focus', abrir);
    input.addEventListener('input', abrir);

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            verTodos();
        }
    });

    // Esc fecha só a busca (não chega ao modal por baixo)
    [input, painel].forEach((el) => el.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && estaAberto()) {
            e.stopPropagation();
            fechar();
            input.focus();
        }
    }));

    document.addEventListener('click', (e) => {
        if (e.target !== input && !painel.contains(e.target)) fechar();
    });

    painel.addEventListener('click', (e) => {
        if (e.target.closest('[data-ver-todos]')) return verTodos();

        const sugestao = e.target.closest('[data-termo]');
        if (sugestao) {
            input.value = sugestao.dataset.termo;
            atualizar();
            input.focus();
            return;
        }

        const bloco = e.target.closest('[data-id]');
        if (bloco) {
            const item = conteudos.find((c) => c.id === bloco.dataset.id);
            fechar();
            // gancho para o próximo passo (abrir o conteúdo em si)
            document.dispatchEvent(new CustomEvent('conteudo:abrir', { detail: item }));
        }
    });
})();
