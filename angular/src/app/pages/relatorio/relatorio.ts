import { Component } from '@angular/core';
import { Esqueleto } from '../../shared/esqueleto';

@Component({
  selector: 'app-relatorio',
  imports: [Esqueleto],
  template: `<app-esqueleto titulo="Relatório" descricao="O que as vagas da semana pediram e o que aprender agora, por trilha ou segmento." />`,
})
export class RelatorioPagina {}
