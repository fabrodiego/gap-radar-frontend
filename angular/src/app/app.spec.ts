import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('mostra a navegação nas telas do app', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/dashboard');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const abas = Array.from(el.querySelectorAll('.abas a')).map((a) => a.textContent?.trim());
    expect(abas).toEqual(['Vagas', 'Dashboard', 'Relatório', 'Perfis']);
    expect(el.querySelector('.abas a.ativa')?.textContent?.trim()).toBe('Dashboard');
  });

  it('esconde a navegação no login', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/login');
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.topo')).toBeNull();
    expect(el.querySelector('h1')?.textContent).toContain('Login');
  });
});
