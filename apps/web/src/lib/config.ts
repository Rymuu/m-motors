export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

/** Version de démonstration publiée sur GitHub Pages (voir src/demo). */
export const isDemo = process.env.NEXT_PUBLIC_DEMO === '1'

/** Sous-dossier où le site est servi (« /m-motors » sur GitHub Pages, vide ailleurs). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

/** Les cookies de session restent limités au site. */
export const COOKIE_PATH = BASE_PATH || '/'
