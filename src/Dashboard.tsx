import { useEffect, useState } from 'react'
import { agruparSegmentos, api, SEGMENTOS, type Dashboard, type Segmento, type Tendencia } from './api'

const PERIODOS = [7, 30, 90]
const MESES_TENDENCIA = 6
const ROTULO_SEG: Record<string, string> = Object.fromEntries(SEGMENTOS.map((x) => [x.valor, x.rotulo]))
const PESSOAS = ['DIEGO', 'RAFAEL'] as const
const nome = (p: string) => (p === 'DIEGO' ? 'Diego' : 'Rafael')

function Barras({ itens, cor }: { itens: { rotulo: string; valor: number }[]; cor: string }) {
  const max = Math.max(1, ...itens.map((i) => i.valor))
  return (
    <ul className="dash-barras">
      {itens.map((i) => (
        <li key={i.rotulo}>
          <span className="dash-rot">{i.rotulo}</span>
          <span className="dash-trilho" aria-hidden="true">
            <span style={{ width: `${(i.valor / max) * 100}%`, background: cor }} />
          </span>
          <span className="dash-val">{i.valor}</span>
        </li>
      ))}
    </ul>
  )
}

function Dias({ dados }: { dados: { dia: string; total: number }[] }) {
  const max = Math.max(1, ...dados.map((d) => d.total))
  const w = 100 / Math.max(1, dados.length)
  const fmt = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
  return (
    <figure className="dash-dias">
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label={`Vagas novas por dia, máximo ${max}`}>
        {dados.map((d, i) => (
          <rect key={d.dia} x={i * w + w * 0.1} y={40 - (d.total / max) * 38} width={w * 0.8} height={(d.total / max) * 38} fill="#818cf8">
            <title>{`${fmt(d.dia)}: ${d.total}`}</title>
          </rect>
        ))}
      </svg>
      {dados.length > 0 && (
        <figcaption>
          <span>{fmt(dados[0].dia)}</span>
          <span>pico: {max}</span>
          <span>{fmt(dados[dados.length - 1].dia)}</span>
        </figcaption>
      )}
    </figure>
  )
}

/** Linha fina com a série mensal de uma skill. */
function Faisca({ serie, max }: { serie: number[]; max: number }) {
  const w = 60
  const h = 16
  const passo = serie.length > 1 ? w / (serie.length - 1) : w
  const pts = serie.map((v, i) => `${(i * passo).toFixed(1)},${(h - 1 - (v / Math.max(1, max)) * (h - 2)).toFixed(1)}`).join(' ')
  return (
    <svg className="faisca" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <polyline points={pts} fill="none" stroke="var(--radar)" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

const mesCurto = (m: string) =>
  new Date(m + '-15T12:00:00').toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')

function TendenciaMercado({ t }: { t: Tendencia }) {
  if (!t.disponivel) {
    return <p className="nota">O histórico de requisitos ainda não está disponível. Ele começa a encher depois da próxima coleta.</p>
  }
  if (t.skills.length === 0) {
    return <p className="nota">Ainda não há requisitos arquivados neste recorte.</p>
  }
  const max = Math.max(1, ...t.skills.flatMap((x) => x.porMes))
  return (
    <div className="tendencia-rolagem">
      <table className="tendencia">
        <caption className="nota">Em quantas vagas cada skill apareceu por mês (vagas encerradas também contam).</caption>
        <thead>
          <tr>
            <th scope="col">Skill</th>
            {t.meses.map((m) => (
              <th key={m} scope="col">{mesCurto(m)}</th>
            ))}
            <th scope="col">Evolução</th>
          </tr>
        </thead>
        <tbody>
          {t.skills.map((x) => (
            <tr key={x.skill}>
              <th scope="row" title={`${x.vagas} vagas, obrigatória em ${x.obrigatoria}`}>{x.skill}</th>
              {x.porMes.map((v, i) => (
                <td key={t.meses[i]}>{v || '·'}</td>
              ))}
              <td><Faisca serie={x.porMes} max={max} /></td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Vagas</th>
            {t.vagasPorMes.map((v, i) => (
              <td key={t.meses[i]}>{v}</td>
            ))}
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

export function DashboardTela() {
  const [dias, setDias] = useState(30)
  const [segmento, setSegmento] = useState<Segmento | ''>('')
  const [d, setD] = useState<Dashboard | null>(null)
  const [t, setT] = useState<Tendencia | null>(null)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    setD(null)
    setErro(null)
    api.dashboard(dias, segmento || null).then(setD).catch((e: Error) => setErro(e.message))
  }, [dias, segmento])

  useEffect(() => {
    setT(null)
    api.tendencia(MESES_TENDENCIA, segmento || null).then(setT).catch(() => setT(null))
  }, [segmento])

  const gapsSeg = d?.gapsPorSegmento
    ? SEGMENTOS.filter((x) => d.gapsPorSegmento![x.valor] && (segmento === '' || segmento === x.valor))
    : []

  const total = (d ? agruparSegmentos(d.vagasPorSegmento) : []).reduce((a, b) => a + b.total, 0) ?? 0
  const cand = (p: 'DIEGO' | 'RAFAEL') => (d ? d.candidaturas[p].iniciadas + d.candidaturas[p].concluidas : 0)

  return (
    <main className="dash">
      <header className="dash-topo">
        <h1>Dashboard</h1>
        <div className="dash-filtros">
          <label className="dash-seg">
            <span>Segmento</span>
            <select value={segmento} onChange={(e) => setSegmento(e.target.value as Segmento | '')}>
              <option value="">Todos</option>
              {SEGMENTOS.map((x) => (
                <option key={x.valor} value={x.valor}>{x.rotulo}</option>
              ))}
            </select>
          </label>
          <div className="atalhos" role="group" aria-label="Período">
            {PERIODOS.map((p) => (
              <button key={p} className={`atalho ${dias === p ? 'ligado' : ''}`} aria-pressed={dias === p} onClick={() => setDias(p)}>
                {p} dias
              </button>
            ))}
          </div>
        </div>
      </header>
      {erro && (
        <p className="perfil-erro" role="alert">
          {erro}
        </p>
      )}
      {!d && !erro && <p className="nota">Carregando…</p>}
      {d && (
        <>
          <ul className="dash-kpis">
            {[
              ['Vagas no período', total],
              ['Match Diego', d.match.DIEGO + d.match.AMBOS],
              ['Match Rafael', d.match.RAFAEL + d.match.AMBOS],
              ['Match dos dois', d.match.AMBOS],
              ['Candidaturas', cand('DIEGO') + cand('RAFAEL')],
            ].map(([r, v]) => (
              <li key={r}>
                <strong>{v}</strong>
                <span>{r}</span>
              </li>
            ))}
          </ul>

          <section className="dash-gaps" aria-label="O que mais falta">
            <h2>O que mais falta</h2>
            <p className="nota">Skills que aparecem nas vagas recentes e ainda não estão no perfil. Comece pelas do topo.</p>
            <div className="dash-gaps-grade">
              {PESSOAS.map((p) => (
                <div key={p} className="dash-card">
                  <h3>{nome(p)}</h3>
                  {d.topGaps[p].length === 0 ? (
                    <p className="nota">Nenhuma skill faltando.</p>
                  ) : (
                    <Barras
                      cor="#fbbf24"
                      itens={d.topGaps[p].slice(0, 10).map((g) => ({ rotulo: g.skill, valor: g.vagas }))}
                    />
                  )}
                  <p className="nota">
                    Candidaturas: {d.candidaturas[p].iniciadas} iniciadas, {d.candidaturas[p].concluidas} concluídas
                  </p>
                </div>
              ))}
            </div>
          </section>

          {gapsSeg.length > 0 && (
            <section className="dash-card" aria-label="Gaps por segmento">
              <h2>Gaps por segmento</h2>
              <p className="nota">O que mais falta em cada área, para escolher onde vale estudar.</p>
              <div className="dash-gaps-grade">
                {gapsSeg.map((x) => (
                  <div key={x.valor} className="dash-seg-gaps">
                    <h3>{x.rotulo}</h3>
                    {PESSOAS.map((p) => {
                      const lista = d.gapsPorSegmento![x.valor][p] ?? []
                      return (
                        <p key={p} className="dash-seg-linha">
                          <strong>{nome(p)}:</strong>{' '}
                          {lista.length === 0 ? 'nada faltando' : lista.map((g) => `${g.skill} (${g.vagas})`).join(', ')}
                        </p>
                      )
                    })}
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="dash-card" aria-label="Tendência do mercado">
            <h2>Tendência do mercado{segmento ? `: ${ROTULO_SEG[segmento]}` : ''}</h2>
            {t ? <TendenciaMercado t={t} /> : <p className="nota">Carregando…</p>}
          </section>

          <div className="dash-grade">
            <section className="dash-card">
              <h2>Vagas por segmento</h2>
              <Barras
                cor="#818cf8"
                itens={agruparSegmentos(d.vagasPorSegmento).map((s) => ({ rotulo: ROTULO_SEG[s.segmento] ?? s.segmento, valor: s.total }))}
              />
            </section>
            <section className="dash-card">
              <h2>Vagas novas por dia</h2>
              <Dias dados={d.novasPorDia} />
            </section>
          </div>
        </>
      )}
    </main>
  )
}
