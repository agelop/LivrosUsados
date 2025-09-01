# Documento de Requisitos do Produto (PRD)

## 1. Visão Geral
A aplicação web de venda de livros usados tem como objetivo oferecer uma plataforma simples e intuitiva para que usuários possam anunciar, buscar e comprar livros de segunda mão. O foco é a usabilidade, acessibilidade e segurança, com funcionalidades essenciais para conectar vendedores e compradores de forma eficiente.

## 2. Objetivos
- Permitir que usuários anunciem livros usados com informações detalhadas.
- Oferecer uma interface de busca e filtragem para facilitar a compra.
- Garantir um fluxo de compra seguro e confiável.
- Criar uma experiência de usuário simples, responsiva e acessível em diferentes dispositivos.

## 3. Público-Alvo
- Estudantes que buscam livros didáticos usados a preços acessíveis.
- Leitores em geral interessados em livros de literatura, técnicos e outros gêneros.
- Vendedores ocasionais (pessoas físicas) que desejam se desfazer de livros.

## 4. Funcionalidades Principais
### 4.1 Cadastro e Autenticação
- Cadastro de usuários via e-mail e senha.
- Login com autenticação básica.
- Recuperação de senha por e-mail.

### 4.2 Gerenciamento de Anúncios
- Criar anúncio de livro com título, autor, editora, ano, estado de conservação, foto(s), preço e descrição.
- Editar e excluir anúncios criados.
- Listagem de anúncios do usuário em seu painel pessoal.

### 4.3 Busca e Navegação
- Pesquisa por título, autor ou editora.
- Filtros por preço, estado de conservação e categoria.
- Exibição de resultados em lista com imagem, título, preço e resumo.

### 4.4 Página do Livro
- Detalhes completos do livro.
- Fotos em galeria.
- Informações sobre o vendedor.
- Botão de contato para negociação (via chat interno simples).

### 4.5 Carrinho e Compra
- Adicionar livros ao carrinho.
- Resumo do pedido antes da compra.
- Integração inicial com pagamento simulado (ex.: confirmação manual do vendedor).

### 4.6 Comunicação
- Chat básico entre comprador e vendedor.
- Notificações de novas mensagens.

### 4.7 Administração (MVP simples)
- Painel para administrador revisar denúncias de anúncios.
- Função de remover conteúdo impróprio.

## 5. Requisitos Não Funcionais
- **Usabilidade**: Interface simples e responsiva (mobile-first).
- **Segurança**: Proteção básica de senhas com hash.
- **Escalabilidade**: Arquitetura preparada para crescimento gradual.
- **Performance**: Busca e navegação com tempo de resposta rápido (< 2s).

## 6. Fluxo do Usuário (Resumo)
1. Usuário cria conta e faz login.
2. Usuário pode:
   - Anunciar livros.
   - Navegar por anúncios existentes.
3. Interessado adiciona livros ao carrinho ou entra em contato via chat.
4. Compra é finalizada com pagamento simulado e confirmação.
5. Usuário recebe notificação e pode acompanhar status.

## 7. Tecnologias Recomendadas (Sugestão)
- **Frontend**: React.js / Next.js.
- **Backend**: Node.js com Express.
- **Banco de Dados**: MongoDB ou PostgreSQL.
- **Autenticação**: JWT.
- **Hospedagem**: AWS ou similar.

## 8. Roadmap Inicial
- **Fase 1**: Cadastro/Login, CRUD de anúncios, busca básica.
- **Fase 2**: Chat interno, carrinho de compras, painel do usuário.
- **Fase 3**: Integração de pagamentos reais, painel administrativo avançado.

## 9. Critérios de Sucesso
- Usuário consegue anunciar e buscar livros em menos de 5 minutos.
- Navegação e busca funcionam em dispositivos móveis.
- Comprador consegue entrar em contato com vendedor sem dificuldades.

---
Este PRD descreve o escopo mínimo viável para a aplicação de venda de livros usados, garantindo simplicidade inicial e espaço para evolução futura.

