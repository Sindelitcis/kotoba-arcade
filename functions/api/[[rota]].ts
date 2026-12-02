// Ponto de entrada das Pages Functions: tudo em /api/* cai aqui. A lógica fica em nuvem/app.ts.
// Senha desligada desde 02/12/2026, para a revisão: a professora e a Conversa abrem sem senha; a
// cópia do progresso continua com senha. Para ligar de novo, tire o `semSenha`.
import { tratar, type Env } from '../../nuvem/app';

export const onRequest = (ctx: { request: Request; env: Env }): Promise<Response> => tratar(ctx.request, ctx.env, { semSenha: true });
