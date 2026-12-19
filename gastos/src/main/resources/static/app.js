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
    atualizarResumo(transacoes);
    todasTransacoes = transacoes;
    atualizarGraficos();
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
carregarAvisosContas();

function atualizarResumo(transacoes) {
  let totalGanhos = 0;
  let totalGastos = 0;

  for (const t of transacoes) {
    if (t.tipo === "GANHO") {
      totalGanhos += Number(t.valor);
    } else if (t.tipo === "GASTO") {
      totalGastos += Number(t.valor);
    }
  }

  const saldo = totalGanhos - totalGastos;
  const formato = { style: "currency", currency: "BRL" };

  document.getElementById("totalGanhos").textContent = totalGanhos.toLocaleString("pt-BR", formato);
  document.getElementById("totalGastos").textContent = totalGastos.toLocaleString("pt-BR", formato);
  document.getElementById("saldo").textContent = saldo.toLocaleString("pt-BR", formato);
}
let todasTransacoes = [];
let graficoGeral = null;

function atualizarGraficos() {
  if (graficoGeral) {
    graficoGeral.destroy();
  }

  const quantidade = Number(document.getElementById("periodo").value);
  const ganhos = totaisPorMes("GANHO", quantidade);
  const gastos = totaisPorMes("GASTO", quantidade);

  graficoGeral = new Chart(document.getElementById("graficoGeral"), {
    type: "line",
    data: {
      labels: ganhos.map((m) => m.rotulo),
      datasets: [
        {
          label: "Ganhos",
          data: ganhos.map((m) => m.total),
          borderColor: "#2e9e5b",
          backgroundColor: "#2e9e5b",
          tension: 0.3,
          pointRadius: 4
        },
        {
          label: "Gastos",
          data: gastos.map((m) => m.total),
          borderColor: "#d64545",
          backgroundColor: "#d64545",
          tension: 0.3,
          pointRadius: 4
        }
      ]
    },
    options: {
      responsive: true,
      scales: { y: { beginAtZero: true } }
    }
  });
}

const nomesMeses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

function totaisPorMes(tipo, quantidadeMeses) {
  const hoje = new Date();
  const meses = [];

  for (let i = quantidadeMeses - 1; i >= 0; i--) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    meses.push({
      chave: d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"),
      rotulo: nomesMeses[d.getMonth()] + "/" + String(d.getFullYear()).slice(2),
      total: 0
    });
  }

  for (const t of todasTransacoes) {
    if (t.tipo !== tipo) {
      continue;
    }
    const chave = t.dataTransacao.slice(0, 7);
    const mes = meses.find((m) => m.chave === chave);
    if (mes) {
      mes.total += Number(t.valor);
    }
  }

  return meses;
}

document.getElementById("periodo").addEventListener("change", atualizarGraficos);

function diasParaVencer(dataTexto) {
  const partes = dataTexto.split("-");
  const vencimento = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
  const hoje = new Date();
  const hojeZerado = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  return Math.round((vencimento - hojeZerado) / 86400000);
}

async function carregarAvisosContas() {
  const caixa = document.getElementById("avisos-contas");

  try {
    const resposta = await fetch("/contas", {
      headers: { "Authorization": "Bearer " + token }
    });

    if (!resposta.ok) {
      return;
    }

    const contas = await resposta.json();
    const pendentes = contas.filter((c) => !c.pago && diasParaVencer(c.dataVencimento) <= 3);

    caixa.innerHTML = "";

    pendentes.forEach((c) => {
      const dias = diasParaVencer(c.dataVencimento);
      const aviso = document.createElement("p");
      aviso.className = dias < 0 ? "aviso aviso-vencida" : "aviso";

      let situacao = "vence em " + dias + " dias";
      if (dias < 0) {
        situacao = "vencida";
      } else if (dias === 0) {
        situacao = "vence hoje";
      } else if (dias === 1) {
        situacao = "vence amanhã";
      }

      aviso.textContent = "Conta a pagar: " + c.titulo + " (" + formatarValor(c.valor) + ") - " + situacao + ", em " + formatarData(c.dataVencimento);
      caixa.appendChild(aviso);
    });
  } catch (erro) {
    // sem aviso se não conseguir carregar
  }
}