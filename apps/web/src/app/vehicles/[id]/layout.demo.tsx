import { VEHICLE_IDS } from '@/demo/ids'

// Pris en compte seulement par la version de démonstration (voir next.config.ts)
export function generateStaticParams() {
  return VEHICLE_IDS.map(id => ({ id }))
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
