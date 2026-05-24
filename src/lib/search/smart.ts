import type { Brand, Category, Product } from "@/src/lib/catalog/types";

const latinToCyrillicKeyboard: Record<string, string> = {
  q: "й",
  w: "ц",
  e: "у",
  r: "к",
  t: "е",
  y: "н",
  u: "г",
  i: "ш",
  o: "щ",
  p: "з",
  "[": "х",
  "]": "ъ",
  a: "ф",
  s: "ы",
  d: "в",
  f: "а",
  g: "п",
  h: "р",
  j: "о",
  k: "л",
  l: "д",
  ";": "ж",
  "'": "э",
  z: "я",
  x: "ч",
  c: "с",
  v: "м",
  b: "и",
  n: "т",
  m: "ь",
  ",": "б",
  ".": "ю",
  "`": "ё",
};

const cyrillicToLatinKeyboard = Object.fromEntries(
  Object.entries(latinToCyrillicKeyboard).map(([latin, cyrillic]) => [cyrillic, latin])
);

function swapKeyboard(value: string, map: Record<string, string>) {
  return value
    .toLowerCase()
    .split("")
    .map((char) => map[char] || char)
    .join("");
}

function fixMojibake(value: string) {
  try {
    return decodeURIComponent(escape(value));
  } catch {
    return value;
  }
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/ё/g, "е")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{Letter}\p{Number}]+/gu, " ")
    .trim();
}

function unique(values: string[]) {
  return Array.from(new Set(values.filter(Boolean)));
}

function queryVariants(query: string) {
  const fixed = fixMojibake(query);
  return unique([
    query,
    fixed,
    swapKeyboard(query, latinToCyrillicKeyboard),
    swapKeyboard(fixed, latinToCyrillicKeyboard),
    swapKeyboard(query, cyrillicToLatinKeyboard),
    swapKeyboard(fixed, cyrillicToLatinKeyboard),
  ]).map(normalize);
}

function productSearchText(
  product: Product,
  brands: Brand[] = [],
  categories: Category[] = []
) {
  const brand = brands.find((item) => item.id === product.brandId);
  const category = categories.find((item) => item.slug === product.categorySlug);

  return normalize(
    [
      product.title,
      product.description,
      product.country,
      product.slug,
      brand?.name,
      brand?.country,
      category?.title,
      ...Object.keys(product.specs || {}),
      ...Object.values(product.specs || {}),
    ]
      .filter(Boolean)
      .join(" ")
  );
}

function levenshtein(a: string, b: string) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  const current = new Array<number>(b.length + 1);

  for (let i = 1; i <= a.length; i += 1) {
    current[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const substitutionCost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + substitutionCost
      );
    }

    for (let j = 0; j <= b.length; j += 1) {
      previous[j] = current[j];
    }
  }

  return previous[b.length];
}

function typoLimit(token: string) {
  if (token.length <= 3) return 0;
  if (token.length <= 5) return 1;
  return 2;
}

function tokenMatches(queryToken: string, haystackTokens: string[]) {
  return haystackTokens.some((token) => {
    if (token === queryToken) return true;

    const shorter = Math.min(token.length, queryToken.length);
    const longer = Math.max(token.length, queryToken.length);
    const lengthRatio = shorter / longer;

    if (
      queryToken.length >= 3 &&
      (token.startsWith(queryToken) || queryToken.startsWith(token)) &&
      lengthRatio >= 0.55
    ) {
      return true;
    }

    if (
      queryToken.length >= 4 &&
      token.length >= 4 &&
      (token.includes(queryToken) || queryToken.includes(token)) &&
      lengthRatio >= 0.7
    ) {
      return true;
    }

    if (queryToken.length < 4) return false;
    if (Math.abs(token.length - queryToken.length) > typoLimit(queryToken)) return false;
    if (token[0] !== queryToken[0]) return false;

    const distance = levenshtein(queryToken, token);
    const similarity = 1 - distance / longer;
    return distance <= typoLimit(queryToken) && similarity >= 0.72;
  });
}

export function smartProductMatch(
  product: Product,
  query: string,
  options?: {
    brands?: Brand[];
    categories?: Category[];
  }
) {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return true;

  const text = productSearchText(product, options?.brands, options?.categories);
  const haystackTokens = text.split(" ").filter(Boolean);

  return queryVariants(query).some((variant) => {
    if (!variant) return true;

    const queryTokens = variant.split(" ").filter(Boolean);
    return queryTokens.every((token) => tokenMatches(token, haystackTokens));
  });
}

export function smartProductScore(
  product: Product,
  query: string,
  options?: {
    brands?: Brand[];
    categories?: Category[];
  }
) {
  if (!smartProductMatch(product, query, options)) return 0;

  const title = normalize(product.title);
  const variants = queryVariants(query);
  if (variants.some((variant) => title.includes(variant))) return 3;
  if (variants.some((variant) => productSearchText(product, options?.brands, options?.categories).includes(variant))) return 2;
  return 1;
}
