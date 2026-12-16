import { Component } from '@angular/core';
import { Esqueleto } from '../../shared/esqueleto';

@Component({
  selector: 'app-match-candidaturas',
  imports: [Esqueleto],
  template: `<app-esqueleto titulo="Match e candidaturas" descricao="Nota de cada pessoa, o que atende e o que falta, candidatura e PDF ATS." />`,
})
export class MatchCandidaturasPagina {}
