// ============================================================
// modal.js — modal de Biblioteca (mosaico) e Salvos (grade)
// depende de: biblioteca.js e comum.js (window.BP)
// Estilo: só classes do Tailwind
//
// Cliques nos cards disparam o evento "conteudo:abrir" (visualizador.js).
// ============================================================
(() => {
    const { icone, capaHTML, esc, ROTULOS, FOCO, salvos, achar } = window.BP;

    const overlay = document.getElementById('modal-overlay');
    const titulo = document.getElementById('modal-titulo');
    const corpo = document.getElementById('modal-corpo');
    const btnFechar = document.getElementById('modal-fechar');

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

    // ---------- telas ----------
    // lista mostrada na biblioteca (todos, ou só os resultados de uma busca)
    let itensTela = conteudos;
    let tituloTela = null;

    function telaBiblioteca() {
        if (itensTela.length === 0) return vazio('Nenhum conteúdo encontrado.');
        const cards = itensTela.map((item) => `
            <article class="break-inside-avoid mb-4 bg-white text-stone-900 rounded-2xl overflow-hidden cursor-pointer" data-id="${esc(item.id)}">
                <div class="relative">
                    ${capaHTML(item, false)}
                    ${selo(item)}
                    ${botaoSalvar(item.id)}
                </div>
                <div class="px-3.5 pt-2.5 pb-3.5">
                    <h3 class="font-bold">${esc(item.titulo)}</h3>
                    <p class="mt-0.5 text-sm text-stone-600">${esc(item.regiao)} — ${esc(item.categoria)}</p>
                </div>
            </article>`).join('');
        return `<div class="columns-3xs gap-4">${cards}</div>`;
    }

    function telaSalvos() {
        const itens = conteudos.filter((c) => salvos.tem(c.id));
        if (itens.length === 0) {
            return vazio('Você ainda não salvou nada. Abra a biblioteca e toque no marcador de um conteúdo para guardá-lo aqui.');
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
        biblioteca: { nome: 'Biblioteca', desenhar: telaBiblioteca },
        salvos: { nome: 'Salvos', desenhar: telaSalvos }
    };

    // ---------- abrir / fechar ----------
    let telaAtual = null;
    let focoAnterior = null;

    const estaAberto = () => !overlay.classList.contains('hidden');

    function desenhar() {
        const tela = TELAS[telaAtual];
        titulo.textContent = (telaAtual === 'biblioteca' && tituloTela) || tela.nome;
        corpo.innerHTML = tela.desenhar();
    }

    // realça um item da lista (ao vir de um bloco da busca)
    function destacarItem(id) {
        const alvo = corpo.querySelector(`[data-id="${CSS.escape(id)}"]`);
        if (!alvo) return;
        alvo.scrollIntoView({ block: 'center' });
        alvo.classList.add('ring-4', 'ring-yellow-400');
    }

    function abrir(nome, opcoes = {}) {
        if (!TELAS[nome]) return;
        itensTela = opcoes.itens || conteudos;
        tituloTela = opcoes.titulo || null;
        if (!estaAberto()) focoAnterior = document.activeElement;
        telaAtual = nome;
        desenhar();
        corpo.scrollTop = 0;
        overlay.classList.remove('hidden');
        overlay.classList.add('flex');
        btnFechar.focus();
        if (opcoes.destacar) destacarItem(opcoes.destacar);
    }

    function fechar() {
        if (!estaAberto()) return;
        overlay.classList.add('hidden');
        overlay.classList.remove('flex');
        telaAtual = null;
        if (focoAnterior && focoAnterior.focus) focoAnterior.focus();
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

    // salvar / remover e clique no card
    corpo.addEventListener('click', (e) => {
        const botao = e.target.closest('[data-salvar]');
        if (botao) {
            salvos.alternar(botao.dataset.salvar);
            return;
        }

        const cartao = e.target.closest('[data-id]');
        if (cartao) {
            document.dispatchEvent(new CustomEvent('conteudo:abrir', {
                detail: achar(cartao.dataset.id)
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

    // usado pela busca (busca.js)
    window.BP.abrirBiblioteca = (itens, titulo, destacar) =>
        abrir('biblioteca', { itens, titulo, destacar });
})();
