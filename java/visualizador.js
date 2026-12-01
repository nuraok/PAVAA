// ============================================================
// visualizador.js — abre o conteúdo em si: dado escurecido, conteúdo no meio,
// informações num painel à direita e X no canto superior esquerdo.
// depende de: modal.js (window.BP), biblioteca.js, mapa.js (estadosBrasil)
//
// Vindo da biblioteca ou dos salvos, ganha setas ← → para passar ao conteúdo anterior /
// próximo da mesma lista (a seta some no primeiro e no último). O evento
// "conteudo:abrir" leva detail = { item, lista }; sem lista, não há setas.
//
// Vídeo e áudio ganham o botão "Adicionar à lista de áudio" (window.BP.listaAudio),
// que alimenta o futuro modal de sons ("lista-audio:mudou").
//
// Aceita, em item.midia:
//   foto        -> src (ou capa)
//   video       -> src ou video  (arquivo .mp4 ou link do YouTube)
//   audio       -> src ou audio  (arquivo .mp3 ou link do YouTube)
// ============================================================
(() => {
    const { icone, capaHTML, esc, ROTULOS, FOCO, youtubeId } = window.BP;

    // ---------- estrutura ----------
    const raiz = document.createElement('div');
    raiz.id = 'visualizador';
    raiz.className = 'hidden fixed inset-0 z-30 bg-black/85 focus:outline-none';
    raiz.setAttribute('tabindex', '-1');       // recebe o foco ao abrir (o espaço não aperta o X)
    raiz.setAttribute('role', 'dialog');
    raiz.setAttribute('aria-modal', 'true');
    raiz.setAttribute('aria-labelledby', 'visualizador-titulo');
    raiz.innerHTML = `
        <button type="button" id="visualizador-fechar" aria-label="Fechar"
            class="absolute top-4 left-4 z-10 size-11 grid place-items-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer ${FOCO}">${icone('fechar', 'size-5')}</button>
        <div class="flex size-full" data-fecha>
            <div class="relative min-w-0 flex-1" data-fecha>
                <button type="button" id="visualizador-anterior" aria-label="Conteúdo anterior"
                    class="hidden absolute left-4 top-1/2 z-10 size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer ${FOCO}">${icone('esquerda', 'size-6')}</button>
                <div id="visualizador-conteudo" data-fecha class="flex size-full flex-col items-center justify-center p-16"></div>
                <button type="button" id="visualizador-proximo" aria-label="Próximo conteúdo"
                    class="hidden absolute right-4 top-1/2 z-10 size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer ${FOCO}">${icone('direita', 'size-6')}</button>
            </div>
            <aside id="visualizador-info" class="w-80 shrink-0 m-3 rounded-3xl bg-white text-stone-900 p-6 overflow-y-auto"></aside>
        </div>`;
    document.body.appendChild(raiz);

    const btnFechar = raiz.querySelector('#visualizador-fechar');
    const areaConteudo = raiz.querySelector('#visualizador-conteudo');
    const areaInfo = raiz.querySelector('#visualizador-info');
    const btnAnterior = raiz.querySelector('#visualizador-anterior');
    const btnProximo = raiz.querySelector('#visualizador-proximo');

    // ---------- conteúdo ----------

    const nota = (texto) => `<p class="mt-4 text-sm text-white/70">${texto}</p>`;

    const placeholder = (item, proporcao) => `
        <div class="grid place-items-center w-[min(36rem,100%)] ${proporcao} rounded-3xl text-black/30 shadow-2xl"
            style="background:${window.BP.corDe(item)}">${icone(item.tipo, 'size-24')}</div>`;

    function conteudoHTML(item) {
        const m = item.midia || {};

        if (item.tipo === 'foto') {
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
            <p class="mt-1 text-sm text-stone-600">${esc(window.BP.regiaoDe(item))}${estado ? ` — ${esc(estado.nome)}` : ''}</p>
            <p class="text-sm text-stone-600">${esc(item.categorias.join(' · '))}</p>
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
    let lista = null;      // itens da biblioteca / salvos, na ordem em que aparecem
    let indice = -1;

    const estaAberto = () => !raiz.classList.contains('hidden');

    // mostra o item atual e acerta as setas (sem seta à esquerda no 1º, nem à direita no último)
    function desenhar() {
        areaConteudo.innerHTML = conteudoHTML(itemAtual);
        areaInfo.innerHTML = infoHTML(itemAtual);
        const tem = (mostrar, botao) => {
            botao.classList.toggle('hidden', !mostrar);
            botao.classList.toggle('grid', mostrar);
        };
        tem(lista !== null && indice > 0, btnAnterior);
        tem(lista !== null && indice < (lista ? lista.length - 1 : 0), btnProximo);
    }

    function abrir(item, contexto) {
        if (!item) return;
        if (!estaAberto()) focoAnterior = document.activeElement;
        itemAtual = item;
        indice = Array.isArray(contexto) ? contexto.findIndex((i) => i.id === item.id) : -1;
        lista = indice >= 0 && contexto.length > 1 ? contexto : null;
        desenhar();
        raiz.classList.remove('hidden');
        raiz.focus({ preventScroll: true });
    }

    // passa para o conteúdo anterior (-1) ou próximo (+1) da lista
    function ir(delta) {
        if (!lista) return;
        const novo = indice + delta;
        if (novo < 0 || novo >= lista.length) return;
        indice = novo;
        itemAtual = lista[novo];
        desenhar();
    }

    function fechar() {
        if (!estaAberto()) return;
        raiz.classList.add('hidden');
        areaConteudo.innerHTML = '';   // para vídeo e áudio ao fechar
        itemAtual = null;
        lista = null;
        indice = -1;
        if (focoAnterior && focoAnterior.focus) focoAnterior.focus();
    }

    // ---------- eventos ----------
    // detail = { item, lista }  (ou o próprio item, sem lista)
    document.addEventListener('conteudo:abrir', (e) => {
        const d = e.detail || {};
        abrir(d.item || d, d.lista);
    });

    btnAnterior.addEventListener('click', () => ir(-1));
    btnProximo.addEventListener('click', () => ir(1));

    btnFechar.addEventListener('click', fechar);

    // clicar no fundo escuro fecha
    raiz.addEventListener('click', (e) => {
        if (e.target === raiz || e.target.hasAttribute('data-fecha')) fechar();
    });

    // Esc fecha só o visualizador (captura: roda antes dos outros Esc da página)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && estaAberto()) {
            e.stopPropagation();
            fechar();
        }
    }, true);

    // ← → trocam de conteúdo (menos quando o foco está num player, onde as setas buscam no tempo)
    document.addEventListener('keydown', (e) => {
        if (!estaAberto() || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
        if (e.target.closest && e.target.closest('video, audio, input, select, textarea')) return;
        ir(e.key === 'ArrowLeft' ? -1 : 1);
    });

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
