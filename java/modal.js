// ============================================================
// modal.js — modal de Biblioteca (mosaico) e Salvos (grade)
// depende de: biblioteca.js e comum.js (window.BP)
// Estilo: só classes do Tailwind
//
// • A biblioteca aparece numa ordem aleatória, sorteada a cada vez que é aberta (os filtros e a
//   busca não embaralham de novo, e as setas do visualizador seguem a mesma ordem).
// • A barra de busca do header filtra a lista aqui dentro, ao vivo
//   (evento "busca:mudou", vindo de busca.js).
// • No topo, dois filtros pequenos: tipo e categoria.
// • Cliques nos cards disparam o evento "conteudo:abrir" (visualizador.js), levando
//   o item e a lista atual (para as setas ← → do visualizador).
// • Ao abrir/fechar dispara "modal:mudou" (detail: { aberto, tela }), usado pelo
//   player e pela busca.
// ============================================================
(() => {
    const { icone, capaHTML, esc, ROTULOS, FOCO, salvos, achar, ORDEM_TIPOS, pesquisar, CATEGORIAS, regiaoDe } = window.BP;

    const overlay = document.getElementById('modal-overlay');
    const titulo = document.getElementById('modal-titulo');
    const contagem = document.getElementById('modal-contagem');
    const filtros = document.getElementById('modal-filtros');
    const corpo = document.getElementById('modal-corpo');
    const btnFechar = document.getElementById('modal-fechar');

    // ---------- filtros: tipo e categoria ----------
    // fundo sólido para a lista de opções do navegador ficar legível
    const seletor = (id, nome, todos, opcoes) => `
        <select id="${id}" aria-label="${nome}"
            class="h-9 min-w-0 max-w-48 rounded-full bg-violet-800 px-3 text-sm text-white cursor-pointer hover:bg-violet-900 ${FOCO}">
            <option value="">${todos}</option>
            ${opcoes.map(([valor, texto]) => `<option value="${esc(valor)}">${esc(texto)}</option>`).join('')}
        </select>`;

    filtros.innerHTML =
        seletor('filtro-tipo', 'Filtrar por tipo', 'Todos os tipos', ORDEM_TIPOS.map((t) => [t, ROTULOS[t]])) +
        seletor('filtro-categoria', 'Filtrar por categoria', 'Todas as categorias', CATEGORIAS.map((c) => [c, c]));

    const filtroTipo = filtros.querySelector('#filtro-tipo');
    const filtroCategoria = filtros.querySelector('#filtro-categoria');

    // ---------- peças dos cards ----------
    const classeSalvar = (ativo) =>
        `absolute top-2 right-2 size-9 grid place-items-center rounded-full cursor-pointer ${FOCO} ` +
        (ativo ? 'bg-yellow-400 text-black [&_svg]:fill-current' : 'bg-black/70 text-white hover:bg-black');

    const botaoSalvar = (id) => {
        const ativo = salvos.tem(id);
        return `<button type="button" class="${classeSalvar(ativo)}" data-salvar="${esc(id)}"
            aria-pressed="${ativo}" aria-label="${ativo ? 'Remover dos salvos' : 'Salvar'}">${icone('salvar')}</button>`;
    };

    const selo = (item) =>
        `<span class="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 text-white text-xs" title="${ROTULOS[item.tipo]}">${icone(item.tipo)}<span>${ROTULOS[item.tipo]}</span></span>`;

    const seloIcone = (item) =>
        `<span class="absolute top-2.5 left-2.5 grid place-items-center p-1.5 rounded-full bg-black/70 text-white" title="${ROTULOS[item.tipo]}">${icone(item.tipo, 'size-[1.2em]')}</span>`;

    const vazio = (texto) =>
        `<p class="max-w-[36ch] mx-auto mt-[12vh] text-center text-lg leading-normal">${texto}</p>`;

    // ---------- ordem aleatória da biblioteca ----------
    function embaralhar(lista) {
        const a = [...lista];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    let ordemBiblioteca = conteudos;     // sorteada em abrir('biblioteca')

    // ---------- telas ----------
    function telaBiblioteca(itens) {
        if (itens.length === 0) return vazio('Nenhum conteúdo encontrado.');
        const cards = itens.map((item) => `
            <article class="break-inside-avoid mb-4 bg-white text-stone-900 rounded-2xl overflow-hidden cursor-pointer" data-id="${esc(item.id)}">
                <div class="relative">
                    ${capaHTML(item, false)}
                    ${selo(item)}
                    ${botaoSalvar(item.id)}
                </div>
                <div class="px-3.5 pt-2.5 pb-3.5">
                    <h3 class="font-bold">${esc(item.titulo)}</h3>
                    <p class="mt-0.5 text-sm text-stone-600">${esc(regiaoDe(item))} — ${esc(item.categorias.join(' · '))}</p>
                </div>
            </article>`).join('');
        return `<div class="columns-3xs gap-4">${cards}</div>`;
    }

    function telaSalvos(itens) {
        if (itens.length === 0) {
            return conteudos.some((c) => salvos.tem(c.id))
                ? vazio('Nenhum item salvo combina com a busca.')
                : vazio('Você ainda não salvou nada. Abra a biblioteca e toque no marcador de um conteúdo para guardá-lo aqui.');
        }
        const quadrados = itens.map((item) => `
            <article class="relative aspect-square rounded-2xl overflow-hidden bg-white cursor-pointer" data-id="${esc(item.id)}" title="${esc(item.titulo)}">
                ${capaHTML(item, true)}
                ${seloIcone(item)}
                ${botaoSalvar(item.id)}
                <span class="absolute inset-x-0 bottom-0 px-2.5 pt-6 pb-2 bg-linear-to-t from-black/75 to-transparent text-white text-sm font-semibold">${esc(item.titulo)}</span>
            </article>`).join('');
        return `<div class="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3.5">${quadrados}</div>`;
    }

    const TELAS = {
        biblioteca: {
            nome: 'Biblioteca',
            lista: () => ordemBiblioteca,
            desenhar: telaBiblioteca
        },
        salvos: {
            nome: 'Salvos',
            lista: () => conteudos.filter((c) => salvos.tem(c.id)),
            desenhar: telaSalvos
        }
    };

    // ---------- estado ----------
    let telaAtual = null;
    let focoAnterior = null;
    let texto = '';     // o que está escrito na barra de busca do header

    const estaAberto = () => !overlay.classList.contains('hidden');

    // itens da tela, depois da busca (header) e dos filtros (tipo e categoria)
    function itensDaTela() {
        return pesquisar(texto, TELAS[telaAtual].lista()).filter((i) =>
            (!filtroTipo.value || i.tipo === filtroTipo.value) &&
            (!filtroCategoria.value || i.categorias.includes(filtroCategoria.value)));
    }

    function desenhar() {
        const itens = itensDaTela();
        titulo.textContent = TELAS[telaAtual].nome;
        contagem.textContent = `(${itens.length})`;
        corpo.innerHTML = TELAS[telaAtual].desenhar(itens);
    }

    // realça um item da lista (ao vir de um bloco da busca)
    function destacarItem(id) {
        const alvo = corpo.querySelector(`[data-id="${CSS.escape(id)}"]`);
        if (!alvo) return;
        alvo.scrollIntoView({ block: 'center' });
        alvo.classList.add('ring-4', 'ring-yellow-400');
    }

    const avisar = (aberto, tela) =>
        document.dispatchEvent(new CustomEvent('modal:mudou', { detail: { aberto, tela } }));

    function abrir(nome, opcoes = {}) {
        if (!TELAS[nome]) return;
        if (!estaAberto()) focoAnterior = document.activeElement;
        telaAtual = nome;
        if (nome === 'biblioteca') ordemBiblioteca = embaralhar(conteudos);   // nova ordem a cada abertura
        texto = window.BP.textoBusca ? window.BP.textoBusca() : '';
        filtroTipo.value = '';
        filtroCategoria.value = '';
        desenhar();
        corpo.scrollTop = 0;
        overlay.classList.remove('hidden');
        overlay.classList.add('flex');
        corpo.focus({ preventScroll: true });      // o espaço só rola a lista (não aperta o X)
        if (opcoes.destacar) destacarItem(opcoes.destacar);
        avisar(true, nome);
    }

    function fechar() {
        if (!estaAberto()) return;
        overlay.classList.add('hidden');
        overlay.classList.remove('flex');
        telaAtual = null;
        if (focoAnterior && focoAnterior.focus) focoAnterior.focus();
        avisar(false, null);
    }

    // ---------- eventos ----------
    // links do sumário que abrem o modal
    document.querySelectorAll('#sumario a[data-modal]').forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            abrir(link.dataset.modal);
        });
    });

    // os outros links do sumário (mapa, notícias, sites) fecham o modal
    document.querySelectorAll('#sumario a:not([data-modal])').forEach((link) => {
        link.addEventListener('click', fechar);
    });

    btnFechar.innerHTML = icone('fechar', 'size-5');
    btnFechar.addEventListener('click', fechar);

    // clicar na margem escura fecha
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) fechar();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') fechar();
    });

    // a busca do header filtra a lista ao vivo
    document.addEventListener('busca:mudou', (e) => {
        if (!estaAberto()) return;
        texto = e.detail.texto;
        desenhar();
        corpo.scrollTop = 0;
    });

    // filtros de tipo e categoria
    filtros.addEventListener('change', () => {
        desenhar();
        corpo.scrollTop = 0;
    });

    // salvar / remover e clique no card
    corpo.addEventListener('click', (e) => {
        const botao = e.target.closest('[data-salvar]');
        if (botao) {
            salvos.alternar(botao.dataset.salvar);
            return;
        }

        const cartao = e.target.closest('[data-id]');
        if (cartao) {
            // a lista (já filtrada) deixa o visualizador passar ao anterior / próximo
            document.dispatchEvent(new CustomEvent('conteudo:abrir', {
                detail: { item: achar(cartao.dataset.id), lista: itensDaTela() }
            }));
        }
    });

    // quando algo é salvo/removido (aqui ou no visualizador), atualiza a tela
    document.addEventListener('salvos:mudou', (e) => {
        if (!estaAberto()) return;
        if (telaAtual === 'salvos') {
            const rolagem = corpo.scrollTop;
            desenhar();                      // o item some da grade
            corpo.scrollTop = rolagem;
            return;
        }
        const ativo = e.detail.ativo;
        corpo.querySelectorAll(`[data-salvar="${CSS.escape(e.detail.id)}"]`).forEach((botao) => {
            botao.className = classeSalvar(ativo);
            botao.setAttribute('aria-pressed', ativo);
            botao.setAttribute('aria-label', ativo ? 'Remover dos salvos' : 'Salvar');
        });
    });

    // usado pela busca (busca.js): abre a biblioteca já filtrada pelo texto do header
    window.BP.abrirBiblioteca = (destacar) => abrir('biblioteca', { destacar });
})();
