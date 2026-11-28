import 'dotenv/config'; // Loads GEMINI_API_KEY from server/.env into process.env
import { GoogleGenAI, Type } from '@google/genai';

// Initialize the Gemini client (automatically reads process.env.GEMINI_API_KEY)
const ai = new GoogleGenAI({});

// Define the exact JSON shape the AI MUST return (prevents messy text paragraphs)
const auditReportSchema = {
  type: Type.ARRAY,
  description: 'List of bugs, security issues, or cross-file breaking changes found.',
  items: {
    type: Type.OBJECT,
    properties: {
      file: { type: Type.STRING, description: 'Name of the file where the bug occurs.' },
      severity: { type: Type.STRING, enum: ['HIGH', 'MEDIUM', 'LOW'] },
      category: {
        type: Type.STRING,
        enum: ['BREAKING_CHANGE', 'LOGIC_BUG', 'SECURITY'],
      },
      description: { type: Type.STRING, description: 'Clear explanation of what breaks.' },
      suggestedFix: { type: Type.STRING, description: 'Exact code fix to resolve the issue.' },
    },
    required: ['file', 'severity', 'category', 'description', 'suggestedFix'],
  },
};

// Primary model + fast free-tier fallbacks in case of temporary 503 high demand
const MODELS = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite'];

export async function auditCodeSlice({ changedFile, changedCode, impactedFiles }) {
  // Build a focused prompt containing ONLY the PR file + AST-detected caller files
  const prompt = `
You are a senior software engineer reviewing a Pull Request.
Analyze the CHANGED FILE and check if its modifications break any of the IMPACTED CALLER FILES, or introduce logic/security bugs.

=== CHANGED FILE: ${changedFile} ===
${changedCode}

=== IMPACTED CALLER FILES (Found via AST Dependency Graph) ===
${impactedFiles.map((f) => `--- File: ${f.fileName} ---\n${f.code}`).join('\n\n')}
`;

  let lastError;

  for (const modelName of MODELS) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: auditReportSchema,
        },
      });

      console.log(`   (Audited using ${modelName})`);
      return JSON.parse(response.text);
    } catch (error) {
      lastError = error;
      console.warn(`   ⚠️ ${modelName} unavailable (${error.status || error.message}), trying fallback...`);
    }
  }

  throw lastError;
}