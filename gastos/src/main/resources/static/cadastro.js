const form = document.getElementById("form-cadastro");
const mensagem = document.getElementById("mensagem");

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mensagem.textContent = "";

  const dados = {
    nome: document.getElementById("nome").value,
    apelido: document.getElementById("apelido").value,
    email: document.getElementById("email").value,
    senha: document.getElementById("senha").value
  };

  try {
    const resposta = await fetch("/usuarios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados)
    });

    if (resposta.status === 409) {
      mensagem.textContent = "Esse e-mail já está cadastrado.";
      return;
    }

    if (resposta.status === 400) {
      mensagem.textContent = "Não foi possível criar a conta. Confira os campos ou o limite de 5 usuários pode ter sido atingido.";
      return;
    }

    if (!resposta.ok) {
      mensagem.textContent = "Não foi possível criar a conta.";
      return;
    }

    mensagem.textContent = "Conta criada! Redirecionando para o login...";
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1500);
  } catch (erro) {
    mensagem.textContent = "Não foi possível conectar ao servidor";
  }
});