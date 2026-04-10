import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@supabase/supabase-js';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const supabase  = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// ─── Verify credential using Claude Vision ─────────────────
export async function verifyCredential({ imageBase64, mediaType = 'image/jpeg', professionalId }) {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    messages: [{
      role: 'user',
      content: [
        {
          type: 'image',
          source: { type: 'base64', media_type: mediaType, data: imageBase64 },
        },
        {
          type: 'text',
          text: `Analyze this academic credential document and extract:
1. Document type (degree/certificate/diploma/publication)
2. Full name of the person
3. Institution name
4. Degree/title obtained
5. Year of completion
6. Field of study/specialty
7. Is this document authentic-looking? (yes/no/uncertain)
8. Any red flags or inconsistencies?

Respond as JSON only:
{
  "document_type": "",
  "person_name": "",
  "institution": "",
  "degree": "",
  "year": "",
  "field": "",
  "appears_authentic": true/false,
  "confidence": 0.0-1.0,
  "flags": [],
  "notes": ""
}`,
        },
      ],
    }],
  });

  let extracted;
  try {
    const text = response.content[0].text;
    extracted = JSON.parse(text.replace(/```json|```/g, '').trim());
  } catch {
    extracted = { error: 'Could not parse credential data', appears_authentic: false, confidence: 0 };
  }

  // Calculate trust score
  const trustScore = calculateTrustScore(extracted);

  // Save to database
  const { data, error } = await supabase
    .from('credentials')
    .insert({
      professional_id:   professionalId,
      document_type:     extracted.document_type,
      institution:       extracted.institution,
      degree:            extracted.degree,
      field:             extracted.field,
      year:              extracted.year,
      appears_authentic: extracted.appears_authentic,
      confidence:        extracted.confidence,
      trust_score:       trustScore,
      flags:             extracted.flags,
      verified_at:       new Date().toISOString(),
      verification_method: 'claude_vision',
    })
    .select()
    .single();

  if (error) throw new Error(`Credential save error: ${error.message}`);

  // Update professional trust score
  await updateProfessionalTrustScore(professionalId);

  return { ...data, trustScore };
}

// ─── Trust score calculation ───────────────────────────────
function calculateTrustScore(extracted) {
  let score = 50; // Base score
  if (extracted.appears_authentic)            score += 20;
  if (extracted.confidence > 0.85)            score += 15;
  if (extracted.confidence > 0.95)            score += 10;
  if (extracted.flags && extracted.flags.length === 0) score += 10;
  if (extracted.institution)                  score += 5;
  if (extracted.year)                         score += 5;
  return Math.min(score, 100);
}

// ─── Update professional aggregate trust score ────────────
async function updateProfessionalTrustScore(professionalId) {
  const { data: credentials } = await supabase
    .from('credentials')
    .select('trust_score')
    .eq('professional_id', professionalId);

  if (!credentials?.length) return;

  const avgScore = credentials.reduce((sum, c) => sum + c.trust_score, 0) / credentials.length;

  await supabase
    .from('professionals')
    .update({ trust_score: Math.round(avgScore), updated_at: new Date().toISOString() })
    .eq('id', professionalId);
}

// ─── Get credentials for a professional ───────────────────
export async function getCredentials(professionalId) {
  const { data, error } = await supabase
    .from('credentials')
    .select('*')
    .eq('professional_id', professionalId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}
