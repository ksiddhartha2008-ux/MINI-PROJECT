import crypto from 'crypto';
import cors from 'cors';
import type { NextFunction, Request, Response } from 'express';
import { type UserRole } from '../shared/schemas';
import { verifyFirebaseIdToken, type TokenVerifierFn } from './firebaseAdmin';

export interface AuthenticatedRequest extends Request {
  requestId?: string;
  authUser?: {
    uid: string;
    email: string;
    role: UserRole;
    isBootstrapAdmin: boolean;
  };
}

export function requestCorrelationMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const incomingId = req.headers['x-request-id'];
  const requestId =
    typeof incomingId === 'string' && /^[a-zA-Z0-9_-]{4,64}$/.test(incomingId)
      ? incomingId
      : crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);
  next();
}

function getAllowedOriginsSet(): Set<string> {
  const allowed = new Set<string>(['http://localhost:5173', 'http://127.0.0.1:5173']);
  if (process.env.APP_URL) {
    try {
      allowed.add(new URL(process.env.APP_URL).origin);
    } catch {
      // Ignore malformed APP_URL
    }
  }
  const extra = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  for (const origin of extra) {
    allowed.add(origin);
  }
  return allowed;
}

export function createCorsMiddleware() {
  return cors((req, callback) => {
    const origin = req.headers.origin;
    if (!origin) {
      callback(null, { origin: false });
      return;
    }
    const forwardedHost = req.headers['x-forwarded-host'] || req.headers.host;
    const check = isAllowedOrigin(origin, forwardedHost);
    callback(null, {
      origin: check.allowed ? origin : false,
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
      credentials: false,
      maxAge: 600,
    });
  });
}

export function securityHeadersMiddleware(_req: Request, res: Response, next: NextFunction) {
  const isProd = process.env.NODE_ENV === 'production';
  const scriptSrc = isProd
    ? "script-src 'self' https://apis.google.com https://www.gstatic.com"
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com https://www.gstatic.com";

  const csp = [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: https://*.googleusercontent.com https://*.gstatic.com",
    "connect-src 'self' ws: wss: https://*.googleapis.com https://*.firebaseio.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com",
    "frame-src 'self' https://accounts.google.com https://*.firebaseapp.com",
    "frame-ancestors 'self' https://aistudio.google.com https://*.google.com https://*.googleusercontent.com https://*.usercontent.com https://*.usercontent.goog",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');

  res.setHeader('Content-Security-Policy', csp);
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  next();
}

export function isAllowedOrigin(
  origin: string | undefined,
  hostHeader: string | string[] | undefined
): { allowed: boolean; reason?: string } {
  if (!origin) {
    return { allowed: false, reason: 'Forbidden: Missing Origin header' };
  }

  const rawHost = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader;
  const host = rawHost?.split(',')[0]?.trim();
  if (!host) {
    return { allowed: false, reason: 'Forbidden: Missing host header' };
  }

  const extraAllowlist = getAllowedOriginsSet();

  try {
    const parsedOrigin = new URL(origin);
    if (parsedOrigin.protocol !== 'http:' && parsedOrigin.protocol !== 'https:') {
      return { allowed: false, reason: 'Forbidden: Unsupported origin protocol' };
    }
    if (parsedOrigin.host === host || extraAllowlist.has(parsedOrigin.origin)) {
      return { allowed: true };
    }
    return { allowed: false, reason: 'Forbidden: Cross-origin mutation rejected' };
  } catch {
    return { allowed: false, reason: 'Forbidden: Invalid origin header' };
  }
}

export function strictOriginCheck(req: Request, res: Response, next: NextFunction) {
  const forwardedHost = req.headers['x-forwarded-host'] || req.headers.host;
  const check = isAllowedOrigin(req.headers.origin, forwardedHost);
  if (!check.allowed) {
    return res.status(403).json({ error: check.reason ?? 'Forbidden: Invalid origin' });
  }
  return next();
}

export function createFirebaseAuthMiddleware(verifier: TokenVerifierFn = verifyFirebaseIdToken) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: Missing Firebase ID token' });
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized: Empty token' });
    }

    try {
      const identity = await verifier(token);
      req.authUser = identity;
      return next();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Verified email required')) {
        return res.status(403).json({ error: 'Forbidden: Verified email required' });
      }
      return res.status(401).json({ error: 'Unauthorized: Invalid or expired Firebase token' });
    }
  };
}

export const requireFirebaseAuth = createFirebaseAuthMiddleware();

export function requireRole(allowedRoles: readonly UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const user = req.authUser;
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized: Authentication required' });
    }
    if (user.isBootstrapAdmin || allowedRoles.includes(user.role)) {
      return next();
    }
    return res.status(403).json({
      error: `Forbidden: Requires ${allowedRoles.join(' or ')} permission role`,
    });
  };
}

export function createRateLimiter(options: {
  windowMs: number;
  max: number;
  maxEntries?: number;
}) {
  const maxEntries = options.maxEntries ?? 2000;
  const hits = new Map<string, { count: number; resetAt: number }>();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const clientKey =
      (req as AuthenticatedRequest).authUser?.uid ||
      req.ip ||
      req.socket.remoteAddress ||
      'unknown';

    const existing = hits.get(clientKey);
    if (!existing || existing.resetAt <= now) {
      if (existing) {
        hits.delete(clientKey);
      } else if (hits.size >= maxEntries) {
        const oldestKey = hits.keys().next().value;
        if (oldestKey !== undefined) {
          hits.delete(oldestKey);
        }
      }
      hits.set(clientKey, { count: 1, resetAt: now + options.windowMs });
      return next();
    }

    // Refresh LRU order on active key hit
    hits.delete(clientKey);
    if (existing.count >= options.max) {
      hits.set(clientKey, existing);
      return res.status(429).json({
        error: 'Rate limit exceeded. Please wait before retrying.',
      });
    }

    existing.count += 1;
    hits.set(clientKey, existing);
    return next();
  };
}
