# FLAIER

Sistema web de gestão de gastos e ganhos. Este repositório contém o backend (API REST); o front-end do site está em desenvolvimento.

## Status
Em desenvolvimento. Backend com login e CRUD de transações funcionando.

## Tecnologias
Java 21, Spring Boot, Spring Data JPA, Maven, MySQL, JWT

## O que já funciona
- Cadastro de usuário (senha criptografada, e-mail único, limite de 5 usuários)
- Login com autenticação via token JWT (expira em 24 horas)
- Consulta do usuário logado
- Listagem de categorias
- CRUD de transações (gastos e ganhos), protegido por token
- Banco `app_gastos` com as tabelas `usuarios`, `categorias`, `transacoes` e `contas_a_pagar`

## Rotas

| Método | Rota | Descrição | Token |
| --- | --- | --- | --- |
| POST | `/usuarios` | Cadastra um usuário | Não |
| POST | `/auth/login` | Login, devolve o token JWT | Não |
| GET | `/usuarios/me` | Dados do usuário logado | Sim |
| GET | `/categorias` | Lista as categorias | Sim |
| POST | `/transacoes` | Cria uma transação | Sim |
| GET | `/transacoes` | Lista as transações | Sim |
| PUT | `/transacoes/{id}` | Altera uma transação | Sim |
| DELETE | `/transacoes/{id}` | Apaga uma transação | Sim |

Nas rotas protegidas, envie o cabeçalho `Authorization: Bearer <token>`.

## Próximos passos
- Front-end do site (tela de login e telas de transações)
- Gráficos de gastos e ganhos (3 meses, 6 meses e 1 ano)
- Mensagens na tela para contas a pagar

## Como rodar
1. Instale o Java 21 e o MySQL.
2. Crie o banco `app_gastos` com as tabelas `usuarios`, `categorias`, `transacoes` e `contas_a_pagar` (o projeto não cria as tabelas sozinho).
3. Crie o arquivo `src/main/resources/application-local.properties` com:
   ```
   spring.datasource.username=SEU_USUARIO
   spring.datasource.password=SUA_SENHA
   jwt.secret=SUA_CHAVE_SECRETA
   ```
4. Na pasta do projeto, execute `./mvnw spring-boot:run` (no Windows, `.\mvnw.cmd spring-boot:run`).
5. A API sobe em `http://localhost:8080`.
