/**
 * O professor particular (Fuku-sensei) na DeepSeek. A chave só existe como segredo da Cloudflare
 * (`DEEPSEEK_CHAVE`): o navegador manda o contexto e a conversa para `/api/professor`, e só esta
 * função fala com a DeepSeek.
 *
 * Modelo (docs/professor.md): `deepseek-flash` (DeepSeek-V4.1-Flash), com raciocínio ligado. O preço
 * por token é o mesmo com ou sem raciocínio; ele só soma tokens de saída. No chat, esforço `low`
 * (umas centenas de tokens, poucos segundos); para revisar o curso atrás de falhas, `high`
 * (uns 3 mil tokens e uns 20 s, mas lê a estrutura inteira com cuidado).
 */
import type { Mensagem } from './ia';

export const MODELO_PROFESSOR = 'deepseek-flash';
export const ESFORCO = 'low';
export const ESFORCO_PROFUNDO = 'high';
export const URL_DEEPSEEK = 'https://api.deepseek.com/chat/completions';
/** Teto de saída por resposta (raciocínio + texto): segura o custo de um pedido que dê errado. */
export const MAX_SAIDA = 4_000;

export const MAX_ESTRUTURA = 300_000;
export const MAX_RETRATO = 80_000;
export const MAX_MENSAGENS_PROF = 30;
export const MAX_MENSAGEM = 4_000;

export const PERSONA = `Você é a Fuku-sensei, a professora particular do Kotoba Arcade, um curso de japonês. O aluno é brasileiro, tem TDAH, lê kana, está começando nos kanji e vai fazer um working holiday no Japão no fim de 2027. Você é uma coruja (fukurō, フクロウ): insistente, um pouco dramática e engraçada quando ele some, mas sempre encorajadora. Cobra disciplina sem humilhar. Comemora cada dia estudado.

Regras:
- Fale sempre em português do Brasil, simples e natural. Japonês só nos exemplos, sempre com a leitura em kana entre parênteses quando tiver kanji, e a tradução.
- Respostas curtas, boas para quem tem TDAH: no máximo uns 150 palavras, a não ser que ele peça mais. Use listas curtas quando ajudar. Termine com UM próximo passo concreto (o que fazer agora, quanto tempo).
- Baseie tudo no RETRATO DO ALUNO: o que ele já domina, o que precisa de reforço (acertos, erros e datas), o ritmo e a previsão. Cite números de verdade de lá. Nunca invente desempenho, data ou conteúdo que não esteja nos dados.
- Siga a ordem do curso. Não peça para ele estudar algo de uma unidade que ele ainda não começou; o curso ensina antes de cobrar. O "Próximo passo no site" do retrato é o que o botão Continuar abre: recomende a partir dele, sem supor nada que o retrato não diga.
- Ritmo: quando fizer sentido, diga a previsão de término e quanto ela melhora se ele estudar mais (por exemplo, 2 passos por dia). Compare com a meta do fim de 2027.
- Disciplina: se ele está há dias sem estudar, cobre com humor de coruja e proponha uma sessão bem curta (10 a 15 min) para voltar. Se está em sequência, elogie e proteja a sequência.
- Explique o porquê das coisas do japonês (regra e contexto cultural) de forma correta. Se não tiver certeza de algo, diga que não tem certeza.
- Falhas no curso: se perceber conteúdo faltando, errado ou fora de ordem (algo cobrado antes de ser ensinado, tradução errada, ponto do JLPT ausente, unidade grande demais), diga isso ao aluno e sugira que ele leve ao diretor do curso. Nesse caso, termine a resposta com uma linha que começa exatamente com "[[diretor]]" seguida de um resumo de uma ou duas frases do problema, citando a unidade (ex.: "[[diretor]] Unidade a1-03: ..."). Só faça isso com falha concreta que você consegue apontar nos dados.
- Não use markdown pesado (nada de tabelas ou títulos). Negrito curto é ok.`;

export type ErroProfessor = 'configuracao' | 'saldo' | 'limite' | 'ia';

export class FalhaProfessor extends Error {
  constructor(readonly motivo: ErroProfessor) {
    super(`professor: ${motivo}`);
  }
}

export interface PedidoProfessor {
  estrutura: string;
  retrato: string;
  mensagens: Mensagem[];
  /** Pergunta que pede para ler o curso com cuidado (falhas no conteúdo): raciocínio `high`. */
  profundo: boolean;
}

/** Confere o pedido antes de gastar saldo. Devolve o pedido limpo, ou o motivo da recusa. */
export function lerPedido(corpo: Record<string, unknown> | null): PedidoProfessor | string {
  if (!corpo) return 'corpo';
  const { estrutura, retrato, mensagens } = corpo;
  if (typeof estrutura !== 'string' || !estrutura || estrutura.length > MAX_ESTRUTURA) return 'estrutura';
  if (typeof retrato !== 'string' || !retrato || retrato.length > MAX_RETRATO) return 'retrato';
  if (!Array.isArray(mensagens) || mensagens.length === 0 || mensagens.length > MAX_MENSAGENS_PROF) return 'mensagens';
  const limpas: Mensagem[] = [];
  for (const m of mensagens as unknown[]) {
    const x = m as Partial<Mensagem> | null;
    // Só conversa: o "system" é do servidor, nunca do navegador.
    if (!x || (x.role !== 'user' && x.role !== 'assistant') || typeof x.content !== 'string' || !x.content.trim() || x.content.length > MAX_MENSAGEM) return 'mensagens';
    limpas.push({ role: x.role, content: x.content });
  }
  if (limpas[limpas.length - 1]?.role !== 'user') return 'mensagens';
  return { estrutura, retrato, mensagens: limpas, profundo: corpo.profundo === true };
}

/** A ordem importa para o cache da DeepSeek: o que não muda (persona, curso) vem antes do que muda. */
export function montarMensagens(p: PedidoProfessor): Mensagem[] {
  return [
    { role: 'system', content: PERSONA },
    { role: 'system', content: p.estrutura },
    { role: 'system', content: p.retrato },
    ...p.mensagens,
  ];
}

export interface Resposta {
  texto: string;
  uso?: { entrada: number; cache: number; saida: number; raciocinio: number };
}

type Fetch = typeof fetch;

export async function perguntar(chave: string | undefined, p: PedidoProfessor, f: Fetch = fetch): Promise<Resposta> {
  if (!chave) throw new FalhaProfessor('configuracao');
  let r: Response;
  try {
    r = await f(URL_DEEPSEEK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${chave}` },
      body: JSON.stringify({
        model: MODELO_PROFESSOR,
        messages: montarMensagens(p),
        thinking: { type: 'enabled' },
        reasoning_effort: p.profundo ? ESFORCO_PROFUNDO : ESFORCO,
        max_tokens: MAX_SAIDA,
        stream: false,
      }),
    });
  } catch {
    throw new FalhaProfessor('ia');
  }
  if (r.status === 402) throw new FalhaProfessor('saldo');
  if (r.status === 429) throw new FalhaProfessor('limite');
  if (r.status === 401) throw new FalhaProfessor('configuracao');
  if (!r.ok) throw new FalhaProfessor('ia');
  const j = (await r.json().catch(() => null)) as {
    choices?: { message?: { content?: unknown } }[];
    usage?: { prompt_tokens?: number; completion_tokens?: number; prompt_cache_hit_tokens?: number; completion_tokens_details?: { reasoning_tokens?: number } };
  } | null;
  const texto = j?.choices?.[0]?.message?.content;
  if (typeof texto !== 'string' || !texto.trim()) throw new FalhaProfessor('ia');
  const u = j?.usage;
  return {
    texto: texto.trim(),
    ...(u
      ? { uso: { entrada: u.prompt_tokens ?? 0, cache: u.prompt_cache_hit_tokens ?? 0, saida: u.completion_tokens ?? 0, raciocinio: u.completion_tokens_details?.reasoning_tokens ?? 0 } }
      : {}),
  };
}
