// Exportação do ranking para CSV e PDF (via janela de impressão do navegador).
// Sem dependências externas — gera artefatos auditáveis a partir do resultado.

import type { Dimension, RankingResult } from '@/domain/types'
import { DIMENSIONS } from '@/domain/types'

function rows(results: RankingResult[]) {
  const header = ['Posicao', 'Projeto', 'Proximidade(%)', ...DIMENSIONS]
  const body = results.map((r) => [
    String(r.rank),
    r.projectName,
    (r.closeness * 100).toFixed(1),
    ...DIMENSIONS.map((d: Dimension) => String(r.dimensionScores[d])),
  ])
  return { header, body }
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function exportRankingCsv(results: RankingResult[]) {
  const { header, body } = rows(results)
  const escape = (v: string) => (/[",;\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)
  const csv = [header, ...body].map((line) => line.map(escape).join(';')).join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  triggerDownload(blob, `validai-ranking-${new Date().toISOString().slice(0, 10)}.csv`)
}

export function exportRankingPdf(results: RankingResult[], subtitle?: string) {
  const { header, body } = rows(results)
  const th = header.map((h) => `<th>${h}</th>`).join('')
  const trs = body
    .map((line) => `<tr>${line.map((c) => `<td>${c}</td>`).join('')}</tr>`)
    .join('')
  const date = new Date().toLocaleString('pt-BR')

  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
    <title>Validaí — Ranking</title>
    <style>
      body{font-family:Arial,Helvetica,sans-serif;color:#0f172a;padding:32px}
      h1{color:#2056eb;margin:0 0 4px;font-size:20px}
      p{color:#64748b;margin:0 0 20px;font-size:13px}
      table{width:100%;border-collapse:collapse;font-size:13px}
      th,td{border:1px solid #e2e8f0;padding:8px 10px;text-align:left}
      th{background:#eff5ff;color:#1a45d8}
      tr:first-child td{font-weight:700}
    </style></head><body>
    <h1>Validaí — Ranking de Projetos</h1>
    <p>${subtitle ? subtitle + ' · ' : ''}Gerado em ${date} · método AHP + TOPSIS</p>
    <table><thead><tr>${th}</tr></thead><tbody>${trs}</tbody></table>
    <script>window.onload=function(){window.print()}</script>
    </body></html>`

  const win = window.open('', '_blank')
  if (!win) return false
  win.document.write(html)
  win.document.close()
  return true
}
