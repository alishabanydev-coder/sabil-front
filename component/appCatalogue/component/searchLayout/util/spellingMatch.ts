import { spellingGroups } from "./spellingGroups";

const VOWELS = new Set(["a", "e", "i", "o", "u", "y"]);

const groupByWord = new Map<string, readonly string[]>();
for (const group of spellingGroups) {
  for (const word of group) {
    groupByWord.set(word, group);
  }
}

export function normalizeSearchText(value: string) {
  return value
    .toLowerCase()
    .replace(/'s\b/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function searchWords(value: string) {
  return normalizeSearchText(value)
    .split(" ")
    .filter((word) => word.length >= 2);
}

export function collectCatalogueWords(titles: readonly string[]) {
  const words = new Set<string>();
  for (const title of titles) {
    for (const word of searchWords(title)) {
      if (word.length >= 4) {
        words.add(word);
      }
    }
  }
  return words;
}

function isVowel(char: string) {
  return VOWELS.has(char);
}

function spellingSlip(left: string, right: string) {
  if (left === right || left.length < 4 || right.length < 4) {
    return false;
  }
  if (Math.abs(left.length - right.length) > 1) {
    return false;
  }

  if (left.length === right.length) {
    const diffs: number[] = [];
    for (let index = 0; index < left.length; index += 1) {
      if (left[index] !== right[index]) {
        diffs.push(index);
      }
    }
    if (diffs.length === 1) {
      return isVowel(left[diffs[0]]) && isVowel(right[diffs[0]]);
    }
    if (
      diffs.length === 2 &&
      diffs[1] === diffs[0] + 1 &&
      left[diffs[0]] === right[diffs[1]] &&
      left[diffs[1]] === right[diffs[0]]
    ) {
      return true;
    }
    return false;
  }

  const longer = left.length > right.length ? left : right;
  const shorter = longer === left ? right : left;
  for (let index = 0; index < longer.length; index += 1) {
    if (longer.slice(0, index) + longer.slice(index + 1) !== shorter) {
      continue;
    }
    const char = longer[index];
    const doubled = index > 0 && char === longer[index - 1];
    return isVowel(char) || char === "h" || doubled;
  }
  return false;
}

const expansionCache = new WeakMap<
  ReadonlySet<string>,
  Map<string, readonly string[]>
>();

function expansions(queryWord: string, catalogueWords: ReadonlySet<string>) {
  let cachedByWord = expansionCache.get(catalogueWords);
  if (!cachedByWord) {
    cachedByWord = new Map();
    expansionCache.set(catalogueWords, cachedByWord);
  }
  const cached = cachedByWord.get(queryWord);
  if (cached) {
    return cached;
  }

  const found = new Set<string>([queryWord]);
  const group = groupByWord.get(queryWord);
  if (group) {
    for (const sibling of group) {
      found.add(sibling);
    }
  }
  if (!catalogueWords.has(queryWord) && queryWord.length >= 4) {
    catalogueWords.forEach((known) => {
      if (spellingSlip(queryWord, known)) {
        found.add(known);
      }
    });
  }

  const result = Array.from(found);
  cachedByWord.set(queryWord, result);
  return result;
}

export function queryWordHitsTitle(
  queryWord: string,
  title: string,
  catalogueWords: ReadonlySet<string>
) {
  const normalized = normalizeSearchText(title);
  if (!queryWord || !normalized) {
    return false;
  }

  return expansions(queryWord, catalogueWords).some(
    (candidate) => candidate.length >= 2 && normalized.includes(candidate)
  );
}

export function videoMatchesQuery(
  title: string,
  queryWords: readonly string[],
  catalogueWords: ReadonlySet<string>
) {
  return queryWords.every((word) =>
    queryWordHitsTitle(word, title, catalogueWords)
  );
}
