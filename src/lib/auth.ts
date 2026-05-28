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
 * Hash a password securely using PBKDF2 via the native Web Crypto API.
 * Uses 100,000 iterations of HMAC-SHA256 with a random salt.
 * Output is formatted as pbkdf2_sha256$iterations$salt$hash.
 */
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const passwordBuffer = encoder.encode(password);
  
  const importKey = await crypto.subtle.importKey(
    "raw",
    passwordBuffer,
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  
  const pbkdf2Params = {
    name: "PBKDF2",
    salt: salt,
    iterations: 100000,
    hash: "SHA-256"
  };
  
  const derivedBits = await crypto.subtle.deriveBits(
    pbkdf2Params,
    importKey,
    256 // 32 bytes (256 bits)
  );
  
  const saltHex = Array.from(salt).map(b => b.toString(16).padStart(2, "0")).join("");
  const hashHex = Array.from(new Uint8Array(derivedBits)).map(b => b.toString(16).padStart(2, "0")).join("");
  
  return `pbkdf2_sha256$100000$${saltHex}$${hashHex}`;
}

/**
 * Check if the password matches a secure PBKDF2 hash.
 * Provides backwards compatibility for simple seed passwords.
 */
export async function comparePasswords(password: string, hash: string): Promise<boolean> {
  try {
    if (!hash.startsWith("pbkdf2_sha256$")) {
      // Compatibility fallback for pre-seeded simple hashes (e.g. 'mockpassword')
      const encoder = new TextEncoder();
      const data = encoder.encode(password + "uniconnect-salt-string");
      const hashBuffer = await crypto.subtle.digest("SHA-256", data);
      const hashHex = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
      return hashHex === hash || password === hash;
    }

    const parts = hash.split("$");
    if (parts.length !== 4) return false;

    const iterations = parseInt(parts[1], 10);
    const saltHex = parts[2];
    const hashHex = parts[3];

    const salt = new Uint8Array(saltHex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
    const encoder = new TextEncoder();
    const passwordBuffer = encoder.encode(password);

    const importKey = await crypto.subtle.importKey(
      "raw",
      passwordBuffer,
      "PBKDF2",
      false,
      ["deriveBits"]
    );

    const pbkdf2Params = {
      name: "PBKDF2",
      salt: salt,
      iterations: iterations,
      hash: "SHA-256"
    };

    const derivedBits = await crypto.subtle.deriveBits(
      pbkdf2Params,
      importKey,
      256
    );

    const checkHashHex = Array.from(new Uint8Array(derivedBits)).map(b => b.toString(16).padStart(2, "0")).join("");
    return checkHashHex === hashHex;
  } catch (error) {
    console.error("Password compare error:", error);
    return false;
  }
}
