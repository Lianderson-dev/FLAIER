const form = document.getElementById("form-login");
const mensagem = document.getElementById("mensagem");

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mensagem.textContent = "";

  const email = document.getElementById("email").value;
  const senha = document.getElementById("senha").value;

  try {
    const resposta = await fetch("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, senha: senha })
    });

    if (!resposta.ok) {
      mensagem.textContent = "E-mail ou senha inválidos";
      return;
    }

    const dados = await resposta.json();
    localStorage.setItem("token", dados.token);
    localStorage.setItem("apelido", dados.apelido);
    window.location.href = "index.html";
  } catch (erro) {
    mensagem.textContent = "Não foi possível conectar ao servidor";
  }
});