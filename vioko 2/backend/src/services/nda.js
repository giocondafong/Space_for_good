import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@supabase/supabase-js';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const supabase  = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// ─── Generate NDA with Claude ──────────────────────────────
export async function generateNDA({
  companyName, professionalName,
  projectName, jurisdiction = 'Mexico',
  protectedInfo = [], duration = '2 years',
  language = 'es',
}) {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    messages: [{
      role: 'user',
      content: `Generate a professional Non-Disclosure Agreement (NDA) in ${language === 'es' ? 'Spanish' : 'English'} for:

Company: ${companyName}
Professional: ${professionalName}
Project: ${projectName}
Jurisdiction: ${jurisdiction}
Protected information: ${protectedInfo.join(', ')}
Duration: ${duration} after project completion

Include these clauses:
1. Definitions and scope
2. Obligations of confidentiality
3. Intellectual property (all results belong to ${companyName} unless agreed otherwise)
4. Exceptions to confidentiality
5. Duration and termination
6. Governing law (${jurisdiction})
7. Digital signature block for both parties

Format as a proper legal document. Mark it clearly as AI-generated and subject to legal review.`,
    }],
  });

  const ndaText = response.content[0].text;

  // Save to database
  const { data, error } = await supabase
    .from('ndas')
    .insert({
      company_name:      companyName,
      professional_name: professionalName,
      project_name:      projectName,
      jurisdiction,
      protected_info:    protectedInfo,
      duration,
      language,
      nda_text:          ndaText,
      status:            'draft',
      generated_at:      new Date().toISOString(),
      generation_method: 'claude_ai',
    })
    .select()
    .single();

  if (error) throw new Error(`NDA save error: ${error.message}`);
  return data;
}

// ─── Sign NDA digitally ────────────────────────────────────
export async function signNDA({ ndaId, signerRole, signerName, signerEmail, ipAddress }) {
  const timestamp = new Date().toISOString();

  const { data, error } = await supabase
    .from('nda_signatures')
    .insert({
      nda_id:      ndaId,
      signer_role: signerRole, // 'company' | 'professional'
      signer_name: signerName,
      signer_email: signerEmail,
      ip_address:  ipAddress,
      signed_at:   timestamp,
    })
    .select()
    .single();

  if (error) throw new Error(`Signature error: ${error.message}`);

  // Check if both parties signed
  const { data: signatures } = await supabase
    .from('nda_signatures')
    .select('signer_role')
    .eq('nda_id', ndaId);

  const roles = signatures.map(s => s.signer_role);
  if (roles.includes('company') && roles.includes('professional')) {
    await supabase
      .from('ndas')
      .update({ status: 'fully_signed', completed_at: timestamp })
      .eq('id', ndaId);
  }

  return data;
}

// ─── Get NDA by ID ─────────────────────────────────────────
export async function getNDA(ndaId) {
  const { data, error } = await supabase
    .from('ndas')
    .select('*, nda_signatures(*)')
    .eq('id', ndaId)
    .single();
  if (error) throw new Error(error.message);
  return data;
}
