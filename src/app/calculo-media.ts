// Regras do cálculo da média escolar (sem dependência do Angular, fácil de testar).
// Para mudar as regras da escola, altere só as constantes abaixo.

export const QTD_BIMESTRES = 4;
export const NOTA_MINIMA = 0;
export const NOTA_MAXIMA = 10;

/** média >= 7  -> Aprovado */
export const MEDIA_APROVACAO = 7;
/** média >= 5 e < 7 -> Recuperação; média < 5 -> Reprovado */
export const MEDIA_RECUPERACAO = 5;
/** após a recuperação, média final >= 5 -> Aprovado */
export const MEDIA_FINAL_MINIMA = 5;

export type Situacao = 'Aprovado' | 'Recuperação' | 'Reprovado';

export interface ResultadoMedia {
  /** média dos bimestres (2 casas decimais) */
  media: number;
  /** média após a recuperação; null se não houve recuperação */
  mediaFinal: number | null;
  situacao: Situacao;
}

/** Arredonda para 2 casas decimais (a nota mostrada é a mesma usada na decisão). */
export function arredondar(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

export function notaValida(nota: unknown): nota is number {
  return (
    typeof nota === 'number' &&
    Number.isFinite(nota) &&
    nota >= NOTA_MINIMA &&
    nota <= NOTA_MAXIMA
  );
}

/** Média aritmética simples: soma das notas dividida pela quantidade de notas. */
export function calcularMedia(notas: number[]): number {
  if (notas.length === 0) {
    throw new Error('Informe ao menos uma nota.');
  }
  if (!notas.every(notaValida)) {
    throw new Error(`As notas devem estar entre ${NOTA_MINIMA} e ${NOTA_MAXIMA}.`);
  }
  const soma = notas.reduce((total, nota) => total + nota, 0);
  return arredondar(soma / notas.length);
}

export function classificar(media: number): Situacao {
  if (media >= MEDIA_APROVACAO) return 'Aprovado';
  if (media >= MEDIA_RECUPERACAO) return 'Recuperação';
  return 'Reprovado';
}

/** Média final da recuperação: (média dos bimestres + nota da recuperação) / 2. */
export function calcularMediaFinal(media: number, notaRecuperacao: number): number {
  if (!notaValida(notaRecuperacao)) {
    throw new Error(`A nota da recuperação deve estar entre ${NOTA_MINIMA} e ${NOTA_MAXIMA}.`);
  }
  return arredondar((media + notaRecuperacao) / 2);
}

/**
 * Calcula tudo de uma vez.
 * A nota de recuperação só é considerada quando o aluno ficou em recuperação.
 */
export function calcularResultado(notas: number[], notaRecuperacao?: number | null): ResultadoMedia {
  const media = calcularMedia(notas);
  const situacao = classificar(media);

  if (situacao === 'Recuperação' && notaRecuperacao !== null && notaRecuperacao !== undefined) {
    const mediaFinal = calcularMediaFinal(media, notaRecuperacao);
    return {
      media,
      mediaFinal,
      situacao: mediaFinal >= MEDIA_FINAL_MINIMA ? 'Aprovado' : 'Reprovado',
    };
  }

  return { media, mediaFinal: null, situacao };
}
