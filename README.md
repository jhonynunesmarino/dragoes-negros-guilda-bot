# 🐉 Dragões Negros — Bot da Guilda Free Fire

Bot WhatsApp dedicado exclusivamente à guilda Dragões Negros. Projeto independente do Tiger Bot, com Baileys, prefixos `!/#` e `#` (configuráveis) e banco JSON local.

## Funções e comandos

- **Free Fire:** `!/#reg UID NICK`, `!/#perfil`, `!/#membros`, `!/#sala`, `!/#consultar UID`.
- **Treino:** `!/#settreino texto` (ADM), `!/#treino`, `!/#vou`, `!/#naovou`, `!/#lista`, `!/#squad`.
- **X1:** `!/#x1 @pessoa`, `!/#fila`, `!/#rankingx1`; ADM registra com `!/#resultado @vencedor @perdedor`.
- **Ranking:** `!/#ranking`, `!/#pontos`, `!/#honras`, `!/#metas`.
- **Grupo:** `!/#regras`, `!/#recrutar`, `!/#ping`, `!/#fig`.
- **ADM:** `!/#setsala ID SENHA`, `!/#fimsala`, `!/#pontos @pessoa VALOR`, `!/#marcar texto`, `!/#sorteio prêmio`, `!/#adv @pessoa`, `!/#tiraradv @pessoa`, `!/#ban @pessoa`, `!/#promover @pessoa`, `!/#rebaixar @pessoa`, `!/#abrir`, `!/#fechar`, `!/#link`, `!/#antilink on/off`, `!/#bemvindo on/off`, `!/#setregras texto`, `!/#setrecrutar texto`, `!/#sethonra nome descrição`, `!/#setmeta texto`.

**Prefixos duplos:** todos os comandos aceitam `!` e `#` por padrão (`!/#menu`, `!/#treino`, `!/#consultar UID` etc.). Configure `BOT_PREFIXES=!,#` no `.env`; a lista é separada por vírgulas e pode conter apenas `#` ou outros prefixos sem espaços. Texto comum sem prefixo não executa comandos.\n\n**Menu compatível com WhatsApp real:** `!/#menu` envia sempre texto numerado (sem depender de botão/lista interativa). Responda `1` a `6` para abrir a categoria; no submenu, responda com o número da ação. A seleção fica vinculada ao usuário e ao grupo e expira em 2 minutos. Número inválido, seleção sem menu ou menu expirado recebe orientação para usar `!/#menu`. Comandos diretos (`!/#treino`, `!/#vou`, `!/#consultar UID` etc.) continuam funcionando. Permissões usam a metadata real do grupo; ações administrativas continuam protegidas.

## Instalação no Termux

```sh
pkg update && pkg upgrade
pkg install nodejs-lts git
git clone https://github.com/jhonynunesmarino/dragoes-negros-guilda-bot.git
cd dragoes-negros-guilda-bot
cp .env.example .env
nano .env
npm install
npm test
npm start
```

Configure `NUMERO` com DDI + DDD + telefone (55...) ou deixe vazio para informar no terminal. Pareie em WhatsApp > Aparelhos conectados > Conectar aparelho > Conectar com número de telefone. Adicione o bot ao grupo e conceda ADM para ações administrativas. Não compartilhe `.env`, `sessao/` ou `dados.json`.

### Atualizar uma instalação existente no Termux\n\nDentro da pasta do projeto, execute:\n\n```sh\ngit pull origin main\nnpm install\nnpm test\nnpm start\n```\n\n`npm install` instala/atualiza as dependências do projeto. Se o `git pull` apontar alterações locais, faça backup antes de resolver conflitos.\n\n## Consulta Free Fire — funciona sem chave

Por padrão, `!/#consultar UID` usa a API pública gratuita AuraFFX:
`GET https://auraffxserverinfocheckerapi.onrender.com/api/player?uid=UID`.
Não exige `FF_API_KEY`, cadastro nem chave. O serviço pode entrar em cold start no Render; o bot aguarda até `FF_TIMEOUT_MS` (padrão 45 segundos), tenta novamente uma vez em falha transitória e informa quando o serviço está indisponível. Cache padrão de 60 segundos por UID e cooldown de 20 segundos por usuário.

Se `FF_API_KEY` for preenchida, a integração passa a preferir a Free Fire Community API (`FF_API_BASE`, endpoint `/info`, cabeçalho `x-api-key` e região `FF_REGION`). A chave é opcional e não é necessária para o funcionamento padrão.

Campos mapeados da resposta gratuita, inclusive dentro de `all_fields`: `nickname`, `uid`, `level`, `likes`, `br_rank`/pontos BR, `cs_rank`/pontos CS, `guild`, `bio`/assinatura, `region` e `pet`. Também são aceitos aliases comuns (`account_id`, `liked`, `rank`, `csRank`, `clanName`, etc.). Campos ausentes aparecem como `—`; patentes não são inferidas nem inventadas. `!/#perfil` consulta automaticamente o UID cadastrado com `!/#reg UID NICK`, e mantém os pontos/avisos locais no resultado.

Configure apenas se desejar mudar os padrões: `FF_FREE_API_BASE`, `FF_TIMEOUT_MS`, `FF_CACHE_SECONDS`, `FF_COOLDOWN_SECONDS`. A disponibilidade, formato e política da API gratuita dependem do serviço externo.

## Testes

`npm test` executa testes com mocks, sem depender de chave, rede ou sessão WhatsApp. `npm run check` valida sintaxe.
