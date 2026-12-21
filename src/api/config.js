export const API_URL = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '/api' : 'https://localhost:7100')).replace(/\/$/, '')
