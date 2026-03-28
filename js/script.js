let cards = carregarCards(); // carrega os cards salvos ou retorna array vazio
let nextId = cards.length ? Math.max(...cards.map(c => c.id)) + 1 : 1; // continua do último ID salvo


// eventos do botão e do Enter
document.getElementById("btn-adicionar").addEventListener("click", addCard);
document.getElementById("input-card").addEventListener("keydown", e => { if (e.key === "Enter") addCard(); });

render(); // desenha os cards salvos ao abrir a página


// salva o array de cards no localStorage
function salvarCards() {
  localStorage.setItem("kanban-cards", JSON.stringify(cards)); // converte o array para texto e salva
}

// carrega os cards do localStorage
function carregarCards() {
  const dados = localStorage.getItem("kanban-cards"); // busca o texto salvo
  return dados ? JSON.parse(dados) : []; // converte de texto para array, ou retorna vazio se não houver nada
}


// cria um card e atualiza a tela
function addCard() {
  const input = document.getElementById("input-card");
  if (!input.value.trim()) return; // ignora campo vazio
  cards.push({ id: nextId++, texto: input.value.trim(), coluna: "afazer" });
  input.value = "";
  salvarCards(); // salva após adicionar
  render();
}

// remove o card pelo ID
function deleteCard(id) {
  cards = cards.filter(c => c.id !== id);
  salvarCards(); // salva após remover
  render();
}

// redesenha todas as colunas com base no array cards
function render() {
  ["afazer", "fazendo", "concluido"].forEach(col => {
    document.getElementById("lista-" + col).innerHTML = ""; // limpa a coluna
  });

  cards.forEach(card => {
    const div = document.createElement("div");
    div.className = "card";
    div.draggable = true;

    const span = document.createElement("span");
    span.textContent = card.texto;
    span.ondblclick = () => editCard(span, card.id); // duplo clique para editar

    const btn = document.createElement("button");
    btn.className = "btn-deletar";
    btn.textContent = "×";
    btn.onclick = () => deleteCard(card.id);

    div.append(span, btn);
    div.ondragstart = e => e.dataTransfer.setData("text/plain", card.id); // salva o ID no arrasto
    document.getElementById("lista-" + card.coluna).appendChild(div);
  });
}

// troca o texto por um input editável
function editCard(span, id) {
  const input = document.createElement("input");
  input.value = span.textContent;
  input.className = "editando";
  span.replaceWith(input);
  input.focus();

  const save = () => {
    const card = cards.find(c => c.id === id);
    if (card && input.value.trim()) card.texto = input.value.trim(); // salva o novo texto
    salvarCards(); // salva após editar
    render();
  };

  input.onblur = save;
  input.onkeydown = e => { if (e.key === "Enter") save(); };
}

// drag and drop
function permitirSoltar(e) { e.preventDefault(); } // necessário para aceitar o drop

function soltarCard(e) {
  e.preventDefault();
  const card = cards.find(c => c.id === Number(e.dataTransfer.getData("text/plain")));
  if (card) card.coluna = e.currentTarget.id.replace("lista-", ""); // move para a nova coluna
  salvarCards(); // salva após mover
  render();
}

function removerDestaque(e) { e.currentTarget.classList.remove("destaque"); }
