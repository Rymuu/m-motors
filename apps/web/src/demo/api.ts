// L'API de la démo : mêmes adresses et mêmes règles que apps/api, mais dans le
// navigateur. Rien n'est envoyé : ni les fichiers déposés (seul leur type est
// noté), ni les mots de passe (ils ne sont pas enregistrés ni vérifiés).
import type { Application, ApplicationStatus, DocumentType, UserRole, Vehicle } from '@m-motors/types'
import { APPLICATION_IDS, VEHICLE_IDS } from './ids'
import { DEMO_KEY } from './key'
import { SEED_VEHICLES } from './vehicles'

type DemoUser = { id: string; firstName: string; lastName: string; email: string; role: UserRole }
type Db = { users: DemoUser[]; vehicles: Vehicle[]; applications: Application[] }

const REQUIRED_DOCS: DocumentType[] = ['id_card', 'proof_of_address', 'proof_of_income', 'bank_details']

function seed(): Db {
  const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000)

  const application = (
    id: string, userId: string, vehicleId: string, type: Application['type'],
    status: ApplicationStatus, docs: number, days: number
  ): Application => ({
    id, userId, vehicleId, type, status, createdAt: daysAgo(days), updatedAt: daysAgo(days),
    documents: REQUIRED_DOCS.slice(0, docs).map(doc => ({
      id: `${id}-${doc}`, applicationId: id, type: doc, fileUrl: '', uploadedAt: daysAgo(days),
    })),
  })

  return {
    users: [
      { id: '1', firstName: 'Admin', lastName: 'M-Motors', email: 'admin@m-motors.com', role: 'admin' },
      { id: '2', firstName: 'Sophie', lastName: 'Martin', email: 'client@m-motors.com', role: 'client' },
      { id: '3', firstName: 'Karim', lastName: 'Benali', email: 'karim.benali@example.com', role: 'client' },
    ],
    vehicles: SEED_VEHICLES.map((vehicle, i) => ({
      ...vehicle, id: VEHICLE_IDS[i], status: 'available', createdAt: daysAgo(30), updatedAt: daysAgo(30),
    })),
    applications: [
      application('1', '2', '6', 'purchase', 'submitted', 2, 1),
      application('2', '3', '5', 'rental', 'under_review', 4, 4),
    ],
  }
}

function load(): Db {
  try {
    const saved = localStorage.getItem(DEMO_KEY)
    if (saved) return JSON.parse(saved)
  } catch {
    // Stockage illisible ou bloqué : on repart des données d'exemple
  }
  return seed()
}

let db: Db | null = null

function save() {
  try {
    localStorage.setItem(DEMO_KEY, JSON.stringify(db))
  } catch {
    // Stockage bloqué : les changements durent le temps de la visite
  }
}

const reply = (data: unknown, status = 200) => Response.json(data, { status })
const refuse = (status: number, message: string) => reply({ message }, status)

function paginate<T>(all: T[], params: URLSearchParams, defaultLimit: number) {
  const page = Number(params.get('page')) || 1
  const limit = Number(params.get('limit')) || defaultLimit
  return {
    data: all.slice((page - 1) * limit, page * limit),
    currentPage: page,
    totalPages: Math.ceil(all.length / limit),
    totalItems: all.length,
    limit,
  }
}

function searchVehicles(vehicles: Vehicle[], params: URLSearchParams) {
  const brand = params.get('brand')?.toLowerCase()
  const min = Number(params.get('minPrice')) || 0
  const max = Number(params.get('maxPrice')) || Infinity
  const matches = (key: 'listingType' | 'fuelType' | 'transmission', vehicle: Vehicle) =>
    !params.get(key) || vehicle[key] === params.get(key)

  return vehicles.filter(v =>
    v.status === 'available' &&
    (!brand || v.brand.toLowerCase().includes(brand)) &&
    v.price >= min && v.price <= max &&
    matches('listingType', v) && matches('fuelType', v) && matches('transmission', v)
  )
}

export async function demoFetch(path: string, init?: RequestInit): Promise<Response> {
  db ??= load()
  const { users, vehicles, applications } = db
  const url = new URL(path, 'http://demo')
  const [root, id, action] = url.pathname.split('/').slice(1)
  const method = init?.method ?? 'GET'
  const body = typeof init?.body === 'string' ? JSON.parse(init.body) : {}

  const done = (data: unknown, status = 200) => {
    save()
    return reply(data, status)
  }

  // Accès libre
  if (root === 'vehicles') {
    if (!id) return reply(paginate(searchVehicles(vehicles, url.searchParams), url.searchParams, 12))
    const vehicle = vehicles.find(v => v.id === id)
    return vehicle ? reply(vehicle) : refuse(404, 'Vehicle not found')
  }
  if (root === 'auth') {
    const known = users.find(u => u.email === String(body.email).toLowerCase())
    if (id === 'login') return known ? reply({ token: known.id, user: known }) : refuse(401, 'Invalid credentials')
    if (known) return refuse(409, 'Email already in use')
    const user: DemoUser = {
      id: String(users.length + 1), firstName: body.firstName, lastName: body.lastName,
      email: String(body.email).toLowerCase(), role: 'client',
    }
    users.push(user)
    return done(user, 201)
  }

  // Le reste demande d'être connecté
  const token = new Headers(init?.headers).get('Authorization')?.replace('Bearer ', '')
  const user = users.find(u => u.id === token)
  if (!user) return refuse(401, 'Unauthorized')

  const full = (application: Application) => ({
    ...application,
    vehicle: vehicles.find(v => v.id === application.vehicleId),
    user: users.find(u => u.id === application.userId),
  })
  const newestFirst = (list: Application[]) =>
    [...list].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).map(full)

  if (root === 'applications') {
    if (method === 'POST' && !id) {
      const vehicle = vehicles.find(v => v.id === body.vehicleId)
      if (user.role === 'admin') return refuse(403, 'Les administrateurs ne peuvent pas déposer de dossier.')
      if (!vehicle) return refuse(404, 'Vehicle not found')
      if (vehicle.status !== 'available') return refuse(409, 'Vehicle not available')
      const nextId = APPLICATION_IDS[applications.length]
      if (!nextId) return refuse(409, 'La démo est pleine : remets-la à zéro pour continuer.')
      const now = new Date()
      const created: Application = {
        id: nextId, userId: user.id, vehicleId: vehicle.id, type: body.type,
        status: 'submitted', documents: [], createdAt: now, updatedAt: now,
      }
      applications.push(created)
      return done(created, 201)
    }
    if (id === 'me') return reply(newestFirst(applications.filter(a => a.userId === user.id)))

    const application = applications.find(a => a.id === id)
    if (!application) return refuse(404, 'Application not found')
    if (application.userId !== user.id && user.role !== 'admin') return refuse(403, 'Unauthorized')

    if (action === 'documents' && init?.body instanceof FormData) {
      const type = init.body.get('type') as DocumentType
      const document = { id: `${id}-${type}`, applicationId: id, type, fileUrl: '', uploadedAt: new Date() }
      application.documents = [...application.documents.filter(d => d.type !== type), document]
      return done(document, 201)
    }
    return reply(full(application))
  }

  if (root === 'admin') return admin(user, url, method, body, done, newestFirst)
  return refuse(404, 'Not found')
}

function admin(
  user: DemoUser, url: URL, method: string, body: { status?: string; listingType?: string },
  done: (data: unknown) => Response, newestFirst: (list: Application[]) => unknown[]
): Response {
  if (user.role !== 'admin') return refuse(403, 'Forbidden')
  const { vehicles, applications } = db!
  const [, resource, id, action] = url.pathname.split('/').slice(1)

  if (method === 'GET') {
    return reply(paginate(resource === 'vehicles' ? vehicles : newestFirst(applications), url.searchParams, 20 * (resource === 'vehicles' ? 1 : 2)))
  }

  if (resource === 'vehicles') {
    const vehicle = vehicles.find(v => v.id === id)
    if (!vehicle) return refuse(404, 'Vehicle not found')
    return done(Object.assign(vehicle, action === 'status' ? { status: body.status } : { listingType: body.listingType }))
  }

  const application = applications.find(a => a.id === id)
  if (!application) return refuse(404, 'Application not found')
  if (body.status === 'approved' && application.documents.length < REQUIRED_DOCS.length) {
    return refuse(400, 'Le dossier est incomplet — 4 documents requis avant validation.')
  }
  // Valider un dossier retire le véhicule de la vente, le refuser l'y remet
  const vehicle = vehicles.find(v => v.id === application.vehicleId)
  if (vehicle && body.status === 'approved') vehicle.status = application.type === 'purchase' ? 'sold' : 'rented'
  if (vehicle && body.status === 'rejected') vehicle.status = 'available'
  return done(Object.assign(application, { status: body.status }))
}
