// ============================================================
// comum.js — o que é usado por vários arquivos (window.BP)
//   textos (esc, norm), ícones, capas e blocos, e os dois "guardados":
//   • salvos ........ itens marcados pelo usuário         -> evento "salvos:mudou"
//   • lista de áudio . itens para tocar de fundo (futuro   -> evento "lista-audio:mudou"
//                      modal de sons)
// Os dois ficam no navegador (localStorage) e continuam quando a pessoa volta.
// depende de: biblioteca.js (conteudos, CORES_REGIAO)
// ============================================================
(() => {
    // ---------- constantes ----------
    const ORDEM_TIPOS = ['video', 'imagem', 'foto', 'audio'];
    const ROTULOS = { foto: 'Foto', imagem: 'Imagem', video: 'Vídeo', audio: 'Áudio' };
    const FOCO = 'focus-visible:outline-3 focus-visible:outline-yellow-400 focus-visible:outline-offset-2';

    // ---------- textos ----------
    const esc = (texto) =>
        String(texto).replace(/[&<>"']/g, (c) =>
            ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    // minúsculas e sem acento (para comparar buscas)
    const norm = (t) =>
        String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

    const achar = (id) => conteudos.find((c) => c.id === id);

    // ---------- ícones ----------
    const DESENHOS = {
        foto: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
        imagem: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 9"/>',
        video: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z"/>',
        audio: '<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.2"/><circle cx="17" cy="16" r="2.2"/>',
        salvar: '<path d="M6 3h12v18l-6-4-6 4z"/>',
        lista: '<path d="M4 6h11M4 12h11M4 18h7"/><path d="M18 13v6M15 16h6"/>',
        play: '<path d="M7 4.5v15l12-7.5z"/>',
        pause: '<path d="M8 5v14M16 5v14"/>',
        anterior: '<path d="M6 5v14M19 5L9 12l10 7z"/>',
        proximo: '<path d="M18 5v14M5 5l10 7L5 19z"/>',
        seta: '<path d="M6 15l6-6 6 6"/>',
        fechar: '<path d="M6 6l12 12M18 6L6 18"/>'
    };

    const icone = (nome, tamanho = 'size-[1.1em]') =>
        `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${tamanho}">${DESENHOS[nome]}</svg>`;

    // ---------- capa e blocos ----------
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

    // bloco quadrado (faixa de recomendados e busca)
    // tamanho: classes de largura/altura do bloco (padrão: quadrado)
    const quadrado = (item, { regiao = false, tamanho = 'aspect-square' } = {}) => `
        <button type="button" data-id="${esc(item.id)}" title="${esc(item.titulo)}"
            class="relative ${tamanho} rounded-xl overflow-hidden bg-stone-200 cursor-pointer ${FOCO}">
            ${capaHTML(item, true)}
            <span class="absolute top-1.5 left-1.5 grid place-items-center p-1 rounded-full bg-black/70 text-white" title="${ROTULOS[item.tipo]}">${icone(item.tipo, 'size-3.5')}</span>
            <span class="absolute inset-x-0 bottom-0 px-1.5 pt-5 pb-1 bg-linear-to-t from-black/80 to-transparent text-white text-left">
                <span class="block truncate text-xs font-semibold">${esc(item.titulo)}</span>
                ${regiao ? `<span class="block truncate text-[10px] opacity-80">${esc(item.regiao)}</span>` : ''}
            </span>
        </button>`;

    // ---------- listas guardadas no navegador ----------
    function criarLista(chave, evento) {
        let ids = [];
        try {
            const v = JSON.parse(localStorage.getItem(chave));
            if (Array.isArray(v)) ids = v;
        } catch (e) { /* sem armazenamento: vale só durante a visita */ }
        const conjunto = new Set(ids);

        return {
            tem: (id) => conjunto.has(id),
            ids: () => [...conjunto],
            itens: () => [...conjunto].map(achar).filter(Boolean),
            alternar(id) {
                if (conjunto.has(id)) conjunto.delete(id); else conjunto.add(id);
                try { localStorage.setItem(chave, JSON.stringify([...conjunto])); } catch (e) { /* idem */ }
                document.dispatchEvent(new CustomEvent(evento, {
                    detail: { id, ativo: conjunto.has(id), ids: [...conjunto] }
                }));
                return conjunto.has(id);
            }
        };
    }

    const salvos = criarLista('brasilplural:salvos', 'salvos:mudou');
    const listaAudio = criarLista('brasilplural:lista-audio', 'lista-audio:mudou');

    // id do vídeo, se o endereço for do YouTube (senão null)
    const youtubeId = (url) => {
        const m = String(url || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/);
        return m ? m[1] : null;
    };

    // só vídeo e áudio têm som (podem ir para a lista de áudio)
    const temSom = (item) => item.tipo === 'audio' || item.tipo === 'video';

    window.BP = {
        ORDEM_TIPOS, ROTULOS, FOCO,
        esc, norm, achar,
        icone, capaHTML, quadrado,
        salvos, listaAudio, temSom, youtubeId,
        // atalhos usados pelos outros arquivos
        salvo: salvos.tem,
        alternarSalvo: salvos.alternar
    };
})();
