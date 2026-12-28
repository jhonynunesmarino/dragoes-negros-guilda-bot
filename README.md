# 🐉 Dragões Negros — Bot da Guilda Free Fire

Bot WhatsApp dedicado exclusivamente à guilda Dragões Negros. Evolui a base Baileys v1.0.0 fornecida pela dona, preservando pareamento, prefixo `!` e banco JSON local. Projeto independente do Tiger Bot.

## Funções e comandos

- **Free Fire:** `!reg UID NICK`, `!perfil`, `!membros`, `!sala`, `!consultar UID`.
- **Treino:** `!settreino texto` (ADM), `!treino`, `!vou`, `!naovou`, `!lista`, `!squad`.
- **X1:** `!x1 @pessoa`, `!fila` (alternar entrada/saída), `!rankingx1`; ADM registra com `!resultado @vencedor @perdedor`.
- **Ranking:** `!ranking`, `!pontos`, `!honras`, `!metas`.
- **Grupo:** `!regras`, `!recrutar`, `!ping`, `!fig` (responde com o lema da guilda em texto; envio de arquivo de figurinha ainda não incluído).
- **ADM:** `!setsala ID SENHA`, `!fimsala`, `!pontos @pessoa VALOR`, `!marcar texto`, `!sorteio prêmio`, `!adv @pessoa`, `!tiraradv @pessoa`, `!ban @pessoa`, `!promover @pessoa`, `!rebaixar @pessoa`, `!abrir`, `!fechar`, `!link`, `!antilink on/off`, `!bemvindo on/off`, `!setregras texto`, `!setrecrutar texto`, `!sethonra nome descrição`, `!setmeta texto`.

O menu principal abre seis listas por área. A seleção de item retorna o comando correspondente; se o cliente não suportar listas, use os comandos de texto. Permissões são verificadas pela metadata real do grupo; ações de moderação também exigem que o bot seja ADM. Há cooldown de comandos e anti-link configurável.

## Termux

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

Configure `NUMERO` com país + DDD + telefone (55...) ou deixe vazio para digitar no terminal. Escaneie/insira o código em WhatsApp > Aparelhos conectados > Conectar aparelho > Conectar com número de telefone. Adicione o bot ao grupo e promova-o a ADM. Mantenha o Termux ativo; `termux-wake-lock` ajuda a evitar suspensão. Nunca compartilhe `.env`, `sessao/` ou `dados.json`. Baileys é integração não oficial e pode haver risco de restrição do WhatsApp.

## Consulta Free Fire API

A integração chama `GET /info` em `https://developers.freefirecommunity.com/api/v1`, com `uid`, `region`, cabeçalho `x-api-key` e User-Agent próprio.

1. Crie conta na plataforma <https://developers.freefirecommunity.com/>.
2. No painel de desenvolvedor, crie/obtenha uma API key. Plano, disponibilidade e quota dependem do provedor.
3. Configure `FF_API_KEY`, `FF_API_BASE`, `FF_REGION=br`, `FF_TIMEOUT_MS`, `FF_CACHE_SECONDS` e `FF_COOLDOWN_SECONDS` no `.env`.
4. O User-Agent precisa ter 10+ caracteres e não conter nomes de bibliotecas HTTP/automação ou a palavra `bot`; o exemplo usa `DragoesNegrosGuilda/1.0`.
5. Use `!consultar UID`; sem UID, usa o cadastro `!reg`. `!perfil` mostra apenas o cadastro local.

A consulta nunca inventa dados: sem chave, em erro HTTP/timeout ou resposta sem perfil válido, informa indisponibilidade. Exibe nick, UID, level, likes, valores numéricos de rank BR/CS, guilda, bio/assinatura e região apenas se retornados. Não converte rank em nome de patente sem tabela oficial. Cache padrão de 90s; timeout de 8s.

Documentação: <https://docs.freefirecommunity.com/> e <https://developers.freefirecommunity.com/pt/docs>.

## Testes

`npm test` e `npm run check`. Os testes usam mocks e não exigem sessão WhatsApp nem chave API.
