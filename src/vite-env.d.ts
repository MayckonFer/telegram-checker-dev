/// <reference types="vite/client" />

declare module "intl-tel-input/styles"

interface ImportMetaEnv {
  readonly VITE_API_BASE?: string
  readonly VITE_EVOLUTION_API_BASE: string
  readonly VITE_EVOLUTION_API_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
