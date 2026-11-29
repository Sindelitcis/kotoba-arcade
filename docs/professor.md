# Professor particular (Fuku-sensei)

Uma coruja professora que acompanha o desempenho real no curso, conversa em português, cobra
disciplina, prevê quando o curso acaba e aponta falhas do curso para levar ao diretor.

## Onde mora

| Parte | Arquivo |
| --- | --- |
| Tela (painel, chat, recados ao diretor) | `src/professor/ProfessorTela.tsx`, tecla `F` no fliperama |
| Recado da coruja no fliperama (sem IA) | `src/professor/coruja.ts` |
| Diário: respostas, acertos, minutos e passos por dia; acertos e erros por item, com data | `src/professor/diario.ts` (`games.diario` no save) |
| Ritmo e previsão de término | `src/professor/ritmo.ts` |
| Contexto mandado à IA (curso inteiro + retrato do aluno) | `src/professor/contexto.ts` |
| Conversa guardada e pedido à nuvem | `src/professor/cliente.ts` (`games.professor` no save) |
| Cópia do progresso na nuvem | `src/professor/nuvem.ts`, `nuvem/progresso.ts` |
| Rota que chama a DeepSeek | `nuvem/professor.ts` (`POST /api/professor`) |

Toda resposta dada por `avaliar()` (`core/ensino.ts`) entra no diário. A cada gravação, o diário
anota quantos passos do curso estão feitos (passo = parte de unidade, prova ou lote do Módulo 0).

## Segredo e acesso

- A chave da DeepSeek só existe como segredo da Cloudflare: `DEEPSEEK_CHAVE`
  (`wrangler pages secret put DEEPSEEK_CHAVE --project-name kotoba-arcade`). Nunca no repositório,
  no build ou no navegador. `tests/chave-deepseek-fora.test.ts` procura chave nos arquivos
  versionados e no `dist`, e barra `api.deepseek.com` no código do navegador.
- O professor e a cópia do progresso ficam atrás da mesma senha da Conversa (cookie de sessão).
- O navegador só manda mensagens `user` e `assistant`; a persona (`PERSONA`) é do servidor.

## Modelo

Conferido na documentação oficial (api-docs.deepseek.com) em 29/11/2026: o modelo atual é o
`deepseek-flash` (DeepSeek-V4.1-Flash-1017). O nome `deepseek-v4-flash` ainda funciona, mas
cai no mesmo modelo. O raciocínio é ligado por parâmetro (`thinking: {type: enabled|disabled}`,
`reasoning_effort: low|high|max`), não por nome de modelo, e o preço por token é o mesmo nos dois
modos. Preços por 1M de tokens no horário de pico (fora do pico é metade): entrada com cache
US$ 0,006, entrada sem cache US$ 0,30, saída US$ 1,20.

Medido com o contexto real (cerca de 32 mil tokens de entrada, quase tudo em cache a partir da
segunda pergunta):

| Modo | Raciocínio | Tempo | Custo aproximado |
| --- | --- | --- | --- |
| sem raciocínio | 0 | ~2,5 s | ~US$ 0,0007 |
| raciocínio `low` (chat) | 300 a 900 tokens | 4 a 10 s | ~US$ 0,001 |
| raciocínio `high` (revisar o curso) | ~3.000 tokens | ~20 s | ~US$ 0,005 |

Escolha: raciocínio ligado sempre. No chat, `low`; quando a pergunta é sobre falha do curso
(`pedeRevisaoDoCurso`), `high`. Sem raciocínio as respostas eram boas para conversa, mas erravam
mais nas contas e nos dados; o `high` só compensa quando a IA precisa ler o curso inteiro com
cuidado.

A previsão de término não é da IA: é conta em `ritmo.ts` (passos que faltam ÷ passos por dia
corrido nos últimos 14 dias, contando os dias sem estudo).

## Ordem das mensagens (cache)

Persona, depois a estrutura do curso (as duas não mudam), depois o retrato do aluno e a conversa.
Mudar o texto da persona ou do curso zera o cache uma vez.

## Recado para o diretor

Quando a IA acha uma falha concreta, termina a resposta com uma linha `[[diretor]] ...`. A tela
mostra num quadro com botão de copiar e guarda em `games.professor.diretor`.

## Cópia do progresso

KV `kotoba-progresso` (binding `PROGRESSO`). Chave `save` (a mais recente) e `save:AAAA-MM-DD` (a
primeira de cada dia, por 60 dias). Ao abrir a página, o site lê a cópia. Se ela tiver bem mais
cartas que o navegador, nada é enviado, e o professor oferece trazer a cópia. Depois disso, o site
manda o save no máximo a cada 3 minutos e ao fechar a aba. O servidor também recusa (`regride`) um save
com menos da metade das cartas da cópia guardada.
