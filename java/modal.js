// ============================================================
// modal.js — modal de Biblioteca (mosaico) e Salvos (grade)
// depende de: biblioteca.js (conteudos, CORES_REGIAO)
// Estilo: só classes do Tailwind (cores customizadas em src/input.css)
// ============================================================
(() => {
    const CHAVE_SALVOS = 'brasilplural:salvos';

    const overlay = document.getElementById('modal-overlay');
    const titulo = document.getElementById('modal-titulo');
    const corpo = document.getElementById('modal-corpo');
    const btnFechar = document.getElementById('modal-fechar');

    // ---------- ícones ----------
    const svg = (conteudo, tamanho = 'size-[1.1em]') =>
        `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${tamanho}">${conteudo}</svg>`;

    const DESENHOS = {
        foto: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
        imagem: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 9"/>',
        video: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z"/>',
        audio: '<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.2"/><circle cx="17" cy="16" r="2.2"/>',
        salvar: '<path d="M6 3h12v18l-6-4-6 4z"/>',
        fechar: '<path d="M6 6l12 12M18 6L6 18"/>'
    };

    const icone = (nome, tamanho) => svg(DESENHOS[nome], tamanho);

    const ROTULOS = { foto: 'Foto', imagem: 'Imagem', video: 'Vídeo', audio: 'Áudio' };

    // ---------- salvos (guardados no navegador) ----------
    function lerSalvos() {
        try {
            const v = JSON.parse(localStorage.getItem(CHAVE_SALVOS));
            return Array.isArray(v) ? v : [];
        } catch (e) {
            return [];
        }
    }

    function gravarSalvos() {
        try {
            localStorage.setItem(CHAVE_SALVOS, JSON.stringify([...salvos]));
        } catch (e) {
            // sem armazenamento: continua funcionando só durante a visita
        }
    }

    const salvos = new Set(lerSalvos());

    // ---------- helpers ----------
    const esc = (texto) =>
        String(texto).replace(/[&<>"']/g, (c) =>
            ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    const achar = (id) => conteudos.find((c) => c.id === id);

    // capa real, ou a cor da região enquanto não há foto
    function capaHTML(item, quadrada) {
        if (item.midia && item.midia.capa) {
            const cls = quadrada ? 'absolute inset-0 size-full object-cover' : 'block w-full h-auto';
            return `<img class="${cls}" src="${esc(item.midia.capa)}" alt="${esc(item.titulo)}" loading="lazy">`;
        }
        const cor = CORES_REGIAO[item.regiao] || '#888';
        if (quadrada) {
            return `<div class="absolute inset-0 grid place-items-center text-black/30" style="background:${cor}">${icone(item.tipo, 'size-14')}</div>`;
        }
        // a proporção vem dos dados (valor dinâmico), por isso fica inline
        return `<div class="w-full grid place-items-center text-black/30" style="background:${cor};aspect-ratio:${item.proporcao || '1/1'}">${icone(item.tipo, 'size-14')}</div>`;
    }

    const FOCO = 'focus-visible:outline-3 focus-visible:outline-yellow-400 focus-visible:outline-offset-2';

    const classeSalvar = (ativo) =>
        `absolute top-2 right-2 size-9 grid place-items-center rounded-full cursor-pointer ${FOCO} ` +
        (ativo ? 'bg-yellow-400 text-black [&_svg]:fill-current' : 'bg-black/70 text-white hover:bg-black');

    const botaoSalvar = (id) => {
        const ativo = salvos.has(id);
        return `<button type="button" class="${classeSalvar(ativo)}" data-salvar="${esc(id)}"
            aria-pressed="${ativo}" aria-label="${ativo ? 'Remover dos salvos' : 'Salvar'}">${icone('salvar')}</button>`;
    };

    const selo = (item) =>
        `<span class="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 text-white text-xs" title="${ROTULOS[item.tipo]}">${icone(item.tipo)}<span>${ROTULOS[item.tipo]}</span></span>`;

    const seloIcone = (item) =>
        `<span class="absolute top-2.5 left-2.5 grid place-items-center p-1.5 rounded-full bg-black/70 text-white" title="${ROTULOS[item.tipo]}">${icone(item.tipo, 'size-[1.2em]')}</span>`;

    // lista mostrada na biblioteca (todos, ou só os resultados de uma busca)
    let itensTela = conteudos;
    let tituloTela = null;

    // ---------- telas ----------
    function telaBiblioteca() {
        if (itensTela.length === 0) {
            return `<p class="max-w-[36ch] mx-auto mt-[12vh] text-center text-lg leading-normal">Nenhum conteúdo encontrado.</p>`;
        }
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
        const itens = conteudos.filter((c) => salvos.has(c.id));
        if (itens.length === 0) {
            return `<p class="max-w-[36ch] mx-auto mt-[12vh] text-center text-lg leading-normal">Você ainda não salvou nada. Abra a biblioteca e toque no marcador de um conteúdo para guardá-lo aqui.</p>`;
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
            const id = botao.dataset.salvar;
            if (salvos.has(id)) salvos.delete(id); else salvos.add(id);
            gravarSalvos();

            if (telaAtual === 'salvos') {
                desenhar(); // o item some da grade
            } else {
                const ativo = salvos.has(id);
                botao.className = classeSalvar(ativo);
                botao.setAttribute('aria-pressed', ativo);
                botao.setAttribute('aria-label', ativo ? 'Remover dos salvos' : 'Salvar');
            }
            return;
        }

        const cartao = e.target.closest('[data-id]');
        if (cartao) {
            // gancho para o próximo passo (abrir o conteúdo em si)
            document.dispatchEvent(new CustomEvent('conteudo:abrir', {
                detail: achar(cartao.dataset.id)
            }));
        }
    });

    // usado pela busca do header (busca.js)
    window.BP = {
        icone, capaHTML, esc, ROTULOS, FOCO,
        abrirBiblioteca: (itens, titulo) => abrir('biblioteca', { itens, titulo })
    };
})();
