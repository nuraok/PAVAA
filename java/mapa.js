const estadosBrasil = {
    AC: { nome: "Acre", regiao: "Norte", capital: "Rio Branco" },
    AP: { nome: "Amapá", regiao: "Norte", capital: "Macapá" },
    AM: { nome: "Amazonas", regiao: "Norte", capital: "Manaus" },
    PA: { nome: "Pará", regiao: "Norte", capital: "Belém" },
    RO: { nome: "Rondônia", regiao: "Norte", capital: "Porto Velho" },
    RR: { nome: "Roraima", regiao: "Norte", capital: "Boa Vista" },
    TO: { nome: "Tocantins", regiao: "Norte", capital: "Palmas" },
    AL: { nome: "Alagoas", regiao: "Nordeste", capital: "Maceió" },
    BA: { nome: "Bahia", regiao: "Nordeste", capital: "Salvador" },
    CE: { nome: "Ceará", regiao: "Nordeste", capital: "Fortaleza" },
    MA: { nome: "Maranhão", regiao: "Nordeste", capital: "São Luís" },
    PB: { nome: "Paraíba", regiao: "Nordeste", capital: "João Pessoa" },
    PE: { nome: "Pernambuco", regiao: "Nordeste", capital: "Recife" },
    PI: { nome: "Piauí", regiao: "Nordeste", capital: "Teresina" },
    RN: { nome: "Rio Grande do Norte", regiao: "Nordeste", capital: "Natal" },
    SE: { nome: "Sergipe", regiao: "Nordeste", capital: "Aracaju" },
    DF: { nome: "Distrito Federal", regiao: "Centro-Oeste", capital: "Brasília" },
    GO: { nome: "Goiás", regiao: "Centro-Oeste", capital: "Goiânia" },
    MT: { nome: "Mato Grosso", regiao: "Centro-Oeste", capital: "Cuiabá" },
    MS: { nome: "Mato Grosso do Sul", regiao: "Centro-Oeste", capital: "Campo Grande" },
    ES: { nome: "Espírito Santo", regiao: "Sudeste", capital: "Vitória" },
    MG: { nome: "Minas Gerais", regiao: "Sudeste", capital: "Belo Horizonte" },
    RJ: { nome: "Rio de Janeiro", regiao: "Sudeste", capital: "Rio de Janeiro" },
    SP: { nome: "São Paulo", regiao: "Sudeste", capital: "São Paulo" },
    PR: { nome: "Paraná", regiao: "Sul", capital: "Curitiba" },
    RS: { nome: "Rio Grande do Sul", regiao: "Sul", capital: "Porto Alegre" },
    SC: { nome: "Santa Catarina", regiao: "Sul", capital: "Florianópolis" }
};


// ============================================================
// Cores das regiões — UM lugar só para o site todo
// ============================================================
// Mude aqui e vale para o mapa, as capas provisórias, o disco do player, os blocos...
// (cores de teste por enquanto: são as mesmas do slide)
const CORES_REGIAO = {
    "Norte": "#00A859",
    "Nordeste": "#FFC20E",
    "Centro-Oeste": "#F2571B",
    "Sudeste": "#E63946",
    "Sul": "#1F5BE0"
};





// conteúdo sem região (Brasil todo)
const COR_NACIONAL = "#9CA3AF";

// capa provisória (enquanto não há foto): neutra, para não poluir
const COR_PROVISORIA = "#E9ECF6";

// tons de branco/cinza do mapa em repouso (a cor real só aparece no hover)
const TONS_MAPA = { "Norte": "#EDEDEA", "Nordeste": "#D9D9D5", "Centro-Oeste": "#F7F7F5", "Sudeste": "#CDCDC8", "Sul": "#E3E3DF" };

// pinta cada estado do mapa com a cor da sua região (chame de novo depois de mudar as cores)
function pintarMapa() {
    document.querySelectorAll('#mapa path.sm_state').forEach((caminho) => {
        const classe = [...caminho.classList].find((c) => /^sm_state_BR[A-Z]{2}$/.test(c));
        const estado = classe && estadosBrasil[classe.slice(-2)];
        if (estado && CORES_REGIAO[estado.regiao]) {
            caminho.style.setProperty('--tom', TONS_MAPA[estado.regiao]);
            caminho.style.setProperty('--cor-real', CORES_REGIAO[estado.regiao]);
        }
    });
}
pintarMapa();

// hover: passar numa região do mapa mostra a cor real da região inteira
(() => {
    const mapa = document.getElementById('mapa');
    if (!mapa) return;
    const regiaoDe = (p) => {
        const classe = [...p.classList].find((c) => /^sm_state_BR[A-Z]{2}$/.test(c));
        const estado = classe && estadosBrasil[classe.slice(-2)];
        return estado && estado.regiao;
    };
    const destacar = (regiao) => mapa.querySelectorAll('path.sm_state')
        .forEach((p) => p.classList.toggle('destaque', !!regiao && regiaoDe(p) === regiao));
    mapa.addEventListener('mouseover', (e) => { const p = e.target.closest('path.sm_state'); destacar(p ? regiaoDe(p) : null); });
    mapa.addEventListener('mouseleave', () => destacar(null));
})();
