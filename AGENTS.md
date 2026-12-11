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

Um **curso linear, no formato dos cursos de escola**, com a parte de jogo por cima. A base é o uso
real (situações de quem mora e trabalha no Japão) cruzado com o JLPT. O curso tem o Módulo 0 (kana e
sons), o A1 (N5) e o A2 (N4), 20 unidades em cada nível. O plano e o detalhe de tudo estão em
[docs/curso.md](docs/curso.md).

**Objetivo agora:** as melhorias das rodadas 5 a 7 foram feitas (`D:\Rafael\Documents\Rafael\melhorias-2026-12-05\relatorio.md`),
e a auditoria da rodada 8 respondeu SIM em 08/12/2026: o curso é completo, do zero ao N4, sem precisar de
fonte externa, e nenhum pilar tem bloqueante. As notas ficaram em 9,5 (1), 9 (2), 8,5 (3), 9 (4) e 9 (5).
Uma avaliação cega no mesmo dia achou falhas no corretor, em rótulos e no desenho das provas, já
corrigidas (docs/curso.md, "Avaliação cega"). O que sobra são as melhorias baixas anotadas em `D:\Rafael\Documents\Rafael\auditoria-5-pilares-2026-12-08-rodada8`. Qualquer mudança
grande no curso pede nova auditoria pelo método de "Regras de trabalho", "Auditorias", para o SIM continuar
valendo.

- **Currículo** em `src/content/curso/`: as unidades, os kanji e as leituras, a gramática (com regra
  própria em `regras.ts`) e as notas, conferidas contra a fonte e checadas por `tests/curso.test.ts`.
  - O A1 cobre 655 das 697 palavras da lista de N5 e todos os kanji do N5.
  - O A2 cobre 637 das 668 palavras da lista de N4, todos os kanji e os 81 pontos de gramática dele,
    mais 6 de conversa (87 no `n4.ts`).
  - Cada unidade tem `numero` (no nível) e `ordem` (no curso). O que depende do que já foi ensinado
    usa `ordem`.
  - Cada unidade tem no máximo 5 pontos de gramática. A a1-01 tem 6: です, か e じゃありません
    precisam umas das outras para as opções da prova e do montar, さん e は fazem a primeira frase, e
    aisatsu é só um bloco de frases feitas (`tests/curso-carga.test.ts`).
  - Cada leitura de kanji tem cartão até a unidade em que aparece. Palavra vista em kana volta em
    kanji depois que o kanji é ensinado (`tests/curso-leituras-alinhadas.test.ts`).
- **Motor** em `src/curso/`: a tela inicial abre com "Continuar o curso" (Enter), e o tocador percorre
  a unidade em partes curtas. O progresso fica salvo.
  - As partes, na ordem: palavras com figura, kanji, aula falada, gramática com exemplo, formas,
    montar frases, palavras em uso, contraste; no fim, completar, ditado, leitura com shadowing,
    leitura aplicada (A2) e, nas unidades 10 a 19 do A2, a leitura média (300 a 450 caracteres, 3
    perguntas, `leituras-medias.ts`, `tests/curso-leitura-media.test.ts`), notas, diálogo, Escrever (português para japonês digitado, e escrita livre de 2 frases pelo
    menos, sem pular, que a Fuku corrige; sem rede, a pessoa compara com o modelo depois de
    escrever) e mini-teste.
  - **Produção:** Escrever com 4 palavras e 8 frases, ditado de até 6 frases, montar com 2 peças
    sobrando (`pecasDoMontar`), mini-teste com até 4 palavras digitadas, uma forma digitada por
    ponto em Formas e uma frase de cada 3 de Palavras em uso digitada do português (`usoDigitado`):
    30% ou mais do caminho, e a frase traduzida do português 10% ou mais
    (`tests/curso-producao.test.ts`).
  - As partes estão na versão 19. Uma mudança nelas pede versão nova, com retrato da anterior em
    `src/curso/retratos/` e migração conferida contra ele.
  - O Módulo 0 (onze lições, inclusive "Sons que o brasileiro troca") fica no alto do mapa e não
    tranca o A1.
- **Ensino garantido por teste:** tudo o que o curso pede (alternativa, exemplo, diálogo, leitura,
  nota) só usa o que já foi apresentado, pela `ordem` (`tests/curso-motor.test.ts`,
  `tests/curso-exemplos.test.ts` e os outros `curso-` de `tests/`).
  - A gramática entra intercalada com as palavras, em grupos de até 2 pontos, com 4 a 6 exemplos,
    tabela de formas e exercício de transformar.
  - O erro reabre o cartão do ponto.
  - A gramática de conversa aparece em cena (`tests/curso-conversa-em-cena.test.ts`).
- **Provas e impressos** em `src/curso/prova.ts`, `ProvaTela.tsx` e `Impresso.tsx`.
  - **Prova da unidade:** corte de 80%, mínimo por seção e as erradas da própria unidade. Ela libera a
    unidade seguinte.
    - Gramática por ponto: montar quando não há lacuna nem forma.
    - Seção de produção (ditado, escrever e duas frases para montar com peças sobrando), que só passa
      com uma frase montada certa pelo menos: um erro só do corretor não decide a prova.
    - A escuta nunca usa frase escrita na mesma prova. As erradas da escuta e do "o que o texto diz"
      são a certa mudada em quadrado (negada, com outra palavra, com as duas), e a certa não é a opção
      mais parecida com as outras (`tests/curso-escuta-centro.test.ts`).
    - Seção de leitura: um texto só da prova, outra história com as mesmas pessoas
      (`leituras-da-prova.ts`, `tests/curso-prova-leitura-nova.test.ts`); a tradução só aparece no
      resultado. São 3 perguntas (2 de compreensão e "o que o texto diz",
      com erradas feitas das frases dele e de frases das aulas da unidade que ele não diz), mínimo de
      2/3 e nenhuma outra questão tirada do texto (`tests/curso-prova-leitura.test.ts`). Nenhuma
      opção se destaca pelo assunto da unidade nem pelo tamanho (`tests/curso-leitura-assunto.test.ts`,
      `tests/curso-leitura-tamanho.test.ts`), e a certa da
      compreensão é conferida contra a frase de apoio (`tests/curso-compreensao-texto.test.ts`).
    - Na escuta e em Palavras em uso, uma errada costuma ser a própria frase com outra negação, outro
      tempo ou outra palavra do mesmo assunto (`curso/variantes.ts`, `tests/curso-erradas-da-frase.test.ts`).
    - Em todo lugar das provas, a mais curta, as do meio e a mais longa acertam no máximo o acaso + 10
      pontos, e a "do meio" também (`comPosicaoSorteada`, `tests/curso-prova-tamanho.test.ts`).
  - **Simulado do JLPT:** a unidade de revisão é o simulado (vocabulário, gramática, leitura e
    escuta), com 60% por parte e os mínimos do JLPT. Ele dá o certificado do nível.
    - Gramática com frases só do simulado, uma por ponto (`gramatica-do-simulado.ts`), e no máximo 3
      das de completar com a tradução (`COM_TRADUCAO_NO_SIMULADO`, `tests/curso-simulado-gramatica-nova.test.ts`).
    - Seis textos novos (`leituras-simulado.ts`), o mais longo sempre na prova (o do N4 com 400+
      caracteres), e escutas novas (`ESCUTAS_DO_SIMULADO`).
    - Escuta com 3 perguntas de conversa e 3 de resposta imediata (即時応答), próprias do simulado e
      nunca as das unidades (`escutas-do-simulado-novas.ts`, `tests/curso-simulado-escutas-novas.test.ts`).
    - Formatos do JLPT: 表記 (grafias falsas feitas de kanji ensinados), 言い換え, 用法 (N4) e 発話表現
      (`formatos-jlpt.ts`; na escuta, a situação e três botões que tocam as falas, escritas só depois de
      responder e no papel só pelo QR), e o enunciado do JLPT em japonês, com a tradução, em cada questão
      (`tests/curso-simulado-formatos-jlpt.test.ts`).
    - Mini-simulado nas unidades 5, 10 e 15. No A2, um quarto vem do A1.
  - **Retentativa:**
    - prática do que errou, com metade dele de volta e o que reprovou primeiro (`errosParaVoltar`);
    - no máximo 3 tentativas por dia;
    - a tentativa par troca o texto da leitura pelo da parte da unidade e prefere a outra metade das
      frases no montar e na escuta, marcado no código (`COM_OUTRA`, `tests/curso-prova-refeita.test.ts`);
    - a prova aberta fica no save e volta igual, e o gabarito só abre depois de entregar. Mudou o
      sorteio de `montarProva`? Suba `VERSAO_DA_PROVA` (`tentativas.ts`): a prova aberta de antes volta
      com o mesmo código e sem as respostas.
  - **Outros caminhos:**
    - prova direta com 90%;
    - nivelamento de 6 por unidade, um por dia, com checagem a cada 4.
  - **Impressos:** apostila (com ditado por QR), cartões para recortar e folha de escrita dos kanji.
    O código da prova carrega o que vem do save, com 2 letras de conferência.
  - As estratégias de chute ficam barradas por `tests/curso-re-revisao-provas.test.ts` e
    `tests/curso-escuta-atalhos.test.ts`.
- **Escrever** (`src/curso/escrever.ts`): aceita as variações certas.
  - Kanji do teclado pelo `grafias.json`, por peça e base (`npm run grafias`), e a gramática em kana
    com kanji (方, 所, 間, 事).
  - Algarismos, に/へ e を/が com たい, e じゃありません/ではありません (com でした) uma pela outra.
  - O chamamento troca de lado com o cumprimento (たなか先生、こんばんは), no montar, na prova e no
    Escrever (`vocativoTrocado` em `prova.ts`); dentro do chamamento a ordem é fixa.
  - O que o cartão da palavra declara (`outrasDoCartao`): "também se lê/existe X" vale na palavra e na
    frase (にっぽん, しち), "vira X" só na palavra sozinha (何 → なん), e ええ onde se pede はい.
  - Romaji em Hepburn ou do teclado japonês (konnichiwa, kinen, kinnyoubi, dewa): vale qualquer leitura
    possível que bata com a certa (`lerRomaji` em `core/kana.ts`), no ditado, no Escrever, na revisão
    e na prova (`tests/curso-romaji-n.test.ts`).
  - Recusa o kanji de outro sentido (`GRAFIAS_DE_OUTRA`, `HOMOFONOS`, `semGrafiaDeOutroSentido`).
  - Katakana digitado em hiragana vale, com aviso, também dentro da frase (`avisoDoKatakana`). "Quase"
    só quando a resposta está a poucas letras da certa (`chegouPerto`).
  - わたしは na frente vale quando o português fala da própria pessoa (`primeiraPessoa`); com はい、,
    いいえ、 ou すみません、 no começo, depois deles.
  - Avisa quando a frase está no casual e o pedido era polido; です, ます, ください e frase feita polida
    nunca contam como casual (`fraseCasual`, `tests/curso-casual.test.ts`).
  - No montar, a dica diz o erro de ordem que houve (`dicaDoMontar` em `professor/erros.ts`).
- **Memória** (FSRS).
  - **Nota pelo formato:** 2 ou 3 opções conta como difícil, em todo lugar. Nos passos de
    aprendizagem, a dica vale bom.
  - **Erradas da revisão:** do mesmo tipo, já ensinadas, de tamanho parecido com a certa e mais
    curtas ou mais longas por sorteio; nenhuma posição pelo tamanho passa do acaso + 10 pontos
    (`tests/curso-revisao-tamanho.test.ts`).
  - **Revisão de hoje:**
    - uma vez a cada 3 h, com teto dinâmico e no máximo 20 cartas novas vencendo por dia;
    - um quinto da rodada vai para o que venceu há mais tempo (`comAtrasados`), e o que venceu há
      mais de 10 dias (`ATRASO_URGENTE`) passa na frente de tudo, faz a revisão voltar logo e segura
      qualquer parte nova na regra da trava;
    - a revisão de gramática cobra o próprio ponto (`gramaticaDaRevisao`), de 3 a 8 por rodada, com
      a mesma fatia de atrasados: pela forma (ponto com tabela), pela peça, digitando o trecho do
      ponto na frase (`trechoDoPonto`) ou, só no ponto de ordem (`PONTOS_DE_ORDEM`), montando;
    - pelo menos 15% das palavras e dos kanji maduros (21+ dias) da rodada volta digitado
      (`PARTE_DIGITADA`, nunca menos de 4; o kanji pede a leitura). No simulador a digitada leva
      0,35 min;
    - no A2, um quarto vem do A1.
  - **Freio** (`hoje.ts`): com fila grande, segura parte nova de palavras e kanji.
    - Trava: com mais de 150 vencidos sem kana (`FREIO_TRAVA`), uma parte nova de palavras a cada 3
      dias de estudo (`TRAVA_DIAS`), e a revisão volta depois de cada parte (`PAUSA_COM_FILA`).
    - Na volta de 3+ dias, a primeira rodada é curta.
  - **Kana:** rodada de 6 a 24. A lição do Módulo 0 espera com mais de 30 kana vencidos, e o kana não
    conta no freio.
  - **Reforço:** a carta com 4 lapsos ou mais (`LAPSOS_DE_REFORCO`) volta na revisão primeiro com o
    cartão de ensino e um aviso (`tests/curso-reforco.test.ts`).
  - **O que está fraco:** o fim da revisão lista até 8 palavras e kanji com mais lapsos e mais atraso
    (`curso/fracos.ts`).
  - **Unidade pulada** entra na revisão (`curso/sabida.ts`).
  - **Partes que ficaram para trás** (`curso/pendentes.ts`):
    - o Continuar traz antes a parte de unidade vencida com palavra, kanji ou ponto sem carta;
    - o ponto que vem assim vence uma hora depois do cartão.
  - **Leituras:** uma carta por par kanji e leitura (`leituras-por-par.ts`).
  - **Frases do contraste e das notas** (`curso/frases-da-revisao.ts`): cada item de contraste e cada nota
    das partes feitas vira carta e volta no fim da rodada, 3 por vez (até 8 quando vencidas há mais de
    10 dias), sem entrar na fila nem no freio. A resposta imediata da escuta não volta: medida, ela
    quebrava a guarda dos 7 dias sem parte nova. Isso encareceu a revisão (o fim do A2 do TDAH foi de
    1694 para 1810 e do tdah2, de 1701 para 1994), por decisão do Rafael: ensinar bem vale mais que a
    data em que o curso acaba.
  - **Testes de simulação:** os `curso-semanas` de `tests/` simulam o curso inteiro com
    `tests/aluno-simulado.ts`, inclusive com memória 6% pior que a do FSRS (perfil TDAH, dois
    calendários). Olham todos os dias (`conferirRetencao`): nada de tipo nenhum passa de 30 dias
    vencido, e nunca mais de 7 dias de estudo seguidos sem parte nova.
  - **Previsão:** o mapa mostra uma faixa de meses ("o A2 termina entre março e julho de 2028"), não
    uma data. O ritmo é o desde a primeira parte (`comecou` no save), com o peso da parte crescendo
    (`curso/ritmo.ts`). A faixa estreita com o avanço, com a largura tirada do erro medido nas
    simulações TDAH (`FAIXA_DO_A1`, `FAIXA_DO_A2`, no máximo ±40%), e os três `curso-semanas` conferem
    que o fim real cai nela em 90% dos dias depois do dia 60 (`coberturaDaFaixa`).
- **Contexto de uso** (docs/curso.md, "Contexto de uso"; `tests/curso-contexto.test.ts`).
  - **Registro:** a `nota` da fala diz quem fala e o registro. Atendente fala como atendente, sem
    あなた na conversa e com reações curtas.
  - **Pedido:** てください é para instrução, atendimento e o pedido do papel da pessoa; o favor vai
    com くれませんか/もらえますか, e com amigo só a forma て. A regra e as notas dizem o mesmo
    (`tests/curso-te-kudasai.test.ts`).
  - **Papéis fixos:**
    - Tanaka é o professor;
    - Yamada é colega de turma e fala casual no A2;
    - a vaga do Rafael é a konbini;
    - a mãe fala casual.
  - **História coerente:** vale também nas leituras e escutas.
- **A fala não é avaliada.** O shadowing só toca, pausa e toca de novo, e nada é gravado nem
  conferido. O microfone só existe na Conversa (`games/conversa/microfone.ts`): o Whisper vira texto,
  e a IA responde ao texto. Ficou assim porque não há nota de pronúncia segura sem servidor, e errar
  a nota de fala ensina errado. Não prometer avaliação de fala até existir uma que acerte.
- **Fliperama:** os jogos e a Jornada são prática livre e só mostram o que o curso já ensinou
  (`curso/ensinado.ts`, `jornada/recorte.ts`), com cadeado e "Abre depois da unidade X". A unidade
  feita pode abrir um jogo só com o conteúdo dela (`src/curso/praticar.ts`).
  As artes das cartas do KanjiMon vão no build, em `src/assets/kanjimon/` (`scripts/arte-kanjimon.py`):
  o kanjimon.online só redireciona para cá desde 09/12/2026 (`tests/kanjimon-arte.test.ts`).
- **Navegação** (`CursoTela.tsx`).
  - **Mapa:** em abas (Módulo 0, A1, A2), com a página da unidade mostrando as partes em etapas.
  - **Parte feita:** abre em modo rever, que não conta de novo nem dá moeda.
  - **Recompensa:** moeda e XP por parte. O erro não aumenta o contador (`curso/contador.ts`).
  - **Ritmo para TDAH:** partes curtas e nunca mais de 2 partes de palavras seguidas sem uso.
  - **Celular:** sem dica de teclado (`.so-teclado`).

## Como está feito

- **Base:** Vite, TypeScript strict, Preact com signals e ts-fsrs para a repetição espaçada. Os
  testes usam Vitest (`tests/`) e Playwright (`e2e/`).
- **Rodar:** `npm run dev`. Antes de publicar, `npm run check` (tipos, unidade, local, build e e2e).
  O gabarito no HTML (`data-certa`, `data-resposta`...) só existe no modo de teste (`soNoTeste`, em
  `core/teste.ts`): o e2e roda num build próprio (`--mode e2e`, `dist-e2e/`), e o publicado não tem
  (`tests/resposta-fora-do-html.test.ts`).
- **Gravar vozes:** `npm run vozes` (japonês) e `npm run vozes-pt` (Voz 1). O segundo precisa de
  `local/config.local.json` com a seção `voz1` (fora do Git; os worktrees em `D:\KotobaArcade\worktrees`
  têm cópias).
- **Publicação:** push na `main` dispara o GitHub Actions (`.github/workflows/publicar.yml`), que
  testa e publica na Cloudflare Pages. A conta é a do persoria, no plano gratuito.
- **Sem internet e como app** (`src/offline/`): o build publica um `sw.js` gerado do molde
  `src/offline/sw.js` (plugin `swDoSite` em `vite.config.ts`) e o `manifest.webmanifest` com os
  ícones de `public/icones/` (`scripts/icones.py`). A página vem da rede primeiro; código e fontes
  ficam guardados na instalação; figuras, músicas e falas, na primeira vez que aparecem; `/api/`
  nunca é guardado. Os manifestos das vozes (`vozes/` e `vozes-pt/voz1/`) vêm da rede primeiro. A
  fala regravada mantém o nome, então a guardada é conferida com o servidor uma vez por dia, em
  segundo plano (304 quando não mudou), e na troca de versão sai a fala que nenhum manifesto usa. O `<audio>` recebe o pedaço certo (206) do arquivo guardado, como o Safari
  pede. Sem `skipWaiting`. Nos Ajustes: o estado, "Instalar como app" e "Proteger o progresso"
  (`navigator.storage.persist`). No `npm run dev` não liga; no build do e2e, só com `?sw=1`
  (`tests/offline-sw.test.ts`, `tests/offline-registrar.test.ts`, `tests/offline-ajustes.test.tsx`,
  `e2e/sem-internet.spec.ts`).
- **Conversa por voz:**
  - Na nuvem, roda em Pages Functions (`functions/`, `nuvem/`) com Workers AI e é protegida por uma
    senha guardada só como segredo da Cloudflare (`SENHA`).
  - Também pode usar a IA do PC do Rafael (Ollama, Whisper, MeCab, AivisSpeech), chamada pelo site.
  - Detalhes em [docs/nuvem.md](docs/nuvem.md) e [docs/ia-do-pc.md](docs/ia-do-pc.md).
- **Professora particular (Fuku-sensei):** tela `src/professor/` (tecla F) e painéis dentro do curso:
  "Por que errei?" nos erros, plano de 10 minutos na prova reprovada, "Escreva 3 frases" e a correção da escrita livre no fim da
  unidade, "Mais exemplos" no cartão de gramática e sessão de volta depois de 3 dias sem estudo. Chat
  em português pela DeepSeek (`deepseek-flash`, com stream) pela rota `/api/professor`, persona em três
  modos (tutora, correção, coach). A nuvem confere cada resposta (`nuvem/conferir.ts`): kanji não
  ensinado vira kana, e o que passa de 150 palavras, ainda tem kanji de fora ou não termina com pergunta em português ou passo é reescrito. Ela recebe o que já foi ensinado e os erros recentes
  (`games.diario.erros`), nunca a estrutura inteira nos painéis. No chat, vai também a regra do curso
  de cada ponto ensinado e dos pontos que a pergunta cita (`src/professor/pontos.ts`). Sem ela, a
  "Consulta de gramática" do mapa e da página da unidade (`src/professor/ConsultaTela.tsx`) busca
  e mostra a regra de cada ponto já ensinado. Senha desligada por enquanto
  (`semSenha`): sem sessão, a rota só aceita o Origin do site e tem teto no KV `TENTATIVAS`
  (700 no total por dia, sem teto por endereço, `nuvem/teto.ts`); o esforço `high` é decidido no
  servidor. No "Por que errei?" e no "Mais exemplos" vão as regras de todos os pontos da unidade; o
  montar manda o erro como ORDEM; o plano e a volta levam a nota e as seções da última prova
  (`games.diario.ultimaProva`). O progresso tem cópia na nuvem (KV
  `PROGRESSO`, atrás da senha). A chave só existe como segredo `DEEPSEEK_CHAVE` da Cloudflare. A
  avaliação da persona roda à mão (`PROFESSORA_URL=https://kotoba-arcade.pages.dev npm run
  avaliar-professora`, sem login se o servidor estiver sem senha) e gasta crédito da DeepSeek: 27
  sondas de forma e de conteúdo (dúvidas clássicas e registro inclusive), com as checagens em
  `tests/professor-persona-checagens.ts`. Roda no ambiente node do Vitest porque o fetch do
  happy-dom manda origem própria e o site responde 403. Detalhes em [docs/professor.md](docs/professor.md).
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
- **Auditorias:** a busca pelo SIM é um ciclo de corrigir e auditar.
  - **Pedidos:**
    - auditoria: `D:\Rafael\Documents\Rafael\auditoria-5-pilares-prompt.md`;
    - correção: `D:\Rafael\Documents\Rafael\correcao-5-pilares-prompt.md`.
  - **Auditoria:** um agente novo por pilar, sem contexto e só de leitura. Ele separa o achado
    **bloqueante** da **melhoria**. O pilar fica suprido sem nenhum bloqueante e sai das rodadas
    seguintes.
  - **Correção:**
    - o mesmo agente acha e corrige o bloqueante, uma frente por worktree em
      `D:\KotobaArcade\worktrees`;
    - cada bloqueante vira primeiro um teste que falha e só depois é corrigido, com commit a cada item;
    - quem corrige nunca dá a nota do próprio trabalho: o veredito é de agentes novos, só de leitura.
  - **Relatórios:** ficam fora do repositório, em `D:\Rafael\Documents\Rafael\auditoria-*`.
  - **Professora:** a avaliação real pode rodar sem perguntar (gasta crédito da DeepSeek, e está
    liberado).
- **Pedidos ambíguos:** quando não estiver claro se o pedido é de conteúdo ou de estrutura, mexer só
  no conteúdo.
- **Este arquivo:** manter sempre em dia, como descrito no topo.
