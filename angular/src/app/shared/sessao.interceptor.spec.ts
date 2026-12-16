import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { sessaoInterceptor } from './sessao.interceptor';

describe('sessaoInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([sessaoInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  it('manda o cookie da sessão', () => {
    http.get('/api/versao').subscribe();
    expect(backend.expectOne('/api/versao').request.withCredentials).toBe(true);
  });

  it('401 leva para o login', () => {
    const nav = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    http.get('/api/vagas').subscribe({ error: () => undefined });
    backend.expectOne('/api/vagas').flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(nav).toHaveBeenCalledWith(['/login'], expect.anything());
  });

  it('401 do próprio login não redireciona', () => {
    const nav = vi.spyOn(router, 'navigate');
    http.post('/api/login', {}).subscribe({ error: () => undefined });
    backend.expectOne('/api/login').flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(nav).not.toHaveBeenCalled();
  });
});
