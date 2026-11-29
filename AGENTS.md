# Contexto do projeto (para quem chega agora, pessoa ou IA)

Este arquivo existe para que qualquer pessoa ou IA consiga continuar o trabalho sem ter acompanhado a
história. Ele guarda só o que vale hoje.

**Como manter:** toda mudança de rumo, regra ou estado importante atualiza este arquivo no mesmo
commit. Atualizar quer dizer também apagar: o que deixou de ser verdade sai, e decisão antiga
substituída não fica registrada aqui (o histórico está no git). O detalhe de cada assunto mora no
`docs/` indicado. Aqui fica só o resumo e o caminho até ele.

## O que é

Kotoba Arcade é um curso de japonês online para quem fala português, pensado para quem tem TDAH.
O dono é o Rafael (GitHub Sindelitcis). Ele lê kana, está começando nos kanji e vai fazer working
holiday no Japão no fim de 2027. O curso é para ele usar todo dia e chegar lá falando. Não é
comercial.

Site: https://kotoba-arcade.pages.dev. O endereço antigo no GitHub Pages só redireciona para lá.

## Direção atual

O projeto está virando um **curso linear, no formato dos cursos de escola**, com a parte de jogo por
cima. A base é o uso real (situações de quem mora e trabalha no Japão) cruzado com o JLPT. O plano
completo está em [docs/curso.md](docs/curso.md) e tem seis fases:

1. currículo do A1;
2. motor do curso;
3. provas e impressos;
4. conteúdo do A1;
5. áudio de kana;
6. A2.

Estado em 23/11/2026: as seis fases estão feitas; o curso tem o A1 (N5) e o A2 (N4), 20 unidades cada.

- **Currículo** em `src/content/curso/`: as unidades, os kanji e as leituras, a gramática e as
  notas (conferidas contra a fonte), checado por `tests/curso.test.ts`. O A1 cobre 655 das 697
  palavras da lista de N5 e todos os kanji do N5; o A2 cobre 637 das 668 palavras da lista de N4,
  todos os kanji e os 76 pontos de gramática dele. Cada unidade tem `numero` (no nível) e `ordem` (no curso); o que depende do que
  já foi ensinado usa `ordem`. Detalhes em [docs/curso.md](docs/curso.md#conteúdo-do-a1) e
  [docs/curso.md](docs/curso.md#conteúdo-do-a2).
- **Motor** em `src/curso/`: a tela inicial abre com "Continuar o curso" (Enter), o tocador percorre
  a unidade em partes curtas (palavras com figura, kanji e, intercalados com eles, aula falada, gramática com
  exemplo, formas, montar frases e palavras em uso; no fim, completar, ditado, leitura com shadowing, notas, diálogo, mini-teste) e o progresso
  fica salvo. O Módulo 0 (kana e sons, onze lições de 3 a 7 lotes, pequenos antes dos combinados, exemplos só com kana já vistos) fica no alto do mapa e não tranca o A1. Os exemplos só usam o que já foi ensinado
  (`tests/curso-exemplos.test.ts`). Detalhes em [docs/curso.md](docs/curso.md#o-motor-do-curso).
- **Provas e impressos** em `src/curso/prova.ts`, `ProvaTela.tsx` e `Impresso.tsx`: cada unidade
  termina numa prova de 80% que libera a seguinte, com versão para imprimir e gabarito pelo código
  ou pelo QR. A unidade de revisão é o simulado do JLPT (vocabulário, gramática, leitura e escuta),
  que dá o certificado do nível. Também há nivelamento, apostila (com ditado por QR), cartões para
  recortar e folha de escrita dos kanji. Detalhes em [docs/curso.md](docs/curso.md#provas).
- Os jogos e a Jornada continuam no fliperama, como prática livre. A unidade feita pode abrir um
  jogo só com o conteúdo dela (`src/curso/praticar.ts`, `PraticarUnidade.tsx`).
- **Em andamento (relatório do "aluno do zero", 27/11/2026):** feito: legenda que não entrega a
  escuta, Continuar que começa pelo Módulo 0 e pela revisão de hoje (`src/curso/hoje.ts`), prova com
  frases, diálogos só com o que foi ensinado, e tabela de formas no cartão de gramática com o
  exercício de transformar, gramática intercalada com as palavras, Módulo 0 reorganizado, cartão do kanji só com kanji já ensinados, prática com erradas parecidas e explicação no erro.
- **Segunda auditoria rígida (28/11/2026):** feito: ないでください na unidade 16 (depois de ない), じゃありません
  (unidade 1) e でした (unidade 6), Continuar do mapa pelo mesmo caminho da tela inicial, grupos de verbo (aula da
  unidade 5 e cartão de cada verbo, `grupoDoVerbo` em formas.ts), regra própria em cada cartão de
  gramática (`src/content/curso/regras.ts`), completar sem segunda resposta certa (`cabeAli` e
  `tambem` nos exemplos), erro de gramática (completar, formas, prova) reabrindo o cartão do ponto
  (`avaliarPonto`, `cartoesParaRever` em rever.ts), três pontos de gramática na revisão do dia
  (`lacunasDaRevisao`), prática também de português para japonês depois da primeira vez (`inversa`),
  notas e cartões só com kanji já ensinado (`tests/curso-so-o-ensinado.test.ts`), さん logo depois de
  です na unidade 1, diálogo em toda unidade com pergunta de compreensão antes da tradução, no máximo 45 palavras novas
  por unidade (as que sobravam foram para outra unidade do tema; `VINDAS_DE_DEPOIS` em motor.ts leva
  de volta quem já tinha passado), toda palavra numa frase da própria unidade (`frases-uso.ts`,
  `tests/curso-uso.test.ts`), introdução e mnemônico do kana falados mesmo com kana no meio
  (`content/falaMista.ts`), comentário do exemplo em `nota`, fora da tradução que vira opção,
  "Treinar num jogo" no fim da unidade e no mapa (`src/curso/praticar.ts`: só jogos com o bastante
  da unidade, pelo mesmo `foco` da Jornada; a saída volta ao curso), aquecimento do objetivo com
  três perguntas dos itens mais fracos da unidade anterior (`aquecimentoDa`), segunda leitura do
  kanji sempre depois da primeira e aviso da palavra da unidade com outra leitura (一つ junto do 一;
  `tests/curso-ordem-leituras.test.ts`), número sem cartão repetido (一 palavra e kanji num cartão
  só) e a parte Ouvir números com telefones (`src/curso/numeros.ts`), cartão do kanji com a leitura
  de agora e a historinha do Kanji em peças na frente e as outras leituras em "Ver mais"
  (`textoDoKanji`, `ItemNovo.mais`), Módulo 0 com palavras inteiras no fim de cada lição, teste do
  módulo e folha de escrita do kana (`?imprimir=kana`, traços em `src/curso/kana-tracos.json`), e a
  legenda que não fica por cima da tela seguinte (`calar` em core/audio.ts), ditado com segunda
  tentativa, o ろ de 〜ろ・〜な e a conversa da unidade com a IA (`src/curso/conversa-da-unidade.ts`:
  o diálogo da aula vira cena da Conversa) e figura para mais palavras (listas curso, curso2,
  curso-gente e curso-acoes em `scripts/imagens/`, `MESMA_FIGURA` e `SO_NO_CURSO` em `src/curso/figura.ts`): 309 das
  714 palavras do A1 têm figura. Segunda rodada do aluno (28/11/2026): 0 bloqueios, 2 altas, 8
  médias, todas resolvidas em 29/11 (ver docs/curso.md, "Navegação").
- **Navegação** (`CursoTela.tsx`): o mapa tem abas (Módulo 0, A1, A2; `abaInicial` em hoje.ts) e
  cada unidade abre uma página com as partes (`estadoDasPartes`): a feita abre de novo em modo rever
  (`revendoParte`: não conta de novo nem dá moeda; o fim volta à página). Depois de parte sem
  exercício não há intervalo (`pausaDepois`). A unidade 1 avisa do kana enquanto `licaoKanaPendente`.
- **Ritmo** (aluno com TDAH, 29/11): a revisão de hoje vem uma vez a cada `PAUSA_DA_REVISAO` (3 h,
  `revisouEm`) e não conta carta nos passos de minutos (`venceuParaRevisao`); a gramática entra em
  grupos de até 2 pontos e o Palavras em uso em partes de até 8 frases (`TAMANHO_DAS_PARTES`), nunca
  mais de 2 partes de palavras seguidas sem uma de uso (`PALAVRAS_SEGUIDAS`). O Módulo 0 tem pausa entre os lotes, retomada com lembrete e o teste no Continuar
  (`testeNoCaminho`, `viuTeste`). Detalhes em docs/curso.md, "Ritmo".
- **Quem já sabe** (29/11): o nivelamento fica à mão até a primeira unidade concluída ou aprovada
  (`podeNivelar`), com 2 palavras, 1 frase e 1 kanji por unidade; a unidade pulada apresenta palavras e
  pontos, e os kanji só se acertou (`marcarComoSabida`, `semKanji`). A página da unidade tem "Fazer a
  prova direto". `useTeclado` ignora tecla já tratada (`defaultPrevented`).
- **Terceiro aluno** (29/11, quem estuda pelo papel e pela ordem): leitura de kanji só vira
  alternativa depois da parte que a apresenta (`leiturasVistas`, `soOVisto`); leitura, uso e diálogo
  só usam peça de gramática que um exemplo já mostrou (teste em curso-uso); a lacuna da prova prefere a
  gramática da unidade e o erro abre o cartão da peça (`pecasDoPonto`, `pontoDaPeca`); "Refazer do
  começo" segue parte a parte (`refazer`); a primeira aprovação dá `MOEDAS_PROVA`.
- **Professor e fiscal** (29/11, notas 7,2/10 e 85/100): a prova escolhe as erradas pela
  `parecenca`, como a prática; sinônimo conta em qualquer sentido (`sentidosDe`); a errada da lacuna
  é da mesma classe da certa (`classeDaPeca`) e a prova não repete a peça; a página da unidade diz a
  duração (`duracaoDaUnidade`). Frases e regras revistas. Depois (29/11): cada ponto tem de 4 a 6
  exemplos (`tests/curso-exemplos.test.ts` também barra peça de gramática de ponto que vem depois), o
  montar tem até 3 frases (`TAMANHO_DAS_PARTES.montar`, só as que já cabem ali) e o completar passa por
  todos os pontos; o Palavras em uso entra logo depois do lote de cada palavra, e nunca há mais de 2
  partes de palavras seguidas sem uso, completar ou diálogo (`PALAVRAS_SEGUIDAS`). Partes versão 10,
  com migração conferida contra o retrato da versão 9 (`tests/fixtures/partes-v9.json`). Detalhes em
  docs/curso.md.

Regras de ensino que valem em tudo ([docs/ensino.md](docs/ensino.md)):

- **Ensinar antes de cobrar:** apresentar, praticar com apoio e só depois cobrar. Nada é pedido, nem
  como alternativa errada, antes de ter sido apresentado.
- **Explicar o porquê:** regra geral e contexto cultural, sempre corretos e com fonte. Quando a
  leitura de um kanji muda entre palavras, a lição explica a mudança.
- **Calma:** nada rápido ou caótico a ponto de atrapalhar. O feedback com a leitura fica na tela até
  a pessoa seguir (`src/core/calma.ts`), e o efeito sonoro nunca toca por cima de uma voz: a voz
  espera o efeito curto e efeito não toca enquanto alguém fala (`src/core/som/mixer.ts`). Jogo novo
  não passa sozinho depois de uma resposta; `tests/calma.test.ts` barra temporizador novo.
- **Furigana em todo kanji** para quem está começando, só em cima do kanji. A leitura que o
  conteúdo não traz fica em `src/content/data/furigana.json`, feita por `npm run furigana`
  (OpenJTalk, conferido com as vozes). Texto novo com kanji pede rodar de novo; o teste
  `tests/furigana-cobertura.test.tsx` e o e2e falham se faltar leitura. Nos Ajustes dá para
  esconder a leitura do kanji já firme. Detalhes em [docs/furigana.md](docs/furigana.md).
- **Pronúncia:** sempre a mais comum.

## Como está feito

- **Base:** Vite, TypeScript strict, Preact com signals e ts-fsrs para a repetição espaçada. Os
  testes usam Vitest (`tests/`) e Playwright (`e2e/`).
- **Rodar:** `npm run dev`. Antes de publicar, `npm run check` (tipos, unidade, local, build e e2e).
- **Gravar vozes:** `npm run vozes` (japonês) e `npm run vozes-pt` (Voz 1). O segundo precisa de
  `local/config.local.json` com a seção `voz1` (fora do Git; os worktrees em `D:\KotobaArcade\worktrees`
  têm cópias).
- **Publicação:** push na `main` dispara o GitHub Actions (`.github/workflows/publicar.yml`), que
  testa e publica na Cloudflare Pages. A conta é a do persoria, no plano gratuito.
- **Conversa por voz:**
  - Na nuvem, roda em Pages Functions (`functions/`, `nuvem/`) com Workers AI e é protegida por uma
    senha guardada só como segredo da Cloudflare (`SENHA`).
  - Também pode usar a IA do PC do Rafael (Ollama, Whisper, MeCab, AivisSpeech), chamada pelo site.
  - Detalhes em [docs/nuvem.md](docs/nuvem.md) e [docs/ia-do-pc.md](docs/ia-do-pc.md).
- **Professor particular (Fuku-sensei)** (29/11): tela `src/professor/` (tecla F), chat em
  português pela DeepSeek (`deepseek-flash`, raciocínio `low` no chat e `high` para revisar o curso)
  pela rota `/api/professor`. Ele lê o curso inteiro e o retrato do aluno: o diário de respostas por dia
  e por item (`games.diario`, alimentado por `avaliar()`), o ritmo e a previsão (`ritmo.ts`).
  O progresso tem cópia na nuvem (KV `PROGRESSO`, atrás da senha). A chave só existe como segredo
  `DEEPSEEK_CHAVE` da Cloudflare. Detalhes em [docs/professor.md](docs/professor.md).
- **Imagens:** Anima Turbo v1.1 rodando no PC (`scripts/estudio.py`), com o estilo descrito em
  [docs/imagens.md](docs/imagens.md) e [docs/estilo.md](docs/estilo.md). O visual é pintado, com
  efeitos de borda e de pincel, e lembra um pouco o jogo Metaphor. Nada genérico e nada retrô.
- **Vozes** ([docs/vozes.md](docs/vozes.md)):
  - Português: uma voz só, a "Voz 1", um modelo Fish Speech treinado com a voz de um amigo do Rafael
    (`npm run vozes-pt`).
  - Japonês: AivisSpeech (`npm run vozes`).
  - Toda fala do site é gravada antes. Não existe voz do navegador.
  - Toda fala em japonês mostra legenda com furigana enquanto toca (`src/core/legenda.ts`); no
    Módulo 0, também o romaji. Kana solto usa a voz das frases, que ganhou a comparação às cegas
    ([docs/curso.md](docs/curso.md#áudio-de-kana-isolado)).
- **Música e efeitos:** com cara de anime, de licença livre ou não comercial, nunca trilha oficial
  ([docs/musica.md](docs/musica.md)).
- **Fora do repositório:** `D:\KotobaArcade` guarda modelos, ambientes Python, gravações brutas e
  worktrees (ver `D:\KotobaArcade\LEIA-ME.txt`). O modelo da voz do amigo fica em
  `D:\Estudio\ia\modelos`.

## Regras de trabalho

- **Commits:** só como Sindelitcis, sem assinatura nem coautoria de IA. Nada de force push.
- **Testes:** todo bug corrigido ganha um teste que reproduz o caso. Nada de "depois a gente arruma".
- **Placa de vídeo (RTX 5060 Ti, 16 GB):** um modelo por vez, sempre pela trava
  `scripts/placa.py`, e nunca deixar a VRAM vazar para a memória compartilhada.
- **Segredos e arquivos protegidos:**
  - A senha da Conversa nunca entra no repositório, no build ou em logs (`tests/senha-fora.test.ts`).
  - A chave da DeepSeek só existe como segredo `DEEPSEEK_CHAVE` da Cloudflare; nunca no código, no
    navegador ou em arquivo (`tests/chave-deepseek-fora.test.ts`).
  - `amigo.wav`, `amigo.txt` e os pesos dos modelos nunca entram no repositório. Os áudios gerados
    com a voz do amigo podem ser publicados.
  - `D:\Estudio\audiobooks` é só leitura, e `D:\Estudio\audiobooks\chave_deepseek.txt` não deve ser
    lido nem usado.
- **Cloudflare:** só o plano gratuito, nunca contratar nada. Não mexer nos outros projetos da conta.
- **Textos públicos:** em português simples e humano, sem cara de texto gerado por IA.
- **Pedidos ambíguos:** quando não estiver claro se o pedido é de conteúdo ou de estrutura, mexer só
  no conteúdo.
- **Este arquivo:** manter sempre em dia, como descrito no topo.
