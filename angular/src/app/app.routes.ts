import { Routes } from '@angular/router';

/** Uma rota por tela; cada página carrega sob demanda. O bloco de match e candidaturas vive dentro do detalhe. */
export const routes: Routes = [
  { path: 'login', title: 'Entrar · GapRadar', loadComponent: () => import('./pages/login/login').then((m) => m.LoginPagina) },
  { path: '', pathMatch: 'full', title: 'Vagas · GapRadar', loadComponent: () => import('./pages/feed/feed').then((m) => m.FeedPagina) },
  { path: 'vagas/:id', title: 'Vaga · GapRadar', loadComponent: () => import('./pages/detalhe/detalhe').then((m) => m.DetalhePagina) },
  { path: 'perfis', title: 'Perfis · GapRadar', loadComponent: () => import('./pages/perfis/perfis').then((m) => m.PerfisPagina) },
  { path: 'colar-vaga', title: 'Colar vaga · GapRadar', loadComponent: () => import('./pages/colar-vaga/colar-vaga').then((m) => m.ColarVagaPagina) },
  { path: 'relatorio', title: 'Relatório · GapRadar', loadComponent: () => import('./pages/relatorio/relatorio').then((m) => m.RelatorioPagina) },
  { path: 'dashboard', title: 'Dashboard · GapRadar', loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardPagina) },
  { path: 'coleta', title: 'Coleta · GapRadar', loadComponent: () => import('./pages/coleta/coleta').then((m) => m.ColetaPagina) },
  { path: '**', redirectTo: '' },
];
