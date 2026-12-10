/**
 * Quando o site liga o service worker e quando os Ajustes mostram o jeito do iPhone
 * (src/offline/registrar.ts).
 */
import { describe, expect, it } from 'vitest';
import { deveRegistrar, ehIos } from '../src/offline/registrar';

describe('ligar o service worker', () => {
  it('liga no site publicado', () => {
    expect(deveRegistrar({ PROD: true, MODE: 'production' }, '')).toBe(true);
  });

  it('não liga no npm run dev, que não tem sw.js', () => {
    expect(deveRegistrar({ PROD: false, MODE: 'development' }, '?sw=1')).toBe(false);
  });

  it('no build do e2e, só com ?sw=1', () => {
    expect(deveRegistrar({ PROD: true, MODE: 'e2e' }, '')).toBe(false);
    expect(deveRegistrar({ PROD: true, MODE: 'e2e' }, '?ditado=a1-04')).toBe(false);
    expect(deveRegistrar({ PROD: true, MODE: 'e2e' }, '?sw=1')).toBe(true);
  });
});

describe('iPhone e iPad', () => {
  it('reconhece iPhone, e o iPad que se apresenta como Mac (tem toque)', () => {
    expect(ehIos('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 5)).toBe(true);
    expect(ehIos('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe(true);
  });

  it('não confunde Mac de mesa nem Android', () => {
    expect(ehIos('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe(false);
    expect(ehIos('Mozilla/5.0 (Linux; Android 15; Pixel 9)', 5)).toBe(false);
  });
});
