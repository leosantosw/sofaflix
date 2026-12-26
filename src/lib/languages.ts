const LANGUAGES: Record<string, { name: string; alias?: string[] }> = {
  'pt-br': { name: 'Português (BR)', alias: ['pt_br', 'ptbr', 'brazilian', 'brazil', 'brasil'] },
  'pt-pt': { name: 'Português (PT)', alias: ['pt_pt'] },
  pt: { name: 'Português', alias: ['por', 'portuguese', 'portugues', 'português'] },
  en: { name: 'Inglês', alias: ['eng', 'english', 'en-us', 'en-gb'] },
  es: { name: 'Espanhol', alias: ['spa', 'spanish', 'espanol', 'español', 'latino', 'es-419'] },
  fr: { name: 'Francês', alias: ['fra', 'fre', 'french'] },
  de: { name: 'Alemão', alias: ['deu', 'ger', 'german'] },
  it: { name: 'Italiano', alias: ['ita', 'italian'] },
  ja: { name: 'Japonês', alias: ['jpn', 'japanese'] },
  ko: { name: 'Coreano', alias: ['kor', 'korean'] },
  zh: { name: 'Chinês', alias: ['zho', 'chi', 'chinese', 'mandarin'] },
  ru: { name: 'Russo', alias: ['rus', 'russian'] },
  hi: { name: 'Hindi', alias: ['hin'] },
}

const CANONICAL = new Map<string, string>()
for (const [code, { alias = [] }] of Object.entries(LANGUAGES)) {
  CANONICAL.set(code, code)
  for (const name of alias) CANONICAL.set(name, code)
}

export const canonicalLanguage = (code: string | null | undefined) => (code ? (CANONICAL.get(code.trim().toLowerCase()) ?? null) : null)

export function languageName(code: string | null | undefined) {
  const canonical = canonicalLanguage(code)
  return canonical ? LANGUAGES[canonical].name : null
}

const SUBTITLE_PRIORITY = ['pt-br', 'pt', 'pt-pt', 'en']

export const subtitleRank = (code: string | null | undefined) => {
  const rank = SUBTITLE_PRIORITY.indexOf(canonicalLanguage(code) ?? '')
  return rank === -1 ? SUBTITLE_PRIORITY.length : rank
}

const PORTUGUESE_PRIORITY = ['pt-br', 'pt', 'pt-pt']

export const portugueseRank = (code: string | null | undefined) => {
  const rank = PORTUGUESE_PRIORITY.indexOf(canonicalLanguage(code) ?? '')
  return rank === -1 ? Number.POSITIVE_INFINITY : rank
}
