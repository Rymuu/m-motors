'use client'

import { BASE_PATH, COOKIE_PATH } from '@/lib/config'
import { DEMO_KEY } from '@/demo/key'

export default function DemoBanner() {
  function reset() {
    localStorage.removeItem(DEMO_KEY)
    document.cookie = `token=; path=${COOKIE_PATH}; max-age=0`
    document.cookie = `user=; path=${COOKIE_PATH}; max-age=0`
    window.location.assign(`${BASE_PATH}/`)
  }

  return (
    <div className="bg-[#0E2A6B] text-white text-xs sm:text-sm px-4 py-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center">
      <span>Démo : les données sont inventées et rien n&apos;est envoyé. N&apos;y mets pas de vraies informations.</span>
      <button type="button" onClick={reset} className="font-semibold underline underline-offset-2 cursor-pointer">
        Remettre à zéro
      </button>
    </div>
  )
}
