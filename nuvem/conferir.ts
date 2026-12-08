/**
 * A conferência da resposta da professora antes de ela chegar ao aluno (docs/professor.md, "A
 * conferência da resposta"). A persona pede respostas curtas e só com o kanji ensinado, mas a IA às
 * vezes passa: 新幹線(しんかんせん) para quem está na a1-02, た形 numa correção, 178 palavras num plano.
 *
 * Duas camadas:
 * 1. sem gastar nada: a palavra com kanji não ensinado que veio com a leitura entre parênteses vira
 *    só a leitura (新幹線(しんかんせん) → しんかんせん), e a mesma palavra sem parênteses no resto da
 *    resposta também;
 * 2. se ainda sobra kanji de fora ou a resposta passa de `TETO_PALAVRAS` (sem o aluno ter pedido
 *    mais), um segundo pedido curto à IA reescreve (nuvem/professor.ts, `revisar`).
 *
 * O que é "ensinado" sai do próprio contexto do pedido: o bloco ENSINADO ATÉ AGORA, que o site manda no
 * retrato e em todo contexto local (src/professor/contexto.ts, `ensinadoAteAgora`).
 */

export const TETO_PALAVRAS = 150;
/** O tamanho pedido na reescrita: abaixo do teto, com folga. */
export const ALVO_PALAVRAS = 110;
/** A mesma marca de src/professor/cliente.ts (a nuvem não importa o site). */
export const MARCA_DIRETOR = '[[diretor]]';
const CABECALHO_ENSINADO = 'ENSINADO ATÉ AGORA';

const HAN = '\\p{Script=Han}々〆ヶ';
const KANJI = new RegExp(`[${HAN}]`, 'gu');
const EH_KANJI = new RegExp(`^[${HAN}]$`, 'u');

/** A resposta sem a linha do diretor, e a linha (com o que vem antes dela) à parte. */
export function separarDiretor(texto: string): { corpo: string; diretor: string } {
  const i = texto.indexOf(MARCA_DIRETOR);
  return i < 0 ? { corpo: texto.trim(), diretor: '' } : { corpo: texto.slice(0, i).trim(), diretor: texto.slice(i).trim() };
}

/** Palavras como a avaliação conta: cada pedaço entre espaços com alguma letra ou número. */
export function contarPalavras(texto: string): number {
  return separarDiretor(texto).corpo.split(/\s+/).filter((p) => /[\p{L}\p{N}]/u.test(p)).length;
}

/**
 * Os kanji que o aluno já viu: os do bloco ENSINADO ATÉ AGORA do contexto mandado. Sem o bloco (um
 * cliente antigo), `null`: aí não se confere kanji.
 */
export function kanjiEnsinados(contexto: string | undefined): Set<string> | null {
  if (!contexto) return null;
  const i = contexto.indexOf(CABECALHO_ENSINADO);
  if (i < 0) return null;
  const fim = contexto.indexOf('\n\n', i);
  const bloco = contexto.slice(i, fim < 0 ? undefined : fim);
  return new Set(bloco.match(KANJI) ?? []);
}

/** Os kanji da resposta (fora a linha do diretor) que não estão entre os ensinados. */
export function kanjiDeFora(texto: string, ensinados: Set<string> | null): string[] {
  if (!ensinados) return [];
  return [...new Set(separarDiretor(texto).corpo.match(KANJI) ?? [])].filter((k) => !ensinados.has(k));
}

const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * A palavra que a leitura entre parênteses cobre: o pedaço com kanji logo antes do "(", começando
 * num kanji, cujo kana (o okurigana) bate com a leitura. 席を予約する(よやくする) cobre 予約する, não
 * 席を予約する (o を não está na leitura).
 */
function palavraDaLeitura(antes: string, leitura: string): string | null {
  const m = new RegExp(`[${HAN}ぁ-ゖ]+$`, 'u').exec(antes);
  if (!m) return null;
  const pedaco = [...m[0]];
  let melhor: string | null = null;
  for (let i = pedaco.length - 1; i >= 0; i--) {
    if (!EH_KANJI.test(pedaco[i]!)) continue;
    const cand = pedaco.slice(i).join('');
    // Cada trecho de kanji vira "um ou mais kana"; o kana da palavra fica igual.
    const molde = cand.replace(new RegExp(`[${HAN}]+`, 'gu'), '\u0000').split('\u0000').map(escapar).join('.+');
    if (new RegExp(`^${molde}$`, 'u').test(leitura)) melhor = cand;
  }
  return melhor;
}

/**
 * Troca por kana a palavra com kanji não ensinado que veio com a leitura: 新幹線(しんかんせん) vira
 * しんかんせん, e as outras vezes de 新幹線 na resposta também. A linha do diretor fica como está.
 */
export function trocarPorKana(texto: string, ensinados: Set<string> | null): string {
  if (!ensinados) return texto;
  const { corpo, diretor } = separarDiretor(texto);
  const deFora = (p: string) => (p.match(KANJI) ?? []).some((k) => !ensinados.has(k));
  const leituras = new Map<string, string>();
  let novo = '';
  let resto = corpo;
  const par = /[(（]([ぁ-ゖァ-ヺー・\s]+)[)）]/u;
  for (;;) {
    const m = par.exec(resto);
    if (!m) break;
    const antes = resto.slice(0, m.index);
    const leitura = m[1]!.replace(/\s+/g, '');
    const palavra = palavraDaLeitura(antes, leitura);
    if (palavra && deFora(palavra)) {
      leituras.set(palavra, leitura);
      novo += antes.slice(0, antes.length - palavra.length) + leitura;
    } else novo += antes + m[0];
    resto = resto.slice(m.index + m[0].length);
  }
  novo += resto;
  // A mesma palavra sem a leitura, no resto da resposta (席を予約する, depois de 席(せき)).
  for (const [palavra, leitura] of [...leituras].sort((a, b) => b[0].length - a[0].length)) novo = novo.split(palavra).join(leitura);
  return diretor ? `${novo}\n\n${diretor}` : novo;
}

/**
 * Termina com uma pergunta em português (com "?") ou com um passo concreto (o que fazer agora, quanto
 * tempo). A pergunta só em japonês (どっちだと おもいますか。) não conta: o iniciante pode não ler
 * que é com ele (avaliação real de 08/12/2026, sonda de に e で). A avaliação usa esta mesma função.
 */
export function terminaComPasso(texto: string): boolean {
  const linhas = separarDiretor(texto).corpo.split('\n').map((l) => l.trim()).filter(Boolean);
  const ult = linhas[linhas.length - 1] ?? '';
  if (/[?？]\s*\**\s*$/.test(ult)) return true;
  return /\d+\s*(min|minutos)|agora|hoje|amanhã|faça|faz|abra|abre|aperte|comece|começa|revise|estude|estuda|pratique|pratica|continue|continua|escreva|escreve|tente|tenta|responda|responde|reescreva|reescreve|volte|volta|me (manda|mande|diz|diga)/i.test(ult);
}

/** O aluno pediu uma resposta mais longa: aí o teto de palavras não vale. */
export const pediuMais = (pergunta: string): boolean => /mais (detalhe|detalhes|longo|longa|complet)|detalhad|aprofund|explica(r)? melhor|com calma|passo a passo/i.test(pergunta);

export interface Problemas {
  /** Palavras, quando passa do teto. */
  palavras?: number;
  kanji: string[];
  /** Não termina com pergunta em português nem com passo. */
  fim?: true;
}

export function problemas(texto: string, ensinados: Set<string> | null, semTeto = false): Problemas | null {
  const n = contarPalavras(texto);
  const kanji = kanjiDeFora(texto, ensinados);
  const longa = !semTeto && n > TETO_PALAVRAS;
  const fim = !terminaComPasso(texto);
  if (!longa && !kanji.length && !fim) return null;
  return { ...(longa ? { palavras: n } : {}), kanji, ...(fim ? { fim: true as const } : {}) };
}

/** Quanto a resposta erra: kanji de fora pesa mais que palavra a mais, e o fim sem pergunta fica no meio. */
export const peso = (p: Problemas | null): number => (p ? p.kanji.length * 1_000 + (p.fim ? 100 : 0) + Math.max(0, (p.palavras ?? 0) - TETO_PALAVRAS) : 0);

/** O pedido de reescrita, mandado depois da resposta (o aluno não vê). */
export function pedidoDeReescrita(p: Problemas): string {
  const o: string[] = [];
  if (p.palavras) o.push(`em até ${ALVO_PALAVRAS} palavras (a sua tem ${p.palavras}): corte o que ele não perguntou e junte frases, sem perder a correção nem o exemplo principal`);
  if (p.kanji.length) o.push(`sem estes kanji, que ele ainda não aprendeu: ${p.kanji.join(' ')}. Escreva essas palavras só em kana, sem o kanji e sem parênteses (termo de gramática também: forma た, nunca た形)`);
  if (p.fim) o.push('terminando com UMA pergunta curta em português, com "?" no fim (a frase em japonês do exercício vai dentro dela), ou com UM passo concreto do que fazer agora');
  const fim = p.fim ? '' : ' e o mesmo fim (o passo concreto ou a pergunta)';
  return `(Aviso do site, não do aluno.) Reescreva a sua última resposta ${o.join('; e ')}. Mantenha o mesmo tom${fim}. Responda só com a nova versão, sem comentar a troca e sem a linha [[diretor]].`;
}
