// ============================================================
// modal.js — modal de Biblioteca (mosaico) e Salvos (grade)
// depende de: biblioteca.js (conteudos, CORES_REGIAO)
// ============================================================
(() => {
    const CHAVE_SALVOS = 'brasilplural:salvos';

    const overlay = document.getElementById('modal-overlay');
    const painel = document.getElementById('modal-panel');
    const titulo = document.getElementById('modal-titulo');
    const corpo = document.getElementById('modal-corpo');
    const btnFechar = document.getElementById('modal-fechar');

    // ---------- ícones ----------
    const svg = (conteudo) =>
        `<svg viewBox="0 0 24 24" aria-hidden="true">${conteudo}</svg>`;

    const ICONES = {
        foto: svg('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
        imagem: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 9"/>'),
        video: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z"/>'),
        audio: svg('<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.2"/><circle cx="17" cy="16" r="2.2"/>'),
        salvar: svg('<path d="M6 3h12v18l-6-4-6 4z"/>'),
        fechar: svg('<path d="M6 6l12 12M18 6L6 18"/>')
    };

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
            return `<img class="capa-img" src="${esc(item.midia.capa)}" alt="${esc(item.titulo)}" loading="lazy">`;
        }
        const cor = CORES_REGIAO[item.regiao] || '#888';
        const prop = quadrada ? '1/1' : (item.proporcao || '1/1');
        return `<div class="capa-vazia" style="background:${cor};aspect-ratio:${prop}">${ICONES[item.tipo]}</div>`;
    }

    const botaoSalvar = (id) => {
        const ativo = salvos.has(id);
        return `<button type="button" class="btn-salvar${ativo ? ' ativo' : ''}" data-salvar="${esc(id)}"
            aria-pressed="${ativo}" aria-label="${ativo ? 'Remover dos salvos' : 'Salvar'}">${ICONES.salvar}</button>`;
    };

    const selo = (item) =>
        `<span class="selo" title="${ROTULOS[item.tipo]}">${ICONES[item.tipo]}<span>${ROTULOS[item.tipo]}</span></span>`;

    // ---------- telas ----------
    function telaBiblioteca() {
        const cards = conteudos.map((item) => `
            <article class="card" data-id="${esc(item.id)}">
                <div class="capa">
                    ${capaHTML(item, false)}
                    ${selo(item)}
                    ${botaoSalvar(item.id)}
                </div>
                <div class="card-info">
                    <h3>${esc(item.titulo)}</h3>
                    <p>${esc(item.regiao)} — ${esc(item.categoria)}</p>
                </div>
            </article>`).join('');
        return `<div class="mosaico">${cards}</div>`;
    }

    function telaSalvos() {
        const itens = conteudos.filter((c) => salvos.has(c.id));
        if (itens.length === 0) {
            return `<p class="vazio">Você ainda não salvou nada. Abra a biblioteca e toque no marcador de um conteúdo para guardá-lo aqui.</p>`;
        }
        const quadrados = itens.map((item) => `
            <article class="quadrado" data-id="${esc(item.id)}" title="${esc(item.titulo)}">
                ${capaHTML(item, true)}
                <span class="selo selo-icone" title="${ROTULOS[item.tipo]}">${ICONES[item.tipo]}</span>
                ${botaoSalvar(item.id)}
                <span class="legenda">${esc(item.titulo)}</span>
            </article>`).join('');
        return `<div class="grade">${quadrados}</div>`;
    }

    const TELAS = {
        biblioteca: { nome: 'Biblioteca', desenhar: telaBiblioteca },
        salvos: { nome: 'Salvos', desenhar: telaSalvos }
    };

    // ---------- abrir / fechar ----------
    let telaAtual = null;
    let focoAnterior = null;

    function desenhar() {
        const tela = TELAS[telaAtual];
        titulo.textContent = tela.nome;
        corpo.innerHTML = tela.desenhar();
    }

    function abrir(nome) {
        if (!TELAS[nome]) return;
        if (overlay.hidden) focoAnterior = document.activeElement;
        telaAtual = nome;
        desenhar();
        corpo.scrollTop = 0;
        overlay.hidden = false;
        btnFechar.focus();
    }

    function fechar() {
        if (overlay.hidden) return;
        overlay.hidden = true;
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
                botao.classList.toggle('ativo', ativo);
                botao.setAttribute('aria-pressed', ativo);
                botao.setAttribute('aria-label', ativo ? 'Remover dos salvos' : 'Salvar');
            }
            return;
        }

        const cartao = e.target.closest('[data-id]');
        if (cartao) {
            // gancho para o próximo passo (modal de informações do conteúdo)
            document.dispatchEvent(new CustomEvent('conteudo:abrir', {
                detail: achar(cartao.dataset.id)
            }));
        }
    });

    document.getElementById('modal-fechar').innerHTML = ICONES.fechar;
})();
