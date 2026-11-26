// JWT helpers built on `jose` – works in both Node and the Proxy (edge-like) runtime.
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "gp_session";
const SESSION_DAYS = 7;

function getKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not set");
  return new TextEncoder().encode(secret);
}

export async function signSession(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(getKey());
}

export async function verifySession(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getKey(), { algorithms: ["HS256"] });
    return payload;
  } catch {
    return null; // expired or tampered token
  }
}

export const SESSION_MAX_AGE = SESSION_DAYS * 24 * 60 * 60;
