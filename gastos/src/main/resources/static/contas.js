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
const avisos = document.getElementById("avisos");
const form = document.getElementById("form-conta");
const mensagemForm = document.getElementById("mensagem-form");
const campoTitulo = document.getElementById("titulo");
const campoValor = document.getElementById("valor");
const campoVencimento = document.getElementById("vencimento");
const tituloForm = document.getElementById("titulo-form");
const btnSalvar = document.getElementById("btn-salvar");
const btnCancelar = document.getElementById("btn-cancelar");
const modalExcluir = document.getElementById("modal-excluir");

let contaEditando = null;
let idParaExcluir = null;

function formatarData(data) {
  const partes = data.split("-");
  return partes[2] + "/" + partes[1] + "/" + partes[0];
}

function formatarValor(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function diasParaVencer(dataTexto) {
  const partes = dataTexto.split("-");
  const vencimento = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
  const hoje = new Date();
  const hojeZerado = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  return Math.round((vencimento - hojeZerado) / 86400000);
}

function descreverSituacao(conta) {
  if (conta.pago) {
    return "Paga";
  }

  const dias = diasParaVencer(conta.dataVencimento);

  if (dias < 0) {
    return "Vencida";
  }
  if (dias === 0) {
    return "Vence hoje";
  }
  if (dias === 1) {
    return "Vence amanhã";
  }
  return "Vence em " + dias + " dias";
}

async function chamarApi(url, metodo, dados) {
  const opcoes = {
    method: metodo,
    headers: { "Authorization": "Bearer " + token }
  };

  if (dados) {
    opcoes.headers["Content-Type"] = "application/json";
    opcoes.body = JSON.stringify(dados);
  }

  const resposta = await fetch(url, opcoes);

  if (resposta.status === 401 || resposta.status === 403) {
    sair();
  }

  return resposta;
}

function mostrarAvisos(contas) {
  avisos.innerHTML = "";

  const pendentes = contas.filter((c) => !c.pago && diasParaVencer(c.dataVencimento) <= 3);

  if (pendentes.length === 0) {
    const ok = document.createElement("p");
    ok.textContent = "Nenhuma conta vencida ou perto de vencer.";
    avisos.appendChild(ok);
    return;
  }

  pendentes.forEach((c) => {
    const aviso = document.createElement("p");
    const vencida = diasParaVencer(c.dataVencimento) < 0;

    aviso.className = vencida ? "aviso aviso-vencida" : "aviso";
    aviso.textContent = c.titulo + " (" + formatarValor(c.valor) + ") - " + descreverSituacao(c).toLowerCase() + ", em " + formatarData(c.dataVencimento);

    avisos.appendChild(aviso);
  });
}

function mostrarContas(contas) {
  corpoTabela.innerHTML = "";

  if (contas.length === 0) {
    mensagem.textContent = "Nenhuma conta cadastrada ainda.";
    return;
  }

  mensagem.textContent = "";

  contas.forEach((c) => {
    const linha = document.createElement("tr");
    const situacao = descreverSituacao(c);

    const celulas = [
      formatarData(c.dataVencimento),
      c.titulo,
      formatarValor(c.valor),
      situacao
    ];

    celulas.forEach((texto, posicao) => {
      const celula = document.createElement("td");
      celula.textContent = texto;

      if (posicao === 3) {
        if (c.pago) {
          celula.className = "ganho";
        } else if (situacao === "Vencida") {
          celula.className = "gasto";
        }
      }

      linha.appendChild(celula);
    });

    const celulaAcoes = document.createElement("td");

    const btnPago = document.createElement("button");
    btnPago.textContent = c.pago ? "Desfazer pagamento" : "Marcar como paga";
    btnPago.addEventListener("click", () => alternarPago(c));

    const btnEditar = document.createElement("button");
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", () => entrarEmEdicao(c));

    const btnExcluir = document.createElement("button");
    btnExcluir.textContent = "Excluir";
    btnExcluir.addEventListener("click", () => abrirModal(c.id));

    celulaAcoes.appendChild(btnPago);
    celulaAcoes.appendChild(btnEditar);
    celulaAcoes.appendChild(btnExcluir);
    linha.appendChild(celulaAcoes);

    corpoTabela.appendChild(linha);
  });
}

async function carregarContas() {
  try {
    const resposta = await chamarApi("/contas", "GET");
    const contas = await resposta.json();
    mostrarContas(contas);
    mostrarAvisos(contas);
  } catch (erro) {
    mensagem.textContent = "Não foi possível carregar as contas";
  }
}

async function alternarPago(conta) {
  try {
    const resposta = await chamarApi("/contas/" + conta.id, "PUT", {
      titulo: conta.titulo,
      valor: conta.valor,
      dataVencimento: conta.dataVencimento,
      pago: !conta.pago
    });

    if (!resposta.ok) {
      mensagem.textContent = "Não foi possível atualizar a conta";
      return;
    }

    carregarContas();
  } catch (erro) {
    mensagem.textContent = "Não foi possível conectar ao servidor";
  }
}

function entrarEmEdicao(conta) {
  contaEditando = conta;

  campoTitulo.value = conta.titulo;
  campoValor.value = conta.valor;
  campoVencimento.value = conta.dataVencimento;

  tituloForm.textContent = "Editar conta a pagar";
  btnSalvar.textContent = "Salvar alterações";
  btnCancelar.hidden = false;
  mensagemForm.textContent = "";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function sairDaEdicao() {
  contaEditando = null;
  form.reset();

  tituloForm.textContent = "Nova conta a pagar";
  btnSalvar.textContent = "Cadastrar";
  btnCancelar.hidden = true;
  mensagemForm.textContent = "";
}

function abrirModal(id) {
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
    const resposta = await chamarApi("/contas/" + id, "DELETE");

    if (!resposta.ok) {
      mensagem.textContent = "Não foi possível excluir a conta";
      return;
    }

    if (contaEditando && contaEditando.id === id) {
      sairDaEdicao();
    }

    carregarContas();
  } catch (erro) {
    mensagem.textContent = "Não foi possível conectar ao servidor";
  }
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mensagemForm.textContent = "";

  const dados = {
    titulo: campoTitulo.value,
    valor: Number(campoValor.value),
    dataVencimento: campoVencimento.value,
    pago: contaEditando ? contaEditando.pago : false
  };

  const editando = contaEditando !== null;
  const url = editando ? "/contas/" + contaEditando.id : "/contas";
  const metodo = editando ? "PUT" : "POST";

  try {
    const resposta = await chamarApi(url, metodo, dados);

    if (!resposta.ok) {
      mensagemForm.textContent = "Não foi possível salvar. Confira os campos.";
      return;
    }

    sairDaEdicao();
    carregarContas();
  } catch (erro) {
    mensagemForm.textContent = "Não foi possível conectar ao servidor";
  }
});

btnCancelar.addEventListener("click", sairDaEdicao);
document.getElementById("btn-confirmar-exclusao").addEventListener("click", confirmarExclusao);
document.getElementById("btn-cancelar-exclusao").addEventListener("click", fecharModal);

carregarContas();