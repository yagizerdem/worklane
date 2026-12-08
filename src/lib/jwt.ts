import "server-only";
import { SignJWT, jwtVerify, errors, type JWTPayload } from "jose";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error(
    "JWT_SECRET environment variable must be at least 32 characters",
  );
}

const secretKey = new TextEncoder().encode(JWT_SECRET);

const ALGORITHM = "HS256";
const ISSUER = "worklane";
const AUDIENCE = "worklane";
const DEFAULT_EXPIRES_IN = "7d";

export type AuthTokenPayload = JWTPayload & {
  sub: string;
  displayName?: string;
};

export type VerifyTokenResult =
  | { valid: true; payload: AuthTokenPayload }
  | { valid: false; reason: "expired" | "invalid" };

export async function createToken(
  userId: string,
  claims: Omit<AuthTokenPayload, "sub"> = {},
  expiresIn: string | number = DEFAULT_EXPIRES_IN,
): Promise<string> {
  return new SignJWT(claims)
    .setProtectedHeader({ alg: ALGORITHM })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secretKey);
}

export async function verifyToken(token: string): Promise<VerifyTokenResult> {
  try {
    const { payload } = await jwtVerify<AuthTokenPayload>(token, secretKey, {
      algorithms: [ALGORITHM],
      issuer: ISSUER,
      audience: AUDIENCE,
    });

    if (!payload.sub) return { valid: false, reason: "invalid" };

    return { valid: true, payload };
  } catch (error) {
    if (error instanceof errors.JWTExpired) {
      return { valid: false, reason: "expired" };
    }
    return { valid: false, reason: "invalid" };
  }
}
