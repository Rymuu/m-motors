import { Suspense } from 'react'
import VehicleCatalog from '@/components/VehicleCatalog'
import { DemoCatalog } from '@/demo/DemoPages'
import { fetchVehicles } from '@/lib/api'
import { isDemo } from '@/lib/config'

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>
}

export default async function VehiclesPage({ searchParams }: PageProps) {
  if (isDemo) {
    return (
      <Suspense>
        <DemoCatalog />
      </Suspense>
    )
  }

  const params = await searchParams
  const result = await fetchVehicles(params as Record<string, string>)

  return <VehicleCatalog result={result} params={params} />
}
