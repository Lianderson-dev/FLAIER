const token = localStorage.getItem("token");

function sair() {
  localStorage.removeItem("token");
  localStorage.removeItem("apelido");
  window.location.href = "login.html";
}

if (!token) {
  sair();
}

document.getElementById("apelido").textContent = localStorage.getItem("apelido");
document.getElementById("btn-sair").addEventListener("click", sair);

const mensagem = document.getElementById("mensagem");
const corpoTabela = document.getElementById("corpo-tabela");
const form = document.getElementById("form-transacao");
const mensagemForm = document.getElementById("mensagem-form");
const campoCategoria = document.getElementById("categoria");
const campoData = document.getElementById("data");
const tituloForm = document.getElementById("titulo-form");
const btnSalvar = document.getElementById("btn-salvar");
const btnCancelar = document.getElementById("btn-cancelar");

let transacaoEditandoId = null;

function formatarData(data) {
  const partes = data.split("-");
  return partes[2] + "/" + partes[1] + "/" + partes[0];
}

function formatarValor(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function dataDeHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return ano + "-" + mes + "-" + dia;
}

function entrarEmEdicao(t) {
  transacaoEditandoId = t.id;

  document.getElementById("titulo").value = t.titulo;
  document.getElementById("descricao").value = t.descricao || "";
  document.getElementById("valor").value = t.valor;
  document.getElementById("tipo").value = t.tipo;
  campoData.value = t.dataTransacao;
  campoCategoria.value = t.categoria ? t.categoria.id : "";

  tituloForm.textContent = "Editar transação";
  btnSalvar.textContent = "Salvar alterações";
  btnCancelar.hidden = false;
  mensagemForm.textContent = "";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function sairDaEdicao() {
  transacaoEditandoId = null;
  form.reset();
  campoData.value = dataDeHoje();

  tituloForm.textContent = "Nova transação";
  btnSalvar.textContent = "Cadastrar";
  btnCancelar.hidden = true;
  mensagemForm.textContent = "";
}

const modalExcluir = document.getElementById("modal-excluir");
let idParaExcluir = null;

function excluirTransacao(id) {
  idParaExcluir = id;
  modalExcluir.hidden = false;
}

function fecharModal() {
  idParaExcluir = null;
  modalExcluir.hidden = true;
}

async function confirmarExclusao() {
  const id = idParaExcluir;
  fecharModal();

  try {
    const resposta = await fetch("/transacoes/" + id, {
      method: "DELETE",
      headers: { "Authorization": "Bearer " + token }
    });

    if (resposta.status === 401 || resposta.status === 403) {
      sair();
      return;
    }

    if (!resposta.ok) {
      mensagem.textContent = "Não foi possível excluir a transação";
      return;
    }

    if (transacaoEditandoId === id) {
      sairDaEdicao();
    }

    carregarTransacoes();
  } catch (erro) {
    mensagem.textContent = "Não foi possível conectar ao servidor";
  }
}

function mostrarTransacoes(transacoes) {
  corpoTabela.innerHTML = "";

  if (transacoes.length === 0) {
    mensagem.textContent = "Nenhuma transação cadastrada ainda.";
    return;
  }

  mensagem.textContent = "";

  transacoes.forEach((t) => {
    const linha = document.createElement("tr");

    const celulas = [
      formatarData(t.dataTransacao),
      t.titulo,
      t.descricao || "",
      t.categoria ? t.categoria.nome : "-",
      t.tipo,
      formatarValor(t.valor)
    ];

    celulas.forEach((texto, posicao) => {
      const celula = document.createElement("td");
      celula.textContent = texto;

      if (posicao === 4 || posicao === 5) {
        celula.className = t.tipo === "GANHO" ? "ganho" : "gasto";
      }

      linha.appendChild(celula);
    });

    const celulaAcoes = document.createElement("td");

    const btnEditar = document.createElement("button");
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", () => entrarEmEdicao(t));

    const btnExcluir = document.createElement("button");
    btnExcluir.textContent = "Excluir";
    btnExcluir.addEventListener("click", () => excluirTransacao(t.id));

    celulaAcoes.appendChild(btnEditar);
    celulaAcoes.appendChild(btnExcluir);
    linha.appendChild(celulaAcoes);

    corpoTabela.appendChild(linha);
  });
}

async function carregarTransacoes() {
  try {
    const resposta = await fetch("/transacoes", {
      headers: { "Authorization": "Bearer " + token }
    });

    if (resposta.status === 401 || resposta.status === 403) {
      sair();
      return;
    }

    const transacoes = await resposta.json();
    mostrarTransacoes(transacoes);
  } catch (erro) {
    mensagem.textContent = "Não foi possível carregar as transações";
  }
}

async function carregarCategorias() {
  try {
    const resposta = await fetch("/categorias", {
      headers: { "Authorization": "Bearer " + token }
    });

    if (!resposta.ok) {
      return;
    }

    const categorias = await resposta.json();

    categorias.forEach((c) => {
      const opcao = document.createElement("option");
      opcao.value = c.id;
      opcao.textContent = c.nome;
      campoCategoria.appendChild(opcao);
    });
  } catch (erro) {
    mensagemForm.textContent = "Não foi possível carregar as categorias";
  }
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mensagemForm.textContent = "";

  const dados = {
    titulo: document.getElementById("titulo").value,
    descricao: document.getElementById("descricao").value,
    valor: Number(document.getElementById("valor").value),
    tipo: document.getElementById("tipo").value,
    data: campoData.value,
    categoriaId: campoCategoria.value === "" ? null : Number(campoCategoria.value)
  };

  const editando = transacaoEditandoId !== null;
  const url = editando ? "/transacoes/" + transacaoEditandoId : "/transacoes";
  const metodo = editando ? "PUT" : "POST";

  try {
    const resposta = await fetch(url, {
      method: metodo,
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
      },
      body: JSON.stringify(dados)
    });

    if (resposta.status === 401 || resposta.status === 403) {
      sair();
      return;
    }

    if (!resposta.ok) {
      mensagemForm.textContent = "Não foi possível salvar. Confira os campos.";
      return;
    }

    sairDaEdicao();
    carregarTransacoes();
  } catch (erro) {
    mensagemForm.textContent = "Não foi possível conectar ao servidor";
  }
});

btnCancelar.addEventListener("click", sairDaEdicao);

document.getElementById("btn-confirmar-exclusao").addEventListener("click", confirmarExclusao);
document.getElementById("btn-cancelar-exclusao").addEventListener("click", fecharModal);

campoData.value = dataDeHoje();
carregarCategorias();
carregarTransacoes();