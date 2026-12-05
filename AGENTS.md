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

Estado em 03/12/2026: as seis fases estão feitas; o curso tem o A1 (N5) e o A2 (N4), 20 unidades cada.

- **Currículo** em `src/content/curso/`: as unidades, os kanji e as leituras, a gramática e as
  notas (conferidas contra a fonte), checado por `tests/curso.test.ts`. O A1 cobre 655 das 697
  palavras da lista de N5 e todos os kanji do N5; o A2 cobre 637 das 668 palavras da lista de N4,
  todos os kanji e os 76 pontos de gramática dele, mais 6 de conversa (82 no `n4.ts`). Cada unidade tem `numero` (no nível) e `ordem` (no curso); o que depende do que
  já foi ensinado usa `ordem`. Detalhes em [docs/curso.md](docs/curso.md#conteúdo-do-a1) e
  [docs/curso.md](docs/curso.md#conteúdo-do-a2).
- **Motor** em `src/curso/`: a tela inicial abre com "Continuar o curso" (Enter), o tocador percorre
  a unidade em partes curtas (palavras com figura, kanji e, intercalados com eles, aula falada, gramática com
  exemplo, formas, montar frases e palavras em uso; no fim, completar, ditado, leitura com shadowing, notas, diálogo, escrever do português para o japonês e escrita livre pulável, mini-teste) e o progresso
  fica salvo. O Módulo 0 (kana e sons, onze lições de 3 a 7 lotes, pequenos antes dos combinados, exemplos só com kana já vistos) fica no alto do mapa e não tranca o A1. Os exemplos só usam o que já foi ensinado
  (`tests/curso-exemplos.test.ts`). Detalhes em [docs/curso.md](docs/curso.md#o-motor-do-curso).
- **Provas e impressos** em `src/curso/prova.ts`, `ProvaTela.tsx` e `Impresso.tsx`: cada unidade
  termina numa prova de 80% que libera a seguinte, com versão para imprimir e gabarito pelo código
  ou pelo QR. A unidade de revisão é o simulado do JLPT (vocabulário, gramática, leitura e escuta),
  que dá o certificado do nível. Também há nivelamento, apostila (com ditado por QR), cartões para
  recortar e folha de escrita dos kanji. Detalhes em [docs/curso.md](docs/curso.md#provas).
- Os jogos e a Jornada continuam no fliperama, como prática livre. A unidade feita pode abrir um
  jogo só com o conteúdo dela (`src/curso/praticar.ts`, `PraticarUnidade.tsx`).
- **Ensino garantido por teste:** tudo o que o curso pede (alternativa, exemplo, diálogo, leitura,
  nota) só usa o que já foi apresentado, pela `ordem` (`tests/curso-motor.test.ts` e os outros `curso-` de `tests/`). Gramática entra
  intercalada com as palavras, em grupos de até 2 pontos, com regra própria (`content/curso/regras.ts`),
  4 a 6 exemplos, tabela de formas e exercício de transformar. Erro reabre o cartão do ponto.
- **Auditoria de 29/11/2026 e re-revisão de 02/12/2026** (4 revisores: interface, ensino, provas,
  professora; relatórios fora do repositório). Tudo o que pediram entrou até 02/12:
  - **Conteúdo:** regras de が, casual, でしょう, がる e as rasas corrigidas; pontos novos
    contraste-ni-de (a1-08), wa-ga (a1-09), josuushi (hoje na a1-11), ni-iku-mokuteki (a1-07), adj-te (a1-10)
    e jidou-tadou (a2-03); parte "Contraste" (に×へ×で, は×が); よ/ね na a1-04; entrevista da a2-08 com
    keigo de verdade; a1-16 e a2-05 mais leves; 今 年 毎 半 午 後 passaram para a a1-17 (antes, em
    kana); leitura aplicada e escuta de tarefa com respostas imediatas no A2 e em parte do A1; lição
    "Sons que o brasileiro troca" com pares mínimos no Módulo 0. Partes versão 11, com migração
    conferida contra retratos da 9 e da 10 (`src/curso/retratos/`). Ver docs/curso.md.
  - **Conteúdo, re-revisão** (`tests/curso-re-revisao.test.ts`): keigo de dentro e de fora, carga
    igualada (も na a1-02, josuushi na a1-11, 今 半 na a1-16, と condicional na a2-16), escuta em
    todo o A1 com erradas plausíveis, かぜ = resfriado, aulas faladas em dia. Partes versão 12,
    com retrato da 11.
  - **Auditoria dos 5 pilares (03/12/2026, veredito NÃO; notas 7, 5, 6, 4 e 3,5):** as cinco
    frentes entraram no mesmo dia.
    - Progressão e dúvidas: cumprimentos, casual completo (だった, なかった, じゃない), relativa,
      と思います, condicionais com contraste (a2-16), gramática de conversa, leituras de kanji que
      faltavam e no máximo 5 pontos por unidade (`tests/curso-cinco-pilares.test.ts`, docs/curso.md,
      último bloco). Partes versão 13, com retrato da 12.
    - Prática: parte "Escrever" (português para japonês digitado, com variações certas, e escrita
      livre pulável), contraste com 4 partículas, erradas que não se resolvem pelo tamanho nem por
      uma palavra só, erro de produção na prova volta como produção.
    - Retenção e professora: os itens de "Memória" abaixo e a "Consulta de gramática" (ver
      Professora).
    - Ficou de fora, para a próxima rodada: a a1-01 ainda traz 14 kanji; as leituras da a2-01 à
      a2-17 têm de 150 a 180 caracteres; faltam へえ, また今度 e o e-mail com お世話になっております; nas
      respostas imediatas a certa ainda é a mais longa em uns 40%; a fala não é avaliada (abaixo).
  - **Segunda rodada da auditoria dos 5 pilares (03/12/2026, noite; veredito NÃO; notas 7,5, 6, 8,
    5 e 6,5):** relatórios em `D:\Rafael\Documents\Rafael\auditoria-5-pilares-2026-12-03-rodada2`.
    Já entraram a trava da fila, as partes que ficaram para trás (Memória, abaixo) e as respostas
    certas que o Escrever recusava (に/へ, を com たい, algarismos, kanji do teclado pelo
    `grafias.json`, `ke-ki` → けーき; docs/curso.md, "Escrever"); a prova pede uma frase certa na
    produção, e o montar da prática aceita a peça errada e confere no fim; a persona da professora
    não nega mais だった, a relativa e と思います, e as checagens das sondas reprovam explicação errada
    (a avaliação real não foi rodada de novo: gasta crédito). A Yamada e os
    amigos falam no casual também nas escutas, a nota da a1-13 não é mais desmentida e a história não
    se contradiz (docs/curso.md, "Contexto de uso"). Cada leitura de kanji tem cartão até a unidade
    em que aparece, e as palavras vistas só em kana voltam com kanji
    (`tests/curso-leituras-alinhadas.test.ts`). A gramática de conversa aparece em cena
    (`tests/curso-conversa-em-cena.test.ts`), e há restaurante (escuta da a2-13) e telefonema
    formal (escuta da a2-08); partes versão 15, com retrato da 14. Textos e escutas no tamanho do JLPT:
    leitura do A1 com 80+ caracteres da a1-04 em diante, seis textos por simulado (dois longos) e
    escuta do simulado com frases novas (`ESCUTAS_DO_SIMULADO`). A segunda rodada está toda feita.
  - **Terceira rodada (04/12/2026; veredito NÃO; notas 8, 7, 8, 6 e 7,5):** relatórios em
    `D:\Rafael\Documents\Rafael\auditoria-5-pilares-2026-12-04-rodada3`. O pilar 3 (dúvidas) foi
    dado como suprido e saiu das rodadas seguintes. Já entrou a retenção do save de quem estava
    adiantado (Memória, abaixo) e a regra de は/が com palavra de pergunta (ela não leva は, mas o
    assunto antes dela leva: あの人は だれですか; `tests/curso-wa-ga-pergunta.test.ts` e uma sonda da
    professora). Depois entraram: a escuta da prova com erradas parecidas com a certa; o Escrever
    com as grafias pela base da peça e as respostas certas que recusava; a história e os papéis
    coerentes também nas leituras (a vaga do Rafael é a konbini, a Yamada é colega de turma); as
    palavras vistas em kana voltam em kanji até o fim do nível (今日, 今年...; partes versão 16, com
    retrato da 15); a busca da Consulta com sinônimos e kanji; as checagens das sondas com os erros
    desta rodada; e a previsão de fim do nível no mapa (`curso/ritmo.ts`). Ver docs/curso.md,
    "Terceira rodada". A terceira rodada está toda feita.
  - **Provas:** corte de 80% e mínimo por seção (simulado: 60% por parte e os mínimos do JLPT);
    erradas da própria unidade; seção de produção (ditado, escrever, montar com peças sobrando),
    que só passa com a frase montada certa;
    gramática por ponto; retentativa com prática do que errou, metade dele de volta e no máximo 3
    por dia; prova direta com 90%; nivelamento de 6 por unidade com checagem a cada 4; mini-simulado
    nas unidades 5, 10 e 15. O código da prova carrega o que vem do save, então tela, folha e gabarito
    são a mesma prova. A escuta nunca usa frase escrita na mesma prova.
  - **Memória:** unidade pulada entra na revisão (`curso/sabida.ts`), no máximo 20 cartas vencendo
    por dia; nota do FSRS pelo formato (2-3 opções = difícil) em todo lugar, inclusive Módulo 0 e
    espelho da carta do kanji, mas nos passos de aprendizagem a dica vale bom (senão a carta não se
    forma; `tests/curso-semanas.test.ts` simula meses de "Continuar" com `tests/aluno-simulado.ts`);
    a revisão de gramática cobra o próprio ponto (forma, peça dele ou montar; `gramaticaDaRevisao`);
    no A2, o simulado, os mini-simulados e a revisão de hoje também trazem o A1 (um quarto);
    palavra madura (21+ dias) volta digitada na revisão, em ditado ou do português (até 4 por rodada);
    kana: rodada de 6 a 24, lição do Módulo 0 espera com mais de 30 kana vencidos, e o kana não conta
    no freio das palavras; na volta de 3+ dias, a primeira rodada é curta, e o freio segura no máximo
    2 dias de estudo (depois, uma parte nova por dia após a revisão); revisão diária com teto dinâmico; freio de parte nova de palavras e
    kanji com fila grande, por qualquer caminho (`hoje.ts`, `freio`); uma carta de leitura por par
    kanji e leitura (`leituras-por-par.ts`; na migração, kanji com 2+ leituras entra como difícil).
    Trava da fila: com mais de 150 vencidos sem kana (`FREIO_TRAVA`), nenhuma parte nova de palavras
    e a revisão volta depois de cada parte (`PAUSA_COM_FILA`); um quinto da rodada vai para o que
    venceu há mais tempo (`comAtrasados`). `tests/curso-semanas-a2.test.ts` e
    `curso-semanas-tdah.test.ts` simulam o curso inteiro com memória 6% pior que a do FSRS (uns 4
    minutos) e pedem que nada fique um mês sem voltar. Partes que ficaram para trás
    (`curso/pendentes.ts`): o Continuar traz antes a parte de unidade vencida com palavra, kanji ou
    ponto sem carta (conteúdo novo de unidade já concluída, kanji de unidade pulada `semKanji`),
    e as partes já feitas da unidade em andamento. O ponto que vem assim vence na revisão uma hora
    depois do cartão (`pontoVenceuParaRevisao`). A migração das leituras não cria carta de leitura
    nova (`LEITURAS_DEPOIS_DO_PAR`, ou kanji que já tem par), e a cópia que fazia até 04/12 é
    desfeita (`desfazerLeiturasCopiadas`, `tests/curso-leituras-copiadas.test.ts`).
  - **Re-revisão das provas:** testes com as estratégias de chute em
    `tests/curso-re-revisao-provas.test.ts`. Lacuna sem tradução só com partículas que ali não cabem;
    montar só troca pedaços que são nomes; erradas = uma parecida com a certa, uma sorteada e uma
    parecida com a sorteada; prova aberta fica no save (`cursoTentativas[u].emAndamento`) e volta igual,
    e o gabarito dela só abre depois de entregar (a folha impressa é outra prova, de treino); refação
    traz primeiro o que reprovou (`errosParaVoltar`); nivelamento um por dia, pendente só conta com
    checagem, kanji só com 2 leituras e 75%; código com 2 letras de conferência e as unidades
    `semKanji` no plano; gramática da prova cobre cada ponto (montar quando não há lacuna nem forma).
  - **Interface:** boas-vindas, destaque com a parte atual, fliperama só com o que o curso já ensinou
    (`curso/ensinado.ts`, inclusive Jornada, Cena Viva e Kana em imagens; as lições em quadrinhos e o
    Ouvir pelo `jornada/recorte.ts`, com cadeado e "Abre depois da unidade X" antes do clique), moeda e XP por parte, erro
    sem aumentar o contador (`curso/contador.ts` em toda parte com fila), contraste e furigana mínimos,
    celular sem dica de teclado (some a dica inteira, `.so-teclado`), cadeado e "Abre depois da
    unidade X" no cartão do jogo, volta para a tela inicial chamada "Início".
- **A fala não é avaliada (auditoria de 03/12/2026, pilar 4).** O shadowing da leitura, do diálogo e
  do "Ouça e repita" do montar só toca, pausa e toca de novo: nada é gravado nem conferido. O
  microfone só existe na Conversa (`games/conversa/microfone.ts`), onde o Whisper vira texto e a IA
  responde ao texto; pronúncia, pitch, vogal longa e っ nunca recebem retorno. Ficou assim porque
  não há como dar nota de pronúncia com segurança sem servidor: o reconhecimento do navegador não
  existe no Brave e, no Chrome, manda o áudio para fora, e errar a nota de fala ensina errado. Não
  prometer avaliação de fala até existir uma que acerte.
- **Contexto de uso** (auditoria de 03/12/2026, pilar 2): atendente fala como atendente (お持ちですか,
  おまちください, いらっしゃいませ), a `nota` da fala diz quem fala e o registro, na tela, e os papéis são
  fixos (Tanaka é o professor, Yamada a amiga que fala casual no A2, mãe casual); sem あなた na
  conversa, com reações curtas (そうですか, いいですね). Leitura: texto da rua no A1 (dentro da parte de
  leitura), a2-18 e a2-19 com mais de 300 caracteres e simulado com textos novos
  (`leituras-simulado.ts`). Ver
  docs/curso.md, "Contexto de uso", e `tests/curso-contexto.test.ts`.
- **Navegação** (`CursoTela.tsx`): mapa em abas (Módulo 0, A1, A2) e página da unidade com as partes
  em etapas; parte feita abre em modo rever (não conta de novo nem dá moeda). Ritmo pensado para TDAH:
  revisão de hoje uma vez a cada 3 h, partes curtas, nunca mais de 2 partes de palavras seguidas
  sem uso. Detalhes em docs/curso.md, "Navegação" e "Ritmo".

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
  `tests/furigana-cobertura.test.tsx` e o e2e falham se faltar leitura. Do mesmo jeito, palavra
  nova em kana pede `npm run grafias` (as grafias com kanji que o Escrever aceita; o teste do
  Escrever falha se faltar). Nos Ajustes dá para esconder a leitura do kanji já firme. Detalhes em [docs/furigana.md](docs/furigana.md).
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
- **Professora particular (Fuku-sensei):** tela `src/professor/` (tecla F) e painéis dentro do curso:
  "Por que errei?" nos erros, plano de 10 minutos na prova reprovada, "Escreva 3 frases" no fim da
  unidade, "Mais exemplos" no cartão de gramática e sessão de volta depois de 3 dias sem estudo. Chat
  em português pela DeepSeek (`deepseek-flash`, com stream) pela rota `/api/professor`, persona em três
  modos (tutora, correção, coach). Ela recebe o que já foi ensinado e os erros recentes
  (`games.diario.erros`), nunca a estrutura inteira nos painéis. No chat, vai também a regra do curso
  de cada ponto ensinado e dos pontos que a pergunta cita (`src/professor/pontos.ts`). Sem ela, a
  "Consulta de gramática" do mapa e da página da unidade (`src/professor/ConsultaTela.tsx`) busca
  e mostra a regra de cada ponto já ensinado. Senha desligada por enquanto
  (`semSenha`): sem sessão, a rota só aceita o Origin do site e tem teto no KV `TENTATIVAS`
  (60 por endereço e 300 no total por dia, `nuvem/teto.ts`); o esforço `high` é decidido no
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
- **Auditorias:** cada pilar ou frente num agente independente, só leitura; os relatórios ficam
  fora do repositório, em `D:\Rafael\Documents\Rafael\auditoria-*`. O pedido para refazer a dos 5
  pilares está em `D:\Rafael\Documents\Rafael\auditoria-5-pilares-prompt.md`; pilar dado como
  suprido sai das rodadas seguintes, e a avaliação real da professora pode rodar sem perguntar
  (gasta crédito da DeepSeek, e está liberado). Na correção, uma
  frente por worktree em `D:\KotobaArcade\worktrees`, com commit a cada item.
- **Pedidos ambíguos:** quando não estiver claro se o pedido é de conteúdo ou de estrutura, mexer só
  no conteúdo.
- **Este arquivo:** manter sempre em dia, como descrito no topo.
