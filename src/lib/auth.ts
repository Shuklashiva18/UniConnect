import { SignJWT, jwtVerify } from "jose";

// Ensure we have a valid secret key
const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET || "local-dev-jwt-key-2026-uniconnect-secret-random-signature-key-change";
  return new TextEncoder().encode(secret);
};

/**
 * Sign a JWT payload containing user ID and email
 */
export async function signToken(payload: { userId: string; email: string }) {
  try {
    return await new SignJWT(payload)
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("7d") // Valid for 7 days
      .sign(getJwtSecret());
  } catch (error) {
    console.error("JWT Sign Error:", error);
    throw new Error("Failed to sign authentication token");
  }
}

/**
 * Verify and decode a JWT token string
 */
export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return payload as { userId: string; email: string };
  } catch (error) {
    return null;
  }
}

/**
 * Hash a password using native Web Crypto API (SHA-256)
 * This works in all JS runtimes (Node.js, Edge, Cloudflare, etc.) without native dependencies.
 */
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + "uniconnect-salt-string"); // Simple salt
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Check if the hashed password matches
 */
export async function comparePasswords(password: string, hash: string): Promise<boolean> {
  const hashedInput = await hashPassword(password);
  return hashedInput === hash;
}
