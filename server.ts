import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

let aiInstance: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing. Please add it via Settings > Secrets.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// Lyrics Generation Endpoint
app.post("/api/generate-lyrics", async (req, res) => {
  try {
    const { theme, genre, rhymeScheme, emotionalTone, language, vocalistGender, customInstructions, khmerInstruments } = req.body;

    if (!theme || !genre || !rhymeScheme || !emotionalTone || !language || !vocalistGender) {
      res.status(400).json({ error: "Missing required parameters: theme, genre, rhymeScheme, emotionalTone, language, or vocalistGender" });
      return;
    }

    const ai = getGeminiClient();

    let instrumentsInstruction = "";
    if (khmerInstruments && Array.isArray(khmerInstruments)) {
      const activeInstruments = khmerInstruments
        .filter((inst: any) => inst.level && inst.level !== "none")
        .map((inst: any) => `- ${inst.name} (${inst.khmerName}): Preferred presence level is "${inst.level}" (${inst.description})`);
      
      if (activeInstruments.length > 0) {
        instrumentsInstruction = `
- Custom Traditional Khmer Instruments Arrangement:
  The user has adjusted traditional Cambodian instruments to be featured in this composition. You MUST weave descriptions of these instruments and their custom mix presence levels directly into your "musicalCues" (e.g. intro, outro, solos) and emphasize how they are played in the "composerNotes":
  ${activeInstruments.join("\n  ")}
        `;
      }
    }

    const promptText = `
Generate a fully-realized song with lyrics adhering to these details:
- Theme and Concept: "${theme}"
- Musical Genre: "${genre}"
- Rhyme Scheme Pattern: "${rhymeScheme}"
- Emotional Tone: "${emotionalTone}"
- Language Choice: "${language}" (If "khmer", all lyrics and the title must be in written Khmer script. If "bilingual", make verses transition smoothly between English and Khmer lines, and provide a Dual English/Khmer Title. If "english", write purely in English).
- Singer Vocalist Sex: "${vocalistGender}" (Tailor the emotional depth, vocal key, and lyrical style for a ${vocalistGender} singer. If "duet", structure sections with clear indicators like [Male Voice] and [Female Voice] alternately or singing together).
${customInstructions ? `- Custom user wishes: "${customInstructions}"` : ""}
${instrumentsInstruction}

CRITICAL REQUISITES & COMPLIANCE:
1. ORIGINALITY GUARANTEE: The generated lyrics MUST BE 100% original, deeply creative, expressive, and poetic. Do NOT copy, plagiarize, or heavily lift lines from any existing copyrighted songs in English, Khmer, or any other global language. Ensure fresh metaphor and imagery.
2. TITLE SYNC: Create a beautiful, memorable song Title. If the lyrics are in Khmer or bilingual, represent the title in both Khmer script and English/Latin characters so it is highly accessible (e.g. "Champa Battambang (ផ្កាចំប៉ាបាត់ដំបង)").
3. SECTION STRUCTURE: Formulate a multi-section song structure containing: Verse 1, Chorus, Verse 2, Chorus, an experimental/poetic Bridge, a climactic Chorus, and an Outro.
4. RHYME SCHEME ADHERENCE:
   - if "AABB": lines 1-2 rhyme, lines 3-4 rhyme (strictly applied per block, matching the syllables or phonetics).
   - if "ABAB": lines 1-3 rhyme, lines 2-4 rhyme.
   - if "ABBA": lines 1-4 rhyme, lines 2-3 rhyme.
   - if "AAAA": all lines in a section rhyme.
   - if "FREE": focus on pure cadence, heartfelt pacing, emotional velocity, and natural storyteller progression without strict end-rhyme constraints.
5. MUSICAL SPECS: Pitch a suggested Tempo (BPM rate) and a relative musical Key that corresponds with a ${vocalistGender} singing voice in the ${genre} genre. Provide suggested sequences of chords (e.g. Dm - Bb - F - C).
6. COMPOSER NOTES: Provide helpful producer advice detailing the vocal delivery, phonetic tip, or timing instructions.
    `;

    const systemInstruction = `You are SongwriterAI, an elite, multi-genre award-winning lyricist, poetry professor, and musical director. You specialize in crafting deeply original, phonetically pleasing lyrics with high metric discipline. You are fluent in both English and written Khmer (ភាសាខ្មែរ). Generously populate the song sections with authentic, creative lyric sheets, and evocative musical stage-directions (musicalCues). Always reply in the requested JSON structure.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction,
        temperature: 0.85,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            bpm: { type: Type.INTEGER, description: "Suggested beats-per-minute rate" },
            key: { type: Type.STRING, description: "Suggested musical key (e.g., A Minor, D Major)" },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING, description: "e.g., Verse 1, Chorus, Verse 2, Bridge, Outro" },
                  lyrics: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING },
                    description: "Lines of lyrics for this section" 
                  },
                  musicalCues: { type: Type.STRING, description: "Atmospheric or musical stage cue for this block" }
                },
                required: ["label", "lyrics"]
              }
            },
            suggestedChords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Suggested chord names in sequence"
            },
            composerNotes: { type: Type.STRING, description: "Advice on voice timbre, pacing, and arrangement" }
          },
          required: ["title", "sections"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (err: any) {
    console.error("Error in lyrics generation API:", err);
    res.status(500).json({ error: err.message || "Failed to generate lyrics." });
  }
});

// AI Title suggestions Endpoint based on current prompt settings
app.post("/api/suggest-titles", async (req, res) => {
  try {
    const { theme, genre, language } = req.body;

    if (!theme) {
      res.status(400).json({ error: "Please write or select a theme/prompt first to suggest appropriate titles!" });
      return;
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are SongwriterAI, an elite music executive, expert title selector, and award-winning creative lyricist. You specialize in selecting highly aesthetic, memorable, poetic, and catchy song titles.`;

    const promptText = `
Generate EXACTLY three extremely catchy, creative, and evocative song title options matching this music draft configuration:
- Core Concept / Theme: "${theme}"
- Style / Genre: "${genre || 'General Pop'}"
- Language Choice: "${language || 'english'}"

IMPORTANT GUIDELINES:
1. Brandability: Titles must be immediately clean, radio-friendly, poetic, and memorable.
2. Bilingual/Khmer rules: If Language is "khmer" or "bilingual", design the titles in written Khmer script paired with Latin counterparts so both Khmer and international audiences understand (e.g. "Scent of Cardamom (ផ្ការំដួលពោធិ៍សាត់)" or "Whispering Wind (ខ្យល់បក់រំភើយ)").
3. Do not output anything else. Just return the JSON object containing the three string titles list.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction,
        temperature: 0.9,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            titles: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Three catchy and highly appropriate title options"
            }
          },
          required: ["titles"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (err: any) {
    console.error("Error in titles suggestion API:", err);
    res.status(500).json({ error: err.message || "Failed to generate title suggestions." });
  }
});

// Configure Vite or Static Asset Fallback
async function main() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Lyric Generation Server running at http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error("Vite server initialization error:", err);
});
