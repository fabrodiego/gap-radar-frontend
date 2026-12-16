import { Component } from '@angular/core';
import { Esqueleto } from '../../shared/esqueleto';

@Component({
  selector: 'app-colar-vaga',
  imports: [Esqueleto],
  template: `<app-esqueleto titulo="Colar vaga" descricao="Importar uma vaga pelo link ou pelo texto." />`,
})
export class ColarVagaPagina {}
