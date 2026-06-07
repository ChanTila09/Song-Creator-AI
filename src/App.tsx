import React, { useState, useEffect } from "react";
import { 
  Music, 
  Sparkles, 
  HelpCircle, 
  Download, 
  Copy, 
  Check, 
  ListRestart, 
  ChevronRight, 
  Clock, 
  Bookmark, 
  Flame, 
  FileMusic, 
  Heart,
  ChevronLeft,
  Settings,
  Trash2,
  Info,
  Compass
} from "lucide-react";
import { 
  LyricResponse, 
  PRESET_GENRES, 
  PRESET_RHYME_SCHEMES, 
  PRESET_TONES, 
  PRESET_THEMES,
  PRESET_LANGUAGES,
  PRESET_VOCAL_GENDERS,
  DEFAULT_KHMER_INSTRUMENTS,
  KhmerInstrumentSetting
} from "./types.ts";
import SongLyricsView from "./components/SongLyricsView.tsx";
import { motion, AnimatePresence } from "motion/react";

const WRITING_QUOTES = [
  "Gathering chords and tuning the acoustic strings...",
  "Searching key progression dictionaries for the perfect verse transition...",
  "Consulting the muse of synth waves and deep bass lines...",
  "Aligning syllables, pacing meter, and counting rhyming couplets...",
  "Channeling melancholic rain-slicked studio thoughts...",
  "Polishing the bridge and styling stage instructions...",
];

export default function App() {
  // Input settings states
  const [themeInput, setThemeInput] = useState("");
  const [selectedGenre, setSelectedGenre] = useState(PRESET_GENRES[0]);
  const [selectedRhymeScheme, setSelectedRhymeScheme] = useState(PRESET_RHYME_SCHEMES[0].id);
  const [selectedTone, setSelectedTone] = useState(PRESET_TONES[0].id);
  const [selectedLanguage, setSelectedLanguage] = useState(PRESET_LANGUAGES[0].id);
  const [selectedGender, setSelectedGender] = useState(PRESET_VOCAL_GENDERS[0].id);
  const [customInstructions, setCustomInstructions] = useState("");

  // System states
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingQuoteIndex, setLoadingQuoteIndex] = useState(0);
  const [generatedSong, setGeneratedSong] = useState<LyricResponse | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Khmer Traditional Instruments slider states
  const [khmerInstruments, setKhmerInstruments] = useState<KhmerInstrumentSetting[]>(DEFAULT_KHMER_INSTRUMENTS);
  const [showInstrumentsConfig, setShowInstrumentsConfig] = useState(false);

  // Suggested Titles states
  const [suggestedTitles, setSuggestedTitles] = useState<string[]>([]);
  const [isGeneratingTitles, setIsGeneratingTitles] = useState(false);
  const [selectedSuggestedTitle, setSelectedSuggestedTitle] = useState<string | null>(null);

  // History states
  const [songHistory, setSongHistory] = useState<LyricResponse[]>([]);
  const [showHistoryMobile, setShowHistoryMobile] = useState(false);

  // Load history from localStorage on start
  useEffect(() => {
    try {
      const saved = localStorage.getItem("generated_lyrics_history");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSongHistory(parsed);
          // Auto select the latest song
          setGeneratedSong(parsed[0]);
        }
      }
    } catch (e) {
      console.error("Could not parse song history:", e);
    }
  }, []);

  // Save history helper
  const saveToHistory = (newSong: LyricResponse) => {
    setSongHistory((prev) => {
      // Remove duplicate by title to avoid clutter
      const filtered = prev.filter((s) => s.title.toLowerCase() !== newSong.title.toLowerCase());
      const updated = [newSong, ...filtered].slice(0, 15); // Limit to latest 15 songs
      localStorage.setItem("generated_lyrics_history", JSON.stringify(updated));
      return updated;
    });
  };

  // Delete song from history helper
  const deleteFromHistory = (title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSongHistory((prev) => {
      const updated = prev.filter((s) => s.title !== title);
      localStorage.setItem("generated_lyrics_history", JSON.stringify(updated));
      return updated;
    });

    if (generatedSong?.title === title) {
      setGeneratedSong(null);
    }
  };

  // Cycling writing quotes when loading
  useEffect(() => {
    if (!isGenerating) return;
    const interval = setInterval(() => {
      setLoadingQuoteIndex((prev) => (prev + 1) % WRITING_QUOTES.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isGenerating]);

  // Spark random songwriter values (Inspiration flow)
  const applySurprisePrompt = () => {
    const randomTheme = PRESET_THEMES[Math.floor(Math.random() * PRESET_THEMES.length)];
    const randomGenre = PRESET_GENRES[Math.floor(Math.random() * PRESET_GENRES.length)];
    const randomRhyme = PRESET_RHYME_SCHEMES[Math.floor(Math.random() * PRESET_RHYME_SCHEMES.length)];
    const randomTone = PRESET_TONES[Math.floor(Math.random() * PRESET_TONES.length)];
    const randomLang = PRESET_LANGUAGES[Math.floor(Math.random() * PRESET_LANGUAGES.length)];
    const randomGender = PRESET_VOCAL_GENDERS[Math.floor(Math.random() * PRESET_VOCAL_GENDERS.length)];

    setThemeInput(randomTheme.label + " (" + randomTheme.desc + ")");
    setSelectedGenre(randomGenre);
    setSelectedRhymeScheme(randomRhyme.id);
    setSelectedTone(randomTone.id);
    setSelectedLanguage(randomLang.id);
    setSelectedGender(randomGender.id);
  };

  // Clear all states back to default
  const handleClearWork = () => {
    setThemeInput("");
    setSelectedGenre(PRESET_GENRES[0]);
    setSelectedRhymeScheme(PRESET_RHYME_SCHEMES[0].id);
    setSelectedTone(PRESET_TONES[0].id);
    setSelectedLanguage(PRESET_LANGUAGES[0].id);
    setSelectedGender(PRESET_VOCAL_GENDERS[0].id);
    setCustomInstructions("");
    setKhmerInstruments(DEFAULT_KHMER_INSTRUMENTS.map(i => ({ ...i, level: "none" })));
    setSuggestedTitles([]);
    setSelectedSuggestedTitle(null);
    setGeneratedSong(null);
    setGenerationError(null);
  };

  const applyInstrumentPreset = (presetName: string) => {
    let updated: KhmerInstrumentSetting[] = DEFAULT_KHMER_INSTRUMENTS.map((inst) => ({ ...inst, level: "none" }));
    if (presetName === "pinpeat") {
      updated = updated.map((inst) => {
        if (inst.id === "roneat") return { ...inst, level: "soloist" };
        if (inst.id === "sralai") return { ...inst, level: "prominent" };
        if (inst.id === "kongvong") return { ...inst, level: "prominent" };
        if (inst.id === "skorthom") return { ...inst, level: "prominent" };
        return inst;
      });
    } else if (presetName === "plengkar") {
      updated = updated.map((inst) => {
        if (inst.id === "tro") return { ...inst, level: "soloist" };
        if (inst.id === "chapei") return { ...inst, level: "prominent" };
        if (inst.id === "roneat") return { ...inst, level: "subtle" };
        return inst;
      });
    } else if (presetName === "ayai_acoustic") {
      updated = updated.map((inst) => {
        if (inst.id === "chapei") return { ...inst, level: "soloist" };
        if (inst.id === "tro") return { ...inst, level: "subtle" };
        return inst;
      });
    }
    setKhmerInstruments(updated);
  };

  const suggestSongTitles = async () => {
    if (!themeInput.trim()) return;
    setIsGeneratingTitles(true);
    setGenerationError(null);
    try {
      const response = await fetch("/api/suggest-titles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          theme: themeInput,
          genre: selectedGenre,
          language: selectedLanguage,
        }),
      });

      if (!response.ok) {
        throw new Error("Endpoint rejected title suggestions command.");
      }

      const data = await response.json();
      if (data.titles && Array.isArray(data.titles)) {
        setSuggestedTitles(data.titles);
        setSelectedSuggestedTitle(null);
      }
    } catch (err: any) {
      console.error(err);
      setGenerationError(err.message || "Failed to generate AI title suggestions. Make sure your story/theme input is filled.");
    } finally {
      setIsGeneratingTitles(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!themeInput.trim()) {
      setGenerationError("Please describe a theme, mood, or idea to inspire the songwriter.");
      return;
    }

    setIsGenerating(true);
    setGenerationError(null);
    setLoadingQuoteIndex(0);

    try {
      const response = await fetch("/api/generate-lyrics", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          theme: themeInput,
          genre: selectedGenre,
          rhymeScheme: selectedRhymeScheme,
          emotionalTone: selectedTone,
          language: selectedLanguage,
          vocalistGender: selectedGender,
          customInstructions: customInstructions,
          khmerInstruments: khmerInstruments,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Generation endpoint returned an error status.");
      }

      const songData: LyricResponse = await response.json();
      setGeneratedSong(songData);
      saveToHistory(songData);
    } catch (err: any) {
      console.error(err);
      setGenerationError(err.message || "An unexpected error occurred while generating song lyrics. Verify API connectivity.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* Header navbar */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-amber-500 rounded-xl shadow-lg ring-1 ring-white/10">
              <FileMusic className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <h1 className="text-xl font-display font-black tracking-tight bg-gradient-to-r from-slate-100 via-slate-200 to-indigo-300 bg-clip-text text-transparent">
                SONGWRITER<span className="text-amber-400">AI</span>
              </h1>
              <p className="text-xs text-slate-400 hidden sm:block">
                Professional Lyrics, Rhyming Meter & Acoustic Direction Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {songHistory.length > 0 && (
              <button 
                onClick={() => setShowHistoryMobile((prev) => !prev)}
                className="lg:hidden flex items-center gap-1 text-xs font-mono font-medium tracking-wide border border-slate-800 bg-slate-900/60 px-3 py-1.5 rounded-lg text-slate-300 hover:text-slate-100 cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5" /> Track History ({songHistory.length})
              </button>
            )}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
              Gemini Studio model is Ready
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 relative">
        
        {/* LEFT COLUMN: Controls & Presets (lg:col-span-5) */}
        <section id="songwriter-controls" className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-mono font-bold tracking-widest text-slate-400 uppercase">
                  Lyrics Settings
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleClearWork}
                  className="text-xs font-mono font-semibold tracking-wide text-slate-400 hover:text-slate-200 bg-slate-900 hover:bg-slate-850 active:scale-95 px-2.5 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700 transition-all cursor-pointer"
                  title="Clear all input fields and current song"
                >
                  🧹 Clear
                </button>
                <button
                  type="button"
                  onClick={applySurprisePrompt}
                  className="text-xs font-mono font-semibold tracking-wide text-amber-400 hover:text-amber-300 bg-amber-400/5 hover:bg-amber-400/10 active:bg-amber-400/20 px-3 py-1.5 rounded-lg border border-amber-400/20 transition-all cursor-pointer"
                >
                  🎲 Spark Vibe
                </button>
              </div>
            </div>

            <form onSubmit={handleGenerate} className="space-y-5">
              
              {/* Theme/Vibe input */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-mono font-medium tracking-wider text-slate-400 uppercase">
                    Song Theme / Story Prompt:
                  </label>
                  <button
                    type="button"
                    onClick={suggestSongTitles}
                    disabled={isGeneratingTitles || !themeInput.trim()}
                    className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1 cursor-pointer select-none ${
                      !themeInput.trim()
                        ? "text-slate-600 bg-slate-900/10 border-slate-950 cursor-not-allowed opacity-40"
                        : isGeneratingTitles
                        ? "text-amber-400 bg-amber-500/15 border-amber-500/30 animate-pulse cursor-wait"
                        : "text-amber-400 hover:text-amber-300 bg-amber-400/5 hover:bg-amber-400/10 active:bg-amber-400/20 border-amber-400/20"
                    }`}
                    title={themeInput.trim() ? "Suggest 3 catchy AI title options based on current text" : "Type a song theme / prompt first!"}
                  >
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>{isGeneratingTitles ? "Suggesting..." : "Suggest Titles"}</span>
                  </button>
                </div>
                <textarea
                  id="theme-input"
                  rows={3}
                  value={themeInput}
                  onChange={(e) => {
                    setThemeInput(e.target.value);
                    if (generationError) setGenerationError(null);
                  }}
                  placeholder="Describe what the song is about (e.g. traveling through space, a heartbreak in Berlin, a digital interface that gains consciousness...)"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 outline-none transition-all resize-none shadow-inner"
                />

                {/* Title suggestions block */}
                {suggestedTitles.length > 0 && (
                  <div className="p-3 bg-slate-950 border border-amber-500/10 rounded-xl space-y-2 mt-2 animate-fade-in relative">
                    <span className="text-[9px] font-mono font-extrabold uppercase tracking-widest text-amber-500 flex items-center justify-between">
                      <span className="flex items-center gap-1">✨ AI Catchy Suggested Titles:</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSuggestedTitles([]);
                          setSelectedSuggestedTitle(null);
                        }}
                        className="text-[10px] text-slate-500 hover:text-slate-300 font-bold"
                        title="Dismiss options"
                      >
                        ✕
                      </button>
                    </span>
                    <div className="grid grid-cols-1 gap-1.5 pt-1">
                      {suggestedTitles.map((titleOpt, sIdx) => {
                        const isChosenInCustom = customInstructions && customInstructions.includes(`Please use this AI suggested title: "${titleOpt}"`);
                        const isChosen = selectedSuggestedTitle === titleOpt || isChosenInCustom;
                        return (
                          <button
                            key={sIdx}
                            type="button"
                            onClick={() => {
                              setSelectedSuggestedTitle(titleOpt);
                              setCustomInstructions(prev => {
                                const titleDirective = `Please use this AI suggested title: "${titleOpt}"`;
                                if (!prev) return titleDirective;
                                if (prev.includes("Please use this AI suggested title:")) {
                                  return prev.replace(/Please use this AI suggested title: "[^"]*"/, titleDirective);
                                }
                                return `${prev}\n${titleDirective}`;
                              });
                            }}
                            className={`text-xs text-left p-2.5 rounded-lg border transition-all cursor-pointer flex items-center justify-between group ${
                              isChosen
                                ? "bg-amber-500/15 border-amber-400 text-amber-300 font-semibold"
                                : "bg-slate-900/50 hover:bg-slate-900 border-slate-850 hover:border-slate-800 text-slate-300"
                            }`}
                            title="Click to apply this title to lyric generation"
                          >
                            <span className="truncate pr-4 font-display font-medium text-slate-200 group-hover:text-amber-400">{titleOpt}</span>
                            <span className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded shrink-0 transition-all ${
                              isChosen
                                ? "bg-amber-400 text-slate-950 font-bold"
                                : "bg-slate-950 text-slate-500 group-hover:text-amber-400"
                            }`}>
                              {isChosen ? "✓ Selected" : "Apply to song"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                
                {/* Popular themes chips */}
                <div className="pt-1.5 space-y-1.5">
                  <span className="text-[10px] font-mono text-slate-500 block">Or choose a thematic draft model:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_THEMES.map((theme, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setThemeInput(`${theme.label}—${theme.desc}`);
                        }}
                        className="text-[11px] bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-slate-100 px-2.5 py-1 rounded border border-slate-800 transition-colors cursor-pointer"
                      >
                        {theme.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Genre Input */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-mono font-medium tracking-wider text-slate-400 uppercase">
                    Musical Genre / Audio Vibe:
                  </label>
                  <span className="text-[10px] text-slate-500 font-mono">Governs lyric cadence</span>
                </div>
                <div className="grid grid-cols-2 gap-2 max-h-[140px] overflow-y-auto pr-1 border border-slate-800/60 p-1.5 rounded-xl bg-slate-950/40">
                  {PRESET_GENRES.map((genre) => {
                    const isSelected = selectedGenre === genre;
                    return (
                      <button
                        key={genre}
                        type="button"
                        onClick={() => setSelectedGenre(genre)}
                        className={`text-left px-3 py-2 text-xs rounded-lg font-medium transition-all truncate border cursor-pointer ${
                          isSelected 
                            ? "bg-indigo-600/20 border-indigo-500 text-indigo-200 font-semibold" 
                            : "bg-slate-900/30 border-transparent text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                        }`}
                      >
                        {genre}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Rhyme Scheme Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-mono font-medium tracking-wider text-slate-400 uppercase">
                  Rhyme Scheme Pattern:
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {PRESET_RHYME_SCHEMES.map((scheme) => {
                    const isSelected = selectedRhymeScheme === scheme.id;
                    return (
                      <button
                        key={scheme.id}
                        type="button"
                        onClick={() => setSelectedRhymeScheme(scheme.id)}
                        className={`text-left p-2.5 rounded-xl transition-all border block cursor-pointer h-full ${
                          isSelected 
                            ? "bg-slate-900 border-indigo-500 text-indigo-300" 
                            : "bg-slate-950 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-300"
                        }`}
                      >
                        <div className="flex justify-between items-center mb-0.5">
                          <span className="text-xs font-mono font-bold">{scheme.name}</span>
                          {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-indigo-500"></span>}
                        </div>
                        <p className="text-[10px] text-slate-500 leading-tight">
                          {scheme.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Emotional Tone Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-mono font-medium tracking-wider text-slate-400 uppercase">
                  Emotional Tone / Timbre:
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-1.5">
                  {PRESET_TONES.map((tone) => {
                    const isSelected = selectedTone === tone.id;
                    return (
                      <button
                        key={tone.id}
                        type="button"
                        onClick={() => setSelectedTone(tone.id)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium text-center border transition-all cursor-pointer truncate ${
                          isSelected 
                            ? "bg-indigo-600/20 border-indigo-500 text-indigo-300 font-bold" 
                            : "bg-slate-950 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-300"
                        }`}
                        title={tone.description}
                      >
                        {tone.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Singer Voice / Sex Selector */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-mono font-medium tracking-wider text-slate-400 uppercase">
                    Singer Style / Voice:
                  </label>
                  <span className="text-[10px] text-slate-500 font-mono">Select voice delivery</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {PRESET_VOCAL_GENDERS.map((vocal) => {
                    const isSelected = selectedGender === vocal.id;
                    return (
                      <button
                        key={vocal.id}
                        type="button"
                        onClick={() => setSelectedGender(vocal.id)}
                        className={`p-2 rounded-xl text-xs font-medium text-center border transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                          isSelected 
                            ? "bg-amber-400/15 border-amber-400/80 text-amber-300 font-bold" 
                            : "bg-slate-950 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-300"
                        }`}
                        title={vocal.desc}
                      >
                        <span className="truncate w-full text-center">{vocal.name}</span>
                        <span className="text-[9px] text-slate-500 font-mono hidden sm:block uppercase">({vocal.id})</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Language Selector */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-mono font-medium tracking-wider text-slate-400 uppercase">
                    Lyrics Language / ភាសា:
                  </label>
                  <span className="text-[10px] text-indigo-400 font-mono font-semibold">Khmer & English fully supported</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {PRESET_LANGUAGES.map((lang) => {
                    const isSelected = selectedLanguage === lang.id;
                    return (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => setSelectedLanguage(lang.id)}
                        className={`p-2 rounded-xl text-xs font-medium text-center border transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                          isSelected 
                            ? "bg-indigo-600/20 border-indigo-500 text-indigo-200 font-bold" 
                            : "bg-slate-950 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-300"
                        }`}
                        title={lang.desc}
                      >
                        <span className="truncate w-full text-center">{lang.name}</span>
                        <span className="text-[9px] text-slate-500 font-mono hidden sm:block uppercase">({lang.id})</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Khmer Traditional Instruments Mixer */}
              <div className="space-y-2 border border-slate-900 bg-slate-950/20 p-4 rounded-xl">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setShowInstrumentsConfig(!showInstrumentsConfig)}
                    className="flex items-center gap-1.5 text-xs font-mono font-medium tracking-wider text-slate-400 hover:text-slate-200 uppercase select-none cursor-pointer text-left"
                  >
                    <Settings className="w-3.5 h-3.5 text-indigo-400 animate-spin-slow" />
                    <span>Traditional Khmer Instruments Panel</span>
                  </button>
                  <div className="flex items-center gap-2">
                    {khmerInstruments.filter(i => i.level !== "none").length > 0 ? (
                      <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded font-bold font-mono">
                        {khmerInstruments.filter(i => i.level !== "none").length} ACTIVE
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-600 font-mono">Muted</span>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowInstrumentsConfig(!showInstrumentsConfig)}
                      className="text-indigo-400 hover:text-indigo-300 font-mono text-[10px] underline cursor-pointer"
                    >
                      {showInstrumentsConfig ? "Hide" : "Adjust"}
                    </button>
                  </div>
                </div>

                {showInstrumentsConfig && (
                  <div className="pt-3.5 space-y-3.5 border-t border-slate-900/60 animate-fade-in">
                    {/* Presets */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono text-slate-500 block">Or select classical ensemble setup:</span>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => applyInstrumentPreset("pinpeat")}
                          className="text-[10px] font-mono font-semibold bg-indigo-950/40 border border-indigo-900/30 hover:border-indigo-500 text-indigo-300 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                        >
                          🥁 Pinpeat Royal
                        </button>
                        <button
                          type="button"
                          onClick={() => applyInstrumentPreset("plengkar")}
                          className="text-[10px] font-mono font-semibold bg-amber-950/40 border border-amber-900/40 hover:border-amber-400 text-amber-300 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                        >
                          🎻 Pleng Kar Wedding
                        </button>
                        <button
                          type="button"
                          onClick={() => applyInstrumentPreset("ayai_acoustic")}
                          className="text-[10px] font-mono font-semibold bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                        >
                          🎸 Chapei Folk Solo
                        </button>
                        <button
                          type="button"
                          onClick={() => setKhmerInstruments(DEFAULT_KHMER_INSTRUMENTS.map(i => ({ ...i, level: "none" })))}
                          className="text-[10px] font-mono text-slate-500 hover:text-slate-300 px-2 py-0.5 rounded border border-slate-900 hover:border-slate-800 cursor-pointer"
                        >
                          Mute All
                        </button>
                      </div>
                    </div>

                    {/* Instruments List with Mixer Controls */}
                    <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                      {khmerInstruments.map((inst, instIdx) => (
                        <div key={inst.id} className="space-y-1 bg-slate-950/60 p-2.5 rounded-lg border border-slate-900/60">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-200">
                              {inst.name} <span className="text-[10px] text-slate-500 font-normal">({inst.khmerName})</span>
                            </span>
                            <span className="text-[9px] font-mono uppercase text-indigo-400 font-extrabold bg-indigo-950/30 px-1.5 py-0.5 rounded">
                              {inst.level === "none" ? "Muted" : inst.level}
                            </span>
                          </div>
                          
                          <p className="text-[10px] text-slate-500 leading-tight pb-1">
                            {inst.description}
                          </p>

                          <div className="grid grid-cols-4 gap-1 pt-1">
                            {(["none", "subtle", "prominent", "soloist"] as const).map((lvl) => {
                              const isSelected = inst.level === lvl;
                              return (
                                <button
                                  key={lvl}
                                  type="button"
                                  onClick={() => {
                                    setKhmerInstruments(prev => prev.map((item, idx) => 
                                      idx === instIdx ? { ...item, level: lvl } : item
                                    ));
                                  }}
                                  className={`text-[9px] font-mono uppercase py-1 px-1 rounded font-semibold text-center transition-all cursor-pointer ${
                                    isSelected 
                                      ? lvl === "none"
                                        ? "bg-slate-800 text-slate-400 font-medium"
                                        : lvl === "subtle"
                                        ? "bg-sky-500/20 text-sky-300 font-bold border border-sky-500/30"
                                        : lvl === "prominent"
                                        ? "bg-indigo-600/20 text-indigo-300 font-bold border border-indigo-500/35"
                                        : "bg-amber-400/20 text-text-amber-300 font-black border border-amber-400/60 shadow shadow-amber-400/10"
                                      : "bg-slate-900 border border-transparent text-slate-650 hover:bg-slate-850 hover:text-slate-400"
                                  }`}
                                >
                                  {lvl === "none" ? "Mute" : lvl}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Optional Custom Instructions */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-mono font-medium tracking-wider text-slate-400 uppercase">
                    Custom Musical Notes (Optional):
                  </label>
                  <span className="text-[10px] text-slate-500 font-mono">Specific instruments or words</span>
                </div>
                <input
                  type="text"
                  value={customInstructions}
                  onChange={(e) => setCustomInstructions(e.target.value)}
                  placeholder="e.g. Include a sax solo; emphasize 'broken radio'; female vocals"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2 text-xs text-slate-200 placeholder-slate-500 outline-none transition-all shadow-inner"
                />
              </div>

              {/* Error messages if any */}
              {generationError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs rounded-xl flex items-start gap-2 animate-shake">
                  <span className="text-sm">⚠️</span>
                  <span>{generationError}</span>
                </div>
              )}

              {/* Start Generating button */}
              <button
                type="submit"
                disabled={isGenerating}
                id="generate-button"
                className="w-full bg-gradient-to-r from-indigo-600 via-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 active:scale-[0.99] disabled:opacity-50 text-slate-50 text-sm font-semibold py-3.5 px-4 rounded-xl shadow-lg shadow-indigo-600/15 cursor-pointer disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <div className="h-4 w-4 border-2 border-slate-100/30 border-t-slate-50 rounded-full animate-spin"></div>
                    <span>Drafting Song Sheets...</span>
                  </>
                ) : (
                  <>
                    <Music className="w-4 h-4" />
                    <span>Generate Creative Lyrics</span>
                  </>
                )}
              </button>

            </form>
          </div>

          {/* SIDEBAR: Song List History / Local Vault (Desktop View) */}
          <div className="hidden lg:block bg-slate-900/10 border border-slate-900/60 p-6 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-violet-400" />
                <h4 className="text-xs uppercase font-mono font-bold tracking-widest text-slate-400">
                  Track History Vault
                </h4>
              </div>
              {songHistory.length > 0 && (
                <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono font-bold">
                  {songHistory.length} Songs saved
                </span>
              )}
            </div>

            {songHistory.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 font-sans border border-dashed border-slate-850 rounded-xl px-4">
                No songs saved yet. Generated tracks populate here automatically for local offline preview and storage.
              </div>
            ) : (
              <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                {songHistory.map((historySong, idx) => {
                  const isActive = generatedSong?.title === historySong.title;
                  return (
                    <div
                      key={historySong.title}
                      onClick={() => setGeneratedSong(historySong)}
                      className={`group/item flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer ${
                        isActive
                          ? "bg-slate-900 border-indigo-500/50 text-slate-100"
                          : "bg-slate-950 border-transparent hover:bg-slate-900 text-slate-400 hover:text-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <FileMusic className={`w-4 h-4 shrink-0 ${isActive ? "text-indigo-400" : "text-slate-500"}`} />
                        <div className="truncate text-left">
                          <p className="text-xs font-semibold truncate leading-normal">{historySong.title}</p>
                          <p className="text-[10px] font-mono text-slate-500 truncate mt-0.5">
                            {historySong.key ? `${historySong.key} • ` : ""}{historySong.bpm ? `${historySong.bpm} BPM` : ""}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={(e) => deleteFromHistory(historySong.title, e)}
                        className="opacity-0 group-hover/item:opacity-100 p-1 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 rounded-md transition-all cursor-pointer shrink-0"
                        title="Delete track from history"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: Interactive Lyrics Visualizer (lg:col-span-7) */}
        <section className="lg:col-span-7 flex flex-col justify-start">
          <AnimatePresence mode="wait">
            
            {/* 1. Loading State */}
            {isGenerating && (
              <motion.div
                key="generating-state"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="w-full bg-slate-900/30 border border-slate-900 rounded-2xl p-8 md:p-12 text-center flex flex-col items-center justify-center min-h-[480px] space-y-6"
              >
                {/* Vinyl Spin style spinning loader */}
                <div className="relative h-24 w-24 flex items-center justify-center">
                  <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                  
                  {/* Central Vinyl center */}
                  <div className="h-10 h-10 bg-slate-950 rounded-full flex items-center justify-center border border-slate-800 shadow-md">
                    <Music className="w-4 h-4 text-amber-400 animate-pulse" />
                  </div>
                </div>

                <div className="space-y-2 max-w-sm">
                  <h3 className="text-lg font-display font-bold text-slate-100">
                    Drafting Your Composition...
                  </h3>
                  <p className="text-xs text-slate-400 leading-normal font-sans">
                    The Gemini lyric engine is tailoring metrics, styling rhymes, and preparing composer annotations.
                  </p>
                </div>

                {/* Alternating Writing Status Quotes */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 max-w-md w-full shadow-inner">
                  <p className="text-xs font-mono text-indigo-400 tracking-wide animate-pulse">
                    &ldquo;{WRITING_QUOTES[loadingQuoteIndex]}&rdquo;
                  </p>
                </div>
              </motion.div>
            )}

            {/* 2. Empty State / Idle Greeting */}
            {!isGenerating && !generatedSong && (
              <motion.div
                key="empty-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full bg-slate-900/10 border border-slate-900/60 rounded-2xl p-8 md:p-12 text-center flex flex-col items-center justify-center min-h-[480px] space-y-6"
              >
                <div className="p-4 bg-slate-900 rounded-2xl border border-slate-850">
                  <Compass className="w-10 h-10 text-indigo-400/80" />
                </div>

                <div className="space-y-2 max-w-md">
                  <h3 className="text-lg font-display font-medium text-slate-200">
                    Your Songwriting Studio is Ready
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    Input a theme prompt on the left, tailor your rhyme mechanics and auditory timbre, and witness beautifully metered verses.
                  </p>
                </div>

                {/* Fast Tips Card */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg w-full text-left pt-2">
                  <div className="p-3.5 bg-slate-950 border border-slate-900 rounded-xl">
                    <div className="flex gap-2 items-center mb-1">
                      <span className="text-xs">📜</span>
                      <h4 className="text-[11px] font-mono font-bold tracking-wider text-indigo-300 uppercase">Rhyme Scheme Precision</h4>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Toggle couplets, alternation, or select Free Verse for natural pacing models and lyrical storytelling.
                    </p>
                  </div>

                  <div className="p-3.5 bg-slate-950 border border-slate-900 rounded-xl">
                    <div className="flex gap-2 items-center mb-1">
                      <span className="text-xs">💿</span>
                      <h4 className="text-[11px] font-mono font-bold tracking-wider text-amber-400 uppercase">Sing-Along practice</h4>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Once created, engage the practice tracker sing-along to auto-scroll and highlight sections in real-time.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 3. Lyrics visualizer element */}
            {!isGenerating && generatedSong && (
              <motion.div
                key="lyrics-state"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="w-full"
              >
                <SongLyricsView 
                  song={generatedSong} 
                  genre={selectedGenre}
                  emotionalTone={selectedTone}
                  vocalistGender={selectedGender}
                  language={selectedLanguage}
                  khmerInstruments={khmerInstruments}
                />
              </motion.div>
            )}

          </AnimatePresence>
        </section>

      </main>

      {/* TRACK HISTORY: Slide over on Mobile view */}
      <AnimatePresence>
        {showHistoryMobile && (
          <div className="fixed inset-0 z-50 lg:hidden focus:outline-none">
            {/* Ambient Backdrop shadow */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistoryMobile(false)}
              className="absolute inset-0 bg-slate-950"
            />
            
            {/* Slide menu content container */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="absolute top-0 right-0 h-full w-[280px] bg-slate-900 border-l border-slate-800 p-6 shadow-2xl flex flex-col justify-between"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2">
                    <Bookmark className="w-4 h-4 text-violet-400" />
                    <h4 className="text-xs uppercase font-mono font-bold tracking-widest text-slate-300">
                      Track History Vault
                    </h4>
                  </div>
                  <button 
                    onClick={() => setShowHistoryMobile(false)}
                    className="text-slate-400 hover:text-slate-100 text-xs px-2 py-1 rounded bg-slate-800/80 cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                  {songHistory.map((historySong) => {
                    const isActive = generatedSong?.title === historySong.title;
                    return (
                      <div
                        key={historySong.title}
                        onClick={() => {
                          setGeneratedSong(historySong);
                          setShowHistoryMobile(false);
                        }}
                        className={`flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer ${
                          isActive
                            ? "bg-indigo-950/40 border-indigo-500 text-slate-100"
                            : "bg-slate-950 border-slate-850 hover:bg-slate-950 text-slate-400 hover:text-slate-300"
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <FileMusic className={`w-4 h-4 shrink-0 ${isActive ? "text-indigo-400" : "text-slate-500"}`} />
                          <div className="truncate text-left font-sans">
                            <p className="text-xs font-semibold truncate leading-normal">{historySong.title}</p>
                            <p className="text-[10px] font-mono text-slate-500 truncate mt-0.5">
                              {historySong.key ? `${historySong.key} • ` : ""}{historySong.bpm ? `${historySong.bpm} BPM` : ""}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={(e) => deleteFromHistory(historySong.title, e)}
                          className="p-1 hover:bg-rose-500/15 text-slate-500 hover:text-rose-400 rounded-md transition-all cursor-pointer shrink-0"
                          title="Delete track"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4 text-[10px] font-mono text-slate-500 text-center">
                Songs auto-saved dynamically
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer bar */}
      <footer className="mt-auto border-t border-slate-900 bg-slate-950/20 py-4 px-4 text-center">
        <p className="text-xs text-slate-600 font-mono">
          &copy; {new Date().getFullYear()} SongwriterAI Studio. Designed with high-contrast Obsidian aesthetic.
        </p>
      </footer>
    </div>
  );
}
