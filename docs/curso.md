# O curso

Decidido em 22/11/2026. O Kotoba Arcade deixa de ser "jogos que ensinam" e vira um curso de japonês
linear, montado como os cursos de escola de verdade, com a parte de jogo por cima. O motivo foi
que o conhecimento estava solto. O cartão do 金 ensinava きん e o exemplo logo abaixo usava お金
(okane), sem explicar por que a leitura mudou.

A base é o uso real (situações de quem vai morar e trabalhar no Japão, na linha do Irodori da
Japan Foundation e do JF Standard) cruzado com o JLPT, para não deixar buraco: tudo do N5 até o fim
do A1 e tudo do N4 até o fim do A2. Dos cursos reais tiramos a estrutura, a ordem e os formatos de
prova. O conteúdo é escrito por nós.

## Princípios

1. **Uma linha só.** A tela inicial mostra a próxima lição. Nada fica solto: cada palavra, kanji,
   leitura e ponto de gramática tem a lição em que aparece pela primeira vez.
2. **Explicar o porquê.** Cada ponto vem com a regra geral e, quando houver, a história ou o
   costume por trás. As notas culturais precisam estar certas e ter fonte anotada no conteúdo,
   porque uma explicação bonita e errada ensina errado.
3. **Kanji pela palavra.** O kanji entra na lição em que a palavra dele é útil. O cartão mostra a
   leitura usada ali e avisa das outras: "em お金 se lê かね; em 金曜日 se lê きん (lição 3)".
4. **Ensinar, praticar, provar, usar.** Nenhum ponto é cobrado antes de ser ensinado
   ([ensino.md](ensino.md)). Nenhuma unidade libera a seguinte sem prova. Depois da prova, o que foi
   aprendido continua voltando em revisão e em tarefas de uso.
5. **Calma.** Blocos de 5 minutos, nada some antes de dar para ler, efeito sonoro nunca por cima da
   pronúncia, furigana em todo kanji para quem está começando.

### Exemplo de nota cultural: o お de お金

O お (e o ご) na frente de uma palavra é um prefixo de cortesia. Em お金, お茶 e お水 ele é o que
os gramáticos chamam de 美化語 (bikago), "linguagem que embeleza": deixa a fala mais educada e
cuidadosa, e em algumas palavras virou o costume (quase ninguém diz só 金 para dinheiro no dia a
dia). Em お母さん ele é respeito pela pessoa. Por isso, falando da própria mãe para alguém de fora,
o japonês usa 母 (はは), sem お, e para a mãe dos outros usa お母さん: é a ideia de 内 e 外, o grupo
de dentro e o de fora, que volta em todo o keigo. Regra geral: お vai em palavras de origem
japonesa (お金, お水) e ご nas de origem chinesa (ご家族, ご住所), com exceções famosas (お電話, お時間).

Isso vira uma nota da lição em que お金 aparece (unidade 4) e é retomado na lição da família
(unidade 9), onde 母 e お母さん entram lado a lado.

## Níveis

| Nível | JLPT | Unidades | Ao final |
|---|---|---|---|
| Módulo 0: kana e sons | | 11 lições | lê e escreve hiragana e katakana, sons longos, duplos e pequenos |
| A1 | N5 | 20 unidades | se vira em situações simples: apresentação, compras, horários, transporte, comida |
| A2 | N4 | 20 unidades | trabalho de meio período, moradia, prefeitura, banco, médico, keigo básico |
| Depois | N3 | a definir | |

Cada nível termina com um simulado no formato do JLPT e um certificado do curso.

### A1 (N5): esboço das unidades

| # | Situação (consigo...) | Gramática | Kanji e notas |
|---|---|---|---|
| 1 | me apresentar | です, は, の, か | 人, 日, 本 · nota: reverência e cartão de visita |
| 2 | dizer números, idade e telefone | なん, いくつ | 一 a 十, 百, 千 · nota: 4 e 9, números que se evitam |
| 3 | falar de horas e dias | 〜時, 〜から〜まで | 時, 分, 曜日 (金曜日 = きん) · nota: os dias da semana e os cinco elementos |
| 4 | comprar na konbini | これ・それ・あれ, いくら, 〜をください | 円, 金 (お金 = かね) · nota: o お de cortesia |
| 5 | falar de comida e bebida | 好き, verbos em ます, を | 食, 飲, 水 · nota: いただきます |
| 6 | contar minha rotina | ます/ません/ました, に (tempo) | 朝, 昼, 晩, 毎 |
| 7 | usar trem e estação | へ・に 行きます, で (meio) | 行, 来, 駅, 電 · nota: IC card e fila no trem |
| 8 | perguntar onde fica | あります・います, 上下中前後 | 上, 下, 中, 前, 後 |
| 9 | falar da família | 母 e お母さん | 父, 母, 子 · nota: 内 e 外 |
| 10 | descrever coisas | adjetivos い e な | 大, 小, 高, 安, 新, 古 |
| 11 | comprar roupa | 〜はありますか, cores | 色, 白, 黒, 赤 |
| 12 | convidar e combinar | 〜ませんか, 〜ましょう, 〜たい | 休, 週, 友 |
| 13 | pedir algo | forma て, 〜てください | 手, 口, 目 |
| 14 | dizer o que estou fazendo | 〜ています | 仕事, 会社 |
| 15 | entender regras | 〜てもいい, 〜てはいけない | 入, 出 · nota: lixo separado, onsen |
| 16 | falar com amigos | forma de dicionário e ない | 言, 話, 見 |
| 17 | contar experiências | forma た, 〜たことがある | 年, 先, 今 |
| 18 | ir ao médico | 〜ほうがいい, 痛い | 体, 病 · nota: seguro saúde |
| 19 | falar do tempo e das estações | 〜でしょう, より | 天, 気, 雨 · nota: 季節 |
| 20 | revisão do nível | | simulado N5 |

O currículo completo do A1 está em `src/content/curso/a1.ts`: objetivo, vocabulário, kanji com a
leitura usada em cada unidade, gramática e notas culturais com fonte. `tests/curso.test.ts` confere:

- todos os kanji do N5 e todos os pontos de gramática do N5 (`src/content/curso/n5.ts`) têm unidade;
- nenhuma palavra usa kanji ainda não ensinado (o que falta fica em kana);
- toda leitura nova de um kanji já visto vem com a explicação da troca;
- nenhuma palavra entra duas vezes e toda nota tem fonte.

Kanji fora do N5 que a vida pede cedo (駅, 会社, 曜日, 病気...) entram marcados como `extra`. Nota
cultural só vai para a lição com `conferida: true`, depois de conferida contra a fonte.

## A lição

Cada parte leva uns 5 minutos, e a unidade tem de 20 a 40 partes (umas 2 a 3 horas, em várias sessões; a página da unidade diz quanto, com `duracaoDaUnidade`). Dá para parar e voltar a qualquer hora:

1. **Objetivo:** "Ao final, você consegue..." e um aquecimento: três perguntas da unidade anterior,
   das palavras e kanji mais fracos na memória (`aquecimentoDa` em motor.ts), com "Pular".
2. **Aula falada:** na Voz 1, com quadros na tela. Traz a regra geral e a nota cultural.
3. **Vocabulário:** imagem, áudio e legenda.
4. **Kanji:** a leitura usada nesta lição, com aviso das outras leituras e de quando elas entram.
   A segunda leitura de um kanji na mesma unidade vem depois da primeira (`blocosDa`), e palavra da
   unidade com o kanji numa leitura sem cartão próprio é avisada (一つ no cartão do 一). Na frente
   do cartão ficam a leitura de agora, a historinha do Kanji em peças (na primeira vez do kanji, se
   ela só cita kanji já ensinados) e o que muda nesta unidade; as leituras já vistas e as que vêm
   depois ficam em "Ver mais" (`textoDoKanji` em cartoes.ts).
5. **Gramática:** padrão, regra e exemplos feitos só com o que já foi ensinado.
6. **Prática guiada:** os jogos entram aqui como exercícios, só com o conteúdo da lição e das
   anteriores, sem perder vida.
7. **Diálogo:** escuta, leitura com furigana e shadowing.
8. **Mini-teste (小テスト):** 5 a 10 questões. Errar mostra a explicação de novo.
9. **Tarefa de uso:** escrever três frases, conversar com a IA sobre o tema da lição ou fazer uma
   missão de verdade ("leia o preço de três coisas no próximo mercado japonês que visitar").

## O motor do curso

Feito na fase 2, em `src/curso/`. A tela inicial abre com "Continuar o curso" (Enter), que leva à
próxima parte; a tecla U mostra o mapa das unidades.

- **Partes curtas.** `motor.ts` (`blocosDa`) divide a unidade em partes de uns 5 minutos: objetivo
  (com a revisão rápida da unidade anterior), palavras de 3 a 5 por vez (no máximo 45 novas por
  unidade; a palavra que volta com kanji não conta), os kanji dessas palavras
  logo depois delas e, intercalada com elas, a gramática: cada ponto entra logo depois do lote que
  traz a última palavra ou kanji de que os exemplos, a tabela e a aula dele precisam, nunca antes
  do ponto anterior, com a aula falada dele, o cartão, as formas e o montar frases. O lugar do ponto
  é decidido pelo exemplo do cartão e pelo primeiro de montar; o montar pega até 3 frases, só as que
  já cabem ali, e as outras ficam para o completar e a prova. Também intercalado vem "Palavras em uso"
  (`content/curso/frases-uso.ts` e `frases-uso-a2.ts`): frases curtas que juntas usam toda palavra da
  unidade, feitas só com o que já foi ensinado; cada uma entra logo depois do lote da última palavra
  dela e do cartão da gramática nova que ela usa (`trechoDoUso`), e nunca há mais de 2 partes de
  palavras seguidas sem uma de uso, completar ou diálogo (`PALAVRAS_SEGUIDAS`). A pessoa ouve e escolhe
  a tradução entre três, e a frase errada volta no fim da fila (`tests/curso-uso.test.ts`). As
  erradas (`perguntasDeUso`) são a própria frase mudada (negação, outra palavra, as duas) e
  traduções de outras frases do curso até ali que repetem as palavras da certa: quem só reconhece
  ねこ não acerta 小さなねこがいます. Elas são escolhidas juntas, para a certa não ser a do meio nem
  estar sempre no par "X / Não X" (`tests/curso-uso-atalhos.test.ts`). Uma pergunta de cada 3, das
  frases mais curtas, vem ao contrário: o português na tela e a frase digitada em japonês, com a
  correção do Escrever (`usoDigitado`, `FraseDigitada`). Na unidade dos números vem também "Ouvir números" (`curso/numeros.ts`):
  oito perguntas, seis números de 11 a 100 e dois telefones ditos algarismo por algarismo, com
  erradas parecidas (45 e 54, 14 e 40); o errado volta no fim com o kana do que foi dito. O kanji que é
  a própria palavra com a mesma leitura (一, いち) entra no cartão da palavra ("Palavra e kanji"), sem
  parte de kanji repetida (`kanjiDoBloco`). Depois vêm o completar, o ditado, a
  leitura graduada com shadowing, as notas culturais, o diálogo da situação (`content/curso/dialogos.ts`, um em
  toda unidade com conteúdo novo, feito só com o que já foi ensinado, conferido em `tests/curso-leituras.test.ts`:
  primeiro a conversa inteira sem tradução e uma pergunta de compreensão, depois o shadowing fala por fala, com a
  tradução), a parte Escrever e, no fim, o mini-teste (8 perguntas da unidade: até 4 palavras digitadas, metade
  ouvindo e metade vendo o sentido, e o resto com quatro alternativas, como na prova; `minitesteDa`). A unidade de revisão tem só o objetivo e uma prática com o que já foi visto. O progresso
  conta as partes feitas; quando a ordem delas muda, `VERSAO_DAS_PARTES` sobe e quem estava no meio
  de uma unidade volta para a primeira parte que não é de palavras: pode rever, nunca pular. Na
  versão 7 as palavras que o primeiro ponto de gramática usa vêm primeiro (na unidade 1, a primeira
  frase vem depois de 3 kanji, e não de 15); quem estava no meio volta para a primeira parte com
  palavra ou kanji que ainda não viu na ordem antiga (`montarBlocos` refaz essa ordem). Na versão 10
  o Palavras em uso foi para perto das palavras: quem estava no meio segue da primeira parte com algo
  que ainda não fez na ordem da 9 (`TAMANHO_ATE_V9`, sem as frases de uso que entraram na 10). O teste
  confere isso contra um retrato da ordem verdadeira da versão 9, gravado antes da mudança
  (`tests/fixtures/partes-v9.json`).
  Na versão 11 (auditoria de 29/11/2026) entraram pontos novos, partes novas e kanji que mudaram de
  unidade. A migração não refaz a ordem antiga pelo código: lê um retrato com hash da 9 e da 10
  (`src/curso/retratos/partes-v9.json` e `partes-v10.json`) e manda a pessoa para a primeira parte
  com algo que ela ainda não fez. A palavra que perdeu o kanji conta como a mesma que ela viu com
  kanji (`retratos/escrita-antes-da-v11.json`). Testes: `tests/curso-motor.test.ts`, com o caso de
  quem está na parte 6 da unidade 1.
  Na versão 12 (re-revisão de 02/12/2026) pontos e kanji mudaram de unidade para igualar a carga:
  も na a1-02, josuushi na a1-11, 今 e 半 na a1-16, と condicional na a2-16; a a2-08 ganhou さま e
  a a2-07 ficou com けれども. A migração usa o retrato da 11 (`retratos/partes-v11.json`); a escrita
  antiga só vale para quem vem de antes da 11. Os casos de cada achado estão em
  `tests/curso-re-revisao.test.ts`.
  Na versão 13 (auditoria dos 5 pilares, 03/12/2026) entraram pontos e leituras novas (ver "Auditoria
  dos 5 pilares", no fim); a migração usa o retrato da 12 (`retratos/partes-v12.json`).
  Na versão 14 (segunda rodada dos 5 pilares, 04/12/2026) entraram os cartões das leituras que
  faltavam e palavras que voltam com kanji (ver "Leituras de kanji", no fim); a migração usa o
  retrato da 13 (`retratos/partes-v13.json`).
  Na versão 18 (melhorias de 05/12/2026) entraram os pontos 〜がする (a2-12) e 〜させていただく
  (a2-19), com cena no diálogo, e os cartões das reações e frases curtas da conversa: えっと (a1-02),
  あのう (a1-04), どういたしまして (a1-08), へえ e そうなんですか (a1-19), じゃん (a2-01), お大事に e
  また今度 (a2-11); よね entrou na regra de よ e ね. Cada uma aparece em cena em 2 unidades ou mais,
  com nota e no registro certo (`tests/curso-contexto-rodada6.test.ts`, P2-M7). Na mesma versão, a
  a1-01 ficou com 6 pontos: o の foi para a a1-02, e 人 (ひと), para a a1-04. Os cartões de kanji que pesavam
  demais saíram das unidades cheias: 会社員 vem na a1-05, 名前 na a1-06 e 百, 千 e 万 na a1-04, com os preços, 車 (くるま) na
  a1-08 e 入口 na a1-15, em kana até lá. Nenhuma unidade do A1 passa de 1,5 vez a mediana em cartões
  de kanji. No A2, a leitura que o aluno já via em kana não espera mais o último terço: 兄 e 弟 (com
  お兄さん e 兄弟) vêm na a2-02, 大切 na a2-05, 大体 na a2-04 e 書 = しょ na a2-07, com 読書; ひるま saiu
  da a2-07, e 昼間 chega na a2-18 já com o kanji (P1-M4, `tests/curso-carga.test.ts`). As Palavras em uso ganharam
  frases para que toda palavra ensinada com kanji apareça em kanji em pelo menos 3 frases do curso
  (P1-M8, `tests/curso-kanji-em-frases.test.ts`). A migração usa o
  retrato da 17 (`retratos/partes-v17.json`).
  Na versão 19 (avaliação cega de 08/12/2026) as unidades 10 a 19 do A2 ganharam a leitura média,
  uma parte depois da leitura aplicada; a migração usa o retrato da 18 (`retratos/partes-v18.json`).
- **Partes novas da versão 11** (`partes-novas.ts`, `PartesNovas.tsx`, conteúdo em `content/curso/`):
  - **Contraste** (`contrastes.ts`): a mesma frase e a partícula que dá o sentido pedido; o erro
    diz o porquê. に × へ × で no fim da unidade 8, は × が na 9 e と × ば × たら × なら na a2-16, antes do completar;
    nas partículas, sempre com 4
    partículas da mesma família (`opcoesDoItem`; へ de destino aceita に). Depois da 9, o completar
    de toda unidade traz até 2 lacunas de contraste (`contrastesDa`), uma de lugar e uma de は × が,
    das frases dela ou das anteriores: só os casos claros (に de estar, de hora e de destino, へ, で de
    ação, が depois da palavra de pergunta que é o sujeito, は antes de "pergunta + です"), com o porquê no retorno.
    Nos condicionais a opção é forma de verbo (`ついたら<着く`), e a tela mostra só a escrita.
  - **Escuta** (`escutas.ts`): uma conversa de 6 a 10 falas só no áudio, com uma pergunta do tipo
    "o que a pessoa vai fazer primeiro?" (課題理解), e respostas imediatas (即時応答): uma fala e
    três respostas, a pessoa escolhe a que cabe. Vem depois do diálogo, em todas as unidades do A1
    e do A2. A conversa da escuta não repete o diálogo da unidade, e as respostas erradas são
    plausíveis (o mesmo verbo no tempo errado, sim e não trocados), nunca absurdas.
  - **Leitura aplicada** (`leituras-aplicadas.ts`): um texto da vida real (aviso do prédio,
    anúncio de vaga, saquinho de remédio), de 150 a 450 caracteres, com 2 ou 3 perguntas. Vem
    depois da leitura graduada; a2-18 e a2-19 passam de 300, rumo ao tamanho do N4. No A1 (a1-05,
    a1-06, a1-07, a1-15) é um texto da rua curto (cardápio, cartaz de horário, placa da estação,
    aviso do onsen) e vai dentro da parte de leitura, logo depois do texto graduado: a ordem das
    partes não muda.
  - **Leitura média** (`leituras-medias.ts`, desde a avaliação cega de 08/12/2026): nas unidades 10
    a 19 do A2, um texto de 300 a 450 caracteres, contado pelo Rafael (diário ou redação da aula),
    com 3 perguntas de compreensão, numa parte própria depois da leitura aplicada. Só usa o que foi
    ensinado até a unidade e segue a história do curso (`tests/curso-leitura-media.test.ts`).
  - As frases delas entram na lista de vozes e de furigana (`frasesDasPartesNovas`).
  - **Escrever** (`escrever.ts`, desde 03/12/2026, sem subir a versão: entra logo antes do
    mini-teste, então nenhuma contagem `feitos` passa por cima dela): do português para o japonês
    digitando, 4 palavras da unidade e 8 frases curtas (3 a 6 peças, primeiro de pontos diferentes,
    fora as do ditado; a unidade com poucos exemplos completa com as das unidades de antes). Na
    quarta rodada da auditoria (05/12/2026, B2) eram 2 e 2, e a produção era 10% do caminho; agora
    passa de 20% (`tests/curso-producao.test.ts`). A frase vale em qualquer ordem certa dos pedaços (`ordensAceitas`), sem わたしは,
    com は no lugar de が antes de すき/わかる/できる e de を no negativo, sem o は depois de palavra de
    tempo; partícula trocada (に × で), fim faltando ou outra forma continuam erradas. Também valem
    (segunda rodada da auditoria, 04/12/2026, `tests/curso-escrever-variantes.test.ts`): に por へ e
    へ por に antes de verbo de ir e vir (não depois de palavra de tempo), を por が com 〜たい, sem
    あなたは, hora e preço em algarismos (9時, ９時), e a grafia com kanji que o teclado japonês põe
    numa palavra que o curso escreve em kana (だいがく → 大学, とって → 撮って). Essas grafias ficam
    em `src/content/data/grafias.json`, feito por `npm run grafias` (`scripts/grafias.ts` e
    `grafias_jmdict.py`, com o JMdict e as listas do JLPT de `D:\KotobaArcade\dadosrutos`): só
    no sentido do curso (はし aceita 箸, não 橋; o mapa `HOMOFONOS` de `grafias-entradas.ts` resolve
    os homófonos), sem kanji para o que o JLPT escreve em kana (はい) nem para katakana, e verbo
    sempre com a terminação (遊 sozinho não é あそぶ). Texto novo em kana pede rodar de novo; o teste
    falha se faltar. Quando a frase é casual, o enunciado diz "na forma casual (de amigo, sem です nem
    ます)" (`fraseCasual`). No romaji, o traço depois de vogal vira ー (`ke-ki` → けーき) e, depois de consoante, só separa (`kin-youbi` → きんようび). A errada mostra
    a certa e volta uma vez no fim; só a primeira tentativa conta. Depois, "Sua vez": a primeira
    tarefa de uso da unidade com modelo, em escrita livre. Não tem pular, com ou sem rede, e o envio
    pede 2 frases de japonês com 10 caracteres ao todo (menos, se o modelo é menor;
    `faltaNaEscritaLivre`). Com a professora no ar, "Mandar para a Fuku" leva o texto pela rota
    `/api/professor` (`contextoDaEscritaLivre`, modo correção, com a tarefa, o modelo e as regras da
    unidade), a correção aparece ali e o modelo junto; se ela falhar, o modelo basta para seguir. Sem
    rede, depois de escrever, "Comparar com o modelo" mostra um jeito de responder e quais palavras
    dele a pessoa usou (`comparaComModelo`). Não vale nota (`tests/curso-escrita-livre.test.tsx`).
  - Nas perguntas em português do diálogo, da escuta de tarefa e da leitura aplicada, a certa não é
    a mais longa mais do que o acaso (até 1/3, `tests/curso-partes-novas.test.ts`). As respostas
    imediatas são frases japonesas já gravadas: a certa é a mais longa em 31 de 77 (40%), e
    equilibrar pede frase nova com voz.
- **Cartões.** `cartoes.ts` monta a apresentação direto do currículo, no mesmo cartão dos jogos
  (`core/Apresentacao.tsx`). O do kanji mostra a leitura usada na palavra, a explicação da troca
  quando ela muda e as outras leituras do curso, separadas em já vistas, desta unidade e mais
  adiante (com a unidade). A palavra de uma leitura que vem depois só aparece com kanji se todos
  os kanji dela já foram ensinados; senão, em kana (三人 na unidade 1 aparece como さんにん). O de gramática mostra
  o padrão, a regra e um exemplo falado; nos pontos de forma (ます, て, ない, potencial...), também
  "como se forma" e uma tabela com os verbos ou adjetivos já ensinados, um de cada grupo
  (`src/curso/formas.ts`).
- **Prática.** `pratica.ts`: três opções na primeira vez e depois, e quatro com o item já em
  cobrança, todas de itens do curso já apresentados. As erradas são as mais parecidas com a certa
  (`parecenca` no motor: mesmo kanji, mesmos kana, mesmo tamanho), a que a pessoa já marcou errado
  volta e as já usadas perdem peso, para variar. Errar não tira nada: a resposta fica na tela até a
  pessoa seguir, com a explicação do que é a alternativa marcada (`explicacaoDoErro`), o cartão
  aparece de novo e a pergunta volta no fim. A parte acaba quando cada item foi acertado uma vez.
  Item já visto pode vir ao contrário, metade das vezes: o sentido em português e as opções em
  japonês (`inversa`).
- **Gramática na memória.** Cada ponto tem um cartão no FSRS (`g:<ponto>#recall`), com a regra de
  `content/curso/regras.ts`. Errar no completar, nas formas ou na prova reabre esse cartão
  (`avaliarPonto`), e o erro mostra a regra. No completar, nenhuma opção errada também caberia na
  lacuna (`cabeAli` e `tambem` nos exemplos).
- **Memória.** As palavras e os kanji entram nas mesmas cartas do FSRS dos jogos (`w:<palavra>#meaning`,
  `k:<kanji>#meaning` e `#reading`). O que foi visto no curso os jogos já podem praticar.
- **Progresso.** Fica em `games.curso` no save: quantas partes de cada unidade foram feitas, quais
  foram concluídas e a prova de cada uma (melhor nota, se passou, tentativas). Parar no meio volta
  na mesma parte; com as partes feitas, "Continuar" leva à prova.
- **Liberação.** A unidade 1 é livre e cada outra abre quando a prova da anterior é aprovada
  (`venceu()`, em `motor.ts`). Unidade já começada antes das provas existirem continua aberta.
- **Voz.** Tudo o que os cartões falam (a palavra em japonês e o "Quer dizer..." na Voz 1) entra
  nas listas de gravação (`scripts/falas.ts` e `scripts/falas-pt.ts`, origem `curso`).

`tests/curso-motor.test.ts` percorre o A1 inteiro com um save zerado e confere, em cada pergunta,
que o alvo e todas as alternativas já foram apresentados; também cobre as partes, os cartões, o
progresso e a liberação. `e2e/curso.spec.ts` faz o caminho no navegador.

## Conteúdo do A1

Feito na fase 4, em `src/content/curso/`:

- **Exemplos de gramática** (`exemplos.ts`): dois por ponto do N5, em peças. Cada peça é palavra do
  vocabulário até a unidade, forma de uma delas (`食べます=たべます<食べる`), gramática em kana ou um
  nome da lista. `tests/curso-exemplos.test.ts` barra palavra ou kanji ainda não ensinados. O
  primeiro exemplo vai no cartão do ponto; o segundo, no montar frases. `src/curso/exemplos.ts`
  monta a frase e a leitura inteira, e as peças levam a leitura certa ao gravador de vozes.
- **Aula falada** (`aulas.ts`): quadros curtos por unidade, o professor na Voz 1 e o exemplo em
  japonês com pausa para repetir. A fala não tem japonês escrito (a voz em português leria errado);
  o japonês fica no texto da tela e no exemplo. Só regra de língua: costume e história ficam nas
  notas, que têm fonte. Tela em `src/curso/BlocosAula.tsx`.
- **Formas** (`src/curso/formas.ts`): logo depois do cartão, transformar a palavra (食べる →
  食べます) entre quatro opções em kana. As erradas são os erros de verdade: o grupo trocado
  (かえる como たべる), o て de outro final (のいて), outra forma do mesmo ponto. Errou, aparece a
  forma certa, o grupo e a regra, e a pergunta volta uma vez no fim. A lista de verbos e adjetivos
  das tabelas é conferida à mão, com o grupo escrito.
- **Montar frases**: o sentido em português e as peças embaralhadas, com duas que sobram
  (`pecasDoMontar`: gramática já vista que não troca com nenhuma peça da frase; na primeira unidade,
  palavra de cartão já visto). Até 6 frases por parte. Toda peça entra onde a pessoa
  puser (Backspace ou clicar na última tira) e a frase só é conferida no fim, com o Enter; vale
  qualquer ordem certa (`ordensAceitas`). Certa, toca; errada, mostra a certa, toca e volta uma vez
  no fim. Antes a peça fora de ordem não entrava e a frase sempre terminava certa (auditoria dos 5
  pilares, segunda rodada, pilar 4).
- **Completar e ditado** (`src/curso/exercicios.ts`): no completar, a frase vem com uma peça de
  gramática apagada e quatro opções, todas já apresentadas. Peças que se trocam sem a frase ficar
  errada (は, が, も e を; に e へ; と e や; os fins de frase) nunca são opção errada uma da outra, e a
  tradução desfaz o resto. No ditado (até 6 frases, as mais curtas da unidade), a frase só toca; a pessoa digita em romaji (vira kana na
  hora) ou usa o teclado japonês. Cada peça vale com kanji ou em kana (学生 ou がくせい), como o teclado
  deixar; a partícula escrita como se fala (わ, え, お) vale, com o aviso de como se escreve. O mesmo
  vale para a palavra digitada na prova (`confereKana`). Katakana digitado em hiragana vale (o romaji
  não dá katakana), e o ー vale como a vogal (らあめん).
  A frase errada mostra a certa e volta uma vez no fim, depois das outras; só a primeira tentativa
  conta na nota.
- **Conversa da unidade** (`src/curso/conversa-da-unidade.ts`): "Conversar sobre a unidade", no fim
  dela e no mapa, abre a Conversa por voz com o diálogo da aula virado cena. Quem abre é o outro
  personagem, com a primeira pergunta dele (fala já gravada na voz da Conversa); as respostas
  prontas do Tab são as do Rafael no diálogo; os passos são o tema da unidade, uma palavra nova
  dela (o kana conta sozinho) e a despedida. A IA recebe o diálogo inteiro para saber o tom.
- **Leitura graduada** (`leituras.ts`): um texto de 4 ou 5 frases por unidade, em peças, conferido
  como os exemplos (`tests/curso-leituras.test.ts`). Primeiro o texto inteiro, depois "Qual destas
  frases o texto diz?" (`perguntasDaLeitura`, até 2, com as erradas no quadrado da frase), e só
  então T mostra a tradução. Por fim o shadowing: cada frase toca, há uma pausa para falar junto e
  toca de novo.
- **Figura no vocabulário** (`src/curso/figura.ts`): a palavra do curso usa a figura do site quando
  há uma com a mesma escrita, ou o mesmo kana e o mesmo sentido (あめ é chuva no curso e bala na
  figura de 飴, então não vale), ou o mesmo kana sem o お ou ご de educação (お水 usa a de 水).
  Palavra que é outro nome da mesma coisa aponta para a figura dela em `MESMA_FIGURA` (おまわりさん
  → policial, 駅 → o cenário da estação). As 31 palavras concretas do A1 que ainda não tinham figura
  ganharam uma no lote `scripts/imagens/curso.json` (objetos, lugares, estações do ano, chuva e sol).
  Ficaram de fora as que o modelo desenhou com letra falsa (jornal, prova, claquete), o こうばん (saiu
  uma cabine inglesa) e as cores (as manchas pareciam bolas). Depois vieram mais 105 desenhadas só
  para o cartão do curso, em `SO_NO_CURSO` (listas `curso2`, `curso-gente` e `curso-acoes`): lugar,
  posição (上・下・中), hora do dia, cor (lata de tinta), parente, estado (doente, com frio) e ação
  que os jogos não usam. Elas não entram em `FIGURAS`, para o jogo não perguntar "qual é 上?" com
  uma bola. `MESMA_FIGURA` também liga a ação já desenhada que o curso escreve de outro jeito
  (たつ, のる, せんたく, うち). Na tela e no verso dos cartões impressos: 309 das 714 palavras do
  A1 têm figura (392 no curso todo); o resto é número, data, partícula, pronome e adjetivo abstrato.
- **Tarefa de uso** (`tarefas.ts`): aparece depois da prova aprovada e na apostila.
- **Notas culturais:** as 16 do A1 conferidas contra a fonte em 23/11/2026 (com três correções) e
  liberadas.
- **Apostila:** ganhou a aula escrita, os exemplos, os exercícios de montar e de completar, o
  ditado (o QR abre `?ditado=a1-04`, um botão por frase), a leitura, a tarefa de uso e as respostas
  de tudo no fim.

`tests/curso-aulas.test.ts` cobre aula, montar e tarefa; `tests/curso-exercicios.test.ts`, completar
e ditado.

**Vocabulário contra o N5 (23/11/2026).** Cruzado com a lista aberta de N5 de Jonathan Waller
(tanos.co.uk, pela versão do repositório open-anki-jlpt-decks; cópia só local, em
`D:\KotobaArcade\dados\brutos\n5-vocabulario.txt`, porque a licença dos dados não está clara). O
primeiro cruzamento achou só umas 240 das 697. Entraram então 410 palavras, cada uma na unidade
do tema dela (casa e direções na 8, roupas e cores na 11, datas do mês na 12, escola na 14...), com
kanji só quando ele já foi ensinado. Hoje o A1 tem 716 palavras e cobre 655 das 697. As 42 que
sobram estão no curso de outro jeito ou não valem a pena: sufixos e formas que a gramática ensina
(〜年, 〜分, 〜時, 〜か月, ない, では), verbos que entram na forma usada (住む e 知る como すんでいます
e しっています), palavras que já estão com お (お水) e palavras antigas que a lista ainda traz
(字引, 背広, 万年筆, 灰皿, ストーブ, 零).

## Conteúdo do A2

Feito na fase 6, no mesmo formato do A1. As unidades estão em `a2a.ts` a `a2d.ts` (cinco por
arquivo), e o resto em arquivos irmãos dos do A1: `exemplos-a2.ts`, `aulas-a2.ts`,
`leituras-a2.ts`, as tarefas em `tarefas.ts` e a gramática do N4 em `n4.ts` (87 pontos, cada um
em exatamente uma unidade). São 951 palavras novas e 161 kanji, que fecham a lista do N4 (o que
faltava dela já tinha entrado no A1 como extra). Os extras do A2 são 港, 働, 菜 e 園, além de 分
ensinado de novo com outra leitura. Kanji fora das fichas do Aprofundar (que vão até o N3) traz o
significado no próprio curso (`significado`, hoje só 菜).

- **Ordem no curso:** cada unidade tem `numero` (a posição no nível: a 1 do A2 é a 1) e `ordem`
  (a posição no curso inteiro: a 1 do A2 é a 21). Tudo que depende do que já foi ensinado
  (exemplos, prova, prática, gramática vista) usa `ordem`. O código da prova é `U` mais a ordem.
- **Simulado:** um por nível, na unidade 20 de cada um, só com itens e frases do próprio nível. O
  N4 pede 90 pontos no total; os mínimos por parte são os mesmos do N5.
- **Notas culturais:** as 19 do A2 conferidas contra a fonte em 23/11/2026 (o passe da JR, a
  multa de bicicleta de abril de 2026, o limite de horas do estudante, o sobrenome do casal...).
- **Vocabulário contra o N4 (23/11/2026):** cruzado com a lista aberta de N4 da mesma fonte da do
  N5 (cópia só local, em `D:\KotobaArcade\dadosrutos
4-vocabulario.txt`). O primeiro cruzamento
  achou 283 das 668; entraram 362 palavras, cada uma na unidade do tema dela, com kanji só quando
  ele já foi ensinado ali (225 ficaram em kana). Hoje o curso cobre 637 das 668. As 31 que sobram:
  sufixos e formas que já aparecem dentro de palavras ou na gramática (〜製 em 日本製, 〜軒 em
  一軒家, 〜式, 〜員, 建て, 〜にくい, いくら〜ても, によると e について, que a lista escreve com
  parênteses); palavras antigas (ワープロ, ファックス, 電報, 汽車, ステレオ, タイプ, 看護婦, que
  entra como 看護師); e repetições de sentido que confundiriam a prova (赤ん坊 ao lado de 赤ちゃん,
  皆 de みんな, 明日 lido あす, 飛行場 de 空港, 舟 de 船), além de 毛, あ, すっと, パパ, 絹 e 木綿.
- **Tela:** o mapa do curso separa os níveis ("A1 · JLPT N5", "A2 · JLPT N4"), e os nomes de
  unidade dizem o nível quando não é o A1 ("unidade 4 do A2").
- **Depois do A2** (`content/curso/depois-do-a2.ts`): não é unidade. No fim da aba A2 do mapa, um
  plano para seguir sozinho rumo ao B1/N3: revisão de hoje sem parar, leitura graduada, escuta,
  conversa semanal, um ponto de gramática do N3 por semana, simulado a cada três meses e o ensaio das
  situações de morar no Japão.
- **Respostas-modelo das tarefas** (`MODELOS` em `content/curso/tarefas.ts`): um jeito de responder
  cada tarefa de uso, em peças, só com o que a unidade ensinou (`tests/curso-tarefas.test.ts`). A
  apostila mostra o modelo embaixo da tarefa; null na tarefa que não pede japonês.

## Provas

Feitas na fase 3, refeitas na auditoria de provas (29/11/2026) e fechadas na re-revisão de
02/12/2026, que mediu as estratégias de chute (`tests/curso-re-revisao-provas.test.ts`). A lógica
está em `src/curso/prova.ts` e a tela em `src/curso/ProvaTela.tsx`.

- **Fim de unidade:** 12 questões de vocabulário e kanji da unidade (sentido da palavra, palavra
  pelo sentido, leitura do kanji), 4 de revisão das anteriores (as de menor chance de lembrar agora,
  pela retrievability do FSRS), gramática (uma por ponto, até 6; até 2 de passar para a outra forma
  quando o ponto tem tabela; montar quando o ponto não tem lacuna nem forma; e metade sem a tradução
  embaixo quando há três partículas que ali não cabem), 3 de escuta e 4 de produção: uma palavra
  ditada para escrever em kana, uma do português para o japonês e duas frases para montar com duas
  peças sobrando (as palavras dos cartões da unidade completam as sobras; com poucas frases na
  unidade, entram as das anteriores). O resultado só aparece no fim, e dá para voltar e trocar uma resposta antes de
  entregar. Pelo menos 2 das 12 são leituras de kanji da unidade.
- **Leitura na prova da unidade** (desde a quarta rodada da auditoria, 05/12/2026, B7): o texto da
  leitura graduada da unidade, com 3 perguntas: as 2 de compreensão (`compreensao.ts`) e "qual destas
  frases o texto diz", com as erradas feitas das frases do texto (negada, com outra palavra), que só
  quem lê descarta. Também entram frases das aulas da própria unidade que o
  texto não diz (menos da metade das palavras delas está no texto); frase de texto de unidade anterior
  não entra mais, porque marcar a opção do assunto da unidade acertava 49% (sexta rodada,
  `tests/curso-leitura-assunto.test.ts`). As erradas da compreensão também são do assunto da unidade. Mínimo de 2 de 3, como as outras seções: quem sabe tudo menos a leitura não
  passa. Nenhuma outra questão usa frase do texto, a palavra do ditado e do escrever não aparece nele,
  e o kanji cuja leitura a prova pergunta fica sem furigana no texto (`tests/curso-prova-leitura.test.ts`).
- **Lacuna sem tradução** (`lacunaSemTraducao`): só de partícula de caso (は, が, を, に, で, へ,
  も), e as erradas também são partículas: nunca a que troca com a certa, a que cabe ali, a do
  `tambem`, と e より (cabem quase sempre), の e や antes de um nome, nem a que o curso já usou entre
  as duas palavras vizinhas. Antes as erradas eram です e でしょう, e marcar a única partícula
  acertava sempre.
- **Montar** (`ordensAceitas`): o chamamento troca de lado com o cumprimento (こんばんは、たなか先生 e
  たなか先生、こんばんは, `vocativoTrocado`), dentro dele a ordem é fixa. Fora isso, só troca de lugar quando a frase não tem vírgula nem peça de ligação
  (て, から, まで, こと, ほう...) e cada pedaço é um nome fechado por は, が, を, に, で, へ ou も; a
  palavra de tempo sem partícula (きのう, 毎日) é um pedaço sozinho; citação com と fica na ordem.
- **Nenhuma alternativa se destaca** (`erradasPara`): uma errada parecida com a certa, uma sorteada e
  uma parecida com a sorteada, da própria unidade enquanto há. Antes as três mais parecidas com a
  certa faziam dela a "do meio" (54% de acerto marcando a que mais divide letras). Na compreensão,
  a certa não é mais a mais longa (o teste pede menos de 30%).
- **Prova aberta** (`cursoTentativas[u].emAndamento`): ao começar, o código e as respostas ficam no
  save. Sair no meio não sorteia outra prova: a próxima entrada continua de onde parou. O gabarito
  desse código só abre depois de entregar (`codigoAberto`), e a tela não mostra o código antes. A
  folha impressa do começo da prova é outra prova, de treino, com código próprio; o papel não
  libera a unidade.
- **Corte por seção:** passa com 80% no total e pelo menos 2 de cada 3 na gramática, na escuta e
  na produção (`minimoDaSecao`), e a produção pede pelo menos uma frase montada certa
  (`FRASE_DA_PRODUCAO`; antes o 2 de 3 fechava só com as palavras, `tests/curso-prova-frase.test.ts`).
  São duas frases para montar: um erro só numa delas não reprova (`tests/curso-vocativo.test.ts`).
  Antes só o total contava, e dava para passar zerando a gramática. O
  resultado mostra a nota de cada seção e diz por que não passou; em cada erro, "você marcou X, que
  é Y" (`explicarErro`).
- **A escuta não está escrita:** a frase da escuta nunca está contida num texto da leitura ou numa
  frase da gramática da mesma prova (`naoEstaEscrita`).
- **Erradas da própria unidade:** no vocabulário e na escuta, as alternativas erradas vêm da
  unidade da prova quando há (na escuta, pelo menos 2). Com as erradas de unidades anteriores,
  bastava marcar a palavra nova.
- **Revisão do nível nas unidades 5, 10 e 15:** no lugar das 4 de revisão, 20 questões de todas as
  unidades do nível até ali (palavras, completar e escuta), na seção própria. Não há unidade nova.
  Na prova nova depois de reprovar, o que a pessoa errou vem primeiro também nessa seção.
- **Memória:** cada resposta conta como revisão no FSRS (digitar vale como digitado, em
  `notaDaPratica`), e o erro de gramática reabre o cartão do ponto (`avaliarPonto`).
- **Reprovou (`tentativas.ts`, `games.cursoTentativas` no save):** a pessoa vê o que errou, revê os
  cartões e pratica cada coisa errada até acertar uma vez, em outro formato e com três
  alternativas (`praticaDosErros`, que também tem pergunta para a leitura e a compreensão e nunca
  sai vazia; prática vazia não conta). O erro de produção volta como produção: o ditado e o escrever
  errados são digitados de novo, e o montar errado monta outra frase do ponto, com Conferir; na
  prova nova, a palavra errada no digitar volta digitada (ditado ↔ escrever), não como alternativa.
  Só então vem a prova nova, que volta a pelo menos metade do
  que ela errou, em outro formato: os erros vão na ordem de `errosParaVoltar` (primeiro metade de
  cada seção abaixo do mínimo, depois metade das outras, depois o resto) e o código leva até 30. Na terceira reprovação do dia na mesma prova, a
  próxima tentativa fica para o dia seguinte, com uma explicação calma. A aprovação nunca se perde
  com uma tentativa pior depois.
- **Prova direta** (a unidade ainda não feita): pede 90% e os mesmos mínimos por seção. Passando,
  a unidade vale como sabida; os kanji só entram com pelo menos 2 leituras (1 se a unidade só tem um
  kanji) e 75% delas certas, senão `semKanji`. Prova, revisão e erradas nunca usam o kanji de
  unidade em `semKanji` (ele vai no código).
- **Simulado do nível:** é a prova da unidade de revisão, nas partes do JLPT, em ordem e sem tempo
  marcado: vocabulário (文字・語彙, 16 de palavra, mais 2 de 表記, 2 de 言い換え e, no N4, 2 de 用法; `formatos-jlpt.ts`), gramática (文法, 12, com frases só do
  simulado, uma por ponto, em `gramatica-do-simulado.ts`, e no máximo `COM_TRADUCAO_NO_SIMULADO` = 3
  com a tradução embaixo; antes eram os exemplos estudados, com dois terços traduzidos,
  `tests/curso-simulado-gramatica-nova.test.ts`), leitura (読解, 8: duas perguntas de
  compreensão em cada um de quatro textos entre seis novos, que nenhuma unidade mostra, em
  `leituras-simulado.ts`; o mais longo do nível entra sempre, e o do N4, "Viagem de fim de semana",
  tem mais de 400 caracteres, do tamanho do 中文; sem eles, a leitura graduada com `compreensao.ts`),
  escuta (聴解, 10, mais 2 de 発話表現 (a situação escrita e três falas que só se ouvem, um botão para cada; o texto aparece depois de responder, e no impresso as falas tocam pelo QR): 3 perguntas sobre conversa, com as falas tocadas uma depois da outra; 3 de resposta imediata
  (即時応答), a fala e três respostas em japonês, uma do simulado do A1 no do A2; as conversas e as
  imediatas são só do simulado (`escutas-do-simulado-novas.ts`), nunca as escutas das unidades; e 4 frases soltas, primeiro as novas de
  `ESCUTAS_DO_SIMULADO`) e produção (4). Quarta rodada da auditoria, pilar 1
  (`tests/curso-simulado-formatos.test.ts`). A leitura graduada do
  A1, da a1-04 em diante, tem pelo menos 80 caracteres (`tests/curso-leituras.test.ts`). Os kanji já ensinados ficam sem furigana, como no JLPT. Cada questão traz em cima o enunciado do JLPT em japonês (kana), com a tradução. Passa com 80% no
  total, 60% em cada parte e acima dos mínimos do JLPT na conta proporcional (120 de conhecimento e
  leitura, 60 de escuta; no N5, 80, 38 e 19). O certificado só sai com as duas coisas.
- **Certificado:** com o simulado aprovado, a pessoa escreve o nome (fica no save) e abre
  `?imprimir=certificado&unidade=a1-20`: nome, nível, nota, data da primeira aprovação e o aviso de
  que é certificado do curso, não do JLPT. O botão também fica no mapa, na unidade de revisão.
- **Só o que foi ensinado:** as questões e as alternativas erradas saem dos itens do curso até a
  unidade da prova, nunca são outra resposta certa nem duas palavras com o mesmo sentido.
- **Código:** cada prova tem um código, como `U04-K7QH` (unidade e semente, sem 0, O, 1, I e L).
  O mesmo código gera sempre a mesma prova, sem depender do save, então a folha e o gabarito batem
  em qualquer aparelho. Na tela, a prova também usa o save (o mais fraco na revisão e o que errou
  da última vez, `PlanoDaProva`): esses ids de itens vão no próprio código, depois da semente
  (`U07-K7QH-BHQ4-…`, com as unidades `semKanji` e 2 letras de conferência no fim: trocar uma letra
  dá "código não existe"), então o gabarito dá exatamente a prova da tela, depois de entregue. A
  folha impressa leva no máximo 6 itens no plano. Sem save, o código fica curto.
- **Nivelamento:** seis questões por unidade, em ordem, com "Não sei" (veja Quem já sabe um pouco):
  palavras, 2 frases e 2 leituras de kanji, com as erradas da própria unidade. Um por dia
  (`nivelouEm` no save). Unidade pulada só conta depois da checagem: parar ou errar com unidades
  pendentes leva à checagem delas, e Esc nela não pula nada. É a exceção à regra de só cobrar o que
  foi ensinado ([ensino.md](ensino.md)).

## Material impresso

Feito na fase 3, em `src/curso/Impresso.tsx` (estilo em `impresso.css`, A4 em branco). Cada
impresso é uma página do próprio site, aberta numa aba nova e impressa pelo navegador:

- `?imprimir=prova&codigo=U04-K7QH`: a prova, com nome e data, o código e um QR para o gabarito.
  O botão "Imprimir uma prova para treinar" fica no começo de cada prova (é outra prova).
- `?gabarito=U04-K7QH`: a resposta de cada questão, com a palavra inteira e a explicação. No mapa
  do curso há um campo para digitar o código da folha.
- `?imprimir=apostila&unidade=a1-04`: vocabulário e kanji com leituras (e as outras leituras do
  curso), a gramática e as notas culturais conferidas.
- `?imprimir=cartoes&unidade=a1-04`: cartões para recortar, 8 por folha, com o verso espelhado para
  imprimir frente e verso.
- `?imprimir=escrita&unidade=a1-04`: para cada kanji, a ordem dos traços (KanjiVG) e uma linha de
  caixas com cruz, com o modelo e três guias para cobrir.

- `?escuta=U20-K7QH`: o áudio da parte de escuta do simulado impresso, um botão por questão. A
  folha do simulado traz esse QR ao lado do QR do gabarito, e a escuta não tem a frase escrita.

Tudo sai dos mesmos dados da lição, então o papel nunca fica diferente do site.
`tests/curso-prova.test.ts` e `tests/curso-impresso.test.tsx` cobrem as provas e os impressos.

## Reforço depois da prova

- **Revisão diária (FSRS):** o "dever de casa" que aparece na tela inicial: kana, palavras e kanji
  e de 3 a 8 pontos de gramática (um terço dos vencidos, `pontosDeHoje`), cada um cobrado pelo próprio ponto (`gramaticaDaRevisao`, em
  `hoje.ts`): a forma dele quando tem tabela (て, ない, passiva), a lacuna da peça dele (は, より,
  ので), ou a frase dele para montar (いちばん, 〜てから). Antes a lacuna apagava qualquer peça, e
  acertar o を da frase marcava 〜てください como lembrado. Até 4 palavras maduras da rodada (carta
  que aguenta 21 dias ou mais, curta e sem outra do curso com o mesmo som ou sentido) voltam
  digitadas em kana, alternando ditado e "escreva: casa" (`escrever`, `EscreverDaRevisao`): lembrar
  sozinho, não só reconhecer entre 4. A rodada leva metade
  das palavras e kanji vencidos, entre 10 e 30 (`tetoDeHoje`), e o fim dela diz quantos ainda faltam.
  Com mais de 60 vencidos, nenhum caminho (Continuar, "seguir" do fim da parte, mapa) abre parte
  nova de palavras ou de kanji até a fila baixar de 30 (`freio` em `hoje.ts` e no save); no lugar
  vem a revisão. A gramática, a leitura e o resto seguem, e a tela explica o porquê. O kana não
  conta nesse freio: a rodada leva metade dos kana vencidos, entre 6 e 24 (`kanaDeHoje`), e com
  mais de 30 kana vencidos a próxima lição do Módulo 0 espera, com a revisão no lugar
  (`KANA_ESPERA`). Antes, 6 kana por rodada deixavam a fila passar de 150 no fim do módulo, e o freio
  das palavras ligava já na unidade 1.
- **Volta depois de dias parado:** a primeira rodada depois de 3 dias ou mais sem revisar é curta
  (10 palavras e 6 kana, as mais esquecidas; `DIAS_DA_VOLTA`), e o fim dela diz que o resto vem aos
  poucos. O freio segura palavra nova em no máximo 2 dias de estudo (`FREIO_DIAS`); a partir do
  terceiro, uma parte nova de palavras por dia abre depois da revisão do dia (`freioLiberou` no save).
  Antes, a volta de duas semanas deixava semanas sem nada novo. `tests/curso-semanas.test.ts` simula
  a volta.
- **Trava da fila:** com mais de 150 vencidos sem o kana (`FREIO_TRAVA`), a parte nova de palavras
  passa só a cada 3 dias de estudo segurados (`TRAVA_DIAS`), sempre depois da revisão do dia, e a
  revisão volta 5 minutos depois do fim da rodada anterior, não 3 horas (`PAUSA_COM_FILA`): uma rodada, uma
  parte, outra rodada. Antes, a trava não deixava passar nada, e o perfil TDAH ficava de 12 a 53 dias
  de estudo seguidos só revisando (quarta rodada da auditoria). Como as partes vêm em ordem, o que vem
  depois da parte de palavras também espera, e a tela diz isso.
- **Frases do contraste e das notas:** cada item de contraste e cada nota das partes feitas ganha carta
  (`frases-da-revisao.ts`, `f:con:` e `f:nota:`), nascendo vencendo do dia seguinte em diante, até 20
  por dia (`sabida.ts`). No fim da rodada voltam 3 delas (até 8 quando vencidas há mais de 10 dias),
  como lacuna de partícula (contraste) ou "lembrei" (nota). Não contam na fila nem no freio. A resposta
  imediata da escuta não entra: com ela o tdah2 passou de 7 dias seguidos sem parte nova. O custo, medido
  em P5-M8: o fim do A2 do perfil TDAH foi de 1694 a 1810 dias e o do tdah2, de 1701 a 1994 (decisão do
  usuário: ensinar bem vale mais que a data). `tests/curso-frases-revisao.test.ts`.
- **O que venceu há mais tempo:** um quinto de cada rodada (palavras, kanji e também os pontos de
  gramática) vai para o que venceu há mais tempo (`comAtrasados`), e o que venceu há mais de 10
  dias (`ATRASO_URGENTE`) passa na frente de tudo, até a rodada inteira, venha de onde vier na fila.
  Com algo assim na fila, a revisão volta 5 minutos depois do fim da anterior mesmo com a fila pequena, o
  kana leva só o mínimo da rodada, e qualquer parte nova (não só a de palavras) segue a regra da
  trava: uma a cada 3 dias de estudo. A tela da revisão explica isso (`cs-revisao-urgentes`). Antes, no fim do A2, a fila passava de 700 com 15 minutos por dia e de 1200 no perfil TDAH,
  e centenas de palavras ficavam meses sem voltar; depois, com a gramática em 3 por rodada, こそあど
  ficou 62 dias sem voltar. `tests/curso-semanas-a2.test.ts`, `tests/curso-semanas-tdah.test.ts` e
  `tests/curso-semanas-tdah2.test.ts` simulam o curso inteiro com memória 6% pior que a do FSRS (uns
  5 minutos cada) e olham todos os dias (`conferirRetencao` em `tests/aluno-simulado.ts`): nenhuma
  carta de tipo nenhum (kana, palavra, kanji, leitura, ponto) passa de 30 dias vencida sem voltar, e
  nunca há mais de 7 dias de estudo seguidos sem parte nova.
- **Reforço da carta que escapa:** a palavra ou o kanji da rodada com `LAPSOS_DE_REFORCO` lapsos ou
  mais volta primeiro com o cartão de ensino (etiqueta "Reforço") e um aviso de que errar a mesma
  coisa várias vezes é normal; depois vêm as perguntas de sempre (`reforco` em `hoje.ts`).
- **O que está fraco:** o fim da rodada de revisão lista até `FRACOS_NA_LISTA` palavras e kanji já
  vistos, os que mais escaparam da memória e, no empate, os que venceram há mais tempo
  (`fracos.ts`, `cs-revisao-fracos`).
- **Aquecimento da unidade:** as palavras de menor chance de lembrar agora, de qualquer unidade
  anterior (`aquecimentoDa`). Antes era só a unidade anterior.
- **Leitura de kanji por par:** cada par kanji e leitura tem a própria carta (`k:人:ひと#reading`).
  Os saves de antes ganham a carta do par com o progresso da carta do kanji (`leituras-por-par.ts`,
  ao abrir o site); no kanji de várias leituras, cada par guarda a firmeza do kanji e vence espalhado
  até o vencimento dele. Cada resposta do par também vale para a carta do kanji, que os jogos usam,
  menos no kanji de várias leituras quando derrubaria a carta (o erro numa leitura com outra firme)
  ou contaria antes da hora (o acerto antes de ela vencer). A
  carta `#meaning` do kanji não é mais criada: nada a cobrava. A migração nunca cria a carta de
  leitura que entrou depois das cartas por par (`LEITURAS_DEPOIS_DO_PAR`) nem a de kanji que já tem
  carta de algum par: essas são leituras novas, e vêm pela parte pendente. A cópia que ela fazia
  dessas leituras até 04/12/2026 (a carta com notícia de antes de a leitura existir) é desfeita ao
  abrir o site (`desfazerLeiturasCopiadas`).
- **Mini-simulado nas unidades 5, 10 e 15:** a revisão do meio do nível não é unidade nova: a
  prova dessas unidades traz um mini-simulado de 20 questões com tudo do nível até ali (`prova.ts`).
- **O A1 dentro do A2:** o simulado e os mini-simulados do A2 trazem um quarto do vocabulário e um
  ponto ou mais de gramática do A1 (`MISTURA_DO_NIVEL_ANTERIOR`; o ponto do A1 só entra cobrado pela
  peça ou forma dele), e a revisão de hoje no A2 guarda um quarto da rodada para o A1 vencido
  (`PARTE_DO_NIVEL_ANTERIOR`, em `hoje.ts`). O N4 pressupõe o N5.
- **Jogos livres:** KanjiMon, Kana Beat, Memória, Cena Viva e os outros, só com o que já foi estudado.
  A coleção do KanjiMon cresce com os kanji das lições.
- **Uso:** conversa por voz com a IA sobre os temas já vistos, leitura graduada e shadowing.
- **Caderno:** consulta da gramática, dos kanji e das notas culturais já vistos.

## A gamificação

Ela fica por cima do curso, não no lugar dele: sequência de dias, nível, XP por lição, a prova da
unidade como chefe e a coleção do KanjiMon. Nada de jogo precisa de velocidade para dar progresso.

## Áudio de kana isolado

A voz em japonês (AivisSpeech) pronuncia mal um kana sozinho. Duas frentes:

1. **Legenda (feita).** Toda fala em japonês gravada mostra, enquanto toca, o texto com furigana
   embaixo da tela (`src/core/legenda.ts` e `LegendaVoz.tsx`). Quem toca o áudio liga a legenda
   (`legendar`): a fala solta, a sequência das aulas e a Conversa. No Módulo 0 ela mostra também
   o romaji. Ao acabar uma parte do curso e ao passar de pergunta no treino de kana, `calar()`
   (core/audio.ts) para a voz, e a legenda não fica por cima da tela seguinte.
2. **Gravação melhor dos kana isolados (feita).** O gravador sabe quatro jeitos
   (`KANA_METODOS` em `scripts/gravar_vozes.py`): o de sempre (VOICEVOX, kana sozinho); esticado
   (mais devagar, vogal mais longa e silêncio em volta); recortado (o motor fala か、か e fica só a
   primeira, cortada pelo tempo de cada mora); e a voz das frases (AivisSpeech まお). As versões de
   26 kana já gravadas ficam em `D:\KotobaArcade\voz\comparacao-kana`
   (`npm run vozes -- --comparar-kana D:/KotobaArcade/voz/comparacao-kana`). `npm run comparar-kana`
   abre a comparação às cegas: cada kana toca em todas as versões, em ordem sorteada, e o
   resultado vai para `resultado.json` na mesma pasta. O jeito que ganhar entra em
   `scripts/kana-metodo.json`, e `npm run vozes` grava todos os kana de novo. Gravação humana
   com licença livre ficou de fora por ora: precisaria baixar um banco de áudio de fora.

   Resultado (23/11/2026): a voz das frases ganhou em 13 dos 26 kana, o recortado em 5 (し, ち,
   り, る, りゅ), o esticado em 1 (ん), o de sempre em nenhum, e em 7 nenhuma serviu (あ, お, ふ,
   を, ぴ, ファ, ヴ). O site passou a usar a voz das frases (`aivis`) para todo kana solto. Os 7 sem
   versão boa e os 5 em que o recorte soou melhor são o ponto de partida se um dia valer gravar
   kana a kana com jeitos diferentes; a legenda com romaji continua cobrindo a dúvida.

## Módulo 0: kana e sons

Feito na fase 5, em `src/curso/modulo0.ts` (lógica) e `ModuloZero.tsx` (tela). Onze lições no alto
do mapa, antes do A1, de 3 a 7 lotes cada, com os mesmos kana, desenhos e cartas do Kana em imagens.
No hiragana: vogais, K e S; T, N e H; M, Y, R, W e ん; tenten e maru; pequenos, combinados e sons
longos. No katakana, as mesmas, com o traço longo (ー) junto dos pequenos, e no fim os sons de fora.
Os kana pequenos (っゃゅょ, ッャュョー) vêm num lote só deles antes dos combinados, que são feitos com
eles, e a vogal longa tem um cartão (おばさん e おばあさん). Cada lição abre com o que o desenho não
mostra (し é shi, o R é um toque, っ é uma pausa), falado, e segue por lotes de 3 a 6 kana: apresentação e um
treino curto, ouvindo (qual kana é este som) ou lendo (como se lê). O exemplo de cada kana é a
palavra mais curta, do curso ou do Kana em imagens, escrita só com kana já vistos (sem kanji); sem
nenhuma, o cartão fica sem exemplo. As opções erradas só vêm de kana já apresentados no módulo. O
módulo não tranca o A1: quem já lê kana vai direto para a unidade 1. O progresso fica em
`games.curso.modulo0` (lotes feitos); quando a ordem dos lotes muda, `VERSAO_DO_MODULO0` sobe e quem
fez na ordem antiga fica só com os lotes cujos kana já viu.

No fim de cada lição, "Ler palavras": quatro palavras do curso escritas só com kana já vistos e com
algum kana da lição (`palavrasDaLicao`; quando o curso não tem palavras bastantes com os kana novos,
como nas vogais do katakana, completa com revisão). A pessoa escolhe o romaji; depois ouve a palavra e
vê o sentido, e a errada volta no fim. Com o módulo feito, o mapa oferece o teste do Módulo 0
(`testeDoModulo`): 16 kana de todas as lições e 6 palavras, sem nada voltar, passa com 80%; não
tranca nada, mostra o que errou e guarda a melhor nota em `games.curso.testeKana`. O retorno de kana
sem som próprio (っ, ゃ, ー) diz "Como funciona", não "Soa" (`retornoDoKana`). O mapa também abre a
folha de escrita do hiragana e do katakana (`?imprimir=kana&escrita=hiragana`), com a ordem dos traços
do KanjiVG em `src/curso/kana-tracos.json`, gerado por `scripts/kana-tracos.py`.

O texto com kana no meio (a introdução da lição, o mnemônico "Parece あ...") vira fala em
`content/falaMista.ts`: o português na voz em português, o kana na japonesa; o romaji repetido
logo depois do kana sai, o romaji que é leitura ("ka" vira "ga") e hiragana, katakana, tenten e
maru são ditos em japonês, e o pequeno solto vira "や pequeno" (`tests/fala-mista.test.ts`).

A lição **Sons que o brasileiro troca** (`curso/sons.ts`, tela `SonsTela.tsx`) fecha o módulo, sem
lote de kana: vogal longa (おばさん × おばあさん), っ (きて × きって), ん como sílaba (こな × こんな),
e/o no fim que não viram i/u (さけ × さき, まち × まて), つ (つき × すき) e o R do começo, que é
batido e não aspirado (れい × へい, らく × はく). Cada som tem a explicação falada e os
pares mínimos para ouvir; no fim, o treino toca uma palavra do par e a pessoa escolhe qual ouviu (a
errada volta uma vez). Não guarda progresso nem tranca nada (`tests/curso-sons.test.ts`).

## O que já existe

O conteúdo atual (vocabulário, figuras, vozes, kanji, cenas) é reaproveitado e redistribuído pelas
unidades. Por enquanto a Jornada continua ao lado do curso, no fliperama; ela vai ser absorvida
por ele. Os jogos continuam, como exercícios das lições e como prática livre.

**Treinar a unidade num jogo.** Com as partes da unidade feitas, o fim da unidade e o mapa mostram
"Treinar num jogo" (`src/curso/praticar.ts`, `PraticarUnidade.tsx`). O botão põe o `foco` da
unidade (core/foco.ts, o mesmo das missões da Jornada): as palavras, os kanji e os pontos de
gramática dela. Só aparece o jogo que tem o bastante da unidade no próprio conteúdo (Kana Beat com 4
palavras, Memória com 4 figuras, KanjiMon com 3 kanji, Kumitate com 1 ponto); com menos, o recorte
cairia no jogo inteiro. O Kana Beat acha as palavras que só existem no curso (`palavraDoCurso`).
Enquanto o jogo roda, uma faixa no canto diz de que unidade é o treino, e sair do jogo volta ao
curso (`go` em core/app.ts). A unidade de revisão não oferece jogo (`tests/curso-praticar.test.ts`).

## Fases

1. **Currículo:** feito para o A1 e o A2 (`src/content/curso/`), com testes. O A1 foi cruzado com
   uma lista de N5; o A2, com uma de N4.
2. **Motor do curso:** feito (ver "O motor do curso", acima).
3. **Provas e impressos:** feito, com o simulado do JLPT e o certificado (ver "Provas" e
   "Material impresso", acima).
4. **Conteúdo do A1:** feito (ver "Conteúdo do A1", acima), com o vocabulário do N5.
5. **Áudio de kana e legendas:** feita: legendas, Módulo 0 e kana solto gravado com a
   voz que ganhou a comparação às cegas.
6. **A2:** feito (ver "Conteúdo do A2", acima).

## Navegação

A segunda rodada do aluno do zero (28/11/2026) pediu um curso em que dê para rever e refazer. Desde
29/11:

- **Mapa em abas:** Módulo 0, A1 e A2. Abre na aba do Módulo 0 enquanto ele está no caminho, depois
  na do nível da próxima unidade (`abaInicial` em hoje.ts). As setas trocam de aba.
- **Página da unidade:** a unidade do mapa abre uma página com cada parte. A feita tem "Rever"; a
  seguinte é a próxima; as outras esperam, para nada vir antes de ser ensinado (`estadoDasPartes`).
  Unidade aprovada, até pelo nivelamento, abre todas. A prova, a apostila, os cartões, a folha de
  escrita e o treino num jogo ficam ali.
- **Rever:** a parte feita aberta de novo não conta de novo nem dá moeda (`revendoParte`). O fim dela
  volta para a página, com a opção de rever a seguinte. Quem só segue em frente tem a revisão de
  hoje, o aquecimento do objetivo e o mini-teste, como antes.
- **Sem pausa à toa:** depois do objetivo, da aula, da gramática e das notas a parte seguinte abre
  direto (`pausaDepois`); o intervalo fica depois das partes com exercício.
- **Kana:** a unidade 1 avisa enquanto o Módulo 0 está no caminho (`licaoKanaPendente`), com "Ir para o
  Módulo 0", o teste e "Já sei ler kana". Entrar na unidade 1 por curiosidade não tira mais o Módulo 0 do
  Continuar.
- **Tela inicial:** no primeiro acesso, um quadro de boas-vindas em 3 passos (o que é o curso,
  "Comece pelo kana" ou "Já leio kana", quanto tempo leva) vem antes do destaque. O destaque diz onde
  o aluno está ("Unidade 1 · Parte 6 de 34", com barra; `destaqueDoCurso` em src/hub/destaque.ts), a
  revisão aparece como selo e o Módulo 0 tem cena de kana. "Ver as unidades" e o nivelamento são
  botões secundários. A Jornada, os jogos, o KanjiMon e o pacote ficam na seção **Fliperama**, abaixo
  e com menos peso. Os números são do curso (palavras e kanji já ensinados no nível); os dos jogos
  vêm escritos como tais. Nível, moedas e dias no topo têm rótulo e explicam o que são ao toque.
- **Fliperama só com o que o curso ensinou:** cada jogo recebe o recorte do curso (`recorteDoJogo` em
  src/curso/ensinado.ts, aplicado em `go()`): palavras, kanji, pontos e kana das partes feitas.
  Jogo sem material suficiente mostra "Este jogo abre mais adiante no curso" (src/hub/AindaNoCurso.tsx).
  Aventura e Cena Viva abrem a cena quando metade das palavras dela já foi ensinada; na Cena Viva só
  entram as etapas cuja gramática o curso já ensinou (`PONTOS_DA_ETAPA`). O teste de entrada do Kana
  em imagens só mostra kana já ensinados e para no bloco que o curso ainda não terminou. As missões da
  Jornada mantêm o foco delas, sem o que o curso ainda não ensinou (`recorteDaMissao`); se não sobra o
  bastante, mostram a mesma tela. Com o curso todo aprovado, o fliperama fica livre.
- **Página da unidade:** as partes vêm em etapas de até 8 (`gruposDePartes`), cada uma com "x de y
  feitas" e barra; a parte trancada mostra só o que traz ("Vocabulário · 4 palavras: がっこう…",
  `previaDaParte`). O aviso do nivelamento some depois da primeira parte (fica o link discreto da prova).
- **Módulo 0 no mapa:** as lições de kana são cartões como os do A1 e A2 (número, "0 de 3", barra).
- **Recompensa por parte:** o intervalo mostra "+XP" e "+1 moeda" (`ganhoDaParte`), com uma entrada
  curta que o Modo calmo desliga. Rever não dá moeda.
- **Erro sem castigo:** o contador não cresce no erro ("3 de 10 · +1 para rever", `contador`); o
  retorno e a explicação ficam num quadro só, e o "Seguir" rola para a vista (`useRetornoAVista`).
  Alternativas só em kana ficam maiores (`classeDaOpcao`).
- **Celular:** sem atalhos de teclado em tela de toque, abas do mapa numa linha com rolagem, topo da
  lição compacto, botões flutuantes escondidos durante a lição e os modais, furigana maior no montar.
  Furigana nunca abaixo de 11px.

Os outros itens da rodada também foram resolvidos: o objetivo da unidade 1 explica kanji e furigana,
a aula avisa que は soa わ, a historinha do kanji fica sem a peça ainda não ensinada (`historiaDoKanji`),
o treino de kana cobra cada kana duas vezes com erradas do próprio grupo, a leitura do kanji tem 3
opções, a legenda some no Ouvir números e no diálogo, o Enter depois de um clique não repete a ação
(`focoDeTeclado`) e a posição da resposta certa é conferida (`tests/curso-posicao.test.ts`).

## Ritmo

A terceira rodada (29/11/2026), com um aluno do zero com TDAH que só aperta o Continuar, achou o
curso travado e com trechos longos demais. Desde então:

- **Revisão uma vez por sessão:** terminada a rodada, a seguinte espera 3 horas (`PAUSA_DA_REVISAO`,
  `revisouEm` no save). Antes, com 3 ou mais vencidos sobrando, o "Seguir o curso" abria a mesma
  tela (parecia travado) e a volta de uns dias eram dezenas de rodadas. Carta nos passos de 1 e 10
  minutos só conta depois de uma hora vencida (`venceuParaRevisao`).
- **Partes menores:** no máximo 2 pontos de gramática juntos, cada grupo com a aula, o cartão e o
  montar dele, e no máximo 8 frases no Palavras em uso (`TAMANHO_DAS_PARTES`). A versão 8 das partes
  leva quem estava no meio para a primeira parte com algo que ainda não fez (`conteudoDo`).
- **Módulo 0:** "Lote 2 de 7" com barra, pausa entre os lotes, e o fim da lição segue para a próxima
  (Esc vai ao mapa). A lição pela metade só passa na frente da revisão se foi estudada há menos de 3
  horas; reaberta, diz onde parou e oferece um lembrete dos kana já vistos nela. O teste do módulo
  entra no Continuar uma vez, ao fim da última lição, com "Pular o teste" (`testeNoCaminho`).
- **Vocabulário em série:** no máximo 2 partes de palavras seguidas sem uma de uso, completar ou
  diálogo no meio (`PALAVRAS_SEGUIDAS`, versão 10 das partes). Antes eram até 8 no fim das unidades
  do A2, com todo o Palavras em uso depois.
- **Ler palavras:** a palavra é dividida nos kana do módulo (`emKanaDoModulo`): きゃ conta como きゃ,
  não como き.
- **Telas:** o objetivo da unidade 1 e a explicação de kanji e furigana ficam em telas separadas, as
  notas de cultura vêm uma por tela, as peças do montar frases guardam o número, a leitura toca frase
  por frase com ↑ e ↓, e a regra da pergunta diz que o curso usa 。 e ？.

## Quem já sabe um pouco

A quarta rodada (29/11/2026), com uma aluna que lê kana e fez uns meses de Duolingo:

- **Nivelamento à mão** enquanto nenhuma unidade foi concluída ou aprovada (`podeNivelar`): no mapa,
  na tela inicial, na página da unidade e no fim do teste do kana. Antes sumia na primeira parte feita.
- **Mistura fixa:** 2 palavras do japonês para o português, 1 do português para o japonês, 2 frases
  para completar (de pontos diferentes) e 1 leitura de kanji por unidade. Pula com 5 de 6, e as de
  gramática são obrigatórias. A cada 4 unidades puladas, uma checagem de 12 questões delas todas,
  que pede 80%: quem acerta cada unidade por pouco pode estar acertando por sorte.
- **Unidade pulada:** as palavras e os pontos de gramática entram como vistos e cada carta nova
  vence a partir do dia seguinte, com nota "difícil", no máximo 20 por dia somando o que já vencia
  (`cartaSabida`, `diasDasSabidas`); com os 1 a 7 dias de antes, pular 8 unidades dava 420 vencidas
  no 7º dia. Antes ainda, nasciam no estado New, que a revisão ignora. Os kanji só entram com 2
  leituras e 75% certas (senão `semKanji`, e o Continuar traz as partes de kanji dela antes de
  seguir; feitas, a unidade sai de `semKanji`). Quem passa lê kana
  (`pulouKana`). A aprovada conta em `ateOndeFoi`, e rever parte dela não conta como fazer.
- **Prova direta:** a página da unidade ainda não feita oferece a prova; passando, ela vale como
  sabida (`marcarComoSabida`).
- **Partes que ficaram para trás** (`pendentes.ts`): antes de seguir, o Continuar abre a primeira
  parte de unidade já vencida que apresenta palavra, kanji ou ponto sem carta de memória. A carta
  decide, não a versão do save. Assim entram o conteúdo que chegou a uma unidade depois de a pessoa
  passar dela (os cumprimentos da a1-01 e os pontos novos da versão 13 nunca ganhavam carta nem
  entravam na revisão) e os kanji de unidade pulada sem eles. O fim dessa parte diz que ela tinha
  ficado para trás e o Enter segue o curso. Na unidade em andamento, o Continuar olha as partes já
  feitas. O ponto que vem assim só passa pelo cartão, sem as partes que dão nota: a carta dele, ainda
  "New", vence na revisão de hoje uma hora depois (`pontoVenceuParaRevisao`), e a revisão de
  gramática dá a primeira nota. Antes ele nunca voltava.
- **Teste do kana:** sempre na aba do Módulo 0; "Treinar os que errou" apresenta e treina só esses,
  que passam a voltar na revisão (`kanaDaRevisao`).
- **Revisão:** uma tecla, uma ação (`useTeclado` ignora o evento já tratado); a pausa é gravada na
  hora em que a rodada acaba, e parar no meio também pula a revisão por hoje. Logo depois dela, o
  objetivo não emenda o aquecimento (`revisouHaPouco`).

## Quem estuda pela ordem e pelo papel

A quinta rodada (29/11/2026), com um aluno que imprime a folha e segue o curso na ordem:

- **Leitura ainda não vista:** a leitura de um kanji só vira alternativa errada depois da parte que a
  apresenta (`leiturasVistas`, `soOVisto`). Antes ひと aparecia como opção antes da parte de 人 = ひと.
- **Gramática fora de ordem:** leitura, uso e diálogo só usam peça de gramática que algum exemplo já
  mostrou até a unidade (でした aparecia na leitura da unidade 3). Um teste em curso-uso barra isso.
- **Prova:** a lacuna prefere a gramática da própria unidade (antes quase sempre caía は ou です); errar
  a lacuna abre o cartão da peça apagada (`pontoDaPeca`); a primeira aprovação dá moeda e XP
  (`MOEDAS_PROVA`, `XP_PROVA`); refazer uma unidade já aprovada não diz "Faltou pouco".
- **Página da unidade:** a parte feita mostra o que ensinou (`resumoDaParte`); "Refazer do começo"
  segue parte a parte com o Enter (`refazer`); o cartão revisto diz "Revendo", não "Novo".
- **Miudezas:** a leitura do Aprofundar é a da aula (日 = にち, não ひ); todo kanji tem historinha na
  primeira vez (`historia` no conteúdo, quando a do Kanji em peças não serve); no diálogo, as falas
  escondidas ficam numa faixa só; a folha impressa não quebra palavra com furigana.

## Professor e fiscal

A avaliação final (29/11/2026): um professor de japonês (nota 7,2 de 10) e um fiscal nativo (85 de
100). O que mudou:

- **Prova:** as erradas são as mais parecidas com a certa (`parecenca`, como na prática), e não um
  sorteio do curso inteiro; nunca a leitura de outro kanji da mesma palavra. Dois sinônimos não saem
  juntos em nenhum dos sentidos (`sentidosDe`: はい e うん, となり e そば).
- **Lacuna:** a errada é da mesma classe da certa (partícula, fim de frase, ligação: `classeDaPeca`);
  só no começo do curso, com poucas peças vistas, completa com outra. A prova não repete a mesma peça
  em duas lacunas quando há outras.
- **Explicações:** a regra do っ (く só antes de k; 学生 continua がくせい), なんです, o negativo de
  ほうがいい, a passiva de prejuízo, じゃないです ao lado de じゃありません, 300/600/800/3000/8000,
  まだありません para experiência, o aviso de 〜てあげます, くがつ, as exceções おお/ええ e o tenten.
- **Frases e diálogos:** umas 40 trocas de naturalidade e registro (ごかぞく, でございます só para
  cliente, おゆ, なかよし com と, 〜によると…そうです); a história do Rafael sem contradição de idade,
  de onsen e de data de partida.
- **Duração:** a página da unidade diz quanto ela leva de verdade (`duracaoDaUnidade`).

Depois, ainda em 29/11, as duas pendências que o professor pôs como as mais importantes:

- **Mais exemplos:** cada ponto tem de 4 a 6 frases (eram 2), variando afirmação, negação, pergunta e
  pessoa, só com o que já foi ensinado. Um teste novo barra peça de gramática de um ponto que vem
  depois (でした antes da unidade 6, ね antes da 16). O montar tem 2 ou 3 frases, só as que já cabem
  ali; o completar escolhe uma lacuna de cada ponto por vez (antes as 6 lacunas caíam nos dois
  primeiros pontos).
- **Partes intercaladas:** o Palavras em uso saiu do fim da unidade e entra logo depois do lote de cada
  palavra, com 21 frases novas onde não havia nenhuma que coubesse (unidades 1, 2, 4, 6, 8, 11 e 15). A
  frase de uso sozinha numa parte passa para a parte de uso seguinte, quando isso não quebra a regra.
  Partes versão 10.
- **Prática ao contrário:** させる ("fazer (alguém) fazer") não sai mais como errada de する ("fazer"):
  `sentidosDe` conta também o sentido antes do parêntese.

Ficou para depois: espalhar os kanji das unidades 1 a 3 e leituras graduadas mais longas.

## Auditoria dos 5 pilares (03/12/2026)

Cinco revisores simularam um aluno do zero até o fim do A2 (relatórios fora do repositório). Na
progressão e nas dúvidas (`tests/curso-cinco-pilares.test.ts`):

- **Cumprimentos:** ponto `aisatsu` no fim da unidade 1 (おはようございます, こんにちは, こんばんは,
  おやすみなさい, さようなら, ありがとうございます, すみません, com nota de quando e com quem e o
  は que soa わ) e `aisatsu-ie` na 9, com a família (いってきます, ただいま, ごめんなさい, ありがとう).
- **Casual completo:** ponto `nakatta` na a1-17 (〜なかった, だった, じゃなかった, com tabela); じゃない e
  a queda de は e を na regra `casual`; ではありません ao lado de じゃありません; ない de ある na
  `nai-kei`. まだ e もう foram para a a1-18. Um teste confere que a forma conjugada (なかった,
  なくても, causativa...) só aparece depois do ponto que a ensina; antes só a base era conferida.
- **Ensinar antes de cobrar:** pontos novos `wo-keiro` (を de saída e percurso, a1-07),
  `meishi-shuushoku` (frase que descreve um nome, a1-18) e `to-omoimasu` (opinião, a1-19, antes do
  〜ようと思います da a2-01); しりません com nota na a1-14. A causativa (`shieki`) foi para a a2-09,
  antes do させてください; `nakutemo` para a a2-06, antes da a2-07 que o usa; `hazu` saiu da a2-11 e
  foi para a a2-10. A regra da causativa explica に (verbo com を) e を (verbo sem objeto), como
  nos exemplos. O teste da forma conjugada também confere なくても e a causativa. A refação do
  simulado traz de volta a lacuna cuja peça é de um ponto do nível anterior (に → `ni-tempo`).
- **Condicionais e dúvidas parciais:** contraste と × ば × たら × なら na a2-16, com o guia de
  escolha também nas regras (`ba` sem pedido depois de ação, `nara` com o depois acontecendo antes,
  `tara` sem o "quase tudo"). Regras completadas: は de contraste (コーヒーは きらいです), verbos com
  に e にも/でも, おいしいでした como erro comum, すき e きらい do tipo な, たい só para eu e você,
  あめだから, そう com verbo, potencial com が, ている de mudança, とき com た (e exemplo). Nota de
  pronúncia na a1-01 (です que soa "dess", altura no lugar de força).
- **Leituras de kanji:** cartões novos com o porquê: 会 あ (a1-12), 話 わ (a1-13), 分 わ (a1-14),
  生 う (a1-17), 口 くち (a1-18), 港 みなと (a2-01), 上 あ (a2-03) e じょう (a2-04), 聞 ぶん (a2-06),
  安 あん e 火 ひ (a2-10), 高 こう e 小 しょう (a2-14), 口 こう e 行 おこな (a2-18).
  Na segunda rodada (04/12/2026): 話 はなし (a1-13), 入 い (a1-15), 先 さき (a1-16), 月 つき
  (a1-17), 下 か (a2-04), 着 き e 下 さ (a2-06), 運 うん e 動 どう (a2-11, antes 運 うん só vinha
  na a2-16), 回 まわ (a2-12), 開 ひら e 写 うつ (a2-14), 大 たい, 兄 きょう e 弟 だい (a2-15), 建
  たて, 手 しゅ e 空 す (a2-16), 小 こ e 止 や (a2-17), 西 せい (a2-18) e 生 い (a2-19). Palavras que
  só tinham sido vistas em kana voltam com kanji, com a nota "Na unidade N, em kana; agora com o
  kanji": 大学 (a1-05), 入れる (a1-15), 先 (a1-16), 電気 (a1-18), 時計 (a2-01), 上手 (a2-05),
  着る (a2-06), 自動車 (a2-11), 兄弟 (a2-15) e 毎朝 (a2-17). 時々 fica em kana:
  o curso ainda não ensina o 々. あげる (dar) também: com esse sentido, escreve-se em kana.
  `tests/curso-leituras-alinhadas.test.ts` alinha cada palavra com
  kanji (da lista, dos exemplos, do diálogo, da escuta e da leitura) com a leitura dela, kanji por
  kanji, e pede cartão para cada leitura até a unidade; ficam de fora, com o motivo no teste, as
  leituras de número e de dia do mês, 来 こ das formas de 来る, 何 なん na a1-01 (a nota de 何
  explica) e as palavras de leitura especial (大人, 一日, 時計, 上手...).
- **Carga:** a a2-16 tinha 6 pontos; `aida` foi para a a2-17. Nenhuma unidade passa de 5, fora a
  a1-01, com 6: o の foi para a a1-02, com えいご, だいがく e かた, as palavras que pedem の, e 人 (ひと)
  foi para a a1-04, com あの人. Os outros pontos da a1-01 não saem sem estragar a unidade: です, は, か
  e さん estão em toda frase de apresentação, os cumprimentos são do primeiro dia, e sem じゃありません
  a prova da a1-01 fica sem lacuna de 4 opções (`tests/curso-carga.test.ts`).
- **Gramática de conversa:** `kedo` (けど, a1-16), `te-kuremasenka` (〜てくれませんか e
  〜てもらえますか, a2-07), `chau` (〜ちゃう) e `o-kudasai` (お〜ください) na a2-09, `nakya` (なきゃ e
  ないと, a2-10), `koto-ga-aru` (às vezes, a2-14) e `you-to-suru` (〜ようとする, a2-15). O teste da
  forma conjugada também confere なきゃ e ちゃう. Na segunda rodada (04/12/2026) elas entraram em cena:
  けど, だった, じゃなかった, ちゃう, なきゃ e てくれませんか aparecem pelo menos duas vezes em
  diálogo ou escuta depois do ponto (a1-16, a1-17, a2-01, a2-09, a2-13, a2-15, a2-16, a2-17, a2-19;
  `tests/curso-conversa-em-cena.test.ts`).
- **Restaurante e telefonema formal** (segunda rodada, 04/12/2026): a escuta da a2-13 é um jantar
  com atendente (いらっしゃいませ, なんめいさまですか, ごちゅうもんは おきまりですか, かしこまりました,
  おかいけいを おねがいします), com as palavras do restaurante na a1-05 (partes versão 15, com
  retrato da 14). A escuta da a2-08 é um telefonema para o hotel da entrevista: もしもし,
  〜と もうしますが, ぶちょうは いらっしゃいますか, a recepcionista com おります e まいります, e
  しつれいします para desligar. Desde a terceira rodada, o contexto diz que o hotel é outra vaga que o
  Rafael tentou; a vaga dele é a konbini (a2-07 a a2-09).

### Terceira rodada (04/12/2026)

- **Escuta da prova:** as erradas são frases parecidas com a certa (palavras em comum, tamanho
  parecido; `escolherErradas` em `prova.ts`), duas da própria unidade. Uma palavra só resolvia 90% das
  escutas da prova de unidade e 99% das do simulado; hoje, 43% e 55%
  (`tests/curso-escuta-atalhos.test.ts`).
- **Escrever:** `grafias.json` tem a chave pela peça e pela base dela (おきます de おきる só aceita
  起きます), sem as grafias de outro sentido (`GRAFIAS_DE_OUTRA`: 夫 para つま, 始めて para "pela
  primeira vez"). Aceita 日本へ (日本 não é palavra de tempo), 1個 e 一個, 田中 e os outros sobrenomes,
  から com 出る e もらう, を com verbo negativo de objeto, advérbio em outro lugar (もう, まだ...) e
  にじゅっさい para はたち (só no Escrever; no ditado, não). O aviso de frase casual conta かな e って, e
  なさい não é "de amigo" (`tests/curso-escrever-rodada3.test.ts`).
- **História nas leituras:** o Rafael já mora no Japão (a1-17, a2-01), a redação da a2-15 é da Ana,
  colega de turma, a Yamada é colega de turma (sem 会社員 nem casamento), o bilhete da a2-09 é da
  senpai da konbini. O teste da história percorre também leitura, leitura aplicada e simulado
  (`tests/curso-contexto.test.ts`).
- **Palavras em kanji:** palavra vista em kana cujo nível ensina os kanji e as leituras aparece em
  kanji até o fim do nível (今日 na a1-17, 今年 na a1-18, 特急, 帰り, 料金, 旅館...), com as exceções
  explicadas no teste (`tests/curso-leituras-alinhadas.test.ts`). Partes versão 16, com retrato da 15.
- **Consulta de gramática:** sinônimos em português (obrigação, proibição, experiência, transitivo,
  relativa, comparação, parece...), kanji lido em kana (と思います), ない igual a ません e busca pelo
  começo da palavra (`tests/professor-consulta-busca.test.tsx`).
- **Previsão de fim do curso:** o save guarda o primeiro dia com parte do A1 (`comecou`, com as
  partes que já estavam feitas antes, para o save que veio de antes dele) e o mapa mostra quando o A1
  e o A2 acabam no ritmo desde esse dia, contando os dias parados, como uma faixa de meses e não uma
  data (`ritmo.ts`,
  `tests/curso-ritmo.test.ts`). A parte não pesa igual (`custoAte`): no A1, a última pesa 50% mais
  que a primeira, e o A2 começa 60% mais pesado e cresce mais 60%, porque a revisão cresce com o
  curso. A frase não promete "uma parte a mais por dia", que a trava do freio não deixa: diz que o
  que adianta é a revisão em dia. O erro é medido todo dia nas simulações TDAH
  (`erroDaPrevisao` em `tests/aluno-simulado.ts`) e dá a largura da faixa: até 37% para o fim do A2
  quando a pessoa está no começo do curso, 23% para o fim do A1, e cada uma estreita com a fração já
  feita (tabelas `FAIXA_DO_A1` e `FAIXA_DO_A2`, com o teto de ±40%). Os três `curso-semanas` conferem
  que o fim real cai na faixa em 90% dos dias depois do dia 60 (`coberturaDaFaixa`).

### Quarta rodada (05/12/2026), conteúdo

- **Kanji sem volta:** palavra que o aluno já lê em kanji não volta para o kana em nenhuma parte do
  curso (今日 voltava 29 vezes em kana; `tests/curso-kanji-sem-volta.test.ts`, sobre o corpus inteiro
  de `tests/corpus-do-curso.ts`). E toda palavra cujos kanji o curso ensina aparece em kanji até o fim,
  com o cartão de cada leitura: 時 とき (時々, a1-15), 上 うわ (上着), 真 ま (真ん中), 屋 おく (屋上),
  多 た e 足 た (多分, 足りる, 足す), 品 ひん (食料品), 物 ぶつ e 間 ま (動物, 動物園, 見物, 昼間),
  使 し, 海 かい, 道 どう, 体 たい e 別 わか (大使館, 海外, 水道, 大体, 別れる), e as de leitura especial
  明日, 明後日 (a2-04), 下手 (a2-05) e 今朝 (a2-18). Partes versão 17, com retrato da 16.
- **Pontos do N4:** `you-ni-iu` (〜ように言う/たのむ, a2-10) e `tara-ii` (〜たらいいですか, a2-11).
- **Contexto:** cumprimentos em cena (おはようございます, こんにちは, ただいま, お先にしつれいします),
  pedido com jeito em cena (〜てもらえますか no telefonema da a2-07 e na rua da a2-16, 〜てくれる？
  com a Yamada), nota nas frases de uso de favor com てください, telefonemas da a2-07 e da a2-08
  refeitos (もしもし, すずきぶちょう, かえってまいります), bilhete da senpai da konbini sem reunião, a fábrica dita
  outro trabalho (`tests/curso-contexto-rodada4.test.ts`).

## Avaliação cega (08/12/2026)

Uma avaliação cega fez a unidade 1 inteira e a prova dela e rodou o corretor sobre todas as frases do
curso. O japonês estava certo; os problemas eram do corretor, de rótulos e do desenho das provas.

- **Corretor:** aceita o chamamento do outro lado do cumprimento, じゃありません e ではありません (e
  でした) uma pela outra (antes 0 de 68 casos passavam, agora 68), "dewa" em romaji, o que o cartão da
  palavra declara (にっぽん, しち, なん na palavra sozinha, ええ por はい) e わたしは depois de いいえ, はい
  e すみません (`tests/curso-ja-dewa.test.ts`, `tests/curso-vocativo.test.ts`,
  `tests/curso-cartao-variantes.test.ts`, `tests/curso-escrever-watashi.test.ts`).
- **Rótulos:** "casual" só para frase casual de verdade: です, ます, ください e frase feita polida não
  são casuais (`fraseCasual`, `tests/curso-casual.test.ts`). "Quase" só quando a resposta está a
  poucas letras da certa (`chegouPerto`), e o aviso de katakana digitado em hiragana vale dentro da
  frase (ぶらじるじん, `avisoDoKatakana`; `tests/curso-quase-katakana.test.ts`).
- **Montar:** a dica diz o erro de ordem que houve (o fim fora do lugar, o assunto antes do は, a
  partícula longe da palavra), e o "Por que errei?" da prova fala de ordem, não da regra do ponto
  (`dicaDoMontar`, `tests/curso-montar-dica.test.ts`).
  Com duas frases de montar na prova, a segunda abria com as peças da primeira quando a primeira tinha
  mais peças, e não dava para montar: cada questão tem agora a própria área de resposta
  (`e2e/curso.spec.ts`, "dois montar seguidos").
- **História e pistas:** a cena da missoshiru não fala do guarda-chuva, o convite de sábado vem uma vez
  só, o Tanaka é sempre 先生 e a Yamada, colega; o título do texto da prova sai quando entrega a
  resposta (`tituloEntrega`), a tradução das opções de uso trata a Yamada igual em todas
  (`comTratamentoDa`), e o completar da a1-01 não é sempre は (`tests/curso-cena-e-pistas.test.ts`).
- **Prova refeita:** a tentativa par troca o texto da leitura pelo da parte da unidade e prefere a
  outra metade das frases no montar e na escuta; isso vai no código da prova (`COM_OUTRA`), e os códigos
  antigos continuam valendo (`tests/curso-prova-refeita.test.ts`). Com `VERSAO_DA_PROVA` = 2, a
  prova aberta de antes volta com o mesmo código e sem as respostas.
- **Resposta fora do HTML:** `data-certa`, `data-resposta` e os outros atributos de gabarito só existem
  no modo de teste (`soNoTeste` em `core/teste.ts`). O e2e usa um build próprio
  (`vite build --mode e2e`, em `dist-e2e/`), e o build publicado não tem gabarito no HTML
  (`tests/resposta-fora-do-html.test.ts`).
- **Simulado:** a gramática usa frases próprias (`gramatica-do-simulado.ts`, uma por ponto, conferidas
  como as das aulas), e no máximo 3 das de completar levam a tradução (`COM_TRADUCAO_NO_SIMULADO`):
  antes 63% das questões de gramática traziam a tradução, agora 35%
  (`tests/curso-simulado-gramatica-nova.test.ts`).
- **Leitura média:** as unidades 10 a 19 do A2 ganharam um texto de 300 a 450 caracteres com 3
  perguntas, contado pelo Rafael, só com o que já foi ensinado (`leituras-medias.ts`, partes na
  versão 19, `tests/curso-leitura-media.test.ts`).
- **Simulações:** o simulador gravava a hora da revisão no começo da rodada, e a tela grava no fim.
  Corrigido, a rodada longa emendava em outra, e o perfil TDAH ficava 8 dias de estudo sem parte nova.
  A pausa com a fila grande (`PAUSA_COM_FILA`) caiu de 10 para 5 minutos, o tempo de uma parte. Com
  a leitura média, o fim do A2 do perfil TDAH foi do dia 1849 para o 1901 (decisão do Rafael: a
  duração não importa), e o pior atraso do perfil de memória 0,88 no calendário 7 ficou em 29 dias.

## Contexto de uso

A auditoria dos 5 pilares (03/12/2026, pilar 2) achou que o curso explicava o registro nas notas,
mas o aluno ouvia um japonês só, de livro. Desde então (`tests/curso-contexto.test.ts`):

- **Atendimento:** quem atende fala como atendente. お持ちですか na prefeitura, na loja e no
  hospital (a2-04, a2-06, a2-11), おまちください e おかきください na recepção, しょうしょうおまちください
  no lugar de しょうしょうまってください, e o primeiro dia na konbini (a2-09) ensina いらっしゃいませ,
  かしこまりました e きょうから おせわになります. Antes do keigo (a2-08), a forma de atendimento entra
  com uma nota que diz o que ela é.
- **Nota da fala:** a `nota` de uma fala (diálogo, escuta, Palavras em uso) diz quem fala, com quem
  ou o registro. A tela mostra: no diálogo e na escuta, junto da tradução; no Palavras em uso, acima
  da frase, antes da resposta.
- **Papéis fixos:** o Tanaka é o professor; o aluno diz 先生 ou たなか先生, nunca たなかさん (e
  たなかくん não existe). A Yamada é colega de classe e vira amiga na a1-16: dali em diante os dois
  falam no casual (a2-01, a2-07, a2-12, a2-13 escuta, a2-15, a2-17), também nas escutas de tarefa
  da a1-17 em diante e em toda resposta imediata de Amigo ou Amiga (segunda rodada da auditoria,
  03/12/2026: oito escutas e várias imediatas ainda tinham です/ます; as de tom educado viraram
  Colega). Mãe e filho, casual. Vizinho,
  colega da konbini e desconhecido da festa são personagens próprios (`VOZ_DE` em
  `conversa-da-unidade.ts` dá a voz deles). Nas frases soltas, família e telefone usam Yamada e
  Suzuki. 〜てる e 好きじゃない aparecem só no casual do A2, com nota.
- **あなた e reações:** diálogo, escuta e frase de uso não chamam ninguém de あなた (a frase de uso
  da a1-01 mostra o sujeito omitido, com nota); あなた fica nos exemplos de gramática. Os diálogos
  reagem ao que ouvem (そうですか, いいですね, なるほど), e convite se aceita com いいですね.
  Atenção: uma frase de uso que muda de lote pode partir uma parte de uso em duas e mudar a
  impressão das partes (`curso-motor`); confira antes de trocar palavras de uma frase.
- **História sem contradição:** o Rafael mora no Japão desde a a1-07 e volta para o Brasil no fim
  do A2; ninguém pergunta se ele já foi ao Japão, e ele já entrou num onsen (a1-15) antes da a1-17.
- **Pedido:** 〜てください é pedido direto, que cabe quando a pessoa já espera fazer aquilo (o
  professor dando instrução, o aluno pedindo na aula que repita); favor de quem não tem obrigação
  soa como ordem (nota da a1-13, e os modelos de tarefa seguem isso).
- **Falas de nativo:** não gostar é 好きじゃありません (きらい é "detesto" e vem com nota); a quem
  parece mal se pergunta どうしたんですか; na despedida, おせわになりました se devolve com こちらこそ;
  recusa é すみません + 〜はちょっと no ar. Frase de uso que soa dura (いやです, それはちがいます,
  しつれいですよ) leva nota de quando se diz.
