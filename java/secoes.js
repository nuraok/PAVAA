// ============================================================
// secoes.js — desenha as seções do container: Notícias e Sites
// depende de: noticias.js (NOTICIAS), sites.js (SITES), biblioteca.js (CORES_REGIAO), comum.js
//
//  • Notícias: a cada visita sorteia algumas da lista (QUANTIDADE_NOTICIAS).
//  • Sites: carrossel de largura total, com setas e arrastável com o mouse.
// ============================================================
(() => {
    const { esc, FOCO, icone } = window.BP;

    const QUANTIDADE_NOTICIAS = 4;

    const embaralhar = (lista) => {
        const a = [...lista];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    };

    // ---------- Notícias ----------
    function cardNoticia(n) {
        const cor = CORES_REGIAO[n.regiao] || '#888';
        const data = n.data
            ? new Date(`${n.data}T00:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
            : '';
        const capa = n.imagem
            ? `<img src="${esc(n.imagem)}" alt="" loading="lazy" class="size-full object-cover">`
            : `<div class="size-full" style="background:${cor}"></div>`;
        const conteudo = `
            <div class="aspect-video overflow-hidden">${capa}</div>
            <div class="p-4">
                <p class="text-xs text-stone-500">${esc(n.fonte)}${data ? ` · ${data}` : ''}</p>
                <h3 class="mt-1 font-bold leading-snug">${esc(n.titulo)}</h3>
                <p class="mt-2 text-sm text-stone-600">${esc(n.resumo)}</p>
                ${n.url ? '<p class="mt-3 text-sm font-semibold underline">Ler a notícia</p>' : ''}
            </div>`;
        const classe = 'block overflow-hidden rounded-2xl bg-white text-stone-900 shadow-md';
        return n.url
            ? `<a href="${esc(n.url)}" target="_blank" rel="noopener noreferrer" class="${classe} hover:shadow-lg ${FOCO}">${conteudo}</a>`
            : `<article class="${classe}">${conteudo}</article>`;
    }

    function desenharNoticias() {
        const secao = document.getElementById('noticias');
        if (!secao) return;
        const sorteadas = embaralhar(NOTICIAS).slice(0, QUANTIDADE_NOTICIAS);
        secao.innerHTML = `
            <h2 class="mb-4 text-3xl font-bold">Notícias</h2>
            <div class="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4">${sorteadas.map(cardNoticia).join('')}</div>`;
    }

    // ---------- Sites (carrossel) ----------
    function cardSite(s) {
        const banner = s.imagem
            ? `<img src="${esc(s.imagem)}" alt="" draggable="false" loading="lazy" class="size-full object-cover">`
            : `<div class="grid size-full place-items-center text-6xl font-bold text-white/70" style="background:${esc(s.cor || '#888')}">${esc(s.nome.charAt(0))}</div>`;
        return `
            <a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" draggable="false"
                class="w-72 shrink-0 snap-start overflow-hidden rounded-2xl bg-white text-stone-900 shadow-md hover:shadow-lg ${FOCO}">
                <div class="aspect-video overflow-hidden">${banner}</div>
                <div class="px-4 py-3">
                    <p class="truncate font-bold">${esc(s.nome)}</p>
                    <p class="truncate text-sm text-stone-600">${esc(s.descricao || '')}</p>
                </div>
            </a>`;
    }

    const classeSeta = `absolute top-[4.5rem] z-10 hidden size-11 place-items-center rounded-full bg-white text-stone-900 shadow-lg cursor-pointer hover:bg-stone-100 ${FOCO}`;

    function desenharSites() {
        const secao = document.getElementById('sites');
        if (!secao) return;
        secao.innerHTML = `
            <h2 class="mb-4 text-3xl font-bold">Sites</h2>
            <div class="relative">
                <button type="button" id="sites-anterior" aria-label="Sites anteriores" class="${classeSeta} left-2">${icone('esquerda', 'size-5')}</button>
                <div id="sites-faixa" class="flex cursor-grab snap-x snap-mandatory gap-4 overflow-x-auto pb-2 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    ${SITES.map(cardSite).join('')}
                </div>
                <button type="button" id="sites-proximo" aria-label="Próximos sites" class="${classeSeta} right-2">${icone('direita', 'size-5')}</button>
            </div>`;

        const faixa = secao.querySelector('#sites-faixa');
        const anterior = secao.querySelector('#sites-anterior');
        const proximo = secao.querySelector('#sites-proximo');

        // seta só aparece quando há para onde ir
        const atualizarSetas = () => {
            const max = faixa.scrollWidth - faixa.clientWidth;
            const mostrar = (botao, sim) => {
                botao.classList.toggle('hidden', !sim);
                botao.classList.toggle('grid', sim);
            };
            mostrar(anterior, faixa.scrollLeft > 4);
            mostrar(proximo, faixa.scrollLeft < max - 4);
        };

        const passo = () => Math.max(faixa.clientWidth * 0.8, 200);
        anterior.addEventListener('click', () => faixa.scrollBy({ left: -passo(), behavior: 'smooth' }));
        proximo.addEventListener('click', () => faixa.scrollBy({ left: passo(), behavior: 'smooth' }));
        faixa.addEventListener('scroll', atualizarSetas, { passive: true });
        window.addEventListener('resize', atualizarSetas);

        // arrastar com o mouse (toque e trackpad já rolam sozinhos)
        let arrastando = false, moveu = false, inicioX = 0, inicioScroll = 0;

        faixa.addEventListener('pointerdown', (e) => {
            if (e.pointerType !== 'mouse' || e.button !== 0) return;
            arrastando = true;
            moveu = false;
            inicioX = e.clientX;
            inicioScroll = faixa.scrollLeft;
            faixa.style.scrollSnapType = 'none';      // sem "puxões" enquanto arrasta
            faixa.classList.replace('cursor-grab', 'cursor-grabbing');
        });

        window.addEventListener('pointermove', (e) => {
            if (!arrastando) return;
            const dx = e.clientX - inicioX;
            if (Math.abs(dx) > 5) moveu = true;
            faixa.scrollLeft = inicioScroll - dx;
        });

        const soltar = () => {
            if (!arrastando) return;
            arrastando = false;
            faixa.style.scrollSnapType = '';           // volta a encaixar no card mais próximo
            faixa.classList.replace('cursor-grabbing', 'cursor-grab');
        };
        window.addEventListener('pointerup', soltar);
        window.addEventListener('pointercancel', soltar);

        // se arrastou, não abre o link do card onde o mouse foi solto
        faixa.addEventListener('click', (e) => {
            if (moveu) {
                e.preventDefault();
                e.stopPropagation();
                moveu = false;
            }
        }, true);

        atualizarSetas();
    }

    desenharNoticias();
    desenharSites();
})();
