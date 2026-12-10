type ClipboardRowField = {
  label: string
  value: string | number
}

export function formatRowForClipboard(fields: ClipboardRowField[]): string {
  const headers = fields.map((field) => field.label)
  const values = fields.map((field) => String(field.value))

  return `${headers.join('\t')}\n${values.join('\t')}`
}
