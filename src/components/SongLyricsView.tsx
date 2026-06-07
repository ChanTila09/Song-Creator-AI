import React, { useState, useEffect, useRef } from "react";
import { LyricResponse, LyricSection, PRESET_LANGUAGES, PRESET_VOCAL_GENDERS, PRESET_TONES, KhmerInstrumentSetting } from "../types.ts";
import { 
  Download, 
  Copy, 
  Check, 
  Music, 
  BookOpen, 
  Sparkles, 
  Play,
  Square,
  Clock,
  Edit2,
  Save,
  X,
  Image,
  Shuffle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SongLyricsViewProps {
  song: LyricResponse;
  genre?: string;
  emotionalTone?: string;
  vocalistGender?: string;
  language?: string;
  khmerInstruments?: KhmerInstrumentSetting[];
}

export default function SongLyricsView({ 
  song, 
  genre = "", 
  emotionalTone = "", 
  vocalistGender = "", 
  language = "",
  khmerInstruments = []
}: SongLyricsViewProps) {
  const [currentSong, setCurrentSong] = useState<LyricResponse>(song);
  const [copiedSectionIndex, setCopiedSectionIndex] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [karaokeMode, setKaraokeMode] = useState(false);
  const [karaokeSpeed, setKaraokeSpeed] = useState(15); // seconds per section
  const [activeKaraokeIndex, setActiveKaraokeIndex] = useState(0);
  const [tickerTime, setTickerTime] = useState(0);
  const sectionRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Section editing states
  const [editingSectionIndex, setEditingSectionIndex] = useState<number | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editMusicalCues, setEditMusicalCues] = useState("");
  const [editLyricsText, setEditLyricsText] = useState("");

  // Title editing states
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editableTitleInput, setEditableTitleInput] = useState("");

  // Cover image states
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [showCoverPromptSection, setShowCoverPromptSection] = useState(false);

  // Sync state when song gets re-generated / changed
  useEffect(() => {
    setCurrentSong(song);
    setEditableTitleInput(song.title);
    setEditingSectionIndex(null);
    setIsEditingTitle(false);
    stopKaraoke();
  }, [song]);

  // Handle karaoke progress
  useEffect(() => {
    if (karaokeMode) {
      const interval = setInterval(() => {
        setTickerTime((prev) => {
          const nextVal = prev + 1;
          const currentSectionThreshold = (activeKaraokeIndex + 1) * karaokeSpeed;
          
          if (nextVal >= currentSectionThreshold) {
            if (activeKaraokeIndex < currentSong.sections.length - 1) {
              setActiveKaraokeIndex((prevIdx) => prevIdx + 1);
            } else {
              stopKaraoke();
              return 0;
            }
          }
          return nextVal;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [karaokeMode, activeKaraokeIndex, karaokeSpeed, currentSong.sections.length]);

  // Scroll to active section in karaoke mode
  useEffect(() => {
    if (karaokeMode && sectionRefs.current[activeKaraokeIndex]) {
      sectionRefs.current[activeKaraokeIndex]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [activeKaraokeIndex, karaokeMode]);

  const startKaraoke = () => {
    setActiveKaraokeIndex(0);
    setTickerTime(0);
    setKaraokeMode(true);
  };

  const stopKaraoke = () => {
    setKaraokeMode(false);
    setTickerTime(0);
    setActiveKaraokeIndex(0);
  };

  const copySectionToClipboard = (index: number, section: LyricSection) => {
    const textToCopy = `[${section.label}]\n${section.lyrics.join("\n")}${
      section.musicalCues ? `\n(Cue: ${section.musicalCues})` : ""
    }`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedSectionIndex(index);
    setTimeout(() => setCopiedSectionIndex(null), 2000);
  };

  const copyEntireSong = () => {
    let fullText = `🎵 ==========================================\n`;
    fullText += `🎵   SONG LYRICS & PRODUCTION WORKSHEET\n`;
    fullText += `==========================================\n\n`;
    fullText += `Title: ${currentSong.title}\n`;
    if (genre) fullText += `Musical Style/Genre: ${genre}\n`;
    if (vocalistGender) {
      const vocalObj = PRESET_VOCAL_GENDERS.find(g => g.id === vocalistGender);
      fullText += `Vocal Range / Singer: ${vocalObj ? vocalObj.name : vocalistGender}\n`;
    }
    if (language) {
      const langObj = PRESET_LANGUAGES.find(l => l.id === language);
      fullText += `Language: ${langObj ? langObj.name : language}\n`;
    }
    if (emotionalTone) {
      const toneObj = PRESET_TONES.find(t => t.id === emotionalTone);
      fullText += `Emotional Tone: ${toneObj ? toneObj.name : emotionalTone}\n`;
    }
    if (currentSong.bpm) fullText += `Suggested Tempo: ${currentSong.bpm} BPM\n`;
    if (currentSong.key) fullText += `Suggested Key:   ${currentSong.key}\n`;
    if (currentSong.suggestedChords && currentSong.suggestedChords.length > 0) {
      fullText += `Chords Progression: ${currentSong.suggestedChords.join(" - ")}\n`;
    }
    const activeInstruments = khmerInstruments.filter((inst) => inst.level && inst.level !== "none");
    if (activeInstruments.length > 0) {
      fullText += `Traditional Khmer Orchestration:\n`;
      activeInstruments.forEach((inst) => {
        fullText += `  - ${inst.name} (${inst.khmerName}): Presence balance is "${inst.level}"\n`;
      });
    }
    fullText += `\n==========================================\n`;
    fullText += `               LYRICS SHEET               \n`;
    fullText += `==========================================\n\n`;

    currentSong.sections.forEach((sec) => {
      fullText += `[${sec.label}]\n`;
      if (sec.musicalCues) {
        fullText += `*Musical Cue: ${sec.musicalCues}*\n`;
      }
      fullText += sec.lyrics.join("\n");
      fullText += `\n\n`;
    });

    if (currentSong.composerNotes) {
      fullText += `==========================================\n`;
      fullText += `COMPOSER PRODUCTION NOTES:\n`;
      fullText += `==========================================\n`;
      fullText += `${currentSong.composerNotes}\n\n`;
    }

    fullText += `==========================================\n`;
    fullText += `AI ALBUM COVER ART CREATIVE PROMPT:\n`;
    fullText += `==========================================\n`;
    fullText += `${getAlbumCoverArtPrompt()}\n\n`;
    
    fullText += `==========================================\n`;
    fullText += `Generated with SongwriterAI - Professional Co-composer Mode\n`;
    fullText += `==========================================\n`;

    navigator.clipboard.writeText(fullText);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2500);
  };

  const exportToTextFile = () => {
    const safeTitle = currentSong.title.toLowerCase().replace(/[^a-z0-9]+/g, "_") || "lyrics";
    let contents = `==================================================\n`;
    contents += `   "${currentSong.title.toUpperCase()}"\n`;
    contents += `==================================================\n`;
    if (currentSong.bpm) contents += `Suggested Tempo: ${currentSong.bpm} BPM\n`;
    if (currentSong.key) contents += `Suggested Key:   ${currentSong.key}\n`;
    if (currentSong.suggestedChords && currentSong.suggestedChords.length > 0) {
      contents += `Chords Progression: ${currentSong.suggestedChords.join(" - ")}\n`;
    }
    contents += `\n`;

    currentSong.sections.forEach((sec) => {
      contents += `--- [${sec.label.toUpperCase()}] ---\n`;
      if (sec.musicalCues) {
        contents += `* Cue: ${sec.musicalCues}\n`;
      }
      contents += sec.lyrics.join("\n");
      contents += `\n\n`;
    });

    if (currentSong.composerNotes) {
      contents += `==================================================\n`;
      contents += `COMPOSER NOTES & TIPS:\n`;
      contents += currentSong.composerNotes;
      contents += `\n==================================================\n`;
    }

    const blob = new Blob([contents], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${safeTitle}_lyrics.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const wordCount = currentSong.sections.reduce((acc, sec) => {
    return acc + sec.lyrics.reduce((subAcc, line) => subAcc + line.split(/\s+/).filter(Boolean).length, 0);
  }, 0);

  // Suggested title helpers
  const getSuggestedTitles = (): string[] => {
    const baseTitle = currentSong.title.replace(/\(.*?\)/g, "").replace(/\[.*?\]/g, "").trim();
    if (!baseTitle) return ["Song of Shadows", "Echoes of the Night", "Mekong Moonlight", "Bright Morning"];
    return [
      `🌻 ${baseTitle} (Acoustic Folk Version)`,
      `✨ ${baseTitle} // Echoes in the Rain`,
      `🌌 រាត្រីចាំបង: ${baseTitle} (Serenade of Love)`,
      `🔮 Infinite Horizon: ${baseTitle} (Synthwave Cut)`,
    ];
  };

  const selectSuggestedTitle = (newTitle: string) => {
    setCurrentSong(prev => ({
      ...prev,
      title: newTitle
    }));
    setEditableTitleInput(newTitle);
  };

  const saveTitleEdit = () => {
    if (editableTitleInput.trim()) {
      setCurrentSong(prev => ({
        ...prev,
        title: editableTitleInput.trim()
      }));
    }
    setIsEditingTitle(false);
  };

  // Section Editing Handlers
  const startEditingSection = (index: number) => {
    const sec = currentSong.sections[index];
    setEditingSectionIndex(index);
    setEditLabel(sec.label);
    setEditMusicalCues(sec.musicalCues || "");
    setEditLyricsText(sec.lyrics.join("\n"));
  };

  const saveEditedSection = (index: number) => {
    const lines = editLyricsText
      .split("\n")
      .map(line => line.trim())
      .filter(line => line.length > 0);

    setCurrentSong(prev => {
      const updatedSections = [...prev.sections];
      updatedSections[index] = {
        label: editLabel,
        lyrics: lines,
        musicalCues: editMusicalCues.trim() || undefined
      };
      return {
        ...prev,
        sections: updatedSections
      };
    });
    setEditingSectionIndex(null);
  };

  // Cover image prompt creator with intelligent, professional rules
  const getAlbumCoverArtPrompt = () => {
    const title = currentSong.title;
    const firstSection = currentSong.sections[0];
    const secondSection = currentSong.sections.find(s => s.label.toLowerCase().includes("chorus")) || currentSong.sections[1] || firstSection;
    
    // Extract actual lyrical highlights to inject true narrative "meaning"
    const lyricsHeuristic = secondSection && secondSection.lyrics && secondSection.lyrics.length > 0
      ? secondSection.lyrics.slice(0, 2).join(", ")
      : firstSection && firstSection.lyrics && firstSection.lyrics.length > 0
      ? firstSection.lyrics.slice(0, 2).join(", ")
      : "";

    // Clean up parenthesis or Khmer translations in lyrics heuristic for cleaner prompt ingestion
    const cleanLyricsSnippet = lyricsHeuristic
      .replace(/[\u1780-\u17ff]/g, "") // remove Khmer characters from direct prompt keyword injection for stability if english model
      .replace(/[^\w\s,\.\'-]/gi, "")
      .trim()
      .substring(0, 120);

    // Dynamic visual tone matching
    const genreLower = (genre || "").toLowerCase();
    const isKhmerStyle = /[\u1780-\u17ff]/.test(title) || /[\u1780-\u17ff]/.test(genreLower) || genreLower.includes("khmer") || genreLower.includes("cambod") || language === "khmer" || language === "bilingual";
    
    let aestheticStyle = "cinematic atmospheric digital painting, rich textured realism";
    let colorPalette = "deep twilight purple, midnight blue, warm gold accents";
    let imageryDetails = `visual elements reflecting the lyrical vibe: "${currentSong.title}"`;

    if (genreLower.includes("synthwave") || genreLower.includes("edm") || genreLower.includes("cyberpunk")) {
      aestheticStyle = "neon cyberpunk, glowing 80s futuristic retro-wave";
      colorPalette = "electric magenta, laser cyan, dark obsidian, neon amber";
      imageryDetails = "slick rain-slicked city streets, futuristic chrome patterns, beautiful synth grids, and glowing skyline";
    } else if (genreLower.includes("acoustic") || genreLower.includes("folk") || genreLower.includes("country")) {
      aestheticStyle = "warm analog film photograph, double exposure, organic dream folk aesthetic";
      colorPalette = "dusty vintage tones, warm amber sunlight, olive green, wheat field golds";
      imageryDetails = "acoustic strings silhouette, rustic cabin, mountain range, fading sunrays, and nostalgic memories";
    } else if (genreLower.includes("lo-fi") || genreLower.includes("chill") || genreLower.includes("lounge")) {
      aestheticStyle = "cozy hand-drawn pastel anime art style, retro watercolor, safe-haven layout";
      colorPalette = "soft pastel pink, lavender mist, warm cup-of-tea amber, gentle blues";
      imageryDetails = "quiet retro bedroom window views, warm room highlights, coffee vapor, starry skies, or calm waves";
    } else if (genreLower.includes("rap") || genreLower.includes("hip hop") || genreLower.includes("boom bap")) {
      aestheticStyle = "gritty vinyl cover art, high-contrast monochrome with bold accent duotones, analog grain";
      colorPalette = "charcoal black, concrete gray, deep crimson red, street-lamp yellow";
      imageryDetails = "urban skyline silhouetted under streetlights, nostalgic cassette/turntable reels, microphone outlines";
    } else if (genreLower.includes("metal") || genreLower.includes("rock") || genreLower.includes("grunge")) {
      aestheticStyle = "heavy metal epic illustrations, dark surrealist fantasy, high contrast drama";
      colorPalette = "crimson red, charcoal black, electric blue shards, fiery ash";
      imageryDetails = "epic clouds, electric storm clouds, majestic lightning, rock textures, and intense visual velocity";
    }

    // Add extra Khmer localized artistic flavor
    const extraKhmerDetails = isKhmerStyle 
      ? "Infused with beautiful traditional Cambodian watercolor touches, elegant gold-leaf borders, sacred lotus blossoms, and serene silhouettes of the Mekong River or ancient temple spires glowing under a huge moonlight cycle." 
      : "Featuring abstract, highly architectural and atmospheric digital strokes with rich color harmony, evoking a profound feeling of wonder.";

    // If we have nice clean lyric snippets, append them
    const storyAspect = cleanLyricsSnippet 
      ? `evoking the poetic metaphor: "${cleanLyricsSnippet}"`
      : `evoking the deep emotional sentiment of ${emotionalTone || "the song theme"}`;

    return `An award-winning studio album cover art. Central visual focus: "${title}". Artistic Style: ${aestheticStyle}. Color Palette: ${colorPalette}. Imagery details: ${imageryDetails}, ${storyAspect}. ${extraKhmerDetails} Highly evocative of emotional depth, cinematic storytelling, and authentic music atmosphere. Ready to release on Spotify and Apple Music. Clean layout, no mock-up device outlines, no text except the title if integrated poetically.`;
  };

  const copyCoverPromptToClipboard = () => {
    navigator.clipboard.writeText(getAlbumCoverArtPrompt());
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden self-start animate-fade-in">
      <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-amber-400 to-indigo-600"></div>

      {/* Header bar */}
      <div className="p-6 md:p-8 bg-slate-900/60 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1 min-w-[250px]">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-medium tracking-wider text-amber-500 uppercase px-2 py-1 bg-amber-500/10 rounded-md mb-2">
            <Music className="w-3.5 h-3.5" /> Generated Song Sheets
          </span>
          {isEditingTitle ? (
            <div className="flex items-center gap-2 mt-1">
              <input
                type="text"
                value={editableTitleInput}
                onChange={(e) => setEditableTitleInput(e.target.value)}
                className="bg-slate-950 border border-indigo-500 text-slate-100 font-display font-semibold text-lg md:text-xl rounded-lg px-3 py-1.5 w-full max-w-md outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <button
                onClick={saveTitleEdit}
                className="p-2 bg-emerald-600 hover:bg-emerald-500 text-slate-100 rounded-lg cursor-pointer transition-colors"
                title="Save Title"
              >
                <Save className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setIsEditingTitle(false);
                  setEditableTitleInput(currentSong.title);
                }}
                className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-lg cursor-pointer transition-colors"
                title="Cancel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 mt-1 group">
              <h2 className="text-2xl md:text-3xl font-display font-bold text-slate-100 tracking-tight">
                {currentSong.title}
              </h2>
              <button
                onClick={() => setIsEditingTitle(true)}
                className="p-1 px-2 text-xs font-mono font-medium text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-md transition-all cursor-pointer opacity-0 group-hover:opacity-100 focus:opacity-100"
                title="Click to rename song title manually"
              >
                <Edit2 className="w-3" /> Edit Title
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={exportToTextFile}
            id="export-txt-btn"
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-slate-100 text-sm font-medium rounded-lg transition-colors cursor-pointer"
            title="Download song sheets as a text file"
          >
            <Download className="w-4 h-4" />
            <span>Export .txt</span>
          </button>

          <button
            onClick={copyEntireSong}
            id="copy-to-clipboard-btn"
            className={`flex items-center gap-1.5 px-4 py-2 border text-sm font-medium rounded-lg transition-all cursor-pointer ${
              copiedAll 
                ? "bg-emerald-500/20 border-emerald-500/60 text-emerald-400" 
                : "bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-slate-100"
            }`}
            title="Copy entirely formatted song lyrics to clipboard"
          >
            {copiedAll ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedAll ? "Copied" : "Copy to Clipboard"}</span>
          </button>
        </div>
      </div>

      {/* Suggested title selection & Art Prompter Toggle (AI Features) */}
      <div className="px-6 md:px-8 py-3.5 bg-slate-950/70 border-b border-slate-800 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* Title suggestions */}
        <div className="space-y-1.5 flex-1 min-w-0">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Shuffle className="w-3 h-3 text-amber-500" /> Try Alternative Song Titles Suggested by AI:
          </span>
          <div className="flex flex-wrap gap-2">
            {getSuggestedTitles().map((suggested, sIdx) => (
              <button
                key={sIdx}
                onClick={() => selectSuggestedTitle(suggested)}
                className="text-[11px] bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-350 hover:text-amber-400 px-3 py-1 rounded-lg transition-all cursor-pointer truncate max-w-[280px]"
                title={`Instantly switch song title to: "${suggested}"`}
              >
                {suggested}
              </button>
            ))}
          </div>
        </div>

        {/* AI Cover Art Prompter Panel Toggle */}
        <div className="flex items-center self-end lg:self-center">
          <button
            onClick={() => setShowCoverPromptSection(!showCoverPromptSection)}
            className={`flex items-center justify-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg font-mono border transition-all cursor-pointer ${
              showCoverPromptSection 
                ? "bg-indigo-600/20 border-indigo-500 text-indigo-300"
                : "bg-slate-900 border-slate-850 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <Image className="w-4 h-4 text-amber-400" />
            <span>{showCoverPromptSection ? "Hide Cover Art Prompter" : "🎨 Album Cover Art Prompter"}</span>
          </button>
        </div>
      </div>

      {/* Album Cover Art Prompt Card */}
      <AnimatePresence>
        {showCoverPromptSection && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden bg-slate-950 border-b border-slate-800"
          >
            <div className="p-6 space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                <div>
                  <h4 className="text-sm font-semibold text-indigo-400 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" /> Cover Art Promotion Planner
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 pb-1">
                    Feed this prompt into any AI Image Generator (Midjourney, DALL-E, Gemini) to craft visual cover arts.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={copyCoverPromptToClipboard}
                  className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium cursor-pointer transition-all ${
                    copiedPrompt
                      ? "bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 animate-pulse"
                      : "bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                  }`}
                >
                  {copiedPrompt ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPrompt ? "Copied Prompt" : "Copy Image Prompt"}</span>
                </button>
              </div>

              <div className="bg-slate-900/80 border border-slate-850 p-4 rounded-xl relative">
                <span className="absolute top-2.5 right-3 text-[9px] font-mono uppercase text-slate-600 font-extrabold tracking-widest bg-slate-950 px-1.5 py-0.5 rounded">
                  Copier Prompt
                </span>
                <p className="text-xs font-mono text-slate-300 leading-relaxed pr-12 select-all whitespace-pre-line">
                  {getAlbumCoverArtPrompt()}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BPM, Key, Chords Widget Ribbon */}
      <div className="px-6 md:px-8 py-4 bg-slate-950 border-b border-slate-800/80 space-y-3">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-4 text-xs font-mono">
            {currentSong.bpm && (
              <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-md border border-slate-800">
                <span className="text-slate-500 uppercase tracking-widest text-[10px]">Tempo:</span>
                <span className="text-amber-400 font-bold">{currentSong.bpm} BPM</span>
              </div>
            )}
            {currentSong.key && (
              <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-md border border-slate-800">
                <span className="text-slate-500 uppercase tracking-widest text-[10px]">Scale/Key:</span>
                <span className="text-indigo-400 font-bold">{currentSong.key}</span>
              </div>
            )}
            <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-md border border-slate-800">
              <span className="text-slate-500 uppercase tracking-widest text-[10px]">Lyrics:</span>
              <span className="text-slate-300 font-bold">
                {wordCount} words / {currentSong.sections.length} blocks
              </span>
            </div>
          </div>

          {currentSong.suggestedChords && currentSong.suggestedChords.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Suggested Chord Loop:</span>
              <div className="flex gap-1.5">
                {currentSong.suggestedChords.map((chord, idx) => (
                  <span 
                    key={idx} 
                    className="bg-indigo-950/80 text-indigo-300 text-xs font-mono font-bold px-2 py-1 rounded border border-indigo-900/60"
                  >
                    {chord}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Khmer Traditional Instruments details */}
        {khmerInstruments.some(inst => inst.level && inst.level !== "none") && (
          <div className="pt-2.5 border-t border-slate-900/60 flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="text-slate-500 uppercase tracking-widest text-[10px]">Traditional Orchestration Balance:</span>
            <div className="flex flex-wrap gap-1.5">
              {khmerInstruments
                .filter(inst => inst.level && inst.level !== "none")
                .map((inst, index) => (
                  <span 
                    key={index} 
                    className="text-[10.5px] bg-slate-900 border border-slate-800/80 text-indigo-300 font-medium px-2.5 py-1 rounded-md flex items-center gap-1.5 shadow-inner"
                  >
                    <span>{inst.name}</span>
                    <span className="text-[9px] uppercase px-1 py-0.2 bg-slate-950 rounded text-amber-400 font-bold tracking-wide">
                      {inst.level}
                    </span>
                  </span>
                ))
              }
            </div>
          </div>
        )}
      </div>

      {/* Practice / Karaoke Assistant */}
      <div className="px-6 md:px-8 py-3 bg-slate-900/40 border-b border-slate-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-400 font-medium"> Sing-along & Read-practice Assistant: </span>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-slate-500">Pacing:</span>
            <select
              value={karaokeSpeed}
              onChange={(e) => {
                setKaraokeSpeed(Number(e.target.value));
                if (karaokeMode) startKaraoke();
              }}
              className="bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded-md py-1 px-1.5 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            >
              <option value={10}>Fast (10s/block)</option>
              <option value={15}>Normal (15s/block)</option>
              <option value={20}>Relaxed (20s/block)</option>
              <option value={30}>Slow (30s/block)</option>
            </select>
          </div>

          {!karaokeMode ? (
            <button
              onClick={startKaraoke}
              className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 border border-slate-700 hover:border-slate-600 rounded-md text-xs font-medium text-amber-400 cursor-pointer transition-colors"
            >
              <Play className="w-3 h-3 fill-amber-400/20" /> Start Practice Tracker
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-[11px] font-mono text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full animate-pulse border border-amber-400/20">
                <Clock className="w-3 h-3" /> Block {activeKaraokeIndex + 1}/{currentSong.sections.length} ({tickerTime - activeKaraokeIndex * karaokeSpeed}s)
              </span>
              <button
                onClick={stopKaraoke}
                className="flex items-center gap-1.5 px-2 py-1 bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-900 rounded-md text-xs font-medium cursor-pointer transition-colors"
              >
                <Square className="w-3 h-3 fill-rose-300/20" /> Stop
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Lyrics Body */}
      <div className="p-6 md:p-8 space-y-6 max-h-[600px] overflow-y-auto bg-slate-950/20">
        <AnimatePresence mode="popLayout">
          {currentSong.sections.map((section, idx) => {
            const isChorus = section.label.toLowerCase().includes("chorus");
            const isBridge = section.label.toLowerCase().includes("bridge");
            const isOutro = section.label.toLowerCase().includes("outro");
            const isKaraokeActive = karaokeMode && activeKaraokeIndex === idx;
            const isEditing = editingSectionIndex === idx;

            return (
              <motion.div
                key={idx}
                ref={(el) => (sectionRefs.current[idx] = el)}
                className={`group relative p-5 md:p-6 rounded-xl transition-all border ${
                  isKaraokeActive
                    ? "bg-slate-800 border-amber-500 shadow-amber-500/10 shadow-lg ring-1 ring-amber-500"
                    : isEditing
                    ? "bg-slate-900 border-indigo-500 shadow-indigo-500/10 shadow-lg ring-1 ring-indigo-500"
                    : isChorus
                    ? "bg-indigo-950/15 border-indigo-900/30 hover:border-indigo-900/50"
                    : isBridge
                    ? "bg-teal-950/10 border-teal-900/20 hover:border-teal-900/40"
                    : "bg-slate-900/30 border-slate-800/40 hover:border-slate-800/80"
                }`}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(idx * 0.05, 0.4) }}
              >
                {isKaraokeActive && (
                  <div className="absolute top-0 right-12 transform -translate-y-1/2 bg-amber-500 text-slate-950 text-[10px] font-mono font-extrabold px-2.5 py-0.5 rounded-full shadow-md uppercase tracking-wider animate-bounce">
                    Singing Now
                  </div>
                )}

                {isEditing ? (
                  /* EDITING COMPONENT FORM */
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="flex-1 space-y-1">
                        <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider font-bold">
                          Section Label
                        </label>
                        <input
                          type="text"
                          value={editLabel}
                          onChange={(e) => setEditLabel(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs font-bold rounded-lg px-2.5 py-1.5 focus:border-indigo-500 outline-none focus:ring-1 focus:ring-indigo-500"
                          placeholder="e.g., Verse 1, Chorus"
                        />
                      </div>
                      <div className="flex-1 space-y-1">
                        <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider font-bold">
                          Musical cue / Delivery tip
                        </label>
                        <input
                          type="text"
                          value={editMusicalCues}
                          onChange={(e) => setEditMusicalCues(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs italic rounded-lg px-2.5 py-1.5 focus:border-indigo-500 outline-none focus:ring-1 focus:ring-indigo-500"
                          placeholder="e.g., Soft acoustic strings backing, emotional vocal rise"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider font-bold block">
                        Lyrics Lines (Each line as new row)
                      </label>
                      <textarea
                        value={editLyricsText}
                        onChange={(e) => setEditLyricsText(e.target.value)}
                        rows={6}
                        className="w-full bg-slate-950 border border-slate-800 text-slate-100 font-sans text-sm p-3.5 rounded-lg focus:border-indigo-500 outline-none focus:ring-1 focus:ring-indigo-500 leading-relaxed tracking-wider resize-y"
                        placeholder="Type lyrics lines or paste sheets..."
                      />
                    </div>

                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => saveEditedSection(idx)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-slate-100 font-semibold font-mono text-xs rounded-lg cursor-pointer transition-colors"
                      >
                        <Save className="w-3.5 h-3.5" /> Save Section
                      </button>
                      <button
                        onClick={() => setEditingSectionIndex(null)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 font-mono text-xs rounded-lg cursor-pointer transition-colors"
                      >
                        <X className="w-3.5 h-3.5" /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  /* NORMAL RENDER WITH TRIGGER ACTIONS */
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-md ${
                            isChorus
                              ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/20"
                              : isBridge
                              ? "bg-teal-500/20 text-teal-400 border border-teal-500/20"
                              : isOutro
                              ? "bg-purple-500/20 text-purple-400 border border-purple-500/20"
                              : "bg-slate-800 text-slate-400 border border-slate-700/50"
                          }`}
                        >
                          {section.label}
                        </span>

                        {section.musicalCues && (
                          <span className="hidden md:inline text-xs italic text-slate-400 font-medium">
                            &ldquo;{section.musicalCues}&rdquo;
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => startEditingSection(idx)}
                          className="opacity-0 group-hover:opacity-100 focus:opacity-100 flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-indigo-950/40 text-slate-300 hover:text-indigo-400 rounded text-xs border border-slate-700/60 hover:border-indigo-900 transition-all cursor-pointer"
                          title="Edit this section's lines"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>

                        <button
                          onClick={() => copySectionToClipboard(idx, section)}
                          className="opacity-0 group-hover:opacity-100 focus:opacity-100 flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-slate-100 rounded text-xs border border-slate-700/60 transition-all cursor-pointer"
                          title="Copy this section to clipboard"
                        >
                          {copiedSectionIndex === idx ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy Block</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {section.musicalCues && (
                      <div className="block md:hidden text-[11px] italic text-slate-500 bg-slate-900 px-2.5 py-1 rounded border border-slate-850 mb-3.5 border-dashed">
                        Cue: {section.musicalCues}
                      </div>
                    )}

                    <div className="space-y-2">
                      {section.lyrics.map((line, lineIdx) => (
                        <p
                          key={lineIdx}
                          className={`text-base md:text-lg leading-relaxed text-slate-200 tracking-wide select-text ${
                            isChorus ? "font-medium text-slate-100" : ""
                          }`}
                        >
                          {line}
                        </p>
                      ))}
                    </div>
                  </>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {currentSong.composerNotes && (
        <div className="p-6 md:p-8 bg-slate-950 border-t border-slate-800/80">
          <div className="flex items-center gap-2 mb-3.5">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <h4 className="text-xs uppercase font-mono font-bold tracking-widest text-slate-400">
              Composer Notes & Performance Advice
            </h4>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed bg-slate-900 border border-slate-850 p-4 rounded-xl shadow-inner italic">
            &ldquo;{currentSong.composerNotes}&rdquo;
          </p>
        </div>
      )}
    </div>
  );
}
