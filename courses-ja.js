/* Japanese course, taught in Indonesian. The units live in courses-ja-a.js (units 1-5) and courses-ja-b.js (units 6-10).
   Word: [japanese, indonesian, romaji]
   Sentence: js('日本語/romaji 日本語/romaji 。/', indonesian, ...acceptedVariants)
   A token is text/romaji (one word or particle per token); punctuation has an empty romaji, and "_" inside romaji stands for a space.
   Particles are read as they sound: は = wa, へ = e, を = o. Long vowels use a macron: ō, ū, ā, ī, ē.
   Each variant is the same sentence as plain text, for example the kana-only spelling of a sentence that has kanji.
   Keep the lesson ids and their order: saved progress is keyed by id. */
const js = (str, id, ...alt) => {
  const tk = str.split(' ').map(t => { const i = t.indexOf('/'); return [t.slice(0, i), t.slice(i + 1).replace(/_/g, ' ')]; });
  return alt.length ? { tk, id, alt } : { tk, id };
};
