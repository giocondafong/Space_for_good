import { Router } from 'express';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const r = Router();
const __dir = dirname(fileURLToPath(import.meta.url));

// Supported languages
export const SUPPORTED_LANGUAGES = [
  'es-MX','es-AR','en','pt','fr','de','it','nl','pl',
  'he','ar','zh-CN','zh-TW','ja','ko','ru','hi','bn',
  'tr','id','ha','af','uk','es-ES',
];

r.get('/languages', (req, res) => {
  res.json({ languages: SUPPORTED_LANGUAGES, count: SUPPORTED_LANGUAGES.length });
});

r.get('/:lang', (req, res) => {
  const { lang } = req.params;
  if (!SUPPORTED_LANGUAGES.includes(lang)) {
    return res.status(404).json({ error: `Language ${lang} not supported` });
  }
  try {
    const filePath = join(__dir, '../../i18n', `${lang}.json`);
    const translations = JSON.parse(readFileSync(filePath, 'utf8'));
    res.json(translations);
  } catch {
    res.status(404).json({ error: `Translation file for ${lang} not found` });
  }
});

export default r;
