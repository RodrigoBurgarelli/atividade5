###  Atividade 5

Este repositório refe-se a Atividade 5 do curso Dev. Full Stack Jr da +praTi & Codifica. A intenção é criar uma aplicação React para buscar filmes, explorar detalhes e gerenciar uma lista de favoritos, utilizando a API do The Movie Database (TMDB).


### 💻 Tecnologias

- **React**: Biblioteca JavaScript para construir interfaces de usuário.
- **React Router DOM**: Gerenciamento de navegação e rotas na aplicação.
- **Fetch API**: Para consumir a API REST do TMDB.
- **HTML5 & CSS3**: Estrutura e estilização da interface.
- **Variáveis de Ambiente (.env)**: Para gerenciar a chave da API de forma segura.


### 🚀 Como Rodar o Projeto

Siga os passos abaixo para executar a aplicação em sua máquina local.

**Pré-requisitos:**

- Node.js (versão 14 ou superior)
- npm ou yarn

### Requisitos da atividade

Visão Geral: Você deverá criar uma aplicação em React que consuma a API do TMDB (ou OMDb) para permitir que usuários busquem filmes, vejam detalhes e montem uma lista de favoritos.

Funcionalidades Obrigatórias

1. Página de Busca
Um campo de texto para o usuário digitar o termo.
Exibir lista de resultados com pôster, título, ano e botão para ver detalhes.
2. Paginação
Permitir navegar pelas páginas de resultados.
3. Página de Detalhes
Exibir informações completas (diretor, elenco, sinopse, avaliação) ao clicar em um filme.
4. Lista de Favoritos
Botão para adicionar/remover filmes da lista de favoritos.
Persistir favoritos em localStorage.
5. Tratamento de Erros & Loading
Exibir indicador enquanto aguarda resposta e mensagens de erro quando necessário.