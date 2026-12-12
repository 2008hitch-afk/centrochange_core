export type Row = Record<string, unknown>
export type Center = { name: string; branch: string }
export type Practitioner = { name: string; practitioner_name: string; first_name?: string; last_name?: string; status?: string }
export type Patient = { name: string; patient_name: string; first_name?: string; last_name?: string }
export type Service = { name: string; cc_service_color?: string; allowed_practitioners?: string[]; cc_service_label?: string; cc_service_item?: string; cc_price_snapshot?: number; cc_currency_snapshot?: string; duration?: number; configured_first_meeting_mode?: 'sede' | 'online'; public_first_meeting_mode?: 'sede' | 'online' }
export type AgendaSlot = { center: string; practitioner: string; appointment_date: string; appointment_time: string; services: string[] }
export type AgendaResource = { id: string; practitioner: string; center: string; title: string; centerLabel: string }
export type Appointment = { name: string; cc_service_color?: string; appointment_type?: string; patient: string; patient_name: string; patient_first_name?: string; patient_last_name?: string; practitioner: string; practitioner_name: string; cc_center: string; appointment_date: string; appointment_time: string; duration: number; status: string; cc_closure_state?: string; cc_economic_state?: string; cc_paid?: number; cc_performed?: number; cc_late_cancellation?: number; cc_service_label?: string; cc_price_snapshot?: number; cc_currency_snapshot?: string; cc_classified_future?: boolean; cc_classified_to_close?: boolean }
export type PaymentBlocker = { center: string; reference_doctype: 'Sales Invoice' | 'Patient Appointment'; reference_name: string; amount: number; currency: string; due_date: string; original_due_date: string }
export type ReschedulePaymentBlock = { blocked: boolean; can_override: boolean; debts: PaymentBlocker[] }
export type Boot = { center: string; centers: Center[]; patients: Patient[]; practitioners: Practitioner[]; services: Service[]; packages: Row[]; payment_methods: string[]; roles: string[]; is_manager?: boolean; demo_labels?: Record<string, string> }
export type FinanceBoot = { center: string; centers: Center[]; can_write: boolean; is_manager: boolean; customers: Row[]; suppliers: Row[]; accounts: Row[]; practitioners: Practitioner[]; items: Row[]; assignees: string[]; simulation_only: boolean; fiscal_verified: boolean; demo_labels?: Record<string, string> }

const prefix = 'centrochange_core.'
async function sessionExpired() {
  if (location.pathname !== '/premium') return false
  try {
    const response = await fetch('/api/method/frappe.auth.get_logged_user', {
      credentials: 'same-origin', headers: { Accept: 'application/json' }
    })
    if (response.status === 401 || response.status === 403) return true
    if (!response.ok) return false
    return (await response.json()).message === 'Guest'
  } catch { return false }
}
export async function call<T>(method: string, args: Row = {}, write = false): Promise<T> {
  const url = '/api/method/' + (method.startsWith('frappe.') || method === 'logout' ? method : prefix + method)
  const headers: Record<string, string> = { Accept: 'application/json' }
  const options: RequestInit = { credentials: 'same-origin', headers, method: write ? 'POST' : 'GET' }
  if (write) {
    const token = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content
    if (!token) throw new Error('Sessione scaduta. Ricarica la pagina.')
    headers['X-Frappe-CSRF-Token'] = token
    headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(args)
  }
  const query = new URLSearchParams(Object.entries(args).map(([key, value]) => [key, typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value ?? '')]))
  let response: Response
  try { response = await fetch(write ? url : `${url}?${query}`, options) }
  catch { throw new Error('Connessione non disponibile. Riprova.') }
  let payload = await response.json().catch(() => ({}))
  // Frappe rejects an invalid CSRF token before executing the requested write.
  // A concurrent first page load can rotate the session token; refresh the
  // authenticated same-origin shell and retry that rejected request once only.
  if (write && (response.status === 400 || response.status === 403) && payload.exc_type === 'CSRFTokenError') {
    let fresh: Response
    try { fresh = await fetch('/premium', { credentials: 'same-origin', cache: 'no-store' }) }
    catch { throw new Error('Connessione non disponibile. Riprova.') }
    if (!fresh.ok || fresh.redirected || new URL(fresh.url).origin !== location.origin) {
      throw new Error('Sessione scaduta. Accedi di nuovo.')
    }
    const token = new DOMParser().parseFromString(await fresh.text(), 'text/html')
      .querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content
    if (!token) throw new Error('Sessione scaduta. Accedi di nuovo.')
    const meta = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
    if (meta) meta.content = token
    headers['X-Frappe-CSRF-Token'] = token
    try { response = await fetch(url, options) }
    catch { throw new Error('Connessione non disponibile. Riprova.') }
    payload = await response.json().catch(() => ({}))
  }
  if (!response.ok || payload.exc) {
    if (response.status === 401 || response.status === 403) {
      if (await sessionExpired()) {
        location.replace('/login?redirect-to=/premium')
        throw new Error('Sessione scaduta. Accedi di nuovo.')
      }
      throw new Error('Accesso negato. Verifica i permessi.')
    }
    let message = 'Operazione non riuscita. Verifica i dati e riprova.'
    try {
      const server = JSON.parse(payload._server_messages ?? '[]')
      const last = JSON.parse(server.at(-1) ?? '{}')
      if (last.message && typeof last.message === 'string') message = last.message.replace(/<[^>]*>/g, '')
    } catch { /* generic error retained */ }
    throw new Error(message)
  }
  return payload.message as T
}

export const ops = <T>(name: string, args: Row = {}, write = false) => call<T>('operations.' + name, args, write)
export const finance = <T>(name: string, args: Row = {}, write = false) => call<T>('finance.' + name, args, write)
export const schedule = <T>(name: string, args: Row = {}, write = false) => call<T>('scheduling.' + name, args, write)
export const requestKey = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('')
export const romeDateAt = (at: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(at)
export const romeToday = () => romeDateAt(new Date())
export const recentPaymentStart = () => {
  const [year, month, day] = romeToday().split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day) - 90 * 86_400_000).toISOString().slice(0, 10)
}
export const displayDate = (value: unknown) => { const iso = String(value ?? '').slice(0, 10); return /^\d{4}-\d\d-\d\d$/.test(iso) ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : String(value ?? '') }
export const money = (value: unknown, currency = 'EUR') => value == null ? 'Da definire' : new Intl.NumberFormat('it-IT', { style: 'currency', currency }).format(Number(value))
export const time = (value: unknown) => String(value ?? '').slice(0, 5)

export function parseRomeAppointmentUtcMs(dateStr: string, timeStr?: string): number {
  const [y, m, d] = dateStr.split('-').map(Number)
  const [hh, mm, ss = 0] = (timeStr || '00:00:00').split(':').map(Number)
  const targetUtcGuess = Date.UTC(y, m - 1, d, hh, mm, ss)
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Rome',
    year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric',
    hour12: false
  })
  const parts = formatter.formatToParts(new Date(targetUtcGuess))
  const p: Record<string, number> = {}
  for (const part of parts) {
    if (part.type !== 'literal') p[part.type] = Number(part.value)
  }
  const asRomeUtc = Date.UTC(p.year, p.month - 1, p.day, (p.hour || 0) % 24, p.minute || 0, p.second || 0)
  const offsetMs = asRomeUtc - targetUtcGuess
  return targetUtcGuess - offsetMs
}

export function computeCancellationNotice(dateStr: string, timeStr?: string, nowMs = Date.now()) {
  const appStartUtcMs = parseRomeAppointmentUtcMs(dateStr, timeStr)
  const diffMs = appStartUtcMs - nowMs
  const diffSeconds = diffMs / 1000
  // Exactly 48 hours = 172800 seconds
  const isTimely = diffSeconds >= 172800
  let noticeDisplay = ''
  if (diffSeconds <= 0) {
    noticeDisplay = 'Orario di inizio già superato'
  } else if (diffSeconds < 3600) {
    noticeDisplay = 'Meno di 1 ora'
  } else {
    const totalMinutes = Math.floor(diffSeconds / 60)
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    noticeDisplay = `${hours} ore e ${minutes} min`
  }
  return { diffSeconds, isTimely, noticeDisplay }
}

