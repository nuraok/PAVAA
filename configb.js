const btnmodal = document.getElementById('configm')
const btnconfig = document.getElementById('configb')
const painel = document.getElementById('panelmodal')

btnconfig.classList.toggle('rounded-b-xl')

btnconfig.addEventListener('click', () =>{
    btnmodal.classList.toggle('hidden')
    btnconfig.classList.toggle('rounded-b-xl')

})
