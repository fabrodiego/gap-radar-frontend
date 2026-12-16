import { Component } from '@angular/core';
import { Esqueleto } from '../../shared/esqueleto';

@Component({
  selector: 'app-feed',
  imports: [Esqueleto],
  template: `<app-esqueleto titulo="Vagas" descricao="Feed de vagas por segmento, filtros e faixas de match." />`,
})
export class FeedPagina {}
