/**
 * Rodada 8, pilar 4, M1: em Palavras em uso, na frase digitada (português para japonês), o botão
 * "Ouvir" mostrava a legenda com o japonês antes da resposta, e a pessoa copiava. Agora ele fica
 * desligado até a frase ser conferida. Em todas as unidades com Palavras em uso.
 */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { UsoView } from '../src/curso/CursoTela';
import { blocosDa } from '../src/curso/motor';

vi.setConfig({ testTimeout: 300_000 });

const partes = UNIDADES.flatMap((u) => blocosDa(u).flatMap((b) => (b.tipo === 'uso' ? [{ u, exemplos: b.exemplos }] : [])));

describe('Palavras em uso: o Ouvir da frase digitada só vale depois de conferir', () => {
  it('desligado enquanto digita, ligado nas de escolha e depois de conferir', async () => {
    vi.stubGlobal('fetch', async () => new Response(null, { status: 404 }));
    let digitadas = 0;
    const erros: string[] = [];
    for (const { u, exemplos } of partes) {
      const el = document.createElement('div');
      document.body.appendChild(el);
      await act(async () => render(<UsoView unidade={u} exemplos={exemplos} onFim={() => {}} />, el));
      const ouvir = () => el.querySelector('[data-testid="cs-uso-ouvir"]') as HTMLButtonElement;
      for (let n = 0; n < exemplos.length * 3 && el.querySelector('[data-testid="cs-uso"]'); n++) {
        const campo = el.querySelector('[data-testid="cs-uso-texto"]') as HTMLInputElement | null;
        if (campo) {
          digitadas++;
          if (!ouvir().disabled) erros.push(`${u.id}: Ouvir ligado antes de conferir`);
          campo.value = 'zzz';
          await act(async () => void campo.dispatchEvent(new Event('input')));
          await act(async () => (el.querySelector('[data-testid="cs-conferir"]') as HTMLButtonElement).click());
          if (ouvir().disabled) erros.push(`${u.id}: Ouvir desligado depois de conferir`);
        } else {
          if (ouvir().disabled) erros.push(`${u.id}: Ouvir desligado na de escolha`);
          await act(async () => (el.querySelector('[data-testid="cs-opcao"]') as HTMLButtonElement).click());
        }
        await act(async () => (el.querySelector('[data-testid="cs-seguir"]') as HTMLButtonElement).click());
      }
      render(null, el);
      el.remove();
    }
    vi.unstubAllGlobals();
    expect(digitadas).toBeGreaterThan(50);
    expect(erros).toEqual([]);
  });
});
