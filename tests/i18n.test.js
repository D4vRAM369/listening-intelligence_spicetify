// i18n: cada clave que el código pide con t()/pluralize() existe en los dos idiomas,
// y los dos idiomas tienen las mismas claves. Lee el código como texto: no necesita Spotify.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const src = fs.readFileSync(path.join(__dirname, "..", "listening-intelligence.js"), "utf8");

// El diccionario es un literal de objeto puro: se evalúa tal cual.
const start = src.indexOf("const I18N = ");
const end = src.indexOf("\n  };", start);
const I18N = new Function(`return ${src.slice(start + "const I18N = ".length, end + 4)}`)();

// Claves usadas: t("x") y pluralize(n, "a", "b"). Las claves dinámicas (en arrays) no se ven aquí.
const used = new Set([
  ...[...src.matchAll(/\bt\(\s*"(\w+)"/g)].map((m) => m[1]),
  ...[...src.matchAll(/pluralize\([^,]+,\s*"(\w+)",\s*"(\w+)"/g)].flatMap((m) => [m[1], m[2]]),
]);

test("i18n: toda clave usada existe en inglés y en español", () => {
  for (const lang of ["en", "es"]) {
    const missing = [...used].filter((k) => !(k in I18N[lang]));
    assert.deepStrictEqual(missing, [], `faltan en el diccionario ${lang}: ${missing.join(", ")}`);
  }
});

test("i18n: inglés y español tienen las mismas claves", () => {
  const en = Object.keys(I18N.en).sort();
  const es = Object.keys(I18N.es).sort();
  assert.deepStrictEqual(es, en);
});

test("i18n: los nombres de día son arrays de 7", () => {
  for (const lang of ["en", "es"]) {
    for (const key of ["dayNames", "dayLabels"]) assert.strictEqual(I18N[lang][key]?.length, 7, `${lang}.${key}`);
  }
});
