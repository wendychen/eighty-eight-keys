/**
 * Public-domain composer portraits from Wikimedia Commons, cropped and stored
 * in public/portraits as greyscale WebP (tinted in CSS). See CREDITS.md.
 */
export interface PortraitInfo {
  src: string;
  /** Painter or photographer, and year. */
  credit: string;
  commons: string;
}

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
const p = (key: string, credit: string, file: string): PortraitInfo => ({
  src: `${import.meta.env.BASE_URL}portraits/${key}.webp`,
  credit,
  commons: commons(file),
});

const PORTRAITS: Record<string, PortraitInfo> = {
  "Johann Sebastian Bach": p("bach", "Elias Gottlob Haussmann, 1748", "Johann_Sebastian_Bach.jpg"),
  "Ludwig van Beethoven": p("beethoven", "Joseph Karl Stieler, 1820", "Beethoven.jpg"),
  "Wolfgang Amadeus Mozart": p("mozart", "Barbara Krafft, 1819", "Wolfgang-amadeus-mozart_1.jpg"),
  "Frédéric Chopin": p("chopin", "Louis-Auguste Bisson, 1849", "Frederic_Chopin_photo.jpeg"),
  "Claude Debussy": p("debussy", "Nadar, c. 1908", "Claude_Debussy_ca_1908,_foto_av_Félix_Nadar.jpg"),
  "Erik Satie": p("satie", "Henri Manuel, 1920", "Ericsatie.jpg"),
  "Edvard Grieg": p("grieg", "Elliott & Fry, 1888", "Edvard_Grieg_(1888)_by_Elliot_and_Fry_-_02.jpg"),
  "Scott Joplin": p("joplin", "Unknown photographer, 1903", "Scott_Joplin_19072.jpg"),
  "Johannes Brahms": p("brahms", "C. Brasch, 1889", "JohannesBrahms.jpg"),
  "Joseph Haydn": p("haydn", "Thomas Hardy, 1791", "Joseph_Haydn.jpg"),
  "George Frideric Handel": p("handel", "Attributed to Balthasar Denner, c. 1726–28", "George_Frideric_Handel_by_Balthasar_Denner.jpg"),
  "Pyotr Ilyich Tchaikovsky": p("tchaikovsky", "Émile Reutlinger, 1888", "Tchaikovsky_by_Reutlinger.jpg"),
  "Franz Schubert": p("schubert", "Wilhelm August Rieder, 1875", "Franz_Schubert_by_Wilhelm_August_Rieder_1875.jpg"),
  "Felix Mendelssohn": p("mendelssohn", "Eduard Magnus, 1846", "Felix_Mendelssohn_Bartholdy_by_Eduard_Magnus_(1833).jpg"),
  "Giuseppe Verdi": p("verdi", "Giovanni Boldini, 1886", "Giuseppe_Verdi_by_Giovanni_Boldini.jpg"),
  "Domenico Scarlatti": p("scarlatti", "Domingo Antonio Velasco, 1738", "Retrato_de_Domenico_Scarlatti.jpg"),
  "Jean-Philippe Rameau": p("rameau", "Attributed to Joseph Aved, c. 1728", "Attribué_à_Joseph_Aved,_Portrait_de_Jean-Philippe_Rameau_(vers_1728)_-_002.jpg"),
  "Friedrich Burgmüller": p("burgmuller", "Lithograph by Fr. Meyer, c. 1840", "Friedrich_Burgmüller.jpg"),
  "John Philip Sousa": p("sousa", "Fitz W. Guerin, 1897", "John_Philip_Sousa_by_Guerin,_1897.jpg"),
  "Alexander Scriabin": p("scriabin", "Louis Velfert, 1915", "Alexander_Scriabin's_portrait.jpeg"),
};

export const portraitFor = (composer: string): PortraitInfo | undefined => PORTRAITS[composer];

/** Every portrait, for the credits page. */
export const ALL_PORTRAITS = Object.entries(PORTRAITS).map(([composer, info]) => ({ composer, ...info }));

/** Surname, for compact listings ("Beethoven", "Debussy"). */
export const surname = (composer: string) => {
  if (/Eighty-Eight Keys/.test(composer)) return "Original";
  const clean = composer.replace(/\s*\(.*\)\s*/, "").trim();
  if (/^Traditional/i.test(clean)) return clean;
  const parts = clean.split(" ");
  return parts[parts.length - 1];
};
