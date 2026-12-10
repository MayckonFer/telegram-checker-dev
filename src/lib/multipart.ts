import type { AxiosRequestConfig } from 'axios'

/**
 * Axios instancia com Content-Type JSON por padrão.
 * Em FormData, removemos o header para o browser definir o boundary.
 */
export function multipartRequestConfig(
  extra?: AxiosRequestConfig,
): AxiosRequestConfig {
  return {
    ...extra,
    headers: {
      ...extra?.headers,
      'Content-Type': undefined,
    },
  }
}

export function appendJsonField(form: FormData, key: string, value: unknown) {
  if (value === undefined || value === null) return

  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    form.append(key, String(value))
    return
  }

  form.append(key, JSON.stringify(value))
}
