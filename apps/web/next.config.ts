import type { NextConfig } from "next";

// Démo pour GitHub Pages : site statique, sans serveur (voir src/demo).
// Les fichiers *.demo.tsx ne comptent que pour elle.
const demoConfig: NextConfig = {
  output: 'export',
  basePath: process.env.NEXT_PUBLIC_BASE_PATH,
  trailingSlash: true,
  pageExtensions: ['tsx', 'ts', 'demo.tsx'],
};

const nextConfig: NextConfig = process.env.NEXT_PUBLIC_DEMO === '1' ? demoConfig : {
  output: 'standalone',
};

export default nextConfig;
