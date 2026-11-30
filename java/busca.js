// ============================================================
// busca.js — barra de busca do header
//
//   [ input ]
//   [ blocos recomendados / resultados ]  [ autocompletar ]
//
// • A barra de blocos fica SEMPRE visível embaixo do input.
//   - input vazio ... recomendados (sorteio da página ou do estado clicado no mapa)
//   - com texto ..... resultados; 1 de cada tipo, ou todos se for só um tipo ("video")
// • O autocompletar só aparece enquanto se digita e há o que sugerir. Quando aparece,
//   a barra de blocos encolhe para a esquerda (como a lista do navegador:
//   só texto, setas ↑ ↓ para escolher, Enter confirma, Esc fecha).
// • Clique em bloco: nos recomendados abre o visualizador; nos resultados leva à
//   biblioteca (com o bloco realçado).
// • Com a biblioteca ou os salvos abertos, a barra de blocos some: o input passa a
//   filtrar a lista do modal ao vivo (evento "busca:mudou") e só o autocompletar aparece.
// depende de: biblioteca.js, comum.js e recomendados.js (window.BP)
// ============================================================
(() => {
    const input = document.getElementById('busca');
    const area = document.getElementById('busca-area');
    const blocos = document.getElementById('busca-blocos');
    const sugestoes = document.getElementById('busca-sugestoes');
    const { esc, norm, quadrado, ORDEM_TIPOS, ROTULOS, FOCO, pesquisar, tipoExato } = window.BP;

    // ---------- busca ----------
    function buscar(texto) {
        const q = norm(texto);
        if (!q) return { modo: 'recomendados', itens: conteudos, mostrados: window.BP.recomendados.itens() };

        const itens = pesquisar(texto);
        if (tipoExato(q)) return { modo: 'tipo', itens, mostrados: itens };

        // 1 de cada tipo, o mais relevante primeiro
        const mostrados = ORDEM_TIPOS.map((t) => itens.find((i) => i.tipo === t)).filter(Boolean);
        return { modo: 'geral', itens, mostrados };
    }

    // ---------- autocompletar ----------
    const VOCABULARIO = [
        ...ORDEM_TIPOS.map((t) => ROTULOS[t]),
        ...Object.keys(CORES_REGIAO),
        ...new Set(conteudos.map((c) => c.categoria)),
        ...conteudos.map((i) => i.titulo)
    ];

    function sugerir(texto) {
        const q = norm(texto);
        if (!q) return [];
        return VOCABULARIO
            .filter((v) => norm(v).includes(q) && norm(v) !== q)
            .sort((a, b) => Number(!norm(a).startsWith(q)) - Number(!norm(b).startsWith(q)))
            .slice(0, 8);
    }

    // destaca a parte digitada
    function realcar(termo, texto) {
        const q = norm(texto);
        const i = norm(termo).indexOf(q);
        if (i < 0 || norm(termo).length !== termo.length) return esc(termo);
        return `${esc(termo.slice(0, i))}<strong>${esc(termo.slice(i, i + q.length))}</strong>${esc(termo.slice(i + q.length))}`;
    }

    // ---------- estado ----------
    let atual = { modo: 'recomendados', itens: [], texto: '' };
    let lista = [];            // sugestões visíveis
    let ativa = -1;            // sugestão destacada pelas setas
    let aberto = true;         // o autocompletar pode aparecer (Esc / clicar fora fecham)
    let emModal = false;       // biblioteca / salvos abertos: o input filtra o modal
    const placeholderOriginal = input.placeholder;

    // ---------- desenho ----------
    const acao = (atributo, texto) =>
        `<button type="button" ${atributo} class="underline cursor-pointer text-stone-700 hover:text-black ${FOCO}">${texto}</button>`;

    function desenharBlocos() {
        if (emModal) return;     // dentro do modal não há barra de blocos
        const texto = input.value;
        const r = buscar(texto);
        atual = { modo: r.modo, itens: r.itens, texto };

        const rec = r.modo === 'recomendados';
        const rotulo = rec ? window.BP.recomendados.rotulo()
            : r.modo === 'tipo' ? `Todos: ${ROTULOS[r.itens[0].tipo]}`
            : 'Resultados';

        const acoes = [];
        if (rec) {
            if (window.BP.recomendados.temEstado()) acoes.push(acao('data-limpar', 'Limpar seleção'));
            acoes.push(acao('data-ver-todos', 'Ver toda a biblioteca'));
        } else if (r.itens.length > r.mostrados.length) {
            acoes.push(acao('data-ver-todos', `Ver todos os ${r.itens.length} resultados`));
        }

        const corpo = r.mostrados.length
            ? `<div class="flex gap-2 overflow-x-auto">${r.mostrados.map((i) => quadrado(i, { regiao: rec, tamanho: 'h-28 min-w-24 max-w-32 flex-1' })).join('')}</div>`
            : `<p class="py-8 text-center text-sm text-stone-600">Nada encontrado para “${esc(texto.trim())}”.</p>`;

        blocos.innerHTML = `
            <div class="mb-1.5 flex items-baseline justify-between gap-3 text-xs">
                <p class="truncate text-stone-500">${esc(rotulo)}</p>
                <div class="flex shrink-0 gap-3">${acoes.join('')}</div>
            </div>
            ${corpo}`;
    }

    function desenharSugestoes() {
        lista = aberto ? sugerir(input.value) : [];
        if (ativa >= lista.length) ativa = -1;

        const visivel = lista.length > 0;
        sugestoes.classList.toggle('hidden', !visivel);

        // no modal só o autocompletar aparece, sozinho, na largura do input
        blocos.classList.toggle('hidden', emModal);
        area.classList.toggle('h-40', !emModal);
        area.classList.toggle('hidden', emModal && !visivel);
        sugestoes.classList.toggle('w-full', emModal);
        sugestoes.classList.toggle('max-h-72', emModal);
        sugestoes.classList.toggle('w-[38%]', !emModal);
        input.setAttribute('aria-expanded', visivel);
        if (ativa >= 0) input.setAttribute('aria-activedescendant', `sugestao-${ativa}`);
        else input.removeAttribute('aria-activedescendant');

        sugestoes.innerHTML = lista.map((termo, i) => `
            <div role="option" id="sugestao-${i}" aria-selected="${i === ativa}" data-termo="${esc(termo)}"
                class="truncate rounded-lg px-2.5 py-1.5 cursor-pointer ${i === ativa ? 'bg-stone-200' : 'hover:bg-stone-100'}">${realcar(termo, input.value)}</div>`).join('');
    }

    function atualizar() {
        desenharBlocos();
        desenharSugestoes();
    }

    // ---------- ações ----------
    // leva à biblioteca com os resultados (e realça o bloco clicado, se houver)
    // (o modal usa o texto que já está no input; dentro dele, a lista já é filtrada ao vivo)
    function irParaBiblioteca(destacar) {
        if (emModal || atual.itens.length === 0) return;
        aberto = false;
        desenharSugestoes();
        window.BP.abrirBiblioteca(destacar);
    }

    // avisa o modal (biblioteca / salvos) que o texto mudou
    const notificar = () =>
        document.dispatchEvent(new CustomEvent('busca:mudou', { detail: { texto: input.value } }));

    function escolher(termo) {
        input.value = termo;
        ativa = -1;
        aberto = false;      // como no navegador: escolheu, a lista fecha
        atualizar();
        notificar();
        input.focus();
    }

    // ---------- eventos ----------
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-controls', 'busca-sugestoes');
    input.setAttribute('aria-expanded', 'false');

    input.addEventListener('input', () => {
        ativa = -1;
        aberto = true;
        atualizar();
        notificar();
    });

    input.addEventListener('focus', () => {
        aberto = true;
        desenharSugestoes();
    });

    input.addEventListener('keydown', (e) => {
        const visivel = lista.length > 0;

        if (e.key === 'ArrowDown' && visivel) {
            e.preventDefault();
            ativa = (ativa + 1) % lista.length;
            desenharSugestoes();
        } else if (e.key === 'ArrowUp' && visivel) {
            e.preventDefault();
            ativa = ativa <= 0 ? lista.length - 1 : ativa - 1;
            desenharSugestoes();
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (visivel && ativa >= 0) escolher(lista[ativa]);
            else irParaBiblioteca();
        } else if (e.key === 'Escape' && visivel) {
            e.stopPropagation();   // fecha só a lista (não o modal por baixo)
            aberto = false;
            desenharSugestoes();
        }
    });

    // escolher com o mouse (mousedown não tira o foco do input)
    sugestoes.addEventListener('mousedown', (e) => e.preventDefault());
    sugestoes.addEventListener('click', (e) => {
        const opcao = e.target.closest('[data-termo]');
        if (opcao) escolher(opcao.dataset.termo);
    });

    // clicar fora fecha só o autocompletar; a barra de blocos continua
    document.addEventListener('click', (e) => {
        const dentro = e.composedPath().includes(sugestoes) || e.target === input;
        if (!dentro && aberto) {
            aberto = false;
            desenharSugestoes();
        }
    });

    // blocos e ações da barra
    blocos.addEventListener('click', (e) => {
        if (e.target.closest('[data-limpar]')) return window.BP.recomendados.limpar();
        if (e.target.closest('[data-ver-todos]')) return irParaBiblioteca();

        const bloco = e.target.closest('[data-id]');
        if (!bloco) return;
        if (atual.modo === 'recomendados') {
            document.dispatchEvent(new CustomEvent('conteudo:abrir', { detail: { item: window.BP.achar(bloco.dataset.id) } }));
        } else {
            irParaBiblioteca(bloco.dataset.id);
        }
    });

    // o mapa mudou os recomendados: limpa o texto para a barra mostrá-los
    document.addEventListener('recomendados:mudou', (e) => {
        if (e.detail.origem === 'mapa' && input.value) {
            input.value = '';
            notificar();
        }
        ativa = -1;
        atualizar();
    });

    // entrou/saiu da biblioteca ou dos salvos
    document.addEventListener('modal:mudou', (e) => {
        emModal = e.detail.aberto;
        input.placeholder = !emModal ? placeholderOriginal
            : e.detail.tela === 'salvos' ? 'Buscar nos salvos' : 'Buscar na biblioteca';
        aberto = false;
        atualizar();
    });

    // o modal lê o texto atual ao abrir
    window.BP.textoBusca = () => input.value;

    atualizar();
})();
