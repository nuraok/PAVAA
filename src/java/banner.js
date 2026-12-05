// banner.js — o banner some aos poucos conforme a rolagem
//   --q (0 a 1): quanto o banner já "saiu" (texto some, foto se afasta)
//   --p (0 a 1): quanto o header já virou vidro (só depois de passar pelo banner)
//   data-banner="1" no <html>: ainda no banner (nome e busca do header escondidos)
(() => {
    const raiz = document.documentElement;
    const hero = document.getElementById('inicio');
    const visualizador = document.getElementById('visualizador');
    let pendente = false, modalAberto = false;
    const clamp = (n) => Math.min(1, Math.max(0, n));
    function atualizar() {
        pendente = false;
        const h = hero.offsetHeight || 1, y = window.scrollY;
        // com biblioteca/salvos abertos, o header já fica em vidro (busca e nome visíveis)
        // o header só começa a mudar depois que o banner sumiu por completo (q = 1)
        const p = modalAberto ? 1 : clamp((y - h * 0.5) / (h * 0.2));
        raiz.style.setProperty('--q', clamp(y / (h * 0.5)).toFixed(3));
        raiz.style.setProperty('--p', p.toFixed(3));
        raiz.dataset.banner = p < 0.35 ? '1' : '0';
    }
    window.addEventListener('scroll', () => { if (!pendente) { pendente = true; requestAnimationFrame(atualizar); } }, { passive: true });
    window.addEventListener('resize', atualizar);
    // trava a rolagem da página atrás da biblioteca/salvos e do visualizador
    const travar = () => {
        const visualizadorAberto = visualizador && !visualizador.classList.contains('hidden');
        raiz.dataset.trava = modalAberto || visualizadorAberto ? '1' : '0';
    };
    document.addEventListener('modal:mudou', (e) => { modalAberto = e.detail.aberto; travar(); atualizar(); });
    if (visualizador) new MutationObserver(travar).observe(visualizador, { attributes: true, attributeFilter: ['class'] });
    // o nome leva de volta ao banner (o banner é "sticky", então o link #inicio sozinho não rola)
    document.querySelector('.marca').addEventListener('click', (e) => {
        e.preventDefault();
        // fecha o que estiver aberto por cima (visualizador e biblioteca/salvos) antes de voltar ao banner
        if (visualizador && !visualizador.classList.contains('hidden')) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        if (modalAberto) document.getElementById('modal-fechar').click();
        window.scrollTo({ top: 0 });
    });

    // seções entram suavemente ao aparecer na tela (pula se a pessoa prefere menos movimento)
    const reduzido = raiz.dataset.movimento === 'reduzido' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const secoes = ['#primeira-tela', '#noticias', '#sites'].map((s) => document.querySelector(s)).filter(Boolean);
    if (!reduzido && 'IntersectionObserver' in window) {
        const obs = new IntersectionObserver((itens) => itens.forEach((i) => {
            if (i.isIntersecting) { i.target.classList.add('visivel'); obs.unobserve(i.target); }
        }), { threshold: 0.15 });
        secoes.forEach((el) => { el.classList.add('revelar'); obs.observe(el); });
    }

    atualizar();
})();
