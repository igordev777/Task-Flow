const inputTitulo = document.querySelector('#inputTitulo')
const selectPrioridade = document.querySelector('#selectPrioridade')
const botaoAdicionar = document.querySelector('#botaoAdicionar')
const listaTarefas = document.querySelector('#listaTarefas')

const totalTarefas = document.querySelector('#totalTarefas')
const totalPendentes = document.querySelector('#totalPendentes')
const totalFazendo = document.querySelector('#totalFazendo')
const totalConcluidas = document.querySelector('#totalConcluidas')

const textoProgresso = document.querySelector('#textoProgresso')
const barraProgresso = document.querySelector('#barraProgresso')

const botoesFiltro = document.querySelectorAll('.botaoFiltro')

let tarefas = JSON.parse(localStorage.getItem('tarefas')) || []
let filtroAtual = "todas"

function salvarTarefas() {
    localStorage.setItem("tarefas", JSON.stringify(tarefas))
}

function criarTarefa(titulo, prioridade) {
    return {
        id: Date.now(),
        titulo: titulo,
        prioridade: prioridade,
        status: "pendente",
        criadaEm: new Date().toLocaleDateString("pt-BR")
    }
}

function adicionarTarefa() {
    const titulo = inputTitulo.value.trim()
    const prioridade = selectPrioridade.value

    if (titulo === "") {
        alert('Digite uma tarefa antes de adicionar.')
        return
    }

    const tarefa = criarTarefa(titulo, prioridade)

    tarefas.push(tarefa)

    salvarTarefas()
    renderizarTarefas()

    inputTitulo.value = ""
    selectPrioridade.value = "baixa"
    inputTitulo.focus()
}

function removerTarefa(id) {
    tarefas = tarefas.filter(tarefa => tarefa.id !== id)

    salvarTarefas()
    renderizarTarefas()
}

function editarTarefa(id) {
    const tarefaEncontrada = tarefas.find(tarefa => tarefa.id === id)

    inputTitulo.value = tarefaEncontrada.titulo
    selectPrioridade.value = tarefaEncontrada.prioridade

    removerTarefa(tarefaEncontrada.id)

    inputTitulo.focus()
}

function alterarStatus(id, novoStatus) {
    tarefas = tarefas.map(tarefa => {
        if (tarefa.id === id) {
            return {
                ...tarefa,
                status: novoStatus
            }
        } else {
            return tarefa
        }
    })

    salvarTarefas()
    renderizarTarefas()
}

function filtrarTarefas() {
    if (filtroAtual === "todas") {
        return tarefas
    }

    return tarefas.filter(tarefa => tarefa.status === filtroAtual)
}

function formatarPrioridade(prioridade) {
    if (prioridade === "baixa") {
        return "Baixa"
    } else if (prioridade === "media") {
        return "Média"
    } else {
        return "Alta"
    }
}

function atualizarResumo() {
    const total = tarefas.length
    const fazendo = tarefas.filter(tarefa => tarefa.status === "fazendo").length
    const pendentes = tarefas.filter(tarefa => tarefa.status === "pendente").length
    const concluidas = tarefas.filter(tarefa => tarefa.status === "concluida").length

    let porcentagem = 0

    if (total > 0) {
        porcentagem = Math.round((concluidas / total) * 100)
    }

    totalTarefas.textContent = total
    totalFazendo.textContent = fazendo
    totalPendentes.textContent = pendentes
    totalConcluidas.textContent = concluidas

    textoProgresso.textContent = `${porcentagem}%`
    barraProgresso.style.width =  `${porcentagem}%`
}

function renderizarTarefas() {
    listaTarefas.innerHTML = ""

    const tarefasFiltradas = filtrarTarefas()

     if (tarefasFiltradas.length === 0) {
            const mensagem = document.createElement('p')
            mensagem.classList.add('vazio')
            mensagem.textContent = "Nenhuma tarefa encontrada."
            listaTarefas.append(mensagem)
            atualizarResumo()
            return
        }

    tarefasFiltradas.forEach(tarefa => {
        const li = document.createElement('li')
        li.classList.add("tarefa")

        const titulo = document.createElement('span')
        titulo.classList.add('tarefa-titulo')
        titulo.textContent = tarefa.titulo

        const prioridade = document.createElement('span')
        prioridade.classList.add("prioridade")
        prioridade.classList.add(tarefa.prioridade)
        prioridade.textContent = formatarPrioridade(tarefa.prioridade)

        const selectStatus = document.createElement('select')
        selectStatus.classList.add("status")

        selectStatus.innerHTML = `
            <option value="pendente">Pendente</option>
            <option value="fazendo">Fazendo</option>
            <option value="concluida">Concluída</option>
        `

        selectStatus.dataset.id = tarefa.id
        selectStatus.value = tarefa.status

        const acoes = document.createElement('div')
        acoes.classList.add("acoes")

        const botaoEditar = document.createElement('button')
        botaoEditar.classList.add('botaoEditar')
        botaoEditar.dataset.id = tarefa.id
        botaoEditar.textContent = "Editar"

        const botaoRemover = document.createElement('button')
        botaoRemover.classList.add('botaoRemover')
        botaoRemover.dataset.id = tarefa.id
        botaoRemover.textContent = "Remover"

        acoes.append(botaoEditar, botaoRemover)

        li.append(titulo, prioridade, selectStatus, acoes)

        listaTarefas.append(li)
    })

    atualizarResumo()
}

botaoAdicionar.addEventListener('click', adicionarTarefa)

inputTitulo.addEventListener('keydown', (ev) => {
    if (ev.key === "Enter") {
        adicionarTarefa()
    }
})

listaTarefas.addEventListener('click', ev => {
    const elementoClicado = ev.target

    if (elementoClicado.classList.contains("botaoRemover")) {
        const id = Number(elementoClicado.dataset.id)
        removerTarefa(id)
    }

    if (elementoClicado.classList.contains("botaoEditar")) {
        const id = Number(elementoClicado.dataset.id)
        editarTarefa(id)
    }
})

listaTarefas.addEventListener("change", ev => {
    const elementoAlterado = ev.target

    if (elementoAlterado.classList.contains("status")) {
        const id = Number(elementoAlterado.dataset.id)
        const novoStatus = elementoAlterado.value

        alterarStatus(id, novoStatus)
    }
})

botoesFiltro.forEach(botao => {
    botao.addEventListener('click', () => {
        botoesFiltro.forEach(b => {
            b.classList.remove('ativo')
        })

        botao.classList.add("ativo")
        filtroAtual = botao.dataset.filtro
        renderizarTarefas()
    })
})

renderizarTarefas()

