export function exportToCsv<T extends Record<string, unknown>>(
  filename: string,
  rows: T[],
  headers: { key: keyof T; label: string }[],
) {
  if (!rows.length) return

  const escapeCell = (value: unknown) => {
    let text = String(value ?? '')
    // Prevent spreadsheet formula injection from user-provided text fields.
    if (typeof value === 'string' && /^[\s]*[=+@-]/.test(value)) text = `'${text}`
    return `"${text.replace(/"/g, '""')}"`
  }

  const csvHeader = headers.map(({ label }) => escapeCell(label)).join(',')
  const csvRows = rows.map((row) => headers.map(({ key }) => escapeCell(row[key])).join(','))
  const blob = new Blob(['\uFEFF', [csvHeader, ...csvRows].join('\r\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}
