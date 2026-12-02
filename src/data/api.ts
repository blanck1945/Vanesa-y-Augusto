import { invitacionPathSegment } from '../lib/invitacionLink'
import { parseApiDateTime } from '../lib/fechaArgentina'

export type EstadoInvitacion = 'pendiente' | 'si' | 'no' | 'aun_no_lo_se'
export type LadoInvitacion = 'vanesa' | 'augusto' | 'patricia'

const LADOS_INVITACION: LadoInvitacion[] = ['vanesa', 'augusto', 'patricia']

function parseLadoInvitacion(value: string | null | undefined): LadoInvitacion | null {
  const v = (value ?? '').trim().toLowerCase()
  return (LADOS_INVITACION as string[]).includes(v) ? (v as LadoInvitacion) : null
}

export type Invitacion = {
  id: number
  nombre: string
  token: string
  slug: string
  estado: EstadoInvitacion
  lado: LadoInvitacion | null
  permitePareja: boolean
  /** Invitación tipo familia (ej. Familia Pérez). */
  esFamilia: boolean
  /** Cupo de personas del link (1, 2 o N si es familia). */
  maxInvitados: number
  nombreAcompanante: string | null
  restriccionesAlimentariasSi: boolean | null
  restriccionesAlimentarias: string | null
  email: string | null
  celular: string | null
  emailEnviadoAt: string | null
  respondidoAt: string | null
  createdAt: string
  updatedAt: string
  deletedAt: string | null
}

export type ImportacionCsvResultado = {
  creados: Invitacion[]
  errores: { fila: number; mensaje: string }[]
  resumen: { ok: number; fallidos: number }
}

export type FilaCsvPreview = {
  fila: number
  nombre: string
  email: string | null
  lado: LadoInvitacion
  permitePareja: boolean
}

export type FilaCsvExistente = FilaCsvPreview & {
  existenteId: number
  existenteNombre: string
}

export type PreviewImportacionCsv = {
  nuevos: FilaCsvPreview[]
  existentes: FilaCsvExistente[]
  errores: { fila: number; mensaje: string }[]
  resumen: { nuevos: number; existentes: number; invalidos: number }
}

export type RsvpInput = {
  estado: EstadoInvitacion
  nombreAcompanante?: string | null
  restriccionesAlimentariasSi: boolean
  restriccionesAlimentarias?: string | null
}

export type MuestraComentario = {
  id: number
  sectionId: string
  sectionLabel: string
  texto: string
  xPct: number
  yPct: number
  createdAt: string
}

export type UsuarioAdmin = {
  id: number
  nombre: string
  email: string
}

type ApiInvitationStatus = 'pending' | 'yes' | 'no' | 'unsure'

type ApiInvitation = {
  id: number
  name: string
  token: string
  slug?: string
  status: ApiInvitationStatus
  guestSide: LadoInvitacion | null
  allowsPlusOne: boolean
  isFamily?: boolean
  maxGuests?: number
  plusOneName: string | null
  hasDietaryRestrictions: boolean | null
  dietaryRestrictions: string | null
  email: string | null
  phone: string | null
  emailSentAt: string | null
  respondedAt: string | null
  createdAt: string
  updatedAt: string
  deletedAt: string | null
}

type ApiBulkImportResult = {
  created: ApiInvitation[]
  errors: { row: number; message: string }[]
  summary: { ok: number; failed: number }
}

type ApiBulkPreviewRow = {
  row: number
  name: string
  email: string | null
  guestSide: LadoInvitacion
  allowsPlusOne: boolean
}

type ApiBulkPreviewResult = {
  nuevos: ApiBulkPreviewRow[]
  existentes: (ApiBulkPreviewRow & { existingId: number; existingName: string })[]
  errores: { row: number; message: string }[]
  resumen: { nuevos: number; existentes: number; invalidos: number }
}

function mapPreviewRow(row: ApiBulkPreviewRow): FilaCsvPreview {
  return {
    fila: row.row,
    nombre: row.name,
    email: row.email,
    lado: row.guestSide,
    permitePareja: row.allowsPlusOne,
  }
}

const STATUS_FROM_API: Record<ApiInvitationStatus, EstadoInvitacion> = {
  pending: 'pendiente',
  yes: 'si',
  no: 'no',
  unsure: 'aun_no_lo_se',
}

const STATUS_TO_API: Record<EstadoInvitacion, ApiInvitationStatus> = {
  pendiente: 'pending',
  si: 'yes',
  no: 'no',
  aun_no_lo_se: 'unsure',
}

function mapInvitation(row: ApiInvitation): Invitacion {
  const esFamilia = row.isFamily === true
  const permitePareja = esFamilia ? false : row.allowsPlusOne
  const maxFromApi = typeof row.maxGuests === 'number' && row.maxGuests >= 1 ? Math.trunc(row.maxGuests) : null
  // Prefer side/family rules over a stale maxGuests=1 left by DEFAULT on column add.
  const maxInvitados = esFamilia
    ? Math.max(2, maxFromApi ?? 2)
    : permitePareja
      ? 2
      : 1
  return {
    id: row.id,
    nombre: row.name,
    token: row.token,
    slug: row.slug?.trim() || row.token,
    estado: STATUS_FROM_API[row.status] ?? 'pendiente',
    lado: parseLadoInvitacion(row.guestSide),
    permitePareja,
    esFamilia,
    maxInvitados,
    nombreAcompanante: row.plusOneName,
    restriccionesAlimentariasSi: row.hasDietaryRestrictions,
    restriccionesAlimentarias: row.dietaryRestrictions,
    email: row.email,
    celular: row.phone,
    emailEnviadoAt: row.emailSentAt,
    respondidoAt: row.respondedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    deletedAt: row.deletedAt,
  }
}

/** En dev siempre vacío → fetch relativo + proxy Vite a :3400 (evita CORS / Railway caído). */
export const API_BASE_URL: string = import.meta.env.DEV
  ? ''
  : (import.meta.env.API_BASE_URL?.trim() ?? '')

function apiPath(path: string): string {
  const base = API_BASE_URL.replace(/\/+$/, '')
  const normalized = path.startsWith('/') ? path : `/${path}`
  return base ? `${base}${normalized}` : normalized
}

export function isApiConfigured(): boolean {
  return API_BASE_URL.length > 0 || !import.meta.env.PROD
}

function apiMisconfiguredMessage(): string {
  return 'La galería no está conectada a la API. Falta configurar API_BASE_URL en Vercel y volver a desplegar.'
}

function apiUnreachableMessage(): string {
  if (import.meta.env.PROD) {
    return 'No se pudo conectar con la API. Configurá API_BASE_URL en Vercel (URL del backend en Railway).'
  }
  return 'No se pudo conectar con la API. ¿Está corriendo el backend? En otra terminal: cd backend-bridge && npm run start:dev (puerto 3400).'
}

async function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(input, init)
  } catch {
    throw new Error(apiUnreachableMessage())
  }
}

async function parseResponse<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') ?? ''
  const text = await res.text()
  let data: unknown = null

  if (text) {
    const looksJson =
      contentType.includes('json') ||
      text.trimStart().startsWith('{') ||
      text.trimStart().startsWith('[')
    if (looksJson) {
      try {
        data = JSON.parse(text)
      } catch {
        throw new Error('La API respondió con JSON inválido.')
      }
    }
  }

  if (!res.ok) {
    const message =
      typeof data === 'object' && data && 'message' in data && (data as { message?: unknown }).message
        ? String((data as { message?: unknown }).message)
        : `Error ${res.status}`
    throw new Error(message)
  }

  if (data === null && /^\s*</.test(text)) {
    throw new Error(apiMisconfiguredMessage())
  }

  return data as T
}

// ---- Invitaciones ----

export type InvitacionSortKey = 'nombre' | 'email' | 'lado' | 'respondidoAt'
export type InvitacionSortDir = 'asc' | 'desc'

function ladoEtiquetaOrden(l: LadoInvitacion | null | undefined): string {
  if (l === 'augusto') return 'Augusto'
  if (l === 'patricia') return 'Patricia'
  return 'Vanesa'
}

function compareInvitaciones(
  a: Invitacion,
  b: Invitacion,
  key: InvitacionSortKey,
  dir: InvitacionSortDir,
): number {
  let cmp = 0
  if (key === 'nombre') {
    cmp = a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' })
  } else if (key === 'email') {
    const ea = (a.email ?? '').trim().toLowerCase()
    const eb = (b.email ?? '').trim().toLowerCase()
    if (!ea && !eb) cmp = 0
    else if (!ea) cmp = 1
    else if (!eb) cmp = -1
    else cmp = ea.localeCompare(eb, 'es', { sensitivity: 'base' })
  } else if (key === 'lado') {
    cmp = ladoEtiquetaOrden(a.lado).localeCompare(ladoEtiquetaOrden(b.lado), 'es', { sensitivity: 'base' })
    if (cmp === 0) {
      cmp = a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' })
    }
  } else {
    const ta = a.respondidoAt ? parseApiDateTime(a.respondidoAt).getTime() : Number.NaN
    const tb = b.respondidoAt ? parseApiDateTime(b.respondidoAt).getTime() : Number.NaN
    const aOk = !Number.isNaN(ta)
    const bOk = !Number.isNaN(tb)
    if (!aOk && !bOk) cmp = 0
    else if (!aOk) cmp = 1
    else if (!bOk) cmp = -1
    else cmp = ta - tb
    if (cmp === 0) {
      cmp = a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' })
    }
  }
  return dir === 'asc' ? cmp : -cmp
}

export function sortInvitaciones(
  items: Invitacion[],
  key: InvitacionSortKey = 'nombre',
  dir: InvitacionSortDir = 'asc',
): Invitacion[] {
  return [...items].sort((a, b) => compareInvitaciones(a, b, key, dir))
}

export function sortInvitacionesPorNombre(items: Invitacion[]): Invitacion[] {
  return sortInvitaciones(items, 'nombre', 'asc')
}

export async function listInvitaciones(): Promise<Invitacion[]> {
  const rows = await parseResponse<ApiInvitation[]>(
    await fetch(apiPath('/api/invitations'), { cache: 'no-store' }),
  )
  return sortInvitacionesPorNombre(rows.map(mapInvitation))
}

export type CrearInvitacionInput = {
  nombre: string
  lado: LadoInvitacion
  permitePareja?: boolean
  esFamilia?: boolean
  maxInvitados?: number
}

export async function createInvitacion(
  nombreOrInput: string | CrearInvitacionInput,
  permitePareja?: boolean,
  lado?: LadoInvitacion,
): Promise<Invitacion> {
  const input: CrearInvitacionInput =
    typeof nombreOrInput === 'string'
      ? { nombre: nombreOrInput, permitePareja: !!permitePareja, lado: lado ?? 'vanesa' }
      : nombreOrInput
  const row = await parseResponse<ApiInvitation>(
    await fetch(apiPath('/api/invitations'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: input.nombre,
        allowsPlusOne: !!input.permitePareja && !input.esFamilia,
        isFamily: !!input.esFamilia,
        maxGuests: input.esFamilia ? input.maxInvitados : undefined,
        guestSide: input.lado,
      }),
    }),
  )
  return mapInvitation(row)
}

export async function updateInvitacion(
  id: number,
  nombre: string,
  permitePareja: boolean,
  lado: LadoInvitacion,
  email?: string | null,
  celular?: string | null,
  esFamilia?: boolean,
  maxInvitados?: number,
): Promise<Invitacion> {
  const body: Record<string, unknown> = {
    name: nombre,
    allowsPlusOne: !!permitePareja && !esFamilia,
    guestSide: lado,
  }
  if (esFamilia !== undefined) body.isFamily = esFamilia
  if (maxInvitados !== undefined) body.maxGuests = maxInvitados
  if (email !== undefined) body.email = email?.trim() || null
  if (celular !== undefined) body.phone = celular?.trim() || null
  const row = await parseResponse<ApiInvitation>(
    await fetch(apiPath(`/api/invitations/${id}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  )
  return mapInvitation(row)
}

export async function previewInvitacionesCsv(file: File): Promise<PreviewImportacionCsv> {
  const form = new FormData()
  form.append('file', file)
  const data = await parseResponse<ApiBulkPreviewResult>(
    await fetch(apiPath('/api/invitations/bulk/preview'), {
      method: 'POST',
      body: form,
    }),
  )
  return {
    nuevos: data.nuevos.map(mapPreviewRow),
    existentes: data.existentes.map((row) => ({
      ...mapPreviewRow(row),
      existenteId: row.existingId,
      existenteNombre: row.existingName,
    })),
    errores: data.errores.map((e) => ({ fila: e.row, mensaje: e.message })),
    resumen: data.resumen,
  }
}

export async function confirmarImportacionCsv(filas: FilaCsvPreview[]): Promise<ImportacionCsvResultado> {
  const data = await parseResponse<ApiBulkImportResult>(
    await fetch(apiPath('/api/invitations/bulk/confirm'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rows: filas.map((f) => ({
          name: f.nombre,
          email: f.email,
          guestSide: f.lado,
          allowsPlusOne: f.permitePareja,
        })),
      }),
    }),
  )
  return {
    creados: data.created.map(mapInvitation),
    errores: data.errors.map((e) => ({ fila: e.row, mensaje: e.message })),
    resumen: { ok: data.summary.ok, fallidos: data.summary.failed },
  }
}

export async function sendInvitacionEmail(id: number): Promise<Invitacion> {
  const row = await parseResponse<ApiInvitation>(
    await fetch(apiPath(`/api/invitations/${id}/send-email`), { method: 'POST' }),
  )
  return mapInvitation(row)
}

export async function sendInvitacionesPendientes(): Promise<{
  enviados: { id: number; email: string }[]
  errores: { id: number; mensaje: string }[]
  resumen: { ok: number; fallidos: number }
}> {
  const data = await parseResponse<{
    sent: { id: number; email: string }[]
    errors: { id: number; message: string }[]
    summary: { ok: number; failed: number }
  }>(await fetch(apiPath('/api/invitations/send-email/pending'), { method: 'POST' }))
  return {
    enviados: data.sent,
    errores: data.errors.map((e) => ({ id: e.id, mensaje: e.message })),
    resumen: { ok: data.summary.ok, fallidos: data.summary.failed },
  }
}

export const CSV_PLANTILLA_INVITADOS = 'nombre,email,lado,invita\nMaría López,maria@example.com,vanesa,si\nJuan Pérez,juan@example.com,augusto,no\n'

export async function deleteInvitacion(id: number): Promise<{ ok: true }> {
  return parseResponse(await fetch(apiPath(`/api/invitations/${id}`), { method: 'DELETE' }))
}

export async function resetRespuestaInvitacion(id: number): Promise<Invitacion> {
  const row = await parseResponse<ApiInvitation>(
    await apiFetch(apiPath(`/api/invitations/${id}/reset-rsvp`), {
      method: 'POST',
      cache: 'no-store',
    }),
  )
  return mapInvitation(row)
}

/** Slug (`maria-lopez`) o token hex legacy — la API acepta ambos. */
export async function getInvitacionByPublicKey(publicKey: string): Promise<Invitacion> {
  const row = await parseResponse<ApiInvitation>(
    await fetch(apiPath(`/api/invitations/by-token/${encodeURIComponent(publicKey)}`), {
      cache: 'no-store',
    }),
  )
  return mapInvitation(row)
}

/** @deprecated Usar getInvitacionByPublicKey */
export async function getInvitacionByToken(token: string): Promise<Invitacion> {
  return getInvitacionByPublicKey(token)
}

export async function rsvpInvitacion(
  publicKey: string,
  input: RsvpInput,
): Promise<Invitacion> {
  const row = await parseResponse<ApiInvitation>(
    await fetch(apiPath(`/api/invitations/by-token/${encodeURIComponent(publicKey)}/rsvp`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: STATUS_TO_API[input.estado],
        plusOneName: input.nombreAcompanante,
        hasDietaryRestrictions: input.restriccionesAlimentariasSi,
        dietaryRestrictions: input.restriccionesAlimentarias,
      }),
    }),
  )
  return mapInvitation(row)
}

// ---- Usuarios (login del dashboard) ----

export async function loginUsuario(email: string, password: string): Promise<UsuarioAdmin> {
  const data = await parseResponse<{ user: { id: number; name: string; email: string } }>(
    await apiFetch(apiPath('/api/users/login'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }),
  )
  return { id: data.user.id, nombre: data.user.name, email: data.user.email }
}

const DEFAULT_INVITE_PUBLIC_BASE = 'https://casamientovanesayaugusto.com'

let cachedInvitePublicBase: string | null = null

function invitePublicBaseFallback(): string {
  const fromVite = import.meta.env.VITE_INVITE_PUBLIC_BASE_URL?.trim()
  if (fromVite) return fromVite.replace(/\/+$/, '')
  const { origin } = window.location
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
    return DEFAULT_INVITE_PUBLIC_BASE
  }
  return origin.replace(/\/+$/, '')
}

/** Misma base que los emails (`INVITE_PUBLIC_BASE_URL` en la API). */
export async function getInvitePublicBaseUrl(): Promise<string> {
  if (cachedInvitePublicBase) return cachedInvitePublicBase
  try {
    const data = await parseResponse<{ publicBaseUrl: string }>(
      await fetch(apiPath('/api/invitations/public-link-base')),
    )
    const base = data.publicBaseUrl?.trim()
    if (base) {
      cachedInvitePublicBase = base.replace(/\/+$/, '')
      return cachedInvitePublicBase
    }
  } catch {
    /* API caída o sin backend — fallback abajo */
  }
  cachedInvitePublicBase = invitePublicBaseFallback()
  return cachedInvitePublicBase
}

export function invitacionLinkFor(inv: { slug: string; token?: string }): string {
  const origin = cachedInvitePublicBase ?? invitePublicBaseFallback()
  return `${origin.replace(/\/+$/, '')}/i/${invitacionPathSegment(inv)}`
}

// ---- Muestra / comentarios de testing ----

export async function listMuestraComentarios(): Promise<MuestraComentario[]> {
  return parseResponse(await fetch(apiPath('/api/muestra-comentarios')))
}

export async function createMuestraComentario(input: {
  sectionId: string
  sectionLabel: string
  texto: string
  xPct: number
  yPct: number
}): Promise<MuestraComentario> {
  return parseResponse(
    await fetch(apiPath('/api/muestra-comentarios'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }),
  )
}

export async function deleteMuestraComentario(id: number): Promise<{ ok: true }> {
  return parseResponse(
    await fetch(apiPath(`/api/muestra-comentarios/${id}`), { method: 'DELETE' }),
  )
}

export async function clearMuestraComentarios(): Promise<{ ok: true }> {
  return parseResponse(
    await fetch(apiPath('/api/muestra-comentarios'), { method: 'DELETE' }),
  )
}

// ---- Álbum colaborativo ----

type ApiAlbumItem = {
  id: number
  invitationId: number | null
  invitationName: string | null
  originalName: string
  storageKey: string
  mimeType: string
  sizeBytes: number
  createdAt: string
  url: string | null
}

export type AlbumItem = {
  id: number
  invitacionId: number | null
  invitacionNombre: string | null
  originalName: string
  storageKey: string
  mimeType: string
  sizeBytes: number
  createdAt: string
  url: string | null
}

function mapAlbumItem(row: ApiAlbumItem): AlbumItem {
  return {
    id: row.id,
    invitacionId: row.invitationId,
    invitacionNombre: row.invitationName,
    originalName: row.originalName,
    storageKey: row.storageKey,
    mimeType: row.mimeType,
    sizeBytes: row.sizeBytes,
    createdAt: row.createdAt,
    url: row.url,
  }
}

export function mediaUrl(url: string | null): string | null {
  if (!url) return null
  if (/^https?:\/\//i.test(url)) return url
  return apiPath(url)
}

export async function listAlbumItems(limit = 200): Promise<{ items: AlbumItem[] }> {
  if (import.meta.env.PROD && !API_BASE_URL) {
    throw new Error(apiMisconfiguredMessage())
  }

  let res: Response
  try {
    res = await fetch(apiPath(`/api/album-photos?limit=${limit}`))
  } catch {
    throw new Error('No se pudo conectar con el servidor de la galería.')
  }

  const data = await parseResponse<{ items?: ApiAlbumItem[] }>(res)
  if (!Array.isArray(data.items)) {
    throw new Error('La galería respondió con un formato inesperado.')
  }

  return { items: data.items.map(mapAlbumItem) }
}

export async function uploadAlbumFoto(
  file: File,
  token?: string,
): Promise<{ ok: true; id: number; originalName: string }> {
  if (import.meta.env.PROD && !API_BASE_URL) {
    throw new Error(apiMisconfiguredMessage())
  }

  const form = new FormData()
  form.append('file', file)
  if (token && token.trim()) form.append('token', token.trim())
  let res: Response
  try {
    res = await fetch(apiPath('/api/album-photos/upload'), {
      method: 'POST',
      body: form,
    })
  } catch {
    throw new Error(
      'No se pudo conectar con el servidor. ¿Está corriendo la API en el puerto 3400?',
    )
  }
  return parseResponse(res)
}

// ---- Sesión admin (localStorage, sin SDK externo) ----

const ADMIN_STORAGE_KEY = 'casamiento_admin_usuario'

export function getSesionAdmin(): UsuarioAdmin | null {
  try {
    const raw = localStorage.getItem(ADMIN_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as UsuarioAdmin) : null
  } catch {
    return null
  }
}

export function setSesionAdmin(usuario: UsuarioAdmin): void {
  localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(usuario))
}

export function clearSesionAdmin(): void {
  localStorage.removeItem(ADMIN_STORAGE_KEY)
}
