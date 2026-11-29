// ============================================================
// visualizador.js — abre o conteúdo em si: dado escurecido, conteúdo no meio,
// informações num painel à direita e X no canto superior esquerdo.
// depende de: modal.js (window.BP), biblioteca.js, mapa.js (estadosBrasil)
//
// Vídeo e áudio ganham o botão "Adicionar à lista de áudio" (window.BP.listaAudio),
// que alimenta o futuro modal de sons ("lista-audio:mudou").
//
// Aceita, em item.midia:
//   foto/imagem -> src (ou capa)
//   video       -> src ou video  (arquivo .mp4 ou link do YouTube)
//   audio       -> src ou audio  (arquivo .mp3 ou link do YouTube)
// ============================================================
(() => {
    const { icone, capaHTML, esc, ROTULOS, FOCO, youtubeId } = window.BP;

    // ---------- estrutura ----------
    const raiz = document.createElement('div');
    raiz.id = 'visualizador';
    raiz.className = 'hidden fixed inset-0 z-30 bg-black/85';
    raiz.setAttribute('role', 'dialog');
    raiz.setAttribute('aria-modal', 'true');
    raiz.setAttribute('aria-labelledby', 'visualizador-titulo');
    raiz.innerHTML = `
        <button type="button" id="visualizador-fechar" aria-label="Fechar"
            class="absolute top-4 left-4 z-10 size-11 grid place-items-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer ${FOCO}">${icone('fechar', 'size-5')}</button>
        <div class="flex size-full">
            <div id="visualizador-conteudo" class="flex-1 min-w-0 flex flex-col items-center justify-center p-16"></div>
            <aside id="visualizador-info" class="w-80 shrink-0 m-3 rounded-3xl bg-white text-stone-900 p-6 overflow-y-auto"></aside>
        </div>`;
    document.body.appendChild(raiz);

    const btnFechar = raiz.querySelector('#visualizador-fechar');
    const areaConteudo = raiz.querySelector('#visualizador-conteudo');
    const areaInfo = raiz.querySelector('#visualizador-info');

    // ---------- conteúdo ----------

    const nota = (texto) => `<p class="mt-4 text-sm text-white/70">${texto}</p>`;

    const placeholder = (item, proporcao) => `
        <div class="grid place-items-center w-[min(36rem,100%)] ${proporcao} rounded-3xl text-black/30 shadow-2xl"
            style="background:${CORES_REGIAO[item.regiao] || '#888'}">${icone(item.tipo, 'size-24')}</div>`;

    function conteudoHTML(item) {
        const m = item.midia || {};

        if (item.tipo === 'foto' || item.tipo === 'imagem') {
            const src = m.src || m.capa;
            return src
                ? `<img src="${esc(src)}" alt="${esc(item.titulo)}" class="max-h-[80vh] max-w-full object-contain rounded-xl shadow-2xl">`
                : placeholder(item, 'aspect-square') + nota('Imagem ainda não adicionada.');
        }

        const yt = youtubeId(item.tipo === 'video' ? (m.video || m.src) : (m.audio || m.src));
        if (yt) {
            return `<iframe src="https://www.youtube-nocookie.com/embed/${yt}" title="${esc(item.titulo)}"
                class="w-full max-w-4xl aspect-video rounded-xl shadow-2xl"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
        }

        if (item.tipo === 'video') {
            const src = m.video || m.src;
            return src
                ? `<video src="${esc(src)}" ${m.capa ? `poster="${esc(m.capa)}"` : ''} controls class="max-h-[80vh] max-w-full rounded-xl bg-black shadow-2xl"></video>`
                : placeholder(item, 'aspect-video') + nota('Vídeo ainda não adicionado.');
        }

        // áudio
        const src = m.audio || m.src;
        return `<div class="relative size-72 rounded-3xl overflow-hidden shadow-2xl">${capaHTML(item, true)}</div>`
            + (src ? `<audio src="${esc(src)}" controls class="mt-6 w-full max-w-md"></audio>` : nota('Áudio ainda não adicionado.'));
    }

    // ---------- informações ----------
    function infoHTML(item) {
        const estado = item.estado && estadosBrasil[item.estado];
        const salvo = window.BP.salvo(item.id);
        const { temSom, listaAudio } = window.BP;
        const naLista = listaAudio.tem(item.id);
        const total = listaAudio.ids().length;
        return `
            <span class="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-2.5 py-1 text-xs text-white">${icone(item.tipo)}${ROTULOS[item.tipo]}</span>
            <h2 id="visualizador-titulo" class="mt-3 text-2xl font-bold">${esc(item.titulo)}</h2>
            <p class="mt-1 text-sm text-stone-600">${esc(item.regiao)}${estado ? ` — ${esc(estado.nome)}` : ''}</p>
            <p class="text-sm text-stone-600">${esc(item.categoria)}</p>
            <p class="mt-4 leading-relaxed">${esc(item.descricao)}</p>
            <button type="button" data-salvar-visualizador aria-pressed="${salvo}"
                class="mt-6 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 font-semibold cursor-pointer ${FOCO} ${salvo ? 'bg-yellow-400 text-black [&_svg]:fill-current' : 'bg-stone-900 text-white hover:bg-black'}">
                ${icone('salvar')}<span>${salvo ? 'Salvo' : 'Salvar'}</span>
            </button>
            ${temSom(item) ? `
            <button type="button" data-lista-visualizador aria-pressed="${naLista}"
                class="mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 font-semibold cursor-pointer ${FOCO} ${naLista ? 'bg-violet-600 text-white hover:bg-violet-700' : 'bg-stone-100 text-stone-900 hover:bg-stone-200'}">
                ${icone('lista')}<span>${naLista ? 'Remover da lista de áudio' : 'Adicionar à lista de áudio'}</span>
            </button>
            <p class="mt-2 text-center text-xs text-stone-500">${total} ${total === 1 ? 'item' : 'itens'} na lista de áudio</p>` : ''}`;
    }

    // ---------- abrir / fechar ----------
    let itemAtual = null;
    let focoAnterior = null;

    const estaAberto = () => !raiz.classList.contains('hidden');

    function abrir(item) {
        if (!item) return;
        if (!estaAberto()) focoAnterior = document.activeElement;
        itemAtual = item;
        areaConteudo.innerHTML = conteudoHTML(item);
        areaInfo.innerHTML = infoHTML(item);
        raiz.classList.remove('hidden');
        btnFechar.focus();
    }

    function fechar() {
        if (!estaAberto()) return;
        raiz.classList.add('hidden');
        areaConteudo.innerHTML = '';   // para vídeo e áudio ao fechar
        itemAtual = null;
        if (focoAnterior && focoAnterior.focus) focoAnterior.focus();
    }

    // ---------- eventos ----------
    document.addEventListener('conteudo:abrir', (e) => abrir(e.detail));

    btnFechar.addEventListener('click', fechar);

    // clicar no fundo escuro fecha
    raiz.addEventListener('click', (e) => {
        if (e.target === raiz || e.target === areaConteudo || e.target === areaConteudo.parentElement) fechar();
    });

    // Esc fecha só o visualizador (captura: roda antes dos outros Esc da página)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && estaAberto()) {
            e.stopPropagation();
            fechar();
        }
    }, true);

    // salvar e lista de áudio (redesenha o painel e devolve o foco ao mesmo botão)
    areaInfo.addEventListener('click', (e) => {
        if (!itemAtual) return;
        const botao = e.target.closest('[data-salvar-visualizador], [data-lista-visualizador]');
        if (!botao) return;

        const salvar = botao.hasAttribute('data-salvar-visualizador');
        if (salvar) window.BP.alternarSalvo(itemAtual.id);
        else window.BP.listaAudio.alternar(itemAtual.id);

        areaInfo.innerHTML = infoHTML(itemAtual);
        areaInfo.querySelector(salvar ? '[data-salvar-visualizador]' : '[data-lista-visualizador]').focus();
    });
})();
