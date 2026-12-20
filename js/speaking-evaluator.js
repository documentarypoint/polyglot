const PUNJABI_VARIANTS = [
  "ਸਤ ਸ੍ਰੀ ਅਕਾਲ ਕੀ ਹਾਲ ਹੈ",
  "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਕੀ ਹਾਲ ਹੈ",
  "ਸਤ ਸ੍ਰੀ ਅਕਾਲ ਕੀ ਹਾਲ ਐ",
  "sat sri akal ki haal hai",
  "sat shri akal ki haal hai",
  "sat sri akaal ki haal hai",
  "satsriakal ki haal hai",
  "सत श्री अकाल की हाल है",
  "सत श्री अकाल क्या हाल है"
];

const normalize = value => String(value || "")
  .toLocaleLowerCase()
  .normalize("NFKC")
  .replace(/[।,!?؛:."'’‘~_-]/g, " ")
  .replace(/\s+/g, " ")
  .trim();

function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[b.length];
}

function similarity(a, b) {
  if (!a || !b) return 0;
  return Math.max(0, 1 - editDistance(a, b) / Math.max(a.length, b.length));
}

/**
 * Browser-first evaluator. audioBlob is reserved for a future opt-in
 * Cloudflare speech endpoint; this local implementation never uploads it.
 */
export async function evaluateSpeaking(targetText, userTranscript, audioBlob = null) {
  const heard = normalize(userTranscript);
  const target = normalize(targetText);
  if (!heard) {
    return { estimatedMatch: 0, wordsToPractice: target.split(" "), mode: "browser-transcript" };
  }

  const variants = [target, ...PUNJABI_VARIANTS.map(normalize)];
  const estimatedMatch = Math.max(...variants.map(variant =>
    Math.round(similarity(heard, variant) * 100)
  ));

  const bestVariant = variants.reduce((best, variant) =>
    similarity(heard, variant) > similarity(heard, best) ? variant : best
  , target);
  const targetWords = bestVariant.split(" ");
  const heardWords = heard.split(" ");
  const wordsToPractice = targetWords.filter(word =>
    !heardWords.some(heardWord => similarity(word, heardWord) >= 0.72)
  );

  return {
    estimatedMatch,
    wordsToPractice,
    mode: audioBlob ? "browser-transcript-audio-not-analyzed" : "browser-transcript"
  };
}
