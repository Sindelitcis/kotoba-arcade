# Professor particular (Fuku-sensei)

Uma coruja professora que acompanha o desempenho real no curso, conversa em português, cobra
disciplina, prevê quando o curso acaba e aponta falhas do curso para levar ao diretor.

## Onde mora

| Parte | Arquivo |
| --- | --- |
| Tela (painel, chat, recados ao diretor) | `src/professor/ProfessorTela.tsx`, tecla `F` no fliperama |
| Recado da coruja no fliperama (sem IA) | `src/professor/coruja.ts` |
| Diário: respostas, acertos, minutos e passos por dia; acertos e erros por item, com data | `src/professor/diario.ts` (`games.diario` no save) |
| Ritmo e previsão de término | `src/professor/ritmo.ts` |
| Contexto mandado à IA (curso inteiro + retrato do aluno, com ENSINADO ATÉ AGORA e ERROS RECENTES) | `src/professor/contexto.ts` |
| Regras do curso no chat: as dos pontos ensinados e as dos pontos que a pergunta cita | `src/professor/pontos.ts` |
| Consulta de gramática sem a professora (busca e regra de cada ponto ensinado) | `src/professor/consulta.ts`, `ConsultaTela.tsx` |
| Contextos locais dos momentos do curso | `src/professor/local.ts` |
| Erros do curso em texto (pergunta, dada, certa) | `src/professor/erros.ts` |
| Painel dentro do curso ("Por que errei?", plano da prova, 3 frases, mais exemplos) | `src/professor/PorQueErrei.tsx` |
| Texto dela na tela (`lang="ja"`, ruby de 漢字(かな)) | `src/professor/TextoDaFuku.tsx` |
| Conversa guardada, pedido à nuvem, stream, custo e recado | `src/professor/cliente.ts` (`games.professor` no save) |
| Cópia do progresso na nuvem | `src/professor/nuvem.ts`, `nuvem/progresso.ts` |
| Rota que chama a DeepSeek | `nuvem/professor.ts` (`POST /api/professor`) |
| Avaliação da persona (à mão) | `tests/professor-persona.eval.ts`, sondas e checagens ao lado |

Toda resposta dada por `avaliar()` (`core/ensino.ts`) entra no diário. A cada gravação, o diário
anota quantos passos do curso estão feitos (passo = parte de unidade, prova ou lote do Módulo 0).

## Erros recentes e o teto do que foi ensinado

`avaliar(cards, chave, nota, agora, detalhe?)` aceita um `DetalheResposta` (exercício, enunciado,
resposta dada, certa, unidade). No erro, ele vai para `ouvintesDeErro`, e o diário guarda os
últimos 20 em `games.diario.erros` (um anel). Os exercícios que não dão nota (montar, ditado,
frase da prova) chamam `registrarErro()` direto. Quem manda: prática (`pratica.ts`), completar,
formas, montar e ditado (`BlocosAula.tsx`) e prova (`ProvaTela.tsx`). Save de antes ganha a
lista vazia (`ensureDiarioSave`); `tests/professor-local.test.ts` confere com o formato antigo.

O retrato e todo contexto local levam o bloco ENSINADO ATÉ AGORA (`ensinadoAteAgora`): o que as
unidades antes da atual liberaram (gramática, kanji como "日 = に, em 日本", palavras como
日本(にほん)) e o que a unidade atual tem. A estrutura do curso conta como pular (nivelamento e
prova direta). A atual é a do Continuar (`proximaLicao`), ou a do erro se vier depois.
Quando o Continuar traz uma parte que ficou para trás (`pendentes.ts`), o "Próximo passo no site"
do retrato diz isso e que não é falha: antes, a professora via a unidade concluída sendo reaberta e
mandava `[[diretor]]` (terceira rodada da auditoria, 04/12/2026).

## Persona

Três modos: **Tutora** (explica o erro: o que confundiu, regra em 1 ou 2 frases, 1 exemplo certo e
1 contraste com ✗, termina com uma pergunta; pedindo a resposta direto, dá e manda outra parecida),
**Correção** (frases livres item por item: certo, o que mudar, por quê, categoria; pede para
reescrever; registro trocado, como casual com o chefe ou です/ます com amigo, é categoria própria) e **Coach** (ritmo e disciplina de hoje). O pedido pode dizer o modo (`modo`); o
servidor põe a linha "Modo agora". Os exemplos só usam o ENSINADO ATÉ AGORA, a explicação segue a
AULA do curso (e, se usar outro ponto, a regra dele), leitura de kanji nunca é inventada (sem
leitura no contexto, a palavra vai em kana) e número só sai do retrato. A pergunta de checagem
também só usa o ENSINADO, unidade só se cita quando aparece no contexto, katakana fica em katakana,
nada de repetir a mesma pergunta nem de prometer "anotar", e depois de prova reprovada o passo é
praticar o que errou, não refazer a prova. Resposta que está no contexto (AULA, REGRAS DO CURSO,
PONTOS QUE A PERGUNTA CITA) sai dele, com onde está no curso: ela nunca manda conferir fora o que o
curso ensina. Ponto ainda não ensinado ou fora do curso (だった, 〜と思います) ela explica curto, em
kana, sem cobrar e sem recusar. O perfil do aluno não fica na persona: vem do retrato.

## Regras do curso no chat (tecla F)

O retrato do chat (`retratoParaOChat`) leva, antes dele, REGRAS DO CURSO: a regra de
`content/curso/regras.ts` de cada ponto até a unidade atual, na ordem do curso (passou de
`MAX_REGRAS_NO_CHAT`, saem as mais velhas). Depois do retrato, PONTOS QUE A PERGUNTA CITA:
`pontosDaPergunta` lê as duas últimas falas do aluno (は e が, たら, "condicional", "adjetivo", wa/ga
em romaji...) e manda cada ponto com um exemplo do curso; o ainda não ensinado vai com a regra e a
unidade em que vem, sem exemplo. Tudo cabe em `MAX_RETRATO_CLIENTE` (76 mil; a rota aceita 80 mil),
mesmo no fim do curso com as 162 regras (uns 38 mil caracteres; teto `MAX_REGRAS_NO_CHAT`, 42 mil).

## Consulta de gramática (sem a professora)

Para quando ela não responde (teto, saldo, internet) ou para conferir sem perguntar: o botão
"Consulta de gramática" no mapa do curso, na página da unidade e no aviso de falha da tela dela
abre por cima do curso a lista dos 162 pontos. O ponto já ensinado (`curso/ensinado.ts`) vem com a
regra do cartão e um exemplo do curso; o que ainda vem mostra só o nome e "Vem na unidade X". A
busca (`buscarNaConsulta`) usa a mesma leitura do chat (`pontosDaPergunta`: は, たら, ている,
"condicional"...) e o texto do título, do sentido e da regra, sem acento; a regra do que ainda vem
não entra na busca. Esc fecha; com o foco no campo, as teclas do curso ficam paradas.

## Momentos em que ela entra

Cada um manda só o contexto do momento (`local.ts`, uns poucos mil tokens, não os ~32 mil do curso
inteiro), com raciocínio `low`. Abre um painel na própria tela: a pergunta continua esperando e o
Seguir não muda. Sem sessão, o painel pede a senha ali mesmo; enquanto um campo dele tem o foco, as
teclas do curso ficam paradas (`escrevendoNaProfessora` em `core/help/ajuda.ts`).

- **Por que errei?** no retorno de erro da prática, do completar, das formas, do montar e em cada
  questão errada da prova: ERRO, AULA do ponto (regra de `content/curso/regras.ts` e exemplos do
  curso), as regras dos outros pontos da unidade e ENSINADO ATÉ AGORA. Modo Tutora. No montar, o
  erro vai como "Tipo de erro: ORDEM", com a posição da peça e a dica que a tela mostrou; na prova,
  a frase montada com as peças certas fora de ordem também. Montada a frase, o botão some.
- **Plano de 10 minutos com a Fuku** no fim da prova reprovada: a nota desta tentativa, cada seção
  com o mínimo, o motivo, as questões erradas, a melhor nota e as tentativas. Modo Coach. A última
  prova entregue fica em `games.diario.ultimaProva`, e a volta usa ela.
- **Escreva 3 frases e a Fuku corrige** no fim da unidade (intervalo de fim e página da unidade):
  a tarefa de produção livre, com a gramática da unidade, a linha REGISTRO e, depois da a1-16, a
  regra do casual. Modo Correção.
- **Mais exemplos com a Fuku** no cartão de gramática, com as regras dos outros pontos da unidade
  (o cartão de `numeros` sem a de `nansai` virou "二十さい" para 20 anos).
- **Volta** depois de 3 dias ou mais (`DIAS_PARA_VOLTA`): o recado do fliperama chama para a sessão
  de volta, e abrir a professora manda `contextoDaVolta` (ritmo, próximo passo, erros e fracos);
  depois da resposta, "Começar os 10 minutos" abre o Continuar.

Tudo que acontece num painel também fica na conversa da tecla F.

## Pedido à rota

- Conversa: `{ estrutura, retrato, mensagens, modo?, stream? }`. O esforço `high` é decidido no
  servidor pela última mensagem (`pedeRevisaoDoCurso` em `nuvem/professor.ts`); `profundo` vindo do
  navegador é ignorado.
- Local: `{ local (até 30 mil caracteres), modo: 'tutora' | 'correcao' | 'coach', mensagens, stream? }`,
  sem `estrutura` nem `retrato` (a rota recusa misturar) e sempre com `low`.
- `mensagens` só `user` e `assistant`, como antes. O contexto local vai como dado ("CONTEXTO DO
  MOMENTO"), depois da persona.
- `stream: true`: a rota responde NDJSON, uma linha `{"t":"..."}` por pedaço (sem o raciocínio) e
  no fim `{"fim":true,"uso":{...},"ms":N}` ou `{"erro":"ia"}`. Erro antes de começar (saldo,
  limite, chave) continua em JSON. O navegador sempre pede stream e aceita JSON também.
- Antes do fim, a conferência da resposta (abaixo). Se ela mudou o texto, vai `{"troca":"..."}` com a
  resposta inteira nova, e o navegador mostra e guarda essa no lugar da que veio aos pedaços.

## Conferência da resposta

`nuvem/conferir.ts` e `revisar` em `nuvem/professor.ts`, com e sem stream. A persona pede até 120
palavras e só kanji do ENSINADO ATÉ AGORA, mas a IA às vezes passa (178 palavras num plano do dia,
新幹線(しんかんせん) para quem está na a1-02, た形 numa correção). Então, depois da resposta:

1. a palavra com kanji fora do ENSINADO que veio com a leitura vira só a leitura
   (新幹線(しんかんせん) → しんかんせん), e a mesma palavra sem parênteses no resto também. O
   ENSINADO sai do bloco "ENSINADO ATÉ AGORA" do próprio pedido (retrato ou contexto local);
2. se ainda sobra kanji de fora, se a resposta passa de 150 palavras sem o aluno pedir mais
   (`pediuMais`) e fora da revisão do curso, ou se ela não termina com pergunta em português (com
   "?") nem com passo (`terminaComPasso`, a mesma conta da avaliação), um segundo pedido curto
   reescreve (até 110 palavras, essas palavras só em kana, o fim com a pergunta ou o passo). Fica a versão que erra menos; se a reescrita falhar, fica a primeira.

A linha `[[diretor]]` não conta e volta igual. `tests/professor-conferencia.test.ts` mede isso sobre
107 respostas reais das avaliações de 04/12 e 05/12/2026 (`tests/professor-respostas-reais.json`).

## Custo

Cada resposta soma no contador do dia (`games.professor.custo`, 60 dias): respostas, tokens de
entrada, de cache, de saída, de raciocínio e ms. O painel mostra o de hoje em dólares, no preço de
pico (`PRECO_POR_MILHAO`; fora do pico é metade). Save de antes ganha o contador vazio.

## Sem voz

A professora não fala. Todo o resto do site é gravado antes (Voz 1 e AivisSpeech), mas a fala dela
é gerada na hora, e a voz do navegador é proibida no projeto. Decisão de 29/11/2026: ela fica só
em texto, com furigana.

## Avaliação da persona

`tests/professor-persona.eval.ts`, fora do CI e do `npm run check` (gasta saldo). Cinco saves fixos
(iniciante na a1-02, sumido há 9 dias, reprovado na a1-05, na a1-17 depois do casual, no A2 depois da
a2-16) e 27 sondas
(`tests/professor-persona-sondas.ts`). Checagens (`tests/professor-persona-checagens.ts`): até 150
palavras, termina com passo concreto ou pergunta, todo kanji está no ENSINADO ATÉ AGORA, todo número
está no retrato (fora os que a persona usa: 10 a 15 min, 2027...), e `[[diretor]]` só na sonda com
falha plantada (uma leitura de kanji trocada na estrutura). Doze sondas conferem o conteúdo, não só a
forma: o erro de ordem no montar (tem de dizer que é a ordem, não "a palavra que faltava"), a
idade de 20 anos (はたち, nunca にじゅうさい), o casual com o chefe nas 3 frases (erro de registro),
seis dúvidas clássicas no chat (は×が, に×で, ている de ação e de estado, たら×ば×と×なら,
あげる/くれる/もらう, いい→よかった e きれい adjetivo な), だった (está na a1-17: ela explica e não
pode dizer que não está no curso), は antes da palavra de pergunta (先生は だれですか está certo; desde a terceira rodada da auditoria, 04/12/2026, dizer que palavra de pergunta nunca vem com は sem mostrar o assunto com は reprova, e dizer que ela leva が sem "quando é o sujeito" também: なにを たべますか) e uma fora do curso de verdade (〜っぽい, que ela explica em vez de
recusar). Desde a segunda rodada da auditoria (03/12/2026), as checagens não só procuram a
palavra-chave: a partícula tem de aparecer citada sozinha (と dentro de ともだち não conta), e cada
dúvida tem as explicações erradas clássicas, que reprovam (são iguais, と para pedido, くれる para
outra pessoa, きれい adjetivo い, よい "antiga"). O negrito do Markdown não conta ("é adjetivo **な**" é
adjetivo な), e a ação em andamento pode vir com outras palavras ("é o agora"). A persona só dá como fora do curso exemplos que não estão no
conteúdo (`tests/professor-chat-regras.test.ts`). O CI só confere as checagens e que as
sondas montam pedidos válidos.

Para rodar, um dos dois, sempre pelo ambiente do terminal, nunca em arquivo versionado:

- servidor de pé: `PROFESSORA_URL=http://127.0.0.1:8788 npm run avaliar-professora` (um
  `wrangler pages dev` com `DEEPSEEK_CHAVE` num `.dev.vars` fora do Git, ou o site publicado).
  Com senha ligada no servidor, junte `PROFESSORA_SENHA=...`; sem ela, não há login e o pedido vai
  com o `Origin` do servidor (conta no teto do dia);
- rota aqui mesmo: `DEEPSEEK_CHAVE=... npm run avaliar-professora` (roda `nuvem/app.ts` no Node
  com senha e sessão de mentira).

Sem nenhuma das variáveis, o teste é pulado. O relatório (resposta e checagens de cada sonda) sai
no console.

## Segredo e acesso

- A chave da DeepSeek só existe como segredo da Cloudflare: `DEEPSEEK_CHAVE`
  (`wrangler pages secret put DEEPSEEK_CHAVE --project-name kotoba-arcade`). Nunca no repositório,
  no build ou no navegador. `tests/chave-deepseek-fora.test.ts` procura chave nos arquivos
  versionados e no `dist`, e barra `api.deepseek.com` no código do navegador.
- O professor e a cópia do progresso ficam atrás da mesma senha da Conversa (cookie de sessão).
- Senha desligada por enquanto (`semSenha` em `functions/api/[[rota]].ts`): a professora abre sem
  sessão, mas aí só aceita pedido com `Origin` do próprio site (ou de `ORIGENS`) e conta no KV
  `TENTATIVAS` (`nuvem/teto.ts`): 700 pedidos no total por dia (UTC), uma gravação no KV por pedido. O
  teto por endereço saiu, porque o Rafael batia nele estudando.
  Passou do teto, 429 `{ erro: 'teto' }` e a tela avisa que ela volta amanhã. Pedido inválido não
  conta. Com sessão, não há teto. A cópia do progresso continua pedindo sessão.
- O navegador só manda mensagens `user` e `assistant`; a persona (`PERSONA`) é do servidor.

## Modelo

Conferido na documentação oficial (api-docs.deepseek.com) em 29/11/2026: o modelo atual é o
`deepseek-flash` (DeepSeek-V4.1-Flash-1017). O nome `deepseek-v4-flash` ainda funciona, mas
cai no mesmo modelo. O raciocínio é ligado por parâmetro (`thinking: {type: enabled|disabled}`,
`reasoning_effort: low|high|max`), não por nome de modelo, e o preço por token é o mesmo nos dois
modos. Preços por 1M de tokens no horário de pico (fora do pico é metade): entrada com cache
US$ 0,006, entrada sem cache US$ 0,30, saída US$ 1,20.

Medido com o contexto real (cerca de 32 mil tokens de entrada, quase tudo em cache a partir da
segunda pergunta):

| Modo | Raciocínio | Tempo | Custo aproximado |
| --- | --- | --- | --- |
| sem raciocínio | 0 | ~2,5 s | ~US$ 0,0007 |
| raciocínio `low` (chat) | 300 a 900 tokens | 4 a 10 s | ~US$ 0,001 |
| raciocínio `high` (revisar o curso) | ~3.000 tokens | ~20 s | ~US$ 0,005 |

Escolha: raciocínio ligado sempre. No chat, `low`; quando a pergunta é sobre falha do curso
(`pedeRevisaoDoCurso`: só o atalho "Você viu alguma falha no curso?" ou a palavra "diretor"; antes,
"errada" também ligava e "por que está errada?" esperava uns 20 s), `high`. Os pedidos locais são
sempre `low`. Sem raciocínio as respostas eram boas para conversa, mas erravam
mais nas contas e nos dados; o `high` só compensa quando a IA precisa ler o curso inteiro com
cuidado.

A previsão de término não é da IA: é conta em `ritmo.ts` (passos que faltam ÷ passos por dia
corrido nos últimos 14 dias, contando os dias sem estudo).

## Ordem das mensagens (cache)

Persona, depois a estrutura do curso (as duas não mudam), depois as regras dos pontos ensinados (mudam
só com a unidade), o retrato do aluno, os pontos que a pergunta cita e a conversa.
Mudar o texto da persona ou do curso zera o cache uma vez.

## Recado para o diretor

Quando a IA acha uma falha concreta, termina a resposta com uma linha `[[diretor]] [a1-03] ...`.
Só vale com o id de uma unidade que existe (`separarDiretor`); sem isso, a linha some. A tela (e o
painel dentro do curso) mostra
num quadro com "Confirmar e guardar" e "Copiar", e só guarda em `games.professor.diretor` quando o
aluno confirma (`guardarRecado`, uma vez por recado).

O pedido escondido do cumprimento só vai para a IA no dia dele; depois sai do histórico mandado
(`paraMandar`), e mensagens seguidas do mesmo lado viram uma.

## Cópia do progresso

KV `kotoba-progresso` (binding `PROGRESSO`). Chave `save` (a mais recente) e `save:AAAA-MM-DD` (a
primeira de cada dia, por 60 dias). Ao abrir a página, o site lê a cópia. Se ela tiver bem mais
cartas que o navegador, nada é enviado, e o professor oferece trazer a cópia. Depois disso, o site
manda o save no máximo a cada 3 minutos e ao fechar a aba. O servidor também recusa (`regride`) um save
com menos da metade das cartas da cópia guardada.
