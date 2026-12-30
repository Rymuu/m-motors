'use client'

// Dans la vraie application, ces pages sont préparées par le serveur.
// Dans la démo, il n'y en a pas : le navigateur charge les mêmes composants.
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import type { PaginatedResponse, Vehicle } from '@m-motors/types'
import FeaturedVehicles from '@/components/FeaturedVehicles'
import VehicleCatalog from '@/components/VehicleCatalog'
import VehicleDetails from '@/components/VehicleDetails'
import { fetchVehicleById, fetchVehicles } from '@/lib/api'

type Result = PaginatedResponse<Vehicle>

function Loading() {
  return <p className="min-h-[60vh] py-16 text-center text-[#5B6B82]">Chargement...</p>
}

export function DemoFeaturedVehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])

  useEffect(() => {
    fetchVehicles({ limit: '3' }).then((result: Result) => setVehicles(result.data))
  }, [])

  return <FeaturedVehicles vehicles={vehicles} />
}

export function DemoCatalog() {
  const query = useSearchParams().toString()
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    fetchVehicles(Object.fromEntries(new URLSearchParams(query))).then(setResult)
  }, [query])

  if (!result) return <Loading />
  return <VehicleCatalog result={result} params={Object.fromEntries(new URLSearchParams(query))} />
}

export function DemoVehicle({ id }: { id: string }) {
  const [vehicle, setVehicle] = useState<Vehicle | null>(null)

  useEffect(() => {
    fetchVehicleById(id).then(setVehicle)
  }, [id])

  return vehicle ? <VehicleDetails vehicle={vehicle} /> : <Loading />
}
