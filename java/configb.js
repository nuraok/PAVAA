// ============================================================
// configb.js — botão de configurações do header
//
//   [config] ──► menu com 3 botões ──► retângulo cinza com um campo de escolha
//
//   leng      Idioma ........ Português (Brasil) | English
//   colormode Tema .......... Claro | Escuro | Do sistema
//   acess     Acessibilidade  Tamanho do texto | Contraste | Animações
//
// Aqui está só a LOGÍSTICA: abrir/fechar, guardar a escolha (fica salva no navegador)
// e avisar o resto da página. Cores e textos de cada opção ficam para depois.
//
// Como o resto do site "escuta" as escolhas:
//   • atributos no <html>: lang, data-tema ("claro" | "escuro" | "sistema"),
//     data-tema-efetivo ("claro" | "escuro", já resolvendo o "sistema"), data-contraste,
//     data-movimento e data-texto  -> use-os no CSS/Tailwind para pintar cada modo
//   • evento "config:mudou" no document (detail: { chave, valor, config })
//   • window.CONFIG.obter() devolve as escolhas atuais
// Já funciona de verdade: "Tamanho do texto" (muda o tamanho de toda a página) e
// "Animações reduzidas" (o carrossel de sites para de trocar sozinho).
// ============================================================
(() => {
    const botao = document.getElementById('configb');
    const menu = document.getElementById('configm');
    const painel = document.getElementById('panelmodal');

    // ---------- opções ----------
    const CAMPOS = {
        idioma: {
            rotulo: 'Idioma',
            padrao: 'pt-BR',
            opcoes: [['pt-BR', 'Português (Brasil)'], ['en', 'English']]
        },
        tema: {
            rotulo: 'Tema',
            padrao: 'sistema',
            opcoes: [['claro', 'Claro'], ['escuro', 'Escuro'], ['sistema', 'Do sistema']]
        },
        texto: {
            rotulo: 'Tamanho do texto',
            padrao: 'normal',
            opcoes: [['normal', 'Padrão'], ['grande', 'Grande'], ['maior', 'Muito grande']]
        },
        contraste: {
            rotulo: 'Contraste',
            padrao: 'normal',
            opcoes: [['normal', 'Padrão'], ['alto', 'Alto contraste']]
        },
        movimento: {
            rotulo: 'Animações',
            padrao: 'normal',
            opcoes: [['normal', 'Padrão'], ['reduzido', 'Reduzidas']]
        }
    };

    // cada botão do menu abre um grupo de campos
    const GRUPOS = {
        leng: { titulo: 'Idioma', campos: ['idioma'] },
        colormode: { titulo: 'Tema', campos: ['tema'] },
        acess: { titulo: 'Acessibilidade', campos: ['texto', 'contraste', 'movimento'] }
    };

    const TAMANHO_TEXTO = { normal: '', grande: '112.5%', maior: '125%' };

    // ---------- escolhas guardadas ----------
    const CHAVE = 'brasilplural:config';
    const config = Object.fromEntries(Object.entries(CAMPOS).map(([k, c]) => [k, c.padrao]));

    try {
        const guardado = JSON.parse(localStorage.getItem(CHAVE)) || {};
        Object.keys(config).forEach((k) => {
            if (CAMPOS[k].opcoes.some(([valor]) => valor === guardado[k])) config[k] = guardado[k];
        });
    } catch (e) { /* sem armazenamento: vale só nesta visita */ }

    const escuroNoSistema = window.matchMedia('(prefers-color-scheme: dark)');

    // coloca as escolhas na página (atributos no <html>)
    function aplicar() {
        const html = document.documentElement;
        html.lang = config.idioma;
        html.dataset.tema = config.tema;
        html.dataset.temaEfetivo = config.tema === 'sistema'
            ? (escuroNoSistema.matches ? 'escuro' : 'claro')
            : config.tema;
        html.dataset.texto = config.texto;
        html.dataset.contraste = config.contraste;
        html.dataset.movimento = config.movimento;
        html.style.fontSize = TAMANHO_TEXTO[config.texto];
    }

    function definir(chave, valor) {
        if (!CAMPOS[chave] || !CAMPOS[chave].opcoes.some(([v]) => v === valor)) return;
        config[chave] = valor;
        try { localStorage.setItem(CHAVE, JSON.stringify(config)); } catch (e) { /* idem */ }
        aplicar();
        document.dispatchEvent(new CustomEvent('config:mudou', { detail: { chave, valor, config: { ...config } } }));
    }

    // o sistema trocou claro/escuro e a escolha é "Do sistema"
    escuroNoSistema.addEventListener('change', () => {
        if (config.tema !== 'sistema') return;
        aplicar();
        document.dispatchEvent(new CustomEvent('config:mudou', { detail: { chave: 'tema', valor: 'sistema', config: { ...config } } }));
    });

    window.CONFIG = { obter: () => ({ ...config }), definir };
    aplicar();

    // ---------- menu e retângulo cinza ----------
    let grupoAberto = null;       // 'leng' | 'colormode' | 'acess' | null

    botao.setAttribute('aria-label', 'Configurações');
    botao.setAttribute('aria-haspopup', 'true');
    botao.setAttribute('aria-expanded', 'false');
    botao.classList.add('rounded-b-xl');          // fechado: cantos de baixo arredondados

    const subBotoes = Object.keys(GRUPOS).map((id) => document.getElementById(id));
    subBotoes.forEach((sub) => {
        sub.setAttribute('aria-controls', 'panelmodal');
        sub.setAttribute('aria-expanded', 'false');
    });
    const nomes = { leng: 'Idioma', colormode: 'Tema', acess: 'Acessibilidade' };
    subBotoes.forEach((sub) => sub.setAttribute('aria-label', nomes[sub.id]));

    painel.setAttribute('role', 'region');

    function desenharPainel(id) {
        const grupo = GRUPOS[id];
        painel.setAttribute('aria-label', grupo.titulo);
        painel.innerHTML = `<h3 class="text-lg font-bold">${grupo.titulo}</h3>` + grupo.campos.map((chave) => {
            const campo = CAMPOS[chave];
            return `
                <label class="block text-sm font-semibold">
                    <span>${campo.rotulo}</span>
                    <select data-config="${chave}"
                        class="mt-1 block w-full rounded-lg bg-white px-3 py-2 text-base font-normal text-stone-900 cursor-pointer">
                        ${campo.opcoes.map(([valor, texto]) => `<option value="${valor}"${config[chave] === valor ? ' selected' : ''}>${texto}</option>`).join('')}
                    </select>
                </label>`;
        }).join('');
    }

    function mostrarGrupo(id) {
        grupoAberto = id;
        desenharPainel(id);
        painel.classList.remove('hidden');
        painel.classList.add('flex', 'flex-col', 'gap-3');
        subBotoes.forEach((sub) => {
            const ativo = sub.id === id;
            sub.setAttribute('aria-expanded', ativo);
            sub.classList.toggle('ring-4', ativo);
            sub.classList.toggle('ring-white', ativo);
        });
        ajustarCantos();
    }

    function esconderPainel() {
        grupoAberto = null;
        painel.classList.add('hidden');
        painel.classList.remove('flex', 'flex-col', 'gap-3');
        subBotoes.forEach((sub) => {
            sub.setAttribute('aria-expanded', 'false');
            sub.classList.remove('ring-4', 'ring-white');
        });
        ajustarCantos();
    }

    // Os cantos que se encostam ficam retos, para parecer uma peça só:
    //   • o cinza só arredonda o lado de fora (esquerda)
    //   • se um passa do outro por baixo, a ponta que sobra é arredondada
    function ajustarCantos() {
        menu.classList.remove('rounded-b-xl', 'rounded-br-xl');
        painel.classList.remove('rounded-xl', 'rounded-l-xl', 'rounded-br-xl');
        if (!grupoAberto) {
            menu.classList.add('rounded-b-xl');           // sozinho: cantos de baixo arredondados
            return;
        }
        painel.classList.add('rounded-l-xl');
        const alturaPainel = painel.offsetHeight;
        const alturaMenu = menu.offsetHeight;
        if (alturaPainel > alturaMenu + 1) {              // cinza passa por baixo do verde
            painel.classList.add('rounded-br-xl');
            menu.classList.add('rounded-br-xl');
        } else if (alturaPainel < alturaMenu - 1) {       // verde passa por baixo do cinza
            menu.classList.add('rounded-b-xl');
        } else {                                          // mesma altura: uma peça só
            menu.classList.add('rounded-br-xl');
        }
    }

    const menuAberto = () => !menu.classList.contains('hidden');

    function alternarMenu(abrir) {
        menu.classList.toggle('hidden', !abrir);
        botao.classList.toggle('rounded-b-xl', !abrir);   // aberto: o botão "emenda" no menu
        botao.setAttribute('aria-expanded', abrir);
        if (!abrir) esconderPainel();
    }

    botao.addEventListener('click', () => alternarMenu(!menuAberto()));

    subBotoes.forEach((sub) => {
        sub.addEventListener('click', () => {
            if (grupoAberto === sub.id) esconderPainel();     // clicar de novo recolhe
            else mostrarGrupo(sub.id);
        });
    });

    // escolher uma opção
    painel.addEventListener('change', (e) => {
        const campo = e.target.closest('[data-config]');
        if (campo) definir(campo.dataset.config, campo.value);
    });

    // clicar fora fecha tudo
    document.addEventListener('click', (e) => {
        if (!menuAberto()) return;
        const dentro = e.composedPath().some((el) => el === botao || el === menu || el === painel);
        if (!dentro) alternarMenu(false);
    });

    // Esc: fecha primeiro o retângulo, depois o menu
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || !menuAberto()) return;
        e.stopImmediatePropagation();       // não fecha também a biblioteca por baixo
        if (grupoAberto) {
            const sub = document.getElementById(grupoAberto);
            esconderPainel();
            sub.focus();
        } else {
            alternarMenu(false);
            botao.focus();
        }
    });
})();
