import { Component } from '@angular/core';
import { Esqueleto } from '../../shared/esqueleto';

@Component({
  selector: 'app-dashboard',
  imports: [Esqueleto],
  template: `<app-esqueleto titulo="Dashboard" descricao="Vagas por segmento, match, gaps por segmento e tendência do mercado." />`,
})
export class DashboardPagina {}
