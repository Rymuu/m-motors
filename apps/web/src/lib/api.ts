import { API_URL, isDemo } from '@/lib/config'

/** Tous les appels à l'API passent par ici. */
export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  if (isDemo) {
    // Démo sur GitHub Pages : pas de serveur, l'API est jouée dans le navigateur
    const { demoFetch } = await import('@/demo/api')
    return demoFetch(path, init)
  }
  return fetch(`${API_URL}${path}`, init)
}

export async function fetchVehicles(searchParams?: Record<string, string>) {
  const params = new URLSearchParams(searchParams)
  const res = await apiFetch(`/vehicles?${params.toString()}`, {
    cache: 'no-store',
  })

  if (!res.ok) {
    throw new Error('Failed to fetch vehicles')
  }

  return res.json()
}

export async function fetchVehicleById(id: string) {
  const res = await apiFetch(`/vehicles/${id}`, {
    cache: 'no-store',
  })

  if (res.status === 404) return null
  if (!res.ok) throw new Error('Failed to fetch vehicle')

  return res.json()
}
