export function requireJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error(
      'JWT_SECRET is not set. Add a long random value to apps/api/.env — the server refuses to start with a default secret, since anyone who knows it could forge login tokens.',
    );
  }
  return secret;
}