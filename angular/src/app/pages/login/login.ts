import { Component } from '@angular/core';
import { Esqueleto } from '../../shared/esqueleto';

@Component({
  selector: 'app-login',
  imports: [Esqueleto],
  template: `<app-esqueleto titulo="Login" descricao="Entrar com a senha do GapRadar (cookie de sessão de 90 dias)." />`,
})
export class LoginPagina {}
