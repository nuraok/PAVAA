// ============================================================
// alfinete.js — cursor em forma de alfinete + alfinete no estado escolhido
// depende de: recomendados.js (evento "recomendados:mudou" com detail.uf)
//
//  • Com o mouse em cima do mapa, o cursor vira um alfinete (a ponta é o ponto do clique).
//    O cursor de verdade fica escondido pelo Tailwind: `cursor-none` no #mapa.
//  • Ao clicar num estado, um alfinete se fixa nele; ao clicar em outro, o alfinete desliza
//    para lá; ao clicar no mesmo de novo (ou em "Limpar seleção"), ele some.
//
// (Alfinete em SVG, e não emoji, para ficar igual em qualquer sistema e poder mudar de cor.)
// ============================================================
(() => {
    const mapa = document.getElementById('mapa');
    const svg = mapa.querySelector('svg:not(.rosa)');   // (a rosa dos ventos também é um svg dentro do mapa)
    const NS = 'http://www.w3.org/2000/svg';

    // gota com a ponta em (0,0) e uma "bolinha" no meio
    const FORMA = 'M0,0 C-2,-4 -7,-8 -7,-13 A7,7 0 1,1 7,-13 C7,-8 2,-4 0,0 Z';

    const reduzido = () =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        (window.CONFIG && window.CONFIG.obter().movimento === 'reduzido');

    // ---------- cursor ----------
    const cursor = document.createElement('div');
    cursor.id = 'cursor-mapa';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.className = 'pointer-events-none fixed top-0 left-0 z-40 hidden';
    cursor.innerHTML = `
        <svg viewBox="-9 -22 18 23" class="h-9 w-7 drop-shadow-md">
            <path d="${FORMA}" fill="#fff" stroke="#1c1917" stroke-width="1.5" stroke-linejoin="round"/>
            <circle cx="0" cy="-13" r="2.8" fill="#1c1917"/>
        </svg>`;
    document.body.appendChild(cursor);

    // a ponta do alfinete (centro embaixo) fica exatamente sob o mouse
    const PONTA_X = 14, PONTA_Y = 34;

    let ultimoX = 0, ultimoY = 0;
    const mostrarCursor = (e) => {
        if (e.pointerType !== 'mouse') return;
        ultimoX = e.clientX; ultimoY = e.clientY;
        cursor.style.transform = `translate(${e.clientX - PONTA_X}px, ${e.clientY - PONTA_Y}px)`;
        cursor.classList.remove('hidden');
    };
    const esconderCursor = () => cursor.classList.add('hidden');

    // ao rolar sem mexer o mouse, o mapa sai de baixo do ponteiro: confere e esconde o alfinete
    let conferindo = false;
    window.addEventListener('scroll', () => {
        if (conferindo) return;
        conferindo = true;
        requestAnimationFrame(() => {
            conferindo = false;
            if (cursor.classList.contains('hidden')) return;
            const sob = document.elementFromPoint(ultimoX, ultimoY);
            if (!sob || !mapa.contains(sob)) esconderCursor();
        });
    }, { passive: true });

    mapa.addEventListener('pointerenter', mostrarCursor);
    mapa.addEventListener('pointermove', mostrarCursor);
    mapa.addEventListener('pointerleave', esconderCursor);
    window.addEventListener('blur', esconderCursor);
    document.addEventListener('modal:mudou', esconderCursor);

    // ---------- alfinete no estado ----------
    const alfinete = document.createElementNS(NS, 'g');
    alfinete.id = 'alfinete-mapa';
    alfinete.setAttribute('pointer-events', 'none');           // o clique passa para o estado
    alfinete.style.display = 'none';
    alfinete.innerHTML = `
        <path d="${FORMA}" fill="#1c1917" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>
        <circle cx="0" cy="-13" r="2.8" fill="#fff"/>`;
    svg.appendChild(alfinete);

    const TRANSICAO = 'transform 350ms ease';

    // um ponto bem "no meio" do estado: dentre os pontos de dentro, o mais afastado das bordas
    // (o centro da caixa nem sempre serve: estados finos como o PI ou costeiros como o RN e o RJ)
    const DIRECOES = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [Math.cos((k * Math.PI) / 4), Math.sin((k * Math.PI) / 4)]);
    const guardados = new Map();

    function pontoDentro(caminho) {
        if (guardados.has(caminho)) return guardados.get(caminho);

        const b = caminho.getBBox();
        const cx = b.x + b.width / 2;
        const cy = b.y + b.height / 2;
        const dentro = (x, y) => caminho.isPointInFill(new DOMPoint(x, y));
        const passo = Math.min(b.width, b.height) / 14;     // "régua" para medir a folga até a borda

        // folga: até onde dá para andar em 8 direções sem sair do estado
        const folga = (x, y) => {
            let menor = Infinity;
            for (const [dx, dy] of DIRECOES) {
                let d = 0;
                while (d < 10 && dentro(x + dx * passo * (d + 1), y + dy * passo * (d + 1))) d++;
                menor = Math.min(menor, d);
                if (menor === 0) break;
            }
            return menor;
        };

        let melhor = { x: cx, y: cy };
        let nota = -1;
        const n = 16;
        for (let i = 0; i <= n; i++) {
            for (let j = 0; j <= n; j++) {
                const x = b.x + (b.width * i) / n;
                const y = b.y + (b.height * j) / n;
                if (!dentro(x, y)) continue;
                // mais folga é melhor; no empate, o mais perto do centro
                const pontos = folga(x, y) - Math.hypot(x - cx, y - cy) / (Math.max(b.width, b.height) * 4);
                if (pontos > nota) { nota = pontos; melhor = { x, y }; }
            }
        }
        guardados.set(caminho, melhor);
        return melhor;
    }

    // coordenadas do estado -> coordenadas do SVG (cada estado tem a própria transform)
    function posicaoNoSvg(uf) {
        const caminho = svg.querySelector(`path.sm_state_BR${uf}`);
        const p = pontoDentro(caminho);
        const t = caminho.transform.baseVal.consolidate();
        const m = t ? t.matrix : new DOMMatrix();
        return { x: m.a * p.x + m.c * p.y + m.e, y: m.b * p.x + m.d * p.y + m.f };
    }

    let aparecendo = false;

    function colocar(uf) {
        const { x, y } = posicaoNoSvg(uf);
        const destino = `translate(${x}px, ${y}px)`;
        if (!aparecendo || reduzido()) {
            // primeira vez (ou sem animações): aparece direto no lugar, sem deslizar de longe
            alfinete.style.transition = 'none';
            alfinete.style.display = '';
            alfinete.style.transform = destino;
            alfinete.getBoundingClientRect();                  // força o navegador a aplicar
            alfinete.style.transition = TRANSICAO;
        } else {
            alfinete.style.transform = destino;                // desliza até o novo estado
        }
        aparecendo = true;
    }

    function tirar() {
        alfinete.style.display = 'none';
        aparecendo = false;
    }

    document.addEventListener('recomendados:mudou', (e) => {
        if (e.detail.origem !== 'mapa') return;
        if (e.detail.uf) colocar(e.detail.uf); else tirar();
    });
})();
