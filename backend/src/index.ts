import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { faker } from '@faker-js/faker';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const app = express();
const port = process.env.PORT ?? 3000;
const jwtSecret = process.env.JWT_SECRET ?? 'dev-secret-change-me';

type IssuanceAuditEvent = {
  id: string;
  hash: string;
  timestamp: string;
  operation: 'CREDENTIAL_ISSUED';
  did: string;
  vcId: string;
};

const issuanceAuditLog: IssuanceAuditEvent[] = [];

app.use(cors());
app.use(express.json({ limit: '5mb' }));

type AuthRequestBody = {
  name: string;
  email: string;
};

type RegisterRequestBody = {
  name: string;
  email: string;
  passportImage: string;
  selfieImage: string;
};

const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid Authorization header' });
    return;
  }

  const token = authHeader.slice('Bearer '.length);
  try {
    const decoded = jwt.verify(token, jwtSecret);
    (req as any).user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};

app.post(
  '/api/auth/login',
  (req: Request<unknown, unknown, AuthRequestBody>, res: Response): void => {
    const { name, email } = req.body;
    if (!name || !email) {
      res.status(400).json({ error: 'name and email are required' });
      return;
    }

    const userId = faker.string.uuid();
    const token = jwt.sign(
      {
        sub: userId,
        name,
        email,
      },
      jwtSecret,
      { expiresIn: '1h' },
    );

    res.json({
      token,
      user: {
        id: userId,
        name,
        email,
      },
    });
  },
);

app.post(
  '/api/register',
  authenticate,
  (req: Request<unknown, unknown, RegisterRequestBody>, res: Response): void => {
    const { name, email, passportImage, selfieImage } = req.body;
    if (!name || !email || !passportImage || !selfieImage) {
      res.status(400).json({
        error: 'name, email, passportImage and selfieImage are required',
      });
      return;
    }

    const did = `did:example:${faker.string.alphanumeric(16)}`;
    const vcId = `urn:uuid:${faker.string.uuid()}`;
    const now = new Date();

    const vc = {
      id: vcId,
      issuer: 'did:example:issuer-kyc-service',
      type: ['VerifiableCredential', 'KYC'],
      issuanceDate: now.toISOString(),
      expirationDate: new Date(
        now.getTime() + 365 * 24 * 60 * 60 * 1000,
      ).toISOString(),
      credentialSubject: {
        id: did,
        name,
        email,
        passportImage,
        selfieImage,
      },
      status: 'issued' as const,
    };

    const auditPayload = {
      operation: 'CREDENTIAL_ISSUED' as const,
      did,
      vcId,
      issuedAt: now.toISOString(),
    };

    const hash = crypto
      .createHash('sha256')
      .update(JSON.stringify(auditPayload))
      .digest('hex');

    const auditEvent: IssuanceAuditEvent = {
      id: faker.string.uuid(),
      hash,
      timestamp: now.toISOString(),
      operation: 'CREDENTIAL_ISSUED',
      did,
      vcId,
    };

    issuanceAuditLog.push(auditEvent);

    res.json({
      did,
      vc,
      audit: auditEvent,
    });
  },
);

app.get('/api/audit', (_req: Request, res: Response): void => {
  res.json({
    events: issuanceAuditLog,
  });
});

app.get('/api/health', (_req: Request, res: Response): void => {
  res.json({ status: 'ok' });
});

app.use(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  (err: Error, _req: Request, res: Response, _next: NextFunction): void => {
    // Basic error handler for unexpected errors
    // Do not leak internal error details in production
    // For this mock, we just send a generic error
    res.status(500).json({ error: 'Internal server error' });
  },
);

app.listen(port, () => {
  // Server startup log
  // eslint-disable-next-line no-console
  console.log(`Mock DID/VC backend listening on http://localhost:${port}`);
});

