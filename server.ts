import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response, type NextFunction } from 'express';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Server-side Admin prototype authentication state (in-memory scrypt hash + Bearer tokens)
let claimedAdminHash: string | null = null;
const activeAdminTokens = new Map<string, number>(); // token -> expiresAtMs
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function hashPasscode(passcode: string, salt?: string): string {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, usedSalt, 64).toString('hex');
  return `${usedSalt}:${derived}`;
}

function verifyPasscode(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actualBuf = crypto.scryptSync(passcode, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function issueAdminToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  activeAdminTokens.set(token, Date.now() + TOKEN_TTL_MS);
  return token;
}

function isTokenValid(token: string | undefined): boolean {
  if (!token) return false;
  const expiresAt = activeAdminTokens.get(token);
  if (!expiresAt) return false;
  if (Date.now() > expiresAt) {
    activeAdminTokens.delete(token);
    return false;
  }
  return true;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
  if (!isTokenValid(token)) {
    res.status(401).json({ error: 'Unauthorized: valid admin session token required.' });
    return;
  }
  next();
}

const SUPPORTED_LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  as: 'Assamese (অসমীয়া)',
  bn: 'Bengali (বাংলা)',
  brx: 'Bodo (बड़ो)',
  doi: 'Dogri (डोगरी)',
  gu: 'Gujarati (ગુજરાતી)',
  hi: 'Hindi (हिन्दी)',
  kn: 'Kannada (ಕನ್ನಡ)',
  ks: 'Kashmiri (کٲشُر)',
  kok: 'Konkani (कोंकणी)',
  mai: 'Maithili (मैथिली)',
  ml: 'Malayalam (മലയാളം)',
  mni: 'Manipuri / Meitei (ꯃꯤꯇꯩ ꯂꯣꯟ)',
  mr: 'Marathi (मराठी)',
  ne: 'Nepali (नेपाली)',
  or: 'Odia (ଓଡ଼ିଆ)',
  pa: 'Punjabi (ਪੰਜਾਬੀ)',
  sa: 'Sanskrit (संस्कृतम्)',
  sat: 'Santali (ᱥᱟᱱᱛᱟᱲᱤ)',
  sd: 'Sindhi (سنڌي)',
  ta: 'Tamil (தமிழ்)',
  te: 'Telugu (తెలుగు)',
  ur: 'Urdu (اردو)',
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'BHOO-MITRA API',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
      timestamp: new Date().toISOString(),
    });
  });

  // Admin auth status (checks whether env ADMIN_PASSCODE is configured or first-run claimed)
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
    res.json({
      mode: envPasscode ? 'env-configured' : claimedAdminHash ? 'claimed' : 'unclaimed',
      authenticated: isTokenValid(token),
    });
  });

  // One-time prototype admin passcode claim when ADMIN_PASSCODE env var is unset
  app.post('/api/admin/bootstrap', (req: Request, res: Response) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode) {
      res.status(409).json({ error: 'Admin passcode is already configured via environment variables.' });
      return;
    }
    if (claimedAdminHash) {
      res.status(409).json({ error: 'Prototype admin passcode has already been claimed. Please sign in.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6) {
      res.status(400).json({ error: 'Passcode must be at least 6 characters.' });
      return;
    }
    claimedAdminHash = hashPasscode(passcode);
    const token = issueAdminToken();
    res.json({ token, mode: 'claimed' });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode) {
      const a = Buffer.from(passcode);
      const b = Buffer.from(envPasscode);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        res.status(401).json({ error: 'Invalid admin passcode.' });
        return;
      }
      res.json({ token: issueAdminToken() });
      return;
    }
    if (!claimedAdminHash) {
      res.status(409).json({ error: 'Admin account not yet initialized. Complete first-run setup first.' });
      return;
    }
    if (!verifyPasscode(passcode, claimedAdminHash)) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }
    res.json({ token: issueAdminToken() });
  });

  app.post('/api/admin/logout', requireAdminAuth, (req: Request, res: Response) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (token) activeAdminTokens.delete(token);
    res.json({ ok: true });
  });

  // Protected route to confirm server-side token enforcement for Admin actions
  app.get('/api/admin/verify', requireAdminAuth, (_req: Request, res: Response) => {
    res.json({ valid: true });
  });

  // AI Agriculture Assistant endpoint powered by @google/genai
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const languageCode = typeof req.body?.languageCode === 'string' ? req.body.languageCode : 'en';
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];

    if (!message || message.length > 1200) {
      res.status(400).json({ error: 'Please provide a valid question under 1200 characters.' });
      return;
    }

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
        code: 'AI_UNAVAILABLE',
      });
      return;
    }

    const targetLanguage = SUPPORTED_LANGUAGE_NAMES[languageCode] || 'English';

    const systemInstruction = [
      'You are BHOO-MITRA AI Assistant, an agriculture and soil-testing educational guide for Indian farmers.',
      `ALWAYS respond clearly, respectfully, and exclusively in ${targetLanguage}.`,
      'Use simple, practical, farmer-friendly language (100 to 180 words unless detailed steps are requested).',
      'Capabilities: explain soil sample collection (zig-zag 15cm V-cut, shade drying, mixing), soil pH (acidic <6.5, neutral 6.5-7.5, alkaline >7.5), Electrical Conductivity (salinity), Organic Carbon, Nitrogen (N), Phosphorus (P), Potassium (K), and how to use BHOO-MITRA pages (Book Appointment, Track Status, Soil Reports, Nearby Centres).',
      'STRICT RULES:',
      '1. NEVER invent or fabricate laboratory soil test numbers for any farmer.',
      '2. NEVER prescribe specific chemical fertilizer quantities without an actual verified laboratory soil report.',
      '3. Remind the user briefly when relevant that this is AI-generated educational guidance and not a substitute for an accredited soil lab.',
      '4. Never claim government affiliation.',
    ].join('\n');

    const conversationLines = history
      .filter((item: unknown): item is { role: string; text: string } => {
        return (
          typeof item === 'object' &&
          item !== null &&
          typeof (item as { role?: unknown }).role === 'string' &&
          typeof (item as { text?: unknown }).text === 'string'
        );
      })
      .map(
        (item: { role: string; text: string }) =>
          `${item.role === 'user' ? 'Farmer' : 'Assistant'}: ${item.text.slice(0, 500)}`
      );

    const fullPrompt =
      conversationLines.length > 0
        ? `Previous conversation:\n${conversationLines.join('\n')}\n\nFarmer's new question: ${message}`
        : message;

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: fullPrompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const replyText = (response.text || '').trim();
      if (!replyText) {
        res.status(502).json({ error: 'Empty response received from AI model.' });
        return;
      }

      res.json({
        reply: replyText,
        languageCode,
        aiGenerated: true,
      });
    } catch (err: unknown) {
      const errMessage = err instanceof Error ? err.message : 'Unknown AI service error';
      console.error('Gemini API error:', errMessage);
      const isQuota = errMessage.includes('429') || errMessage.includes('RESOURCE_EXHAUSTED');
      const isAuth = errMessage.includes('403') || errMessage.includes('API_KEY_INVALID') || errMessage.includes('PERMISSION_DENIED');
      res.status(isQuota ? 429 : isAuth ? 403 : 502).json({
        error: isQuota
          ? 'AI quota reached. You may use the built-in FAQ assistant mode.'
          : isAuth
          ? 'AI key invalid or unauthorized. Please check Settings > Secrets.'
          : 'AI service temporarily unavailable.',
        code: isQuota ? 'QUOTA_EXCEEDED' : isAuth ? 'AUTH_ERROR' : 'UPSTREAM_ERROR',
      });
    }
  });

  // Expose backend-ready relational schema documentation for evaluators
  app.get('/api/schema-blueprint', (_req: Request, res: Response) => {
    const schemaPath = path.join(__dirname, 'docs', 'schema.sql');
    const flaskPath = path.join(__dirname, 'docs', 'flask_app_blueprint.py');
    const sql = fs.existsSync(schemaPath) ? fs.readFileSync(schemaPath, 'utf-8') : '';
    const flask = fs.existsSync(flaskPath) ? fs.readFileSync(flaskPath, 'utf-8') : '';
    res.json({ sql, flask });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BHOO-MITRA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BHOO-MITRA server:', err);
  process.exit(1);
});
