function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Thiếu env ${key}`);
  }
  return value;
}

export const API_URL = requireEnv('API_URL');
