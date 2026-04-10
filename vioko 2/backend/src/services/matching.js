import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@supabase/supabase-js';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const supabase  = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// ─── Generate embedding for a text ────────────────────────
export async function generateEmbedding(text) {
  // Use Claude to create a rich semantic representation
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 500,
    messages: [{
      role: 'user',
      content: `Extract the key scientific concepts, skills, and domain knowledge from this text as a comma-separated list for semantic indexing. Text: "${text}"`,
    }],
  });
  const concepts = response.content[0].text;

  // Store in Supabase pgvector via RPC
  const { data, error } = await supabase.rpc('generate_embedding', { input_text: concepts });
  if (error) throw new Error(`Embedding error: ${error.message}`);
  return data;
}

// ─── Main matching function ────────────────────────────────
export async function findMatches({ projectDescription, filters = {}, limit = 10 }) {
  // 1. Generate embedding for the project
  const queryEmbedding = await generateEmbedding(projectDescription);

  // 2. Vector similarity search in Supabase
  const { data: candidates, error } = await supabase.rpc('match_professionals', {
    query_embedding: queryEmbedding,
    match_threshold: filters.minScore || 0.70,
    match_count: limit * 2, // Fetch extra for reranking
    filter_country: filters.country || null,
    filter_area: filters.area || null,
    filter_level: filters.level || null,
  });
  if (error) throw new Error(`Match search error: ${error.message}`);

  // 3. Rerank with additional signals
  const reranked = await rerankCandidates(projectDescription, candidates, filters);

  // 4. Generate natural language explanation for top matches
  const withExplanations = await Promise.all(
    reranked.slice(0, limit).map(async (candidate) => ({
      ...candidate,
      explanation: await generateMatchExplanation(projectDescription, candidate),
    }))
  );

  return withExplanations;
}

// ─── Reranking with business rules ────────────────────────
async function rerankCandidates(query, candidates, filters) {
  return candidates
    .map(c => {
      let score = c.similarity_score;
      // Boost verified profiles
      if (c.is_verified)          score += 0.05;
      // Boost available now
      if (c.availability === 'now') score += 0.03;
      // Boost high review rating
      if (c.avg_rating >= 4.5)    score += 0.04;
      // Boost institutional anchor
      if (c.institution_tier === 'platinum') score += 0.06;
      return { ...c, final_score: Math.min(score, 1) };
    })
    .sort((a, b) => b.final_score - a.final_score);
}

// ─── Natural language match explanation ───────────────────
async function generateMatchExplanation(projectDescription, candidate) {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 200,
    messages: [{
      role: 'user',
      content: `In 2-3 sentences, explain why ${candidate.name} (${candidate.specialty}, ${candidate.degree}) is a strong match for this project: "${projectDescription}". 
      Their skills: ${candidate.skills?.join(', ')}. 
      Be specific and scientific. Respond in the same language as the project description.`,
    }],
  });
  return response.content[0].text;
}

// ─── Save feedback signal ─────────────────────────────────
export async function saveFeedback({ matchId, companyId, professionalId, signal, projectId }) {
  // signal: 'accepted' | 'rejected' | 'contacted' | 'hired' | 'completed'
  const { error } = await supabase
    .from('match_feedback')
    .insert({
      match_id:        matchId,
      company_id:      companyId,
      professional_id: professionalId,
      project_id:      projectId,
      signal,
      created_at:      new Date().toISOString(),
    });
  if (error) throw new Error(`Feedback save error: ${error.message}`);
  return { ok: true };
}
