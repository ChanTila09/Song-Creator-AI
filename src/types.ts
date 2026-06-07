export interface LyricSection {
  label: string;
  lyrics: string[];
  musicalCues?: string;
}

export interface LyricResponse {
  title: string;
  bpm?: number;
  key?: string;
  sections: LyricSection[];
  suggestedChords?: string[];
  composerNotes?: string;
}

export interface LyricsGenerationParams {
  theme: string;
  genre: string;
  rhymeScheme: string;
  emotionalTone: string;
  language: string;
  vocalistGender: string;
  customInstructions?: string;
}

export const PRESET_LANGUAGES = [
  { id: "english", name: "English Only", desc: "Lyrics written in English" },
  { id: "khmer", name: "Khmer Only (ភាសាខ្មែរ)", desc: "Lyrics written 100% in Khmer language scripts" },
  { id: "bilingual", name: "Bilingual (English & Khmer)", desc: "Verses alternate or contain both English lines and Khmer translations/lines" }
];

export const PRESET_VOCAL_GENDERS = [
  { id: "male", name: "Male / បុរស", desc: "Suited for male vocal ranges and expressions" },
  { id: "female", name: "Female / នារី", desc: "Suited for female vocal ranges and expressions" },
  { id: "duet", name: "Duet / ច្រៀងឆ្លងឆ្លើយ", desc: "Written as interactive male & female parts (e.g. [Male Voice], [Female Voice])" }
];

export const PRESET_GENRES = [
  "Synthwave / Cyberpunk",
  "Khmer Romvong (រាំវង់)",
  "Khmer Saravan (សារ៉ាវ៉ាន់)",
  "Traditional Khmer Pleng Kar (ភ្លេងការ)",
  "Khmer Kantrum (កន្ទ្រឹម - Surin-style fast beat)",
  "Khmer Bassac Melody (ល្ខោនបាសាក់)",
  "Khmer Ayai (អាយ៉ៃ - Interactive poetic folk)",
  "Traditional Pinpeat Melody (ពិណពាទ្យ)",
  "Khmer Chapei Dong Veng (ចាប៉ីដងវែង - Solo acoustic bard)",
  "Classic Khmer Slow Rock/Bolero (ញាក់ស្លូ/បូឡេរ៉ូ)",
  "Modern Khmer Hip-Hop / Khmer Pride (រ៉េបខ្មែរ)",
  "Indie Folk / Acoustic",
  "90s Boom Bap Rap",
  "Modern Pop / R&B",
  "Melodic Heavy Metal",
  "Atmospheric Post-Rock",
  "Classic Country / Americana",
  "Alternative Rock / Grunge",
  "Lo-Fi Chill & Lounge",
  "EDM / Progressive House",
  "Cambodian Classic Pop (60s-70s style)"
];

export interface KhmerInstrumentSetting {
  id: string;
  name: string;
  khmerName: string;
  level: "none" | "subtle" | "prominent" | "soloist";
  description: string;
}

export const DEFAULT_KHMER_INSTRUMENTS: KhmerInstrumentSetting[] = [
  { id: "roneat", name: "Roneat Ek", khmerName: "រនាតឯក", level: "none", description: "Bamboo xylophone leading the ensemble with rapid, brilliant melodic runs." },
  { id: "tro", name: "Tro Sau", khmerName: "ទ្រសោ", level: "none", description: "Bowed two-stringed fiddle delivering soulful, high-pitched vocal-like lines." },
  { id: "chapei", name: "Chapei Dong Veng", khmerName: "ចាប៉ីដងវែង", level: "none", description: "Large, long-necked plucked lute, perfect for storytelling and acoustic folk." },
  { id: "sralai", name: "Sralai", khmerName: "ស្រឡៃ", level: "none", description: "Quadruple-reed oboe with a piercing, beautiful haunting tone." },
  { id: "kongvong", name: "Kong Vong Thom", khmerName: "គងវង់ធំ", level: "none", description: "Circular gong chime set framing the song structure with steady, resonant tones." },
  { id: "skorthom", name: "Skor Thom", khmerName: "ស្គរធំ", level: "none", description: "Large double-headed barrel drums driving heavy, majestic traditional beats." }
];

export const PRESET_RHYME_SCHEMES = [
  { id: "AABB", name: "AABB (Couplets)", description: "Lines 1-2 rhyme, lines 3-4 rhyme" },
  { id: "ABAB", name: "ABAB (Alternate)", description: "Lines 1-3 rhyme, lines 2-4 rhyme" },
  { id: "ABBA", name: "ABBA (Enclosed)", description: "Outer lines 1-4 rhyme, inner lines 2-3 rhyme" },
  { id: "AAAA", name: "AAAA (Monorhyme)", description: "All lines share the same rhyme sound" },
  { id: "FREE", name: "Free Verse / No Rhyme", description: "No strict rhyme constraints, focuses on rhythm and imagery" }
];

export const PRESET_TONES = [
  { id: "melancholic", name: "Melancholic (ក្រៀមក្រំ)", description: "Sorrowful, introspective, and moody" },
  { id: "euphoric", name: "Euphoric (សប្បាយរីករាយ)", description: "Uplifting, ecstatic, and high-energy" },
  { id: "nostalgic", name: "Nostalgic (នឹកស្រណោះ)", description: "Bitweet, reflective, and longing for the past" },
  { id: "angry", name: "Angry & Passionate", description: "Intense, raw, and aggressive" },
  { id: "whimsical", name: "Whimsical & Playful", description: "Imaginative, lighthearted, and storytelling" },
  { id: "haunting", name: "Haunting (ព្រឺព្រួច)", description: "Eerie, mystical, and deeply ambient" }
];

export const PRESET_THEMES = [
  { label: "Lost Echoes / អតីតកាល", desc: "Reflections on fleeting memories and forgotten letters" },
  { label: "Neon Horizons", desc: "Driving through a rain-slicked city at 3 AM" },
  { label: "Mechanical Hearts", desc: "A robot discovering human feelings in a cold world" },
  { label: "Wildfire Souls", desc: "Unstoppable passion, burning bridges, and new beginnings" },
  { label: "Mekong Moonlight (ពន្លឺចន្ទទន្លេមេគង្គ)", desc: "Peaceful reflection by the beautiful Mekong river waters" },
  { label: "Deep Sea Echo", desc: "The quiet depth of pressure, mystery, and underwater currents" }
];
