// ============================================================
// regiao.js — cartão do estado (substitui a legenda do mapa)
// depende de: mapa.js, estados.js; escuta "recomendados:mudou" (detail.uf)
// ============================================================
(() => {
    const cartao = document.getElementById('cartao-estado');
    if (!cartao) return;

    const vazio = () => {
        cartao.innerHTML = '<p class="cartao-vazio">Escolha um estado no mapa para conhecer a região e ver os conteúdos dele.</p>';
    };

    function mostrar(uf) {
        const e = estadosBrasil[uf];
        cartao.innerHTML = `
            <div class="cartao-foto"><span>foto em breve</span>
                <img src="assets/imgs/estados/${uf}.jpg" alt="Foto de ${e.nome}" loading="lazy" onerror="this.remove()"></div>
            <div class="cartao-corpo">
                <p class="cartao-regiao" style="--cor-real:${CORES_REGIAO[e.regiao]}"><i></i>${e.regiao}</p>
                <h3>${e.nome}</h3>
                <p class="cartao-capital">Capital: ${e.capital}</p>
                <p>${INFO_ESTADOS[uf] || ''}</p>
            </div>`;
    }

    document.addEventListener('recomendados:mudou', (ev) => {
        if (ev.detail.origem !== 'mapa') return;
        if (ev.detail.uf) mostrar(ev.detail.uf); else vazio();
    });
    vazio();
})();
