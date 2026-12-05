export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000').replace(
  /\/$/,
  '',
);

/** El PDF lo exige: el Front envía el JWT_SECRET en el header X-Jwt-Secret de cada petición. */
export const JWT_SECRET = process.env.NEXT_PUBLIC_JWT_SECRET ?? '';
