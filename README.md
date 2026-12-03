# FLAIER

## Status
Em desenvolvimento.

Aplicação de gestão de gastos e ganhos, em desenvolvimento. O objetivo é virar um app de celular; por enquanto, este repositório contém o backend.

## Tecnologias
Java 21, Spring Boot, Maven, MySQL, JWT

## O que já funciona
- Cadastro de usuário (senha criptografada, e-mail único, limite de 5 usuários)
- Login com autenticação via token JWT
- Consulta do usuário logado (`/usuarios/me`)
- Listagem de categorias (`GET /categorias`)
- Banco `app_gastos` com as tabelas usuarios, categorias, transacoes e contas_a_pagar

## Próximos passos
- Cadastro de gastos e ganhos (título, descrição e valor)
- Gráficos de gastos e ganhos (3 meses, 6 meses e 1 ano)
- Notificação de contas a pagar
- Interface para celular

## Como rodar
Java 21 e MySQL instalados, configure o banco no `application.properties` e execute:
`./mvnw spring-boot:run`
