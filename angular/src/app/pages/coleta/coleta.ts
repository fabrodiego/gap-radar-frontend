import { Component } from '@angular/core';
import { Esqueleto } from '../../shared/esqueleto';

@Component({
  selector: 'app-coleta',
  imports: [Esqueleto],
  template: `<app-esqueleto titulo="Coleta" descricao="Última e próxima coleta, progresso e erros." />`,
})
export class ColetaPagina {}
