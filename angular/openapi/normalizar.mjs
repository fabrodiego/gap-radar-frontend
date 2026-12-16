// Prepara o OpenAPI da API para gerar o cliente:
// - tira "servers" (front e API no mesmo domínio: o cliente usa caminhos relativos);
// - troca "*/*" por "application/json" (o springdoc não declara o tipo, e o gerador leria a resposta como Blob).
// Uso: node openapi/normalizar.mjs [arquivo]   (padrão: openapi/gap-radar.json)
import { readFileSync, writeFileSync } from 'node:fs';

const arquivo = process.argv[2] ?? 'openapi/gap-radar.json';
const spec = JSON.parse(readFileSync(arquivo, 'utf8'));
delete spec.servers;
for (const metodos of Object.values(spec.paths ?? {})) {
  for (const op of Object.values(metodos)) {
    for (const resp of Object.values(op.responses ?? {})) {
      if (resp.content?.['*/*']) {
        resp.content['application/json'] = resp.content['*/*'];
        delete resp.content['*/*'];
      }
    }
  }
}
writeFileSync(arquivo, JSON.stringify(spec, null, 2) + '\n');
