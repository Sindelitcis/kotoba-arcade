/**
 * "Depois do A2" (auditoria de 29/11/2026): o que fazer quando o curso acaba. Não é unidade nova:
 * é um plano para seguir sozinho rumo ao B1 (JLPT N3), com o que o site já tem (revisão de hoje,
 * jogos, Conversa) e com material de fora. Aparece no fim da aba A2 do mapa (CursoTela.tsx).
 */
export interface PassoDepois {
  titulo: string;
  texto: string;
}

export const DEPOIS_DO_A2 = {
  titulo: 'Depois do A2',
  resumo: 'O curso termina no A2 (JLPT N4). Daqui para o B1 (N3) o caminho é usar o japonês todo dia, com pouca coisa nova de cada vez. Um plano para os próximos meses:',
  passos: [
    {
      titulo: 'Não deixe a revisão parar',
      texto: 'A revisão de hoje continua depois da última unidade. Dez minutos por dia seguram as palavras e os kanji do curso; sem ela, boa parte se perde em poucos meses.',
    },
    {
      titulo: 'Leia todo dia, um pouco',
      texto: 'Leitura graduada (os livrinhos de nível 2 e 3), notícias em japonês fácil (NHK News Web Easy) e mangá com furigana. Uma página por dia vale mais que um capítulo por semana. Palavra que voltar três vezes vai para o seu caderno.',
    },
    {
      titulo: 'Ouça o que você entende quase tudo',
      texto: 'Podcast para aprendizes, vídeo com legenda em japonês e anime que você já viu em português. A meta é entender o sentido geral; se não entender quase nada, desça um nível.',
    },
    {
      titulo: 'Fale toda semana',
      texto: 'A Conversa do site serve para ensaiar. Depois, um parceiro de troca de idiomas ou uma aula de conversa por semana. Leve pronto o que quer contar, como nas tarefas das unidades.',
    },
    {
      titulo: 'Gramática do N3, um ponto por semana',
      texto: 'Um livro de gramática do N3, um ponto por semana: ler a explicação, escrever três frases suas e procurar o ponto no que você lê e ouve. Kanji: uns dez por semana, sempre dentro de palavras.',
    },
    {
      titulo: 'Meça a cada três meses',
      texto: 'Um simulado do N3 a cada três meses mostra o que está fraco. A prova oficial é em julho e dezembro; com uma hora por dia, o N3 costuma levar de um ano a um ano e meio depois do N4.',
    },
    {
      titulo: 'Antes de ir para o Japão',
      texto: 'Para morar e trabalhar: telefone, banco, prefeitura, contrato e consulta médica. Os diálogos do A2 cobrem o básico de cada um; ensaie de novo em voz alta perto da viagem.',
    },
  ] satisfies PassoDepois[],
} as const;
