const ymdToParts = (ymd) => {
  if (!ymd) return null
  const [y, m, d] = ymd.split('-').map(Number)
  if (!y || !m || !d) return null
  return { y, m, d }
}

// Formata YYYY-MM-DD para "dd/mm/aaaa" sem criar Date (evita UTC shift).
export const formatDateBR = (ymd) => {
  const p = ymdToParts(ymd)
  if (!p) return '—'
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(p.d)}/${pad(p.m)}/${p.y}`
}

// "Hoje" no fuso local em formato YYYY-MM-DD (para inputs type=date).
export const todayISO = () => {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
