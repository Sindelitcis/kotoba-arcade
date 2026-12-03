// @vitest-environment node
// O que o professor e o fiscal japonês acharam: cada correção com o caso que a reproduz.
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { DIALOGOS } from '../src/content/curso/dialogos';
import { REGRAS } from '../src/content/curso/regras';
import { seededRng } from '../src/core/rng';
import { exemplosDaUnidade } from '../src/curso/exemplos';
import { classeDaPeca, gramaticaAte, lacunaDo } from '../src/curso/exercicios';
import { duracaoDaUnidade, itensAte, parecenca, sentidosDe } from '../src/curso/motor';
import { deItem, montarProva } from '../src/curso/prova';

const SEMENTES = ['K7QH', 'AAAA', '2Z9M', 'PQRS', 'HJ34', 'U08P', 'MN23'];

describe('prova', () => {
  // As erradas eram sorteadas do curso inteiro: そちら contra "dois" e "escovar" se resolvia por eliminação.
  it('as alternativas erradas são mais parecidas com a certa do que o sorteio daria', () => {
    let escolhidas = 0;
    let sorteio = 0;
    let n = 0;
    for (const id of ['a1-08', 'a1-16', 'a2-05']) {
      const u = UNIDADES.find((x) => x.id === id)!;
      const pool = itensAte(u.ordem);
      for (const s of SEMENTES)
        for (const q of montarProva(u, s).questoes.filter(deItem)) {
          const mesmos = pool.filter((o) => o.tipo === q.item.tipo && o.id !== q.item.id);
          const media = mesmos.reduce((t, o) => t + parecenca(q.item, o), 0) / mesmos.length;
          for (const o of q.opcoes) {
            if (o === q.certa) continue;
            const item = mesmos.find((x) => (q.tipo === 'palavra' ? x.jp : x.certa) === o);
            if (!item) continue;
            escolhidas += parecenca(q.item, item);
            sorteio += media;
            n++;
          }
        }
    }
    expect(n).toBeGreaterThan(50);
    expect(escolhidas / n).toBeGreaterThan((sorteio / n) * 1.5);
  });

  // はい ("sim") e うん ("é, sim (casual)") saíam juntas: o filtro só olhava o primeiro sentido.
  it('todos os sentidos contam para não pôr dois sinônimos juntos', () => {
    expect(sentidosDe('é, sim (casual)')).toEqual(['é', 'sim']);
    expect(sentidosDe('pertinho, ao lado')).toContain('ao lado');
    // させる contra する na prática ao contrário: "fazer (alguém) fazer" começa com o mesmo "fazer".
    expect(sentidosDe('fazer (alguém) fazer; deixar fazer')).toEqual(['fazer fazer', 'fazer', 'deixar fazer']);
    for (const u of UNIDADES)
      for (const s of SEMENTES)
        for (const q of montarProva(u, s).questoes.filter(deItem)) expect(q.opcoes.includes('はい') && q.opcoes.includes('うん'), `${u.id} ${s}`).toBe(false);
    // Monta a prova de cada unidade com cada semente: uns 20 s, no limite do padrão (falhava por tempo).
  }, 90_000);

  // Na unidade 8, as três lacunas eram が.
  it('a mesma peça não cai em duas lacunas da prova quando há outras', () => {
    for (const u of UNIDADES.filter((x) => !x.revisao && x.ordem >= 5))
      for (const s of SEMENTES) {
        const certas = montarProva(u, s).questoes.filter((q) => q.tipo === 'completar').map((q) => q.certa);
        const distintas = new Set(exemplosDaUnidade(u).flatMap((e) => lacunaDo(e, seededRng(1), gramaticaAte(u.ordem)) ? [e] : []).flatMap((e) => e.pecas.map((p) => p.t)));
        if (distintas.size >= certas.length * 2) expect(new Set(certas).size, `${u.id} ${s}: ${certas.join(' ')}`).toBeGreaterThanOrEqual(certas.length - 1);
      }
  });
});

describe('lacuna', () => {
  // します e いけません apareciam no lugar de uma partícula, e ninguém marcaria.
  it('depois do começo do curso, a errada quase sempre é da mesma classe da certa', () => {
    let vistas = 0;
    let iguaisTotal = 0;
    let erradasTotal = 0;
    for (const u of UNIDADES.filter((x) => x.ordem >= 10))
      for (const e of exemplosDaUnidade(u)) {
        const l = lacunaDo(e, seededRng(3), gramaticaAte(u.ordem));
        if (!l) continue;
        const classe = classeDaPeca(l.resposta.t);
        if (classe < 0) continue;
        // Um fim de frase como です tem poucas da classe que não caberiam ali: aí completa com outras.
        const erradas = l.opcoes.filter((o) => o !== l.resposta.t);
        iguaisTotal += erradas.filter((o) => classeDaPeca(o) === classe).length;
        erradasTotal += erradas.length;
        vistas++;
      }
    expect(vistas).toBeGreaterThan(50);
    expect(iguaisTotal / erradasTotal).toBeGreaterThan(0.8);
  });
});

describe('explicações', () => {
  it('as regras trazem o que faltava', () => {
    expect(REGRAS.ndesu?.regra).toContain('なんです');
    expect(REGRAS['hou-ga-ii']?.regra).toContain('のまない');
    expect(REGRAS['te-ageru']?.regra).toContain('ましょうか');
    expect(REGRAS.numeros?.regra).toContain('さんびゃく');
    expect(REGRAS['mada-mou']?.regra).toContain('まだ ありません');
    expect(REGRAS.ukemi?.regra).toContain('prejuízo');
  });

  // でございます é a fala de quem atende cliente; o gerente falava assim com o candidato.
  it('でございます só na boca de quem atende', () => {
    for (const [id, d] of Object.entries(DIALOGOS))
      for (const f of d.falas) if (f.pecas.includes('でございます')) expect(['Atendente', 'Funcionário', 'Funcionária'], `${id} ${f.quem}`).toContain(f.quem);
  });
});

// A doc prometia 20 a 30 minutos por lição; a unidade 1 tem 31 partes, mais de duas horas.
describe('duração da unidade', () => {
  it('diz o tempo de verdade e em quantas sessões dá para fazer', () => {
    expect(duracaoDaUnidade(31)).toBe('31 partes de uns 5 minutos: umas 2 horas e meia no total. Dá para fazer em 5 sessões de meia hora; o curso guarda onde você parou.');
    expect(duracaoDaUnidade(24)).toContain('umas 2 horas no total');
    expect(duracaoDaUnidade(6)).toContain('uns 30 minutos no total. Cabe numa sessão');
  });
});
