import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  MEDIA_APROVACAO,
  MEDIA_FINAL_MINIMA,
  MEDIA_RECUPERACAO,
  NOTA_MAXIMA,
  NOTA_MINIMA,
  QTD_BIMESTRES,
  ResultadoMedia,
  Situacao,
  calcularResultado,
  notaValida,
} from './calculo-media';

interface Aluno {
  nome: string;
  notas: number[];
  notaRecuperacao: number | null;
  resultado: ResultadoMedia;
}

@Component({
  imports: [FormsModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly bimestres = Array.from({ length: QTD_BIMESTRES }, (_, i) => i + 1);
  protected readonly notaMinima = NOTA_MINIMA;
  protected readonly notaMaxima = NOTA_MAXIMA;
  protected readonly mediaAprovacao = MEDIA_APROVACAO;
  protected readonly mediaRecuperacao = MEDIA_RECUPERACAO;
  protected readonly mediaFinalMinima = MEDIA_FINAL_MINIMA;

  // campos do formulário
  protected nome = '';
  protected notas: (number | null)[] = Array(QTD_BIMESTRES).fill(null);
  protected notaRecuperacao: number | null = null;

  protected readonly erro = signal('');
  protected readonly alunoAtual = signal<Aluno | null>(null);
  protected readonly alunos = signal<Aluno[]>([]);

  protected calcular(): void {
    this.erro.set('');

    const nome = this.nome.trim();
    if (!nome) {
      this.erro.set('Informe o nome do aluno.');
      return;
    }

    const notas = this.notas.filter((n): n is number => n !== null && n !== undefined);
    if (notas.length !== QTD_BIMESTRES || !notas.every(notaValida)) {
      this.erro.set(
        `Preencha as ${QTD_BIMESTRES} notas dos bimestres (valores de ${NOTA_MINIMA} a ${NOTA_MAXIMA}).`,
      );
      return;
    }

    const rec = this.notaRecuperacao;
    const temRec = rec !== null && rec !== undefined;
    if (temRec && !notaValida(rec)) {
      this.erro.set(`A nota da recuperação deve estar entre ${NOTA_MINIMA} e ${NOTA_MAXIMA}.`);
      return;
    }

    const aluno: Aluno = {
      nome,
      notas,
      notaRecuperacao: temRec ? rec : null,
      resultado: calcularResultado(notas, temRec ? rec : null),
    };

    this.alunoAtual.set(aluno);

    // se o aluno já está na lista, atualiza; senão adiciona no topo
    this.alunos.update((lista) => [
      aluno,
      ...lista.filter((a) => a.nome.toLowerCase() !== nome.toLowerCase()),
    ]);
  }

  protected limpar(): void {
    this.nome = '';
    this.notas = Array(QTD_BIMESTRES).fill(null);
    this.notaRecuperacao = null;
    this.erro.set('');
    this.alunoAtual.set(null);
  }

  protected remover(aluno: Aluno): void {
    this.alunos.update((lista) => lista.filter((a) => a !== aluno));
    if (this.alunoAtual() === aluno) this.alunoAtual.set(null);
  }

  protected formatar(valor: number): string {
    return valor.toFixed(2).replace('.', ',');
  }

  protected classe(situacao: Situacao): string {
    return { Aprovado: 'aprovado', Recuperação: 'recuperacao', Reprovado: 'reprovado' }[situacao];
  }
}
