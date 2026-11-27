import {
  calcularMedia,
  calcularMediaFinal,
  calcularResultado,
  classificar,
} from './calculo-media';

describe('calculo-media', () => {
  it('calcula a média aritmética dos bimestres', () => {
    expect(calcularMedia([8, 7, 6, 9])).toBe(7.5);
    expect(calcularMedia([10, 10, 10, 10])).toBe(10);
    expect(calcularMedia([0, 0, 0, 0])).toBe(0);
  });

  it('arredonda para 2 casas decimais', () => {
    expect(calcularMedia([7, 7, 7, 8])).toBe(7.25);
    expect(calcularMedia([6.5, 7.1, 5.9])).toBe(6.5);
  });

  it('rejeita notas inválidas', () => {
    expect(() => calcularMedia([])).toThrow();
    expect(() => calcularMedia([11, 5, 5, 5])).toThrow();
    expect(() => calcularMedia([-1, 5, 5, 5])).toThrow();
    expect(() => calcularMedia([NaN, 5, 5, 5])).toThrow();
  });

  it('classifica a situação pela média', () => {
    expect(classificar(7)).toBe('Aprovado');
    expect(classificar(6.99)).toBe('Recuperação');
    expect(classificar(5)).toBe('Recuperação');
    expect(classificar(4.99)).toBe('Reprovado');
  });

  it('calcula a média final da recuperação', () => {
    expect(calcularMediaFinal(6, 8)).toBe(7);
    expect(calcularMediaFinal(5, 4)).toBe(4.5);
  });

  it('aprova na recuperação com média final >= 5', () => {
    const r = calcularResultado([6, 6, 6, 6], 4);
    expect(r).toEqual({ media: 6, mediaFinal: 5, situacao: 'Aprovado' });
  });

  it('reprova na recuperação com média final < 5', () => {
    const r = calcularResultado([5, 5, 5, 5], 4);
    expect(r).toEqual({ media: 5, mediaFinal: 4.5, situacao: 'Reprovado' });
  });

  it('mantém Recuperação quando ainda não há nota de recuperação', () => {
    expect(calcularResultado([6, 6, 6, 6]).situacao).toBe('Recuperação');
  });

  it('ignora a nota de recuperação de quem já passou direto', () => {
    expect(calcularResultado([8, 8, 8, 8], 0)).toEqual({ media: 8, mediaFinal: null, situacao: 'Aprovado' });
  });
});
