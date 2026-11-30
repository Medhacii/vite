import { useMemo, useState } from 'react'
import { useI18n } from '../i18n'
import { Notice, PageHeader } from '../components/ui'
import { Icon } from '../components/Icon'

export function monthMatrix(year: number, month: number, weekStartsOn: 0 | 1 | 6): Array<Date | null> {
  const first = new Date(year, month, 1)
  const days = new Date(year, month + 1, 0).getDate()
  const offset = (first.getDay() - weekStartsOn + 7) % 7
  const cells: Array<Date | null> = Array(offset).fill(null)
  for (let d = 1; d <= days; d++) cells.push(new Date(year, month, d))
  while (cells.length % 7) cells.push(null)
  return cells
}

export function Calendar() {
  const { t, lang } = useI18n()
  const today = new Date()
  const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() })
  const weekStart: 0 | 1 | 6 = lang === 'ar' ? 6 : lang === 'fr' ? 1 : 0
  const cells = useMemo(() => monthMatrix(cursor.y, cursor.m, weekStart), [cursor, weekStart])
  const locale = lang === 'ar' ? 'ar' : lang
  const title = new Date(cursor.y, cursor.m, 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' })
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 7 + weekStart + i).toLocaleDateString(locale, { weekday: 'narrow' }))
  const shift = (delta: number) => setCursor(({ y, m }) => { const d = new Date(y, m + delta, 1); return { y: d.getFullYear(), m: d.getMonth() } })

  return (
    <div className="stack">
      <PageHeader title={t('calendar.title')} />
      <div className="card">
        <div className="row-between cal-head">
          <button type="button" className="icon-btn flip-rtl" onClick={() => shift(-1)} aria-label="previous">‹</button>
          <strong>{title}</strong>
          <button type="button" className="icon-btn flip-rtl" onClick={() => shift(1)} aria-label="next">›</button>
        </div>
        <div className="cal-grid">
          {weekdays.map((w, i) => <div key={i} className="cal-weekday">{w}</div>)}
          {cells.map((d, i) => (
            <div key={i} className={`cal-cell${d && d.toDateString() === today.toDateString() ? ' today' : ''}`}>
              {d?.toLocaleDateString(locale, { day: 'numeric' })}
            </div>
          ))}
        </div>
      </div>
      <p className="muted center"><Icon name="calendar" size={16} /> {t('calendar.empty')}</p>
      <Notice>{t('list.pending')}</Notice>
    </div>
  )
}
