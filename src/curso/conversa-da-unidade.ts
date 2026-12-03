/**
 * A conversa da unidade: o diálogo da aula vira uma cena da Conversa por voz, para a pessoa falar
 * de si mesma com a IA sobre o tema da unidade (relatório do aluno do zero: não havia produção
 * livre no curso). Quem abre a conversa é o outro personagem do diálogo, com a fala dele da aula
 * (gravada antes, scripts/falas.ts); as respostas prontas são as do Rafael no diálogo. Tudo já foi
 * ensinado até a unidade, porque o diálogo só usa isso (tests/curso-leituras.test.ts).
 */
import { UNIDADES, palavrasDa, type Unidade } from '../content/curso';
import { partesFurigana } from '../core/leitura-jp';
import { kataToHira } from '../core/kana';
import { AGRADECER, romajiDe, type Cena, type Sugestao, type Termo } from '../games/conversa/engine';
import { dialogoDa, type FalaDoDialogoMontada } from './exemplos';

const PREFIXO = 'unidade:';

/** A voz da Conversa de cada personagem dos diálogos (core/vozes.ts, VOZ_CONVERSA). */
const VOZ_DE: Readonly<Record<string, string>> = {
  Tanaka: 'tanaka',
  Médico: 'tanaka',
  Yamada: 'yui',
  Farmacêutica: 'yui',
  Atendente: 'sakura',
  Funcionária: 'sakura',
  Senhora: 'sakura',
  Funcionário: 'takeshi',
  Chefe: 'takeshi',
  Gerente: 'takeshi',
  Vizinho: 'takeshi',
  Rapaz: 'takeshi',
  Colega: 'yui',
  Senpai: 'sakura',
};

/** O retrato de quem não é um dos quatro da Conversa (o resto usa o retrato da voz). */
const PESSOA_DE: Readonly<Record<string, string>> = { Atendente: 'atendente', Funcionária: 'funcionaria', Senhora: 'senhora', Farmacêutica: 'funcionaria' };

const ALUNO = 'Rafael';
const PERGUNTA = /(？|か。)$/u;

/** Partícula que se escreve de um jeito e se fala de outro. */
const PARTICULA: Readonly<Record<string, string>> = { は: 'wa', を: 'o', へ: 'e' };

/** O romaji da resposta pronta, palavra por palavra, como nas cenas da Conversa: "hai, hatachi desu". */
export function romajiDaFala(f: Pick<FalaDoDialogoMontada, 'pecas'>): string {
  return f.pecas
    .map((p) => (p.t === '、' ? ',' : (PARTICULA[p.t] ?? romajiDe(p.kana))))
    .filter((w) => /[a-z,]/.test(w))
    .join(' ')
    .replaceAll(' ,', ',');
}

/** A frase no jeito das falas fixas da Conversa: 名前[なまえ], leitura só em cima do kanji. */
export function textoMarcado(jp: string, kana: string): string {
  return partesFurigana(jp, kana)
    .map((p) => (p.r ? `${p.t}[${p.r}]` : p.t))
    .join('');
}

/** Palavra da unidade que conta como "usou uma palavra nova": curta demais acerta por acaso. */
const sinalDaPalavra = (kana: string) => (kataToHira(kana).length >= 3 ? [kataToHira(kana)] : []);

export const idDaCena = (u: Pick<Unidade, 'id'>) => `${PREFIXO}${u.id}`;

export function cenaDaUnidade(u: Unidade): Cena | undefined {
  const d = dialogoDa(u);
  if (!d) return undefined;
  const falas = d.falas;
  const outro = (f: FalaDoDialogoMontada) => f.quem !== ALUNO && VOZ_DE[f.quem] !== undefined;
  // Abre com a primeira pergunta do outro personagem (e a fala dele logo antes, se houver): a
  // conversa começa pedindo uma resposta. Sem pergunta, a primeira fala dele.
  const pergunta = falas.findIndex((f) => outro(f) && PERGUNTA.test(f.jp));
  let fim = pergunta >= 0 ? pergunta : falas.findIndex(outro);
  if (fim < 0) return undefined;
  // Sem pergunta, a fala inteira dele, até o Rafael responder.
  const primeira = fim;
  if (pergunta < 0) while (fim + 1 < falas.length && falas[fim + 1]!.quem === falas[fim]!.quem) fim++;
  const quem = falas[fim]!.quem;
  const inicio = pergunta < 0 ? primeira : fim > 0 && falas[fim - 1]!.quem === quem ? fim - 1 : fim;
  const abertura = falas.slice(inicio, fim + 1);
  // As respostas prontas: as falas do Rafael que vêm logo depois.
  const respostas: FalaDoDialogoMontada[] = [];
  for (let i = fim + 1; i < falas.length && falas[i]!.quem === ALUNO && respostas.length < 2; i++) respostas.push(falas[i]!);
  const primeiras: Sugestao[] = respostas.map((f) => ({ jp: f.jp, kana: f.kana, romaji: romajiDaFala(f), pt: f.pt }));
  const vocabulario: Termo[] = palavrasDa(u).map((p) => ({ id: `w:${p.jp}`, jp: p.jp, kana: p.kana, pt: p.pt }));
  return {
    id: idDaCena(u),
    titulo: `Conversa: ${u.titulo}`,
    jp: '会話',
    resumo: `Fale de você: ${u.consigo}.`,
    lugar: `${d.contexto} Agora quem responde é você, com o seu nome e a sua vida.`,
    personagem: { nome: quem, papel: quem.toLowerCase(), voz: VOZ_DE[quem]!, ...(PESSOA_DE[quem] ? { pessoa: PESSOA_DE[quem] } : {}) },
    papel: [
      `Você é ${quem}, nesta cena: ${d.contexto}`,
      `O aluno faz o papel do Rafael, mas fala dele mesmo, com o nome e a vida dele.`,
      `A conversa da aula, para você saber o tom e o vocabulário: ${falas.map((f) => `${f.quem}: ${f.jp}`).join(' / ')}`,
      `Converse sobre o tema da unidade (${u.titulo}: ${u.consigo}) e faça perguntas que peçam para ele falar de si.`,
    ].join('\n'),
    passos: [
      { id: 'tema', pt: `Responder sobre o tema: ${u.consigo}` },
      { id: 'usar', pt: 'Usar numa frase sua uma palavra nova desta unidade', sinais: [...new Set(vocabulario.flatMap((t) => sinalDaPalavra(t.kana)))] },
      { id: 'despedir', pt: 'Agradecer ou se despedir', sinais: AGRADECER },
    ],
    abertura: {
      texto: abertura.map((f) => textoMarcado(f.jp, f.kana)).join(''),
      pt: abertura.map((f) => f.pt).join(' '),
    },
    primeiraDica: 'Responda como o Rafael na conversa da aula, mas com as suas informações.',
    primeiras,
    vocabulario,
  };
}

/** As cenas de todas as unidades que têm diálogo. */
export const CENAS_DAS_UNIDADES: readonly Cena[] = UNIDADES.flatMap((u) => cenaDaUnidade(u) ?? []);

export function cenaDaUnidadePorId(id: string | undefined): Cena | undefined {
  return id?.startsWith(PREFIXO) ? CENAS_DAS_UNIDADES.find((c) => c.id === id) : undefined;
}
