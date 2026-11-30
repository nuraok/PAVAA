// ============================================================
// secoes.js — desenha as seções do container: Notícias e Sites
// depende de: noticias.js (NOTICIAS), sites.js (SITES), biblioteca.js (CORES_REGIAO), comum.js
//
//  • Notícias: a cada visita sorteia algumas da lista (QUANTIDADE_NOTICIAS).
//  • Sites: carrossel de um site por vez, em loop: troca sozinho, com setas, pontinhos e
//    arrastando com o mouse. Respeita a configuração "Animações reduzidas" (window.CONFIG).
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

    // ---------- Sites (carrossel de um site por vez, em loop) ----------
    //
    //   ┌──────────────────────────┐
    //   │  banner (1 site por vez) │  <- arrasta com o mouse, rola de lado, troca sozinho
    //   ├──────────────────────────┤
    //   │  ‹   nome do site   ›    │  <- setas para trocar
    //   ├──────────────────────────┤
    //   │       ● ○ ○ ○ ○ ○        │  <- pontinhos (clicáveis)
    //   └──────────────────────────┘
    //
    // Loop: a faixa tem uma cópia do último site antes do primeiro e uma cópia do primeiro
    // depois do último; ao parar numa cópia, volta (sem animação) para o site de verdade.

    const INTERVALO_SITES = 6000;      // troca sozinho a cada 6 s

    const bannerSite = (s, copia) => {
        const arte = s.imagem
            ? `<img src="${esc(s.imagem)}" alt="" draggable="false" loading="lazy" class="size-full object-cover">`
            : `<div class="grid size-full place-items-center px-6 text-center text-4xl font-bold text-white/90" style="background:${esc(s.cor || '#888')}">${esc(s.nome)}</div>`;
        // o link por teclado fica na barra do nome; o banner só serve ao mouse
        return `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" draggable="false" tabindex="-1" aria-hidden="true"
            ${copia ? 'data-copia' : ''} class="block aspect-[5/2] max-h-104 w-full shrink-0 snap-center overflow-hidden">${arte}</a>`;
    };

    const classeSetaSite = `grid size-10 shrink-0 place-items-center rounded-full cursor-pointer hover:bg-stone-100 ${FOCO}`;

    function desenharSites() {
        const secao = document.getElementById('sites');
        if (!secao || SITES.length === 0) return;

        const n = SITES.length;
        const varios = n > 1;
        const faixaHTML = (varios ? [SITES[n - 1]] : []).map((s) => bannerSite(s, true)).join('')
            + SITES.map((s) => bannerSite(s, false)).join('')
            + (varios ? [SITES[0]] : []).map((s) => bannerSite(s, true)).join('');

        secao.innerHTML = `
            <h2 class="mb-4 px-8 text-3xl font-bold">Sites</h2>
            <div id="sites-carrossel" role="region" aria-roledescription="carrossel" aria-label="Sites recomendados"
                class="overflow-hidden bg-white text-stone-900 shadow-md">
                <div id="sites-faixa" class="flex cursor-grab snap-x snap-mandatory overflow-x-auto select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">${faixaHTML}</div>
                <div class="flex items-center gap-4 border-t border-stone-300 px-6 py-4">
                    <button type="button" id="sites-anterior" aria-label="Site anterior" class="${classeSetaSite} ${varios ? '' : 'invisible'}">${icone('esquerda', 'size-5')}</button>
                    <a id="sites-nome" target="_blank" rel="noopener noreferrer" class="min-w-0 flex-1 rounded-lg px-2 text-center ${FOCO}">
                        <span id="sites-nome-texto" class="block truncate text-lg font-bold"></span>
                        <span id="sites-nome-descricao" class="block truncate text-sm text-stone-600"></span>
                    </a>
                    <button type="button" id="sites-proximo" aria-label="Próximo site" class="${classeSetaSite} ${varios ? '' : 'invisible'}">${icone('direita', 'size-5')}</button>
                </div>
                <div id="sites-pontos" class="flex items-center justify-center gap-2 border-t border-stone-300 px-6 py-4">
                    ${varios ? SITES.map((s, i) => `<button type="button" data-ponto="${i}" aria-label="Ir para ${esc(s.nome)}" class="size-2.5 rounded-full bg-stone-300 cursor-pointer hover:bg-stone-400 ${FOCO}"></button>`).join('') : ''}
                </div>
            </div>`;

        const root = secao.querySelector('#sites-carrossel');
        const faixa = secao.querySelector('#sites-faixa');
        const nome = secao.querySelector('#sites-nome');
        const nomeTexto = secao.querySelector('#sites-nome-texto');
        const nomeDescricao = secao.querySelector('#sites-nome-descricao');
        const pontos = [...secao.querySelectorAll('[data-ponto]')];
        const largura = () => faixa.clientWidth;

        // ---- qual site está na tela ----
        let mostrado = -1;
        const indiceAtual = () => {
            const k = Math.round(faixa.scrollLeft / largura());      // posição na faixa (com as cópias)
            return varios ? (((k - 1) % n) + n) % n : 0;
        };

        function atualizarNome() {
            const i = indiceAtual();
            if (i === mostrado) return;
            mostrado = i;
            const s = SITES[i];
            nome.href = s.url;
            nome.setAttribute('aria-label', `Abrir ${s.nome}`);
            nomeTexto.textContent = s.nome;
            nomeDescricao.textContent = s.descricao || '';
            pontos.forEach((ponto, k) => {
                const ativo = k === i;
                ponto.classList.toggle('bg-stone-800', ativo);
                ponto.classList.toggle('bg-stone-300', !ativo);
                ponto.classList.toggle('w-6', ativo);          // o ponto atual fica alongado
                ponto.setAttribute('aria-current', ativo);
            });
        }

        // ---- movimento ----
        const reduzido = () =>
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            (window.CONFIG && window.CONFIG.obter().movimento === 'reduzido');
        const suave = () => (reduzido() ? 'auto' : 'smooth');

        const irParaPosicao = (k) => faixa.scrollTo({ left: k * largura(), behavior: suave() });
        const irPara = (i) => irParaPosicao(i + 1);                    // i = site de verdade (0..n-1)
        const proximo = () => irParaPosicao(Math.round(faixa.scrollLeft / largura()) + 1);
        const anterior = () => irParaPosicao(Math.round(faixa.scrollLeft / largura()) - 1);

        // sem animação (para o "salto" do loop e o ajuste inicial)
        function saltar(k) {
            faixa.style.scrollSnapType = 'none';
            faixa.scrollLeft = k * largura();
            requestAnimationFrame(() => { faixa.style.scrollSnapType = ''; });
        }

        // parou numa cópia? volta para o site de verdade (visualmente idêntico)
        function fecharLoop() {
            if (!varios) return;
            const k = Math.round(faixa.scrollLeft / largura());
            if (k === 0) saltar(n);
            else if (k === n + 1) saltar(1);
        }

        let esperaFim;
        faixa.addEventListener('scroll', () => {
            atualizarNome();
            clearTimeout(esperaFim);
            esperaFim = setTimeout(() => { if (!arrastando) fecharLoop(); }, 120);
        }, { passive: true });

        secao.querySelector('#sites-anterior').addEventListener('click', anterior);
        secao.querySelector('#sites-proximo').addEventListener('click', proximo);
        secao.querySelector('#sites-pontos').addEventListener('click', (e) => {
            const ponto = e.target.closest('[data-ponto]');
            if (ponto) irPara(Number(ponto.dataset.ponto));
        });

        // ---- arrastar com o mouse (toque e trackpad já rolam sozinhos) ----
        let arrastando = false, moveu = false, inicioX = 0, inicioScroll = 0;

        faixa.addEventListener('pointerdown', (e) => {
            if (e.pointerType !== 'mouse' || e.button !== 0 || !varios) return;
            arrastando = true;
            moveu = false;
            inicioX = e.clientX;
            inicioScroll = faixa.scrollLeft;
            faixa.style.scrollSnapType = 'none';           // sem "puxões" enquanto arrasta
            faixa.classList.replace('cursor-grab', 'cursor-grabbing');
        });

        window.addEventListener('pointermove', (e) => {
            if (!arrastando) return;
            const dx = e.clientX - inicioX;
            if (Math.abs(dx) > 5) moveu = true;
            faixa.scrollLeft = inicioScroll - dx;
        });

        const soltar = (e) => {
            if (!arrastando) return;
            arrastando = false;
            faixa.style.scrollSnapType = '';
            faixa.classList.replace('cursor-grabbing', 'cursor-grab');
            // arrastou o bastante: vai para o vizinho; senão, volta para o mesmo
            const dx = e && e.clientX !== undefined ? e.clientX - inicioX : 0;
            const base = Math.round(inicioScroll / largura());
            const alvo = Math.abs(dx) > 50 ? base + (dx < 0 ? 1 : -1) : base;
            irParaPosicao(Math.min(Math.max(alvo, 0), n + 1));
        };
        window.addEventListener('pointerup', soltar);
        window.addEventListener('pointercancel', soltar);

        // se arrastou, não abre o link do banner onde o mouse foi solto
        faixa.addEventListener('click', (e) => {
            if (moveu) {
                e.preventDefault();
                e.stopPropagation();
                moveu = false;
            }
        }, true);

        // ---- troca sozinho de tempos em tempos ----
        let parado = false;           // mouse em cima ou foco dentro
        let naTela = true;            // seção visível
        root.addEventListener('mouseenter', () => { parado = true; });
        root.addEventListener('mouseleave', () => { parado = false; });
        root.addEventListener('focusin', () => { parado = true; });
        root.addEventListener('focusout', () => { parado = false; });
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(([e]) => { naTela = e.isIntersecting; }, { threshold: 0.4 }).observe(root);
        }

        if (varios) {
            setInterval(() => {
                if (parado || arrastando || !naTela || document.hidden || reduzido()) return;
                proximo();
            }, INTERVALO_SITES);
        }

        // ---- começo: no primeiro site de verdade (depois da cópia) ----
        if (varios) saltar(1);
        atualizarNome();
        window.addEventListener('resize', () => saltar(indiceAtual() + 1));
    }

    desenharNoticias();
    desenharSites();
})();
