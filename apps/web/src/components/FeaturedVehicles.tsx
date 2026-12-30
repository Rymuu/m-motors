import Link from 'next/link'
import type { Vehicle } from '@m-motors/types'
import { FUEL_LABELS } from '@/lib/labels'

export default function FeaturedVehicles({ vehicles }: { vehicles: Vehicle[] }) {
  if (vehicles.length === 0) return null

  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <h2 className="[font-family:var(--font-sora)] text-2xl sm:text-3xl font-bold text-[#0E2A6B] mb-2">
          Véhicules disponibles
        </h2>
        <p className="text-[#5B6B82] mb-8">Une sélection de nos meilleures offres du moment.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles.map(v => (
            <Link
              key={v.id}
              href={`/vehicles/${v.id}`}
              className="bg-[#F5F8FD] rounded-2xl overflow-hidden no-underline hover:shadow-md transition-shadow border border-[#E4E9F2]"
            >
              <div className="bg-[#EEF3FF] h-44 flex items-center justify-center overflow-hidden">
                <img
                  src={v.images?.[0] ?? 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&q=80'}
                  alt={`${v.brand} ${v.model}`}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    v.listingType === 'purchase'
                      ? 'bg-[#0E2A6B] text-white'
                      : 'bg-[#2563EB] text-white'
                  }`}>
                    {v.listingType === 'purchase' ? 'ACHAT' : 'LLD-OA'}
                  </span>
                </div>

                <h3 className="[font-family:var(--font-sora)] font-bold text-[#0E2A6B] text-lg">
                  {v.brand} {v.model}
                </h3>
                <p className="text-[#5B6B82] text-sm">
                  {v.year} · {v.mileage.toLocaleString('fr-FR')} km · {FUEL_LABELS[v.fuelType] ?? v.fuelType}
                </p>
                <p className="[font-family:var(--font-sora)] font-bold text-[#2563EB] text-xl mt-3">
                  {v.price.toLocaleString('fr-FR')} €
                  {v.listingType === 'rental' && <span className="text-sm font-normal">/mois</span>}
                </p>
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link
            href="/vehicles"
            className="inline-flex items-center border-2 border-[#2563EB] text-[#2563EB] hover:bg-[#2563EB]/5 font-bold text-[15px] px-8 py-3 rounded-full transition-colors no-underline"
          >
            Voir tous les véhicules
          </Link>
        </div>
      </div>
    </section>
  )
}
