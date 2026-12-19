import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let neonClient: NeonQueryFunction<false, false> | null = null;

export function getDatabase(): NeonQueryFunction<false, false> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured");
  }
  neonClient ??= neon(connectionString);
  return neonClient;
}
