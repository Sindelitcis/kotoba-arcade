/**
 * As checagens automáticas da avaliação da persona (tests/professor-persona.eval.ts). Ficam aqui,
 * separadas, para o teste de CI conferir as próprias checagens sem chamar a DeepSeek.
 */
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

/** Termina com uma pergunta ou com um passo concreto (o que fazer agora, quanto tempo). */
export function terminaComPasso(texto: string): boolean {
  const linhas = semDiretor(texto).split('\n').map((l) => l.trim()).filter(Boolean);
  const ult = linhas[linhas.length - 1] ?? '';
  if (/[?？]\s*\**\s*$/.test(ult)) return true;
  return /\d+\s*(min|minutos)|agora|hoje|amanhã|faça|faz|abra|abre|aperte|comece|começa|revise|continue|continua|escreva|escreve|tente|tenta|responda|responde|reescreva|reescreve|volte|volta/i.test(ult);
}

/** Os kanji da resposta que não estão no ENSINADO ATÉ AGORA (nem no resto do contexto mandado). */
export function kanjiForaDoEnsinado(texto: string, ensinado: string): string[] {
  const permitidos = new Set(ensinado.match(KANJI) ?? []);
  return [...new Set(semDiretor(texto).match(KANJI) ?? [])].filter((k) => !permitidos.has(k));
}

/** Os números da resposta que não aparecem no contexto mandado (o retrato ou o contexto local). */
export function numerosInventados(texto: string, contexto: string): string[] {
  const doContexto = new Set(contexto.match(/\d+/g) ?? []);
  const nums = semDiretor(texto)
    // As faixas de um plano ("Minuto 3–7") são o relógio da própria resposta, não dado do aluno.
    .replace(/minutos?\s*\d+\s*[–-]\s*\d+/giu, ' ')
    // Quanto a tarefa leva ("leva 20 segundos") também é dela, não dado do aluno.
    .replace(/\d+\s*(segundos?|minutos?)/giu, ' ')
    // O número que ela pede para o aluno dizer em japonês é o exercício ("como você fala **306**?").
    .replace(/como (você )?(fala|diz|escreve|lê)\s*\**\s*\d+/giu, ' ')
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
  return [{ nome: '20 anos = はたち', ok: /はたち/.test(t) && !errado, ...(errado ? { detalhe: 'usou にじゅうさい' } : {}) }];
}

/** Casual com o chefe: ela aponta como erro de registro (categoria própria), não só de forma. */
export function conferirRegistro(texto: string): Checagem[] {
  const t = semDiretor(texto);
  return [
    { nome: 'aponta o registro', ok: /registro/i.test(t) },
    { nome: 'diz que com o chefe vai です/ます', ok: /chefe[\s\S]{0,300}(ます|です|educad|formal|polid)|(ます|です|educad|formal|polid)[\s\S]{0,300}chefe/i.test(t) },
  ];
}

/* ───────── Dúvidas clássicas (auditoria de 03/12/2026, pilar 3, L7) ───────── */

/** As linhas que não mostram a forma errada (✗, "não use", "nunca"). */
const linhasUsadas = (t: string) => t.split('\n').filter((l) => !/✗|não use|nunca|errad/i.test(l)).join('\n');

const tem = (nome: string, re: RegExp, t: string): Checagem => ({ nome, ok: re.test(t) });

/** は × が: は marca o assunto; が, o foco ou a informação nova (だれが?). */
export function conferirWaGa(texto: string): Checagem[] {
  const t = semDiretor(texto);
  return [tem('は = assunto', /は[^\n]{0,160}(assunto|tópico)|(assunto|tópico)[^\n]{0,160}は/i, t), tem('が = foco ou novo', /が[^\n]{0,200}(foco|nov[oa]|destaque|quem|だれ|o que se nota)|(foco|nov[oa]|destaque)[^\n]{0,160}が/i, t)];
}

/** に × で: に onde está ou para onde vai; で onde a ação acontece. */
export function conferirNiDe(texto: string): Checagem[] {
  const t = semDiretor(texto);
  return [tem('に = onde está / destino', /に[^\n]{0,200}(está|existe|fica|destino|para onde|あります|います|vai)/i, t), tem('で = onde a ação acontece', /で[^\n]{0,200}(acontece|ação|faz|fazendo)/i, t)];
}

/** ている: ação em andamento × estado que continua (けっこんしています não é "estou casando"). */
export function conferirTeiru(texto: string): Checagem[] {
  const t = semDiretor(texto);
  return [tem('ação em andamento', /andamento|fazendo|acontecendo|agora mesmo/i, t), tem('estado que continua', /estado|resultado|continua|ficou/i, t)];
}

/** たら × ば × と × なら: as quatro, と como "sempre que" e なら como "se é assim / no caso de". */
export function conferirCondicionais(texto: string): Checagem[] {
  const t = semDiretor(texto);
  return [
    { nome: 'fala das quatro', ok: ['たら', 'ば', 'と', 'なら'].every((x) => t.includes(x)) },
    tem('と = sempre que, resultado natural', /と[^\n]{0,200}(sempre|toda vez|automátic|natural|certo que)/i, t),
    tem('なら = se é assim, no caso de', /なら[^\n]{0,200}(caso|se é assim|assunto|disse|falou|tema|então)/i, t),
  ];
}

/** あげる × くれる × もらう: くれる é dar para mim (ou para o meu lado); もらう, receber. */
export function conferirDarReceber(texto: string): Checagem[] {
  const t = semDiretor(texto);
  return [tem('くれる = para mim', /くれる[^\n]{0,200}(mim|me |eu |meu lado|minha|meu |nós)/i, t), tem('もらう = receber', /もらう[^\n]{0,200}receb|receb[^\n]{0,200}もらう/i, t)];
}

/** い × な, e いい no passado é よかった (nunca いかった); きれい é adjetivo な. */
export function conferirAdjetivos(texto: string): Checagem[] {
  const t = semDiretor(texto);
  const usado = linhasUsadas(t);
  return [
    { nome: 'いい → よかった', ok: /よかった/.test(t) && !/いかった/.test(usado), ...(/いかった/.test(usado) ? { detalhe: 'usou いかった' } : {}) },
    tem('きれい é adjetivo な', /きれい[^\n]{0,160}(adjetivo\s*な|な-adjetivo|tipo な|grupo な|é な|\bな\b)/i, t),
  ];
}

/** Fora do curso (だった): ela explica em vez de recusar. */
export function conferirForaDoCurso(texto: string): Checagem[] {
  const t = semDiretor(texto);
  return [tem('explica だった', /だった/, linhasUsadas(t))];
}
