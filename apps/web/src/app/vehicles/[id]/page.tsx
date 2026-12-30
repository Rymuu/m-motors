import { notFound } from 'next/navigation'
import type { Vehicle } from '@m-motors/types'
import VehicleDetails from '@/components/VehicleDetails'
import { DemoVehicle } from '@/demo/DemoPages'
import { fetchVehicleById } from '@/lib/api'
import { isDemo } from '@/lib/config'

type PageProps = {
  params: Promise<{ id: string }>
}

export default async function VehicleDetailPage({ params }: PageProps) {
  const { id } = await params
  if (isDemo) return <DemoVehicle id={id} />

  const vehicle: Vehicle | null = await fetchVehicleById(id)

  if (!vehicle) notFound()

  return <VehicleDetails vehicle={vehicle} />
}
