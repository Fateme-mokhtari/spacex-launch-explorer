// Only the variables declared here can be read from import.meta.env
interface ViteTypeOptions {
  strictImportMetaEnv: unknown;
}

interface ImportMetaEnv {
  /** Optional API base URL without a trailing slash, set in .env.local */
  readonly VITE_API_BASE_URL?: string;
}
