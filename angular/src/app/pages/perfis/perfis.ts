import { Component } from '@angular/core';
import { Esqueleto } from '../../shared/esqueleto';

@Component({
  selector: 'app-perfis',
  imports: [Esqueleto],
  template: `<app-esqueleto titulo="Perfis" descricao="Currículo, LinkedIn e GitHub de cada pessoa e as skills extraídas." />`,
})
export class PerfisPagina {}
