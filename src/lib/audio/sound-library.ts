import type { SoundCategory, SoundPreset } from "@/types/sticker";

export const SOUND_CATEGORIES: SoundCategory[] = [
  "Popular",
  "Funny",
  "Memes",
  "Reactions",
  "Animals",
  "Anime",
  "Cartoon",
  "Emotional",
  "Tamil",
  "Sinhala",
  "Gaming",
  "Notifications",
];

function makePeaks(seed: number): number[] {
  const peaks: number[] = [];
  for (let i = 0; i < 36; i++) {
    const val = Math.abs(Math.sin(seed * 1.7 + i * 0.65) * 0.75 + Math.cos(i * 1.3 + seed) * 0.25);
    peaks.push(Math.max(0.14, Math.min(1, Number(val.toFixed(2)))));
  }
  return peaks;
}

export const SOUND_LIBRARY: SoundPreset[] = [
  {
    id: "ba-dum-tss",
    name: "Ba-Dum-Tss!",
    emoji: "🥁",
    category: "Funny",
    tags: ["popular", "joke", "punchline", "drums", "comedy"],
    durationSec: 1.6,
    description: "Classic rimshot punchline drum roll for bad jokes.",
    synthRecipe: "ba-dum-tss",
    waveformPeaks: makePeaks(1),
  },
  {
    id: "sad-trombone",
    name: "Sad Trombone",
    emoji: "🎺",
    category: "Funny",
    tags: ["popular", "fail", "wah wah", "trombone", "oops"],
    durationSec: 2.9,
    description: "Wah-wah-wah-waaaah fail horn for awkward moments.",
    synthRecipe: "sad-trombone",
    waveformPeaks: makePeaks(2),
  },
  {
    id: "bruh-drop",
    name: "Bruh Bass Drop",
    emoji: "🗿",
    category: "Memes",
    tags: ["popular", "bruh", "meme", "reaction", "deadpan"],
    durationSec: 1.3,
    description: "Deep deadpan bass impact for peak meme timing.",
    synthRecipe: "bruh-drop",
    waveformPeaks: makePeaks(3),
  },
  {
    id: "huh-cat",
    name: "Huh?! Confused",
    emoji: "🙀",
    category: "Reactions",
    tags: ["popular", "cat", "huh", "confused", "question"],
    durationSec: 1.6,
    description: "Rising surprised reaction chirp for confused face stickers.",
    synthRecipe: "huh-cat",
    waveformPeaks: makePeaks(4),
  },
  {
    id: "anime-wow",
    name: "Anime Sparkle",
    emoji: "✨",
    category: "Anime",
    tags: ["popular", "wow", "sparkle", "shimmer", "cute"],
    durationSec: 1.4,
    description: "Bright anime reveal shimmer chord.",
    synthRecipe: "anime-wow",
    waveformPeaks: makePeaks(5),
  },
  {
    id: "airhorn",
    name: "Hype Airhorn",
    emoji: "📢",
    category: "Memes",
    tags: ["popular", "horn", "mlg", "party", "goal"],
    durationSec: 1.6,
    description: "Loud triple-brass hype blast for celebratory stickers.",
    synthRecipe: "airhorn",
    waveformPeaks: makePeaks(6),
  },
  {
    id: "cartoon-boing",
    name: "Cartoon Boing",
    emoji: "🌀",
    category: "Cartoon",
    tags: ["boing", "spring", "bounce", "funny"],
    durationSec: 1.5,
    description: "Elastic spring bounce with playful vibrato.",
    synthRecipe: "cartoon-boing",
    waveformPeaks: makePeaks(7),
  },
  {
    id: "screaming-goat",
    name: "Screaming Goat",
    emoji: "🐐",
    category: "Animals",
    tags: ["goat", "scream", "animal", "panic", "meme"],
    durationSec: 2.0,
    description: "Wild vibrato animal shriek for chaotic reaction stickers.",
    synthRecipe: "screaming-goat",
    waveformPeaks: makePeaks(8),
  },
  {
    id: "dramatic-dun",
    name: "Dramatic Dun-Dun-Dun",
    emoji: "😱",
    category: "Reactions",
    tags: ["shock", "plot twist", "suspense", "dramatic"],
    durationSec: 2.4,
    description: "Three-hit suspense sting for sudden plot twists.",
    synthRecipe: "dramatic-dun",
    waveformPeaks: makePeaks(9),
  },
  {
    id: "level-up",
    name: "8-Bit Level Up",
    emoji: "🎮",
    category: "Gaming",
    tags: ["popular", "gaming", "retro", "win", "arcade"],
    durationSec: 1.1,
    description: "Retro arcade victory arpeggio for GG reactions.",
    synthRecipe: "level-up",
    waveformPeaks: makePeaks(10),
  },
  {
    id: "win-error",
    name: "Brain Error Ding",
    emoji: "💻",
    category: "Gaming",
    tags: ["error", "freeze", "glitch", "confused"],
    durationSec: 0.9,
    description: "Classic desktop error chime when someone says nonsense.",
    synthRecipe: "win-error",
    waveformPeaks: makePeaks(11),
  },
  {
    id: "tamil-mass",
    name: "Tamil Mass Entry",
    emoji: "🔥",
    category: "Tamil",
    tags: ["popular", "tamil", "mass", "kuthu", "entry", "beat"],
    durationSec: 2.1,
    description: "High-energy dappankuthu percussion & brass entry riff.",
    synthRecipe: "tamil-mass",
    waveformPeaks: makePeaks(12),
  },
  {
    id: "sinhala-dhol",
    name: "Sinhala Baila Groove",
    emoji: "🥳",
    category: "Sinhala",
    tags: ["popular", "sinhala", "baila", "rabana", "celebration"],
    durationSec: 2.0,
    description: "Upbeat Sri Lankan baila & rabana party rhythm.",
    synthRecipe: "sinhala-dhol",
    waveformPeaks: makePeaks(13),
  },
  {
    id: "emotional-violin",
    name: "Emotional Violin",
    emoji: "🎻",
    category: "Emotional",
    tags: ["sad", "crying", "emotional", "violin", "drama"],
    durationSec: 3.1,
    description: "Melodramatic slow string swell for tragic memes.",
    synthRecipe: "emotional-violin",
    waveformPeaks: makePeaks(14),
  },
  {
    id: "heartbeat",
    name: "Tense Heartbeat",
    emoji: "💓",
    category: "Reactions",
    tags: ["heartbeat", "nervous", "waiting", "pulse"],
    durationSec: 3.0,
    description: "Deep rhythmic thump-thump while waiting for a reply.",
    synthRecipe: "heartbeat",
    waveformPeaks: makePeaks(15),
  },
  {
    id: "doorbell",
    name: "Ding-Dong Doorbell",
    emoji: "🔔",
    category: "Notifications",
    tags: ["doorbell", "knock", "delivery", "hello"],
    durationSec: 1.8,
    description: "Crisp two-tone chime to get attention in group chats.",
    synthRecipe: "doorbell",
    waveformPeaks: makePeaks(16),
  },
  {
    id: "notification-pop",
    name: "Bubble Pop Ping",
    emoji: "💬",
    category: "Notifications",
    tags: ["pop", "ping", "alert", "short"],
    durationSec: 0.6,
    description: "Snappy 0.6s message pop for ultra-short sound stickers.",
    synthRecipe: "notification-pop",
    waveformPeaks: makePeaks(17),
  },
];

export function filterSoundLibrary(
  category: SoundCategory | "All",
  query: string
): SoundPreset[] {
  const q = query.trim().toLowerCase();
  return SOUND_LIBRARY.filter((item) => {
    const catMatch =
      category === "All" ||
      item.category === category ||
      (category === "Popular" && item.tags.includes("popular"));
    if (!catMatch) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.tags.some((t) => t.toLowerCase().includes(q))
    );
  });
}
