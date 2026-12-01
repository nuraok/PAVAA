const sumario = document.getElementById('sumario');
const itensArray = Array.from(sumario.querySelectorAll('div'));
let selecao = 0;
let mouseEmCima = false;
let acumulado = 0;
const mouseSpeed = 200

function change(item) {
    itensArray.forEach(elemento => {
        elemento.style.backgroundColor = "red";
    });
    if (item) {
        item.style.backgroundColor = "white";
    }
}

itensArray.forEach((elemento, index) => {
    elemento.addEventListener('mouseover', () => {
        mouseEmCima = true;
        selecao = index;
        change(elemento);
    });

    elemento.addEventListener('mouseout', () => {
        mouseEmCima = false;
    });
});

sumario.addEventListener('wheel', (event) => {
    if (mouseEmCima) return;

    acumulado += event.deltaY;

    if (acumulado > mouseSpeed) {
        selecao++;
        acumulado = 0;
    } else if (acumulado < -mouseSpeed) {
        selecao--;
        acumulado = 0;
    } else {
        return;
    }

    selecao = ((selecao % itensArray.length) + itensArray.length) % itensArray.length;
    change(itensArray[selecao]);
}, { passive: true });

// Evento corrigido para navegar ao link
document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
        // Com um conteúdo aberto no visualizador (foto, vídeo ou áudio em destaque), Enter/espaço
        // não mexem no sumário. Na biblioteca e nos salvos, o sumário continua funcionando.
        const visualizador = document.getElementById('visualizador');
        if (visualizador && !visualizador.classList.contains('hidden')) return;

        // Quem está num campo ou botão já tem o próprio comportamento (ex.: digitando na busca)
        const foco = document.activeElement;
        if (foco && foco.closest('input, textarea, select, button, [contenteditable="true"]')) return;
        // num link, o Enter já o abre sozinho (o espaço não), então só o Enter é ignorado
        if (event.key === 'Enter' && foco && foco.closest('a')) return;

        const itemSelecionado = itensArray[selecao];
        const link = itemSelecionado.querySelector('a');

        if (link) {
            event.preventDefault(); // o espaço não rola a lista por baixo (biblioteca / salvos)
            link.click(); // Aciona a âncora (#mapa, #noticias, #sites)
        }
    }

});

// Correção: passar o primeiro item do array (índice 0) e não o array inteiro
change(itensArray[0]);
