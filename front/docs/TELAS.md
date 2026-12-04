# Telas do ViajaJunto

Um resumo de cada tela do front: para que serve e o que dá para fazer nela. O front consome o back dos colegas, o [viaja-junto.server](https://github.com/ViajaJunto/viaja-junto.server).

**Legenda:**

- 🔓 Aberta a qualquer pessoa.
- 🔒 Precisa de login.

## Em todas as telas

- **Barra do topo:** Descobrir e Viagens (Viagens só para quem entrou).
- **Lupa:** no celular abre a tela de busca. No computador, abre o campo na própria barra (atalho `/`).
- **Sino:** quantas notificações não foram lidas e as mais recentes.
- **Menu da conta:** perfil e sair.
- **Confirmações:** toda ação que muda dados mostra um aviso rápido embaixo ("Despesa adicionada").

## Descobrir e lugares

### Descobrir (Home) 🔓 `/`

Porta de entrada do app.

- Fotos das atividades mais bem avaliadas.
- Para quem não entrou, "Começar a planejar" e "Já tenho conta" levam ao login.
- Para quem entrou, o cartão "Sua próxima viagem".
- "Explore destinos": os mais bem avaliados (ou os do catálogo, enquanto ninguém avaliou) ou por estilo (Cidade, Praia, Natureza, Cultural).
- Atividades em destaque: as do catálogo com as melhores notas.

### Buscar lugares 🔓 `/buscar`

- Procura destinos ou atividades pelo nome.
- Filtra destinos por categoria e atividades por tipo (Passeio, Comida, Hospedagem, Transporte, Outros).
- A busca fica no endereço, então dá para mandar o link.

### Página do destino 🔓 `/destinos/:id`

- Foto, país, categoria, descrição e a nota média.
- As atividades do catálogo do destino.
- As avaliações mais recentes.
- "Sua avaliação": só quem concluiu uma viagem que passou pelo destino pode avaliar.

### Página da atividade 🔓 `/pontos/:id`

- Foto, tipo, endereço, nota e o destino a que pertence.
- As avaliações mais recentes.
- "Sua avaliação": nota e comentário. É uma avaliação por pessoa.

O catálogo (destinos e atividades) é cadastrado por um admin direto na API do back: o front não tem telas de sugerir lugar nem de moderação.

## Viagens

### Suas viagens 🔒 `/viagens`

- Lista as viagens da pessoa, com capa de fotos e o seu papel em cada uma.
- Filtro por status: planejando, confirmadas, concluídas.
- "Nova viagem": nome, datas e moeda.
- "Entrar com código": abre a tela de convite.

### Entrar numa viagem 🔒 `/viagens/entrar`

- Entra numa viagem pelo código de convite.
- O link de convite já chega com o código preenchido.

### Página da viagem 🔒 `/viagens/:id`

O centro do app. No topo ficam a galeria de fotos, a jornada (a linha da rota com os km entre as paradas) e, só para o dono, editar e apagar a viagem.

Abaixo, quatro abas (a aba fica no endereço):

- **Roteiro:**
  - paradas em ordem: adicionar, editar datas e anotações, subir, descer, remover;
  - em cada parada, as atividades (do catálogo do destino, com dia, horário, duração e custo): adicionar, editar, confirmar, remover.
- **Despesas:**
  - quem pagou o quê, dividido igual ou com um valor para cada pessoa (sem categoria);
  - saldo de cada um e o acerto de contas (quem paga quem).
- **Orçamento:** total do grupo, quanto já foi gasto, quanto está planejado nas atividades e quanto sobra, e o planejado por tipo de atividade.
- **Pessoas:**
  - quem vai e o papel de cada um;
  - o dono convida (link, código ou busca pelo nome), troca papéis e remove pessoas.

**Papéis na viagem:**

- **Dono:** pode tudo.
- **Pode editar:** mexe no roteiro, nas atividades, no orçamento e nas despesas.
- **Só acompanha:** só vê.

## Conta

### Entrar 🔓 `/entrar`

- Login só com Google ("Continuar com Google"). Não há senha nem cadastro: a conta é criada no primeiro acesso.
- Depois de entrar, volta para a tela de onde a pessoa veio (o Google devolve para `/auth/callback`).

### Seu perfil 🔒 `/perfil`

- Muda nome e e-mail.
- Mapa e lista dos países das viagens concluídas.
- Apaga a conta (só depois de apagar as viagens de que é dono).

### Notificações 🔒 `/notificacoes`

- Todas as notificações, das não lidas para as lidas.
- Clicar numa notificação abre a viagem.
- "Marcar todas como lidas".
