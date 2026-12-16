import { Component } from '@angular/core';
import { Esqueleto } from '../../shared/esqueleto';

@Component({
  selector: 'app-detalhe',
  imports: [Esqueleto],
  template: `<app-esqueleto titulo="Vaga" descricao="Detalhe da vaga, etapas e situação." />`,
})
export class DetalhePagina {}
