# FLAIER

Sistema web de gestão financeira pessoal. O FLAIER permite controlar ganhos, gastos e contas a pagar, com resumo do saldo, gráfico por período e avisos de vencimento direto na tela.

Projeto pessoal em desenvolvimento, criado para praticar desenvolvimento backend com Java e integração com um front-end simples.

## Funcionalidades

- **Cadastro e login de usuários**
  - senha criptografada (BCrypt) e e-mail único
  - limite de 5 usuários
  - autenticação com token JWT
- **Transações (ganhos e gastos)**
  - cadastro, listagem, edição e exclusão (CRUD completo)
  - título, descrição, valor, data, tipo (ganho ou gasto) e categoria
  - confirmação de exclusão em janela (modal) dentro do próprio site
- **Resumo financeiro**
  - cards com total de ganhos, total de gastos e saldo
- **Gráfico de linha**
  - ganhos (verde) e gastos (vermelho) por mês
  - períodos de 3 meses, 6 meses e 1 ano
- **Contas a pagar**
  - cadastro, edição, exclusão e marcação como paga
  - situação de cada conta (paga, vencida, vence hoje, vence em N dias)
  - avisos na tela para contas vencidas ou perto de vencer, na página de contas e na página principal
- Cada usuário enxerga apenas os próprios dados

## Tecnologias

**Backend**
- Java 21
- Spring Boot (Spring Web, Spring Data JPA, Spring Security, Bean Validation)
- JWT para autenticação
- MySQL
- Maven

**Front-end**
- HTML, CSS e JavaScript puros (sem framework)
- Chart.js para o gráfico

O front-end fica dentro do próprio projeto Spring Boot (`src/main/resources/static`) e é servido pelo mesmo servidor da API.

## Estrutura do projeto

```
src/main/java/com/appgastos/gastos
├── config        # segurança (Spring Security e filtro JWT)
├── controller    # endpoints da API
├── dto           # objetos de entrada (requests e respostas de login)
├── model         # entidades (Usuario, Categoria, Transacao, ContaAPagar)
├── repository    # acesso ao banco (Spring Data JPA)
└── service       # regras de negócio

src/main/resources/static
├── login.html, cadastro.html     # entrada no sistema
├── index.html, app.js            # transações, resumo e gráfico
├── contas.html, contas.js        # contas a pagar
└── app.css, style.css            # estilos
```

## Endpoints principais

| Método | Rota | Descrição | Exige login |
|--------|------|-----------|-------------|
| POST | `/usuarios` | Cadastra usuário | Não |
| POST | `/auth/login` | Login, devolve o token JWT | Não |
| GET | `/usuarios/me` | Dados do usuário logado | Sim |
| GET | `/categorias` | Lista categorias | Sim |
| GET, POST | `/transacoes` | Lista e cadastra transações | Sim |
| GET, PUT, DELETE | `/transacoes/{id}` | Busca, edita e exclui uma transação | Sim |
| GET, POST | `/contas` | Lista e cadastra contas a pagar | Sim |
| GET, PUT, DELETE | `/contas/{id}` | Busca, edita e exclui uma conta | Sim |

As rotas protegidas recebem o token no cabeçalho `Authorization: Bearer <token>`.

## Como rodar

**Pré-requisitos:** JDK 21 e MySQL.

1. Clone o repositório.
2. Crie o banco `app_gastos` no MySQL, com as tabelas `usuarios`, `categorias`, `transacoes` e `contas_a_pagar`.
3. Crie o arquivo `src/main/resources/application-local.properties` com a conexão do banco (URL, usuário e senha) e a chave secreta usada para gerar o JWT. Esse arquivo guarda dados sensíveis e **não vai para o GitHub**.
4. Na pasta do projeto, rode:

```
.\mvnw.cmd spring-boot:run
```

No Linux ou macOS, use `./mvnw spring-boot:run`.

5. Abra `http://localhost:8080/login.html`, crie uma conta e entre.

## Segurança

- Senhas guardadas com hash BCrypt, nunca em texto puro.
- Endpoints protegidos por token JWT.
- Cada usuário só acessa as próprias transações e contas.
- Segredos (banco e chave do JWT) ficam fora do repositório.

## Status e próximos passos

Projeto em desenvolvimento. Planejado:

- Melhorar o visual do site
- Publicar o sistema online, para uso também pelo celular
- Revisar a segurança antes da publicação

## Autor

Lianderson Everton Barros Da Silva
- GitHub: [Lianderson-dev](https://github.com/Lianderson-dev)
- LinkedIn: [Lianderson Everton](https://www.linkedin.com/in/lianderson-everton-b01731451)
