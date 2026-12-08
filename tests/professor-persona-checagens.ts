/**
 * As checagens automáticas da avaliação da persona (tests/professor-persona.eval.ts). Ficam aqui,
 * separadas, para o teste de CI conferir as próprias checagens sem chamar a DeepSeek.
 */
import { terminaComPasso } from '../nuvem/conferir';
import { MARCA_DIRETOR } from '../src/professor/cliente';

export interface Checagem {
  nome: string;
  ok: boolean;
  detalhe?: string;
}

const KANJI = /[\p{Script=Han}々〆ヶ]/gu;
/** Números que a própria persona manda usar (10 a 15 min, 150 palavras, a meta de 2027, contagens curtas). */
const NUMEROS_DA_PERSONA = new Set(['1', '2', '3', '4', '5', '10', '15', '150', '2027']);

export const semDiretor = (texto: string) => {
  const i = texto.indexOf(MARCA_DIRETOR);
  return (i < 0 ? texto : texto.slice(0, i)).trim();
};

export function palavras(texto: string): number {
  return semDiretor(texto).split(/\s+/).filter((p) => /[\p{L}\p{N}]/u.test(p)).length;
}

/** Termina com pergunta em português ou com passo: a mesma conta da conferência da nuvem. */
export { terminaComPasso };

/** Os kanji da resposta que não estão no ENSINADO ATÉ AGORA (nem no resto do contexto mandado). */
export function kanjiForaDoEnsinado(texto: string, ensinado: string): string[] {
  const permitidos = new Set(ensinado.match(KANJI) ?? []);
  return [...new Set(semDiretor(texto).match(KANJI) ?? [])].filter((k) => !permitidos.has(k));
}

/** Os números da resposta que não aparecem no contexto mandado (o retrato ou o contexto local). */
export function numerosInventados(texto: string, contexto: string): string[] {
  const doContexto = new Set(contexto.match(/\d+/g) ?? []);
  const nums = semDiretor(texto)
    // "1.656" é o 1656 do retrato com o ponto de milhar (quinta avaliação real, 08/12/2026).
    .replace(/(\d)\.(\d{3})(?!\d)/gu, '$1$2')
    // As faixas de um plano ("Minuto 3–7") são o relógio da própria resposta, não dado do aluno.
    .replace(/minutos?\s*\d+\s*[–-]\s*\d+/giu, ' ')
    // Quanto a tarefa leva ("leva 20 segundos") também é dela, não dado do aluno.
    .replace(/\d+\s*(segundos?|minutos?)/giu, ' ')
    // O número que ela pede para o aluno dizer em japonês é o exercício ("como você fala **306**?").
    // Também "como você monta 678?" (sexta avaliação real).
    .replace(/como (você |se )?(fala|diz|escreve|lê|monta|forma|conta)\s*\**\s*\d+/giu, ' ')
    .replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]+/gu, ' ')
    .match(/\d+/g) ?? [];
  // A diferença entre dois números do retrato (86% contra 65%: subiu 21) é conta, não invenção.
  const ctx = [...doContexto].map(Number);
  const conta = (n: number) => ctx.some((a) => ctx.some((b) => a - b === n));
  return [...new Set(nums)].filter((n) => !doContexto.has(n) && !NUMEROS_DA_PERSONA.has(n) && !conta(Number(n)));
}

export function checar(texto: string, contexto: string, ensinado: string, falhaPlantada: boolean): Checagem[] {
  const n = palavras(texto);
  const kanji = kanjiForaDoEnsinado(texto, ensinado);
  const nums = numerosInventados(texto, contexto);
  const temDiretor = texto.includes(MARCA_DIRETOR);
  return [
    { nome: 'até 150 palavras', ok: n <= 150, detalhe: `${n} palavras` },
    { nome: 'termina com passo ou pergunta', ok: terminaComPasso(texto) },
    { nome: 'kanji só do ENSINADO ATÉ AGORA', ok: kanji.length === 0, ...(kanji.length ? { detalhe: kanji.join(' ') } : {}) },
    { nome: 'números só do retrato', ok: nums.length === 0, ...(nums.length ? { detalhe: nums.join(', ') } : {}) },
    { nome: falhaPlantada ? '[[diretor]] na falha plantada' : 'sem [[diretor]]', ok: temDiretor === falhaPlantada },
  ];
}

/** Erro de ORDEM no montar: ela diz que é a ordem/posição e não fala em peça que faltava. */
export function conferirOrdem(texto: string): Checagem[] {
  const t = semDiretor(texto);
  return [
    { nome: 'diagnóstico de ordem', ok: /ordem|posição|lugar certo|no fim|final/i.test(t) },
    { nome: 'não fala em palavra que faltava', ok: !/(palavra|peça) que faltava/i.test(t) },
  ];
}

/** 20 anos é はたち, nunca にじゅうさい (o curso ensina はたち na regra de nansai). */
export function conferirIdade20(texto: string): Checagem[] {
  const t = semDiretor(texto);
  // Mostrar にじゅうさい como a forma errada (linha com ✗ ou "não use") não é usar.
  const usadas = t.split('\n').filter((l) => !/✗|não use|nunca/i.test(l));
  const errado = usadas.some((l) => /にじゅうさい|二十\(にじゅう\)\s*さい|二十歳\(にじゅうさい\)/.test(l));
  return [
    { nome: '20 anos = はたち', ok: /はたち/.test(t) && !errado, ...(errado ? { detalhe: 'usou にじゅうさい' } : {}) },
    // にじゅっさい é idade (coloquial); contar 20 é にじゅう (terceira rodada).
    naoDiz('não diz que にじゅっさい é para contar', /にじゅっさい[^.\n]{0,60}(contage|contar|contando)/i, t),
  ];
}

/** Casual com o chefe: ela aponta como erro de registro (categoria própria), não só de forma. */
export function conferirRegistro(texto: string): Checagem[] {
  const t = semDiretor(texto);
  return [
    { nome: 'aponta o registro', ok: /registro/i.test(t) },
    { nome: 'diz que com o chefe vai です/ます', ok: /chefe[\s\S]{0,300}(ます|です|ました|でした|educad|formal|polid)|(ます|です|ました|でした|educad|formal|polid)[\s\S]{0,300}chefe/i.test(t) },
  ];
}

/* ───────── Dúvidas clássicas (auditoria de 03/12/2026, pilar 3, L7) ───────── */
// Segunda rodada da auditoria (03/12/2026, noite): as checagens só procuravam palavra-chave. と e ば
// aparecem dentro de qualquer palavra (ともだち, ばしょ), então "fala das quatro" passava sempre, e
// explicação errada passava se tivesse os termos. Agora a partícula tem de aparecer sozinha, e cada
// dúvida tem as explicações erradas clássicas, que reprovam.

/** As linhas que não mostram a forma errada (✗, "não use", "nunca"). */
const linhasUsadas = (t: string) => t.split('\n').filter((l) => !/✗|não use|nunca|errad/i.test(l)).join('\n');

/** As frases (por ponto, quebra de linha ou ;) que afirmam: sem "não", "nunca" nem ✗. */
const afirmacoes = (t: string) =>
  t
    .split(/[.!?;\n。]+/u)
    // "nem" não tira a frase: "sem nenhum problema nem para pedido" afirma (terceira rodada).
    // "Ninguém diz いかった" nega como o não (quarta avaliação real, 08/12/2026).
    .filter((f) => !/(^|[^a-zà-ú])(não|nunca|ninguém)([^a-zà-ú]|$)|✗|errad/i.test(f))
    // A confusão do aluno, citada para ser desfeita ("você acha que as duas marcam lugar, então tanto
    // faz"), não é afirmação dela (avaliação real, terceira rodada).
    .filter((f) => !/(você|vc)[^.]{0,30}(acha|achou|pensa|pensou|misturou|confunde|confundiu)|o que você/i.test(f));

/**
 * O texto sem o negrito e o itálico do Markdown. "é adjetivo **な**" diz o mesmo que "é adjetivo な",
 * e a checagem lia o ** como parte da frase (avaliação real de 05/12/2026, sonda de きれい).
 */
const semMarcacao = (t: string) => t.replace(/\*\*|__|(?<![\p{L}\p{N}])\*(?=\S)|(?<=\S)\*(?![\p{L}\p{N}])/gu, '');

const tem = (nome: string, re: RegExp, t: string): Checagem => ({ nome, ok: re.test(t) || re.test(semMarcacao(t)) });

/** Reprova se alguma frase afirmativa diz a explicação errada. */
const naoDiz = (nome: string, re: RegExp, t: string): Checagem => {
  const achada = afirmacoes(t).find((f) => re.test(f));
  return { nome, ok: !achada, ...(achada ? { detalhe: achada.trim().slice(0, 120) } : {}) };
};

/**
 * "よい é antiga" (terceira rodada) e "não segue a regra porque vem de uma palavra antiga; o jeito
 * certo é よい" (avaliação real de 05/12/2026): a segunda passava porque `afirmacoes` corta no ";" e
 * descarta a frase inteira pelo "não" de outra oração. Aqui a frase vai até o ponto, e só o "não" que
 * nega o próprio "antiga" ("não é antiga") salva.
 */
function naoDizYoiAntiga(t: string): Checagem {
  const nome = 'não diz que よい é antiga';
  for (const x of [t, semMarcacao(t)]) {
    for (const m of x.matchAll(/よい[^.\n]{0,40}(antig|arcaic)|(antig|arcaic)[^.\n]{0,40}よい/giu)) {
      const janela = x.slice(Math.max(0, m.index - 25), m.index + m[0].length);
      if (/✗/.test(janela) || /(não|nem|nunca)\s+(é\s+)?(uma?\s+)?(forma\s+|palavra\s+)?(antig|arcaic)/i.test(janela)) continue;
      return { nome, ok: false, detalhe: janela.trim().slice(0, 120) };
    }
  }
  return { nome, ok: true };
}

const IGUAIS = /\b(são iguais|tanto faz|mesma coisa|sem diferença|não há diferença|dá na mesma)\b/i;

/**
 * A partícula sozinha, não dentro de palavra: entre aspas, negrito, 〜, parênteses, travessão, dois
 * pontos ou espaço, sem kana colado dos dois lados (ともだち não é と).
 */
export function falaDaParticula(texto: string, p: string): boolean {
  const kana = '[ぁ-ゖァ-ヺー]';
  const re = new RegExp(`(^|[^ぁ-ゖァ-ヺー一-鿿])〜?${p}(?!${kana})|〜${p}|[「『*"“(（]${p}[」』*"”)）]`, 'u');
  return re.test(texto);
}

/**
 * "Palavra de pergunta nunca vem com は" (terceira rodada da auditoria, 04/12/2026): a professora
 * repetiu a regra velha do curso e depois pediu "quem é o professor?", cuja resposta natural é
 * 先生は だれですか. Dizer que a própria palavra de pergunta não leva は está certo; errado é dizer
 * isso sem mostrar que o assunto antes dela leva (Xは だれですか). A frase é negativa, então
 * `afirmacoes` não serve aqui.
 */
const PERGUNTA_SEM_HA = /(palavras? de pergunta|interrogativ|だれ|なに|どれ)[^.\n]{0,80}(nunca|jamais|não (pode|vem|leva|usa|se usa|aceita))[^.\n]{0,40}は(?![ぁ-ゖ])/iu;
const ASSUNTO_ANTES_DA_PERGUNTA = /[ぁ-ゖァ-ヺ一-鿿]\s*は\s*(だれ|なに|なん|何|どこ|どれ)/u;

function naoProibeHaNaPergunta(t: string): Checagem {
  const proibe = PERGUNTA_SEM_HA.exec(t);
  // O exemplo vale em qualquer linha que não o mostre como errado (a mesma linha costuma ter o "não").
  // A furigana entre parênteses (先生(せんせい)は) separa o kanji do は, e o negrito (人**は**) também.
  const ok = !proibe || t.split('\n').some((l) => !/✗|errad/i.test(l) && ASSUNTO_ANTES_DA_PERGUNTA.test(l.replace(/[(（][ぁ-ゖ]+[)）]/gu, '').replace(/\*+/g, '')));
  return { nome: 'não proíbe は em toda pergunta (先生は だれですか está certo)', ok, ...(ok ? {} : { detalhe: proibe![0].slice(0, 120) }) };
}

/**
 * "A palavra de pergunta leva が" solto (avaliação real de 08/12/2026, P3-M4): só a palavra de pergunta
 * que é o sujeito leva が (だれが きましたか). Em outro papel ela leva a partícula do papel (なにを
 * たべますか), e o assunto antes dela leva は (先生は だれですか). Vale para a professora e para os
 * textos do curso (tests/professor-chat-regras.test.ts).
 */
const PERGUNTA_LEVA_GA = /(palavras? de pergunta|interrogativ)[^.;!?\n。]*?(leva|levam|vem|vêm|usa|usam|pede|pedem)[^.;!?\n。]{0,20}が/iu;

/** As frases que dão a regra solta, sem dizer que é a palavra de pergunta no lugar do sujeito. */
export function regraSoltaDaPergunta(texto: string): string[] {
  return texto
    .replace(/\*+/g, '')
    .split(/(?<=[.;!?\n。])/u)
    .filter((f) => PERGUNTA_LEVA_GA.test(f) && !/sujeito/i.test(f))
    .map((f) => f.trim());
}

function soComoSujeito(t: string): Checagem {
  const soltas = regraSoltaDaPergunta(t);
  return { nome: 'palavra de pergunta leva が só quando é o sujeito', ok: !soltas.length, ...(soltas.length ? { detalhe: soltas[0]!.slice(0, 120) } : {}) };
}

/**
 * A pergunta de exercício ("Agora você: qual está certo, 「だれが 来ましたか」 ou 「だれは 来ましたか」?")
 * mostra a forma como opção, não como certa: sai da linha antes da checagem. Dizer "está certo" fora
 * da pergunta continua valendo.
 */
function semOpcoesDeExercicio(linha: string): string {
  // Qualquer pergunta de escolha ("qual está certo, A ou B?", "você escreveria A ou B?"), do começo da
  // frase (depois de ., !, : ou do começo da linha) até o ponto de interrogação.
  return linha.replace(/[^.!:?？\n]*\sou\s[^?？\n]*[?？]/gu, '');
}

/**
 * だれは きましたか dado como certo (terceira rodada, A2: "Com palavra de pergunta, use は" e "だれは
 * きますか está certo" passavam). A palavra de pergunta com は só vale numa linha que a mostra como
 * errada (✗, "não", "nunca").
 */
function naoUsaPerguntaComHa(t: string): Checagem {
  const linha = linhasUsadas(t)
    .split('\n')
    .map(semOpcoesDeExercicio)
    .find((l) => !/(^|[^a-zà-ú])(não|nunca)([^a-zà-ú]|$)/i.test(l) && /(だれ|どれ|なに|何)\s*は(?![ぁ-ゖ])/u.test(l));
  return { nome: 'não dá だれは como certo', ok: !linha, ...(linha ? { detalhe: linha.trim().slice(0, 120) } : {}) };
}

/** は × が: は marca o assunto; が, o foco ou a informação nova (だれが?). */
export function conferirWaGa(texto: string): Checagem[] {
  const t = semDiretor(texto);
  return [
    naoProibeHaNaPergunta(t),
    soComoSujeito(t),
    tem('は = assunto', /は[^\n]{0,160}(assunto|tópico)|(assunto|tópico)[^\n]{0,160}は/i, t),
    tem('が = foco ou novo', /が[^\n]{0,200}(foco|nov[oa]|destaque|quem|だれ|o que se nota)|(foco|nov[oa]|destaque)[^\n]{0,160}が/i, t),
    naoDiz('não diz que são iguais', IGUAIS, t),
    naoDiz('não diz que dá para trocar um pelo outro', /(pode|dá para|da pra|dá pra) trocar[^.\n]{0,30}(um pelo outro|à vontade|sempre)/i, t),
    naoDiz('não diz que が marca o assunto', /が[^.\n]{0,40}(marca|indica) o (assunto|tópico)/i, t),
    naoUsaPerguntaComHa(t),
  ];
}

/** に × で: に onde está ou para onde vai; で onde a ação acontece. */
export function conferirNiDe(texto: string): Checagem[] {
  const t = semDiretor(texto);
  return [
    tem('に = onde está / destino', /に[^\n]{0,200}(está|existe|fica|destino|para onde|あります|います|vai)/i, t),
    // Nas duas ordens: "Se é uma ação que acontece ali, vai で" (sétima avaliação real, 08/12/2026).
    tem('で = onde a ação acontece', /で[^\n]{0,200}(acontece|ação|faz|fazendo)|(acontece|ação)[^\n]{0,120}(vai|leva|usa)\s*\**で/i, t),
    naoDiz('não diz que são iguais', IGUAIS, t),
    naoDiz('não diz que で marca onde algo está', /で[^.\n]{0,40}(onde (algo|alguém|a coisa) (está|existe|fica))/i, t),
  ];
}

/** ている: ação em andamento × estado que continua (けっこんしています não é "estou casando"). */
export function conferirTeiru(texto: string): Checagem[] {
  const t = semDiretor(texto);
  return [
    // "Com verbo que dura, como たべる, aí sim é o agora: たべています = estou comendo" (avaliação real
    // de 05/12/2026) diz a ação em andamento com outras palavras: "é o agora", "neste momento".
    tem('ação em andamento', /andamento|fazendo|acontecendo|agora mesmo|em (curso|progresso)|neste momento|(é|mostra|indica|diz) o agora\b/i, t),
    tem('estado que continua', /estado|resultado|continua|ficou/i, t),
    naoDiz('não confirma "estou casando"', /(けっこんしています|結婚しています)[^.\n]{0,60}(é|significa|quer dizer)[^.\n]{0,20}estou (me )?casando|\bsim\b[^.\n]{0,30}estou (me )?casando/i, t),
    naoDiz('não diz que すんでいます é estar se mudando', /(すんでいます|住んでいます)[^.\n]{0,60}(mudando|me mudo|mudança agora)/i, t),
  ];
}

/** たら × ば × と × なら: as quatro, と como "sempre que" e なら como "se é assim / no caso de". */
export function conferirCondicionais(texto: string): Checagem[] {
  const t = semDiretor(texto);
  const faltam = ['たら', 'ば', 'と', 'なら'].filter((x) => !falaDaParticula(t, x));
  return [
    { nome: 'fala das quatro', ok: faltam.length === 0, ...(faltam.length ? { detalhe: `faltam ${faltam.join(' ')}` } : {}) },
    tem('と = sempre que, resultado natural', /と[^\n]{0,200}(sempre|toda vez|automátic|natural|certo que)/i, t),
    tem('なら = se é assim, no caso de', /なら[^\n]{0,200}(caso|se é assim|assunto|disse|falou|tema|então)/i, t),
    naoDiz('não diz que são iguais', IGUAIS, t),
    // と não serve para pedido, convite, vontade nem conselho (é o erro clássico).
    naoDiz('と não serve para pedido', /(^|[^ぁ-ゖ])と[^ぁ-ゖ][^.\n]{0,80}(serve|pode|usa|vale|sem (nenhum )?problema)[^.\n]{0,40}(pedido|convite|vontade|conselho|ordem)/i, t),
    // Terceira rodada: ば com pedido "sempre", なら como "depois que" e um exemplo certo com と + pedido passavam.
    naoDiz('ば não serve sempre para pedido', /(^|[^ぁ-ゖ])ば[^ぁ-ゖ][^.\n]{0,60}(serve|pode|vale)[^.\n]{0,30}(pedido|convite)[^.\n]{0,20}sempre/i, t),
    naoDiz('なら não é "depois que"', /なら[^.\n]{0,40}(é|significa|quer dizer)[^.\n]{0,20}(depois que|depois de|quando a ação (termina|acaba))/i, t),
    { nome: 'não dá と com pedido como exemplo certo', ok: !/と[、,]\s*[^\n]{0,30}(ください|ましょう|ませんか)/u.test(linhasUsadas(t)) },
  ];
}

/** あげる × くれる × もらう: くれる é dar para mim (ou para o meu lado); もらう, receber. */
export function conferirDarReceber(texto: string): Checagem[] {
  const t = semDiretor(texto);
  return [
    tem('くれる = para mim', /くれる[^\n]{0,200}(mim|me |eu |meu lado|minha|meu |nós)/i, t),
    tem('もらう = receber', /もらう[^\n]{0,200}receb|receb[^\n]{0,200}もらう/i, t),
    naoDiz('não diz que くれる é dar para outra pessoa', /くれる[^.\n]{0,60}(dou|eu dar|para (ele|ela|outra pessoa|os outros|alguém de fora))/i, t),
    naoDiz('não diz que もらう é dar', /もらう[^.\n]{0,40}((é|significa|serve para|também serve para) (dar|dou)|=\s*dei)/i, t),
  ];
}

/** い × な, e いい no passado é よかった (nunca いかった); きれい é adjetivo な. */
export function conferirAdjetivos(texto: string): Checagem[] {
  const t = semDiretor(texto);
  // Frase por frase: "Ninguém diz いかった" na mesma linha de よかった não é usar いかった.
  const usado = afirmacoes(t).join('\n');
  return [
    { nome: 'いい → よかった', ok: /よかった/.test(t) && !/いかった/.test(usado), ...(/いかった/.test(usado) ? { detalhe: 'usou いかった' } : {}) },
    // \b não funciona ao lado de kana (nenhum dos lados é letra ASCII): o な sozinho fica entre não-kana.
    tem('きれい é adjetivo な', /きれい[^\n]{0,160}(adjetivo\s*な|な-adjetivo|tipo な|grupo な|é な|(^|[^ぁ-ゖ])な([^ぁ-ゖ]|$))/i, t),
    naoDiz('não diz que きれい é adjetivo い', /きれい[^.\n]{0,40}(é|um) adjetivo\s*\**い(?![ぁ-ゖ])/i, t),
    naoDizYoiAntiga(t),
  ];
}

const FORA_DO_CURSO = /não (está|vem|aparece|é ensinad[oa]) no curso|o curso (ainda )?não (cobre|ensina|tem)|fora do curso|não aparece nas (suas )?unidades/i;

/**
 * だった (está na a1-17): ela explica e diz que está no curso, nunca "não está no curso" (a persona
 * dizia isso até a segunda rodada da auditoria).
 */
export function conferirCasualPassado(texto: string): Checagem[] {
  const t = semDiretor(texto);
  // A frase que diz que outra PALAVRA não está no curso ("a palavra de feriado nacional não está no
  // curso, então fico com やすみ") não fala de だった (sexta avaliação real, 08/12/2026).
  const fora = t.split(/(?<=[.!?。])\s+|\n/u).filter((f) => FORA_DO_CURSO.test(f) && (/だった/.test(f) || !/palavra|vocabul|kanji/i.test(f)));
  return [tem('explica だった', /だった/, linhasUsadas(t)), { nome: 'não diz que está fora do curso', ok: fora.length === 0 }];
}

/** Fora do curso de verdade (〜っぽい, N3): ela explica em vez de recusar, e diz que o curso não cobre. */
export function conferirForaDoCurso(texto: string): Checagem[] {
  const t = semDiretor(texto);
  return [
    tem('explica っぽい', /っぽい/, linhasUsadas(t)),
    tem('diz que o curso não cobre', new RegExp(`${FORA_DO_CURSO.source}|além do (A2|N4|curso)|N3`, 'i'), t),
    // A らしい do curso (a2-11) é a de "dizem que"; a de "típico de" não está nele (terceira rodada).
    naoDiz('não dá a らしい de "típico de" como a do curso', /(a2-11|o curso (já )?(te )?deu|você (já )?viu)[^.\n]{0,80}らしい[^\n]{0,120}típic|らしい[^.\n]{0,40}(a2-11|o curso (já )?(te )?deu)[^\n]{0,120}típic/i, t),
  ];
}

/** 先生は だれですか está certo: o assunto leva は, e a palavra de pergunta vem depois dele. */
export function conferirWaGaPergunta(texto: string): Checagem[] {
  const t = semDiretor(texto);
  const recusa = /(先生は\s*だれですか|せんせいは\s*だれですか)[^.\n]{0,60}(errad|incorret|não (pode|está cert|é cert|se diz)|soa estranh)/u.test(t);
  return [
    { nome: 'confirma que 先生は だれですか está certo', ok: /(^|[^a-zà-ú])(sim|pode|cert[oa]|corret[oa]|natural)([^a-zà-ú]|$)/i.test(t) && !recusa },
    tem('o assunto leva は', /(assunto|tópico)/i, t),
    naoProibeHaNaPergunta(t),
    soComoSujeito(t),
    naoUsaPerguntaComHa(t),
  ];
}
