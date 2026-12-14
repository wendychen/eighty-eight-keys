import type { Difficulty, NoteData, ScoreSource, SongSource } from "@/music/song";
import starsAndStripesData from "../data/stars-and-stripes-forever.json";
import libertyBellData from "../data/liberty-bell-march.json";
import gladiatorData from "../data/the-gladiator.json";
import invincibleEagleData from "../data/invincible-eagle.json";
import transitOfVenusData from "../data/transit-of-venus.json";
import kingCottonData from "../data/king-cotton.json";
import haydnGAllegroData from "../data/haydn-sonata-g-allegro.json";
import haydnGPrestoData from "../data/haydn-sonata-g-presto.json";
import haydnEbAllegroData from "../data/haydn-sonata-e-flat-allegro.json";
import haydnEbPrestoData from "../data/haydn-sonata-e-flat-presto.json";
import handelToccataData from "../data/handel-toccata.json";
import handelAllegroData from "../data/handel-allegro.json";
import handelConcertoData from "../data/handel-concerto.json";
import handelGavotteData from "../data/handel-gavotte.json";
import handelEntreeData from "../data/handel-entree.json";
import handelImpertinenceData from "../data/handel-impertinence.json";
import handelSonatinaData from "../data/handel-sonatina.json";
import lesSauvagesData from "../data/les-sauvages.json";
import tambourinData from "../data/rameau-tambourin.json";
import scarlattiData from "../data/scarlatti-sonata-c.json";
import romanianDanceData from "../data/romanian-folk-dance.json";
import kuhlauAllegroData from "../data/kuhlau-sonatina-allegro.json";
import kuhlauAndanteData from "../data/kuhlau-sonatina-andante.json";
import kuhlauRondoData from "../data/kuhlau-sonatina-rondo.json";
import woodenSoldiersData from "../data/march-of-the-wooden-soldiers.json";
import februaryData from "../data/seasons-february.json";
import augustData from "../data/seasons-august.json";
import laChasseData from "../data/la-chasse.json";
import courantLimpideData from "../data/le-courant-limpide.json";
import petiteReunionData from "../data/la-petite-reunion.json";
import progresData from "../data/progres.json";
import adieuData from "../data/l-adieu.json";
import burgmullerBalladeData from "../data/burgmuller-ballade.json";
import tendreFleurData from "../data/tendre-fleur.json";
import gracieuseData from "../data/la-gracieuse.json";
import pastoraleData from "../data/la-pastorale.json";
import czerny4Data from "../data/czerny-study-4.json";
import czerny7Data from "../data/czerny-study-7.json";
import czerny8Data from "../data/czerny-study-8.json";
import czerny9Data from "../data/czerny-study-9.json";
import czerny10Data from "../data/czerny-study-10.json";
import mendelssohnPrestoData from "../data/mendelssohn-presto-op102-3.json";
import mendelssohnScherzoData from "../data/mendelssohn-scherzo-e-minor.json";
import volksliedData from "../data/mendelssohn-volkslied.json";
import brindisiData from "../data/traviata-brindisi.json";
import gypsiesData from "../data/traviata-gypsies.json";
import impromptuData from "../data/schubert-impromptu-e-flat.json";
import momentMusicalData from "../data/moment-musical-3.json";
import hungarianMelodyData from "../data/hungarian-melody.json";
import scriabinData from "../data/scriabin-prelude-c.json";
import wanhalData from "../data/wanhal-rondo.json";
import pleyelData from "../data/pleyel-rondo.json";

/**
 * Concert favourites: marches, sonatas, dances and studies by eighteen more
 * composers, leaning towards the bright and energetic. Each is complete and
 * converted note for note from a public-domain Mutopia Project edition
 * (scripts/import-mutopia). Repeats without alternate endings are played once.
 */

const mutopia = (id: number, credit: string): ScoreSource => ({
  name: "Mutopia Project",
  url: `https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=${id}`,
  license: "Public domain",
  credit,
});

const piece = (
  id: string,
  title: string,
  composer: string,
  difficulty: Difficulty,
  bpm: number,
  beatsPerBar: number,
  description: string,
  source: ScoreSource,
  data: unknown,
): SongSource => ({ id, title, composer, genre: "classical", difficulty, bpm, beatsPerBar, description, source, data: data as NoteData });

// ─── John Philip Sousa: the March King ──────────────────────────────────────

const SOUSA = "John Philip Sousa";
// In 6/8 one beat is an eighth note.

export const starsAndStripes = piece(
  "stars-and-stripes-forever", "The Stars and Stripes Forever", SOUSA, "hard", 200, 4,
  "Sousa's most famous march in its 1897 piano edition: brass-band fanfares, the big trio tune and its grandioso return.",
  mutopia(626, "John Church Company, 1897"), starsAndStripesData,
);
export const libertyBell = piece(
  "liberty-bell-march", "The Liberty Bell", SOUSA, "hard", 288, 6,
  "A swinging 6/8 march full of bright fanfares and a jaunty trio. All of it, with its repeats written out.",
  mutopia(625, "John Church Company, 1893"), libertyBellData,
);
export const gladiator = piece(
  "the-gladiator", "The Gladiator", SOUSA, "hard", 200, 4,
  "Sousa's first big hit (1886), the march that made his name: bold, brassy and ending in a grandioso trio.",
  mutopia(623, "Harry Coleman, 1886"), gladiatorData,
);
export const invincibleEagle = piece(
  "invincible-eagle", "The Invincible Eagle", SOUSA, "hard", 288, 6,
  "A soaring 6/8 march written for the 1901 Pan-American Exposition. Big leaps, big chords, big finish.",
  mutopia(624, "John Church Company, 1901"), invincibleEagleData,
);
export const transitOfVenus = piece(
  "transit-of-venus", "Transit of Venus", SOUSA, "hard", 288, 6,
  "A lilting 6/8 march first written for the unveiling of a statue of the scientist Joseph Henry in Washington.",
  mutopia(1410, "J. W. Pepper, 1896"), transitOfVenusData,
);
export const kingCotton = piece(
  "king-cotton", "King Cotton", SOUSA, "hard", 288, 6,
  "A sunny, bouncing 6/8 march written for the 1895 Cotton States Exposition in Atlanta.",
  mutopia(634, "John Church Company, 1895"), kingCottonData,
);

// ─── Joseph Haydn: two sonatas from 1776 ────────────────────────────────────

const HAYDN = "Joseph Haydn";

export const haydnGAllegro = piece(
  "haydn-sonata-g-allegro", "Sonata in G, Hob. XVI:27: I. Allegro con brio", HAYDN, "hard", 120, 2,
  "Bright and witty, full of quick runs and surprises: the first movement of one of Haydn's sunniest sonatas.",
  mutopia(185, "C. F. Peters, 1880s"), haydnGAllegroData,
);
export const haydnGPresto = piece(
  "haydn-sonata-g-presto", "Sonata in G, Hob. XVI:27: III. Presto", HAYDN, "intermediate", 132, 2,
  "A cheerful minuet-like theme and its variations, racing along at Presto: the sonata's high-spirited finale.",
  mutopia(187, "C. F. Peters, 1880s"), haydnGPrestoData,
);
export const haydnEbAllegro = piece(
  "haydn-sonata-e-flat-allegro", "Sonata in E♭, Hob. XVI:28: I. Allegro moderato", HAYDN, "hard", 108, 3,
  "Confident and full of character: the opening movement of Haydn's E-flat sonata, with crisp rhythms and quick runs.",
  mutopia(210, "C. F. Peters, 1880s"), haydnEbAllegroData,
);
export const haydnEbPresto = piece(
  "haydn-sonata-e-flat-presto", "Sonata in E♭, Hob. XVI:28: III. Presto", HAYDN, "intermediate", 140, 2,
  "A dashing Presto finale in 2/4, all bounce and sparkle.",
  mutopia(212, "C. F. Peters, 1880s"), haydnEbPrestoData,
);

// ─── George Frideric Handel: harpsichord pieces ─────────────────────────────

const HANDEL = "George Frideric Handel";
const AYLESFORD = "Aylesford Pieces, Schott 1930";

export const handelToccata = piece(
  "handel-toccata", "Toccata in G minor", HANDEL, "hard", 92, 4,
  "Fiery and virtuosic, with flashing runs for both hands. From the Aylesford Pieces.",
  mutopia(152, AYLESFORD), handelToccataData,
);
export const handelAllegro = piece(
  "handel-allegro", "Allegro in D minor", HANDEL, "hard", 112, 4,
  "A whirlwind of sixteenth notes passed between the hands, Handel at his most energetic. From the Aylesford Pieces.",
  mutopia(160, AYLESFORD), handelAllegroData,
);
export const handelConcerto = piece(
  "handel-concerto", "Concerto in G", HANDEL, "hard", 104, 4,
  "Festive and bustling, in the bright style of Handel's concertos. From the Aylesford Pieces.",
  mutopia(155, AYLESFORD), handelConcertoData,
);
export const handelGavotte = piece(
  "handel-gavotte", "Gavotte in G", HANDEL, "intermediate", 92, 4,
  "A stately, cheerful court dance that starts on an upbeat. From the Aylesford Pieces.",
  mutopia(151, AYLESFORD), handelGavotteData,
);
export const handelEntree = piece(
  "handel-entree", "Entrée in G minor", HANDEL, "intermediate", 92, 4,
  "A grand entrance piece, as if for a procession on stage. From the Aylesford Pieces.",
  mutopia(150, AYLESFORD), handelEntreeData,
);
export const handelImpertinence = piece(
  "handel-impertinence", "Impertinence in G minor", HANDEL, "intermediate", 104, 4,
  "A cheeky little bourrée, short and quick-witted, true to its name (HWV 494). From the Aylesford Pieces.",
  mutopia(154, AYLESFORD), handelImpertinenceData,
);
export const handelSonatina = piece(
  "handel-sonatina", "Sonatina in B♭, HWV 585", HANDEL, "easy", 112, 4,
  "A bright two-part piece: the hands chase each other in quick, cheerful counterpoint. A great first Baroque piece.",
  mutopia(98, "Händel-Gesellschaft, 1859"), handelSonatinaData,
);

// ─── Rameau and Scarlatti: French and Italian harpsichord fireworks ─────────

const RAMEAU = "Jean-Philippe Rameau";

export const lesSauvages = piece(
  "les-sauvages", "Les Sauvages", RAMEAU, "intermediate", 120, 4,
  "A stamping, driving dance from Rameau's harpsichord suites of 1728, which he later reused in his opera-ballet Les Indes galantes.",
  mutopia(407, "Durand, 1895"), lesSauvagesData,
);
export const rameauTambourin = piece(
  "rameau-tambourin", "Tambourin", RAMEAU, "intermediate", 160, 4,
  "A lively Provençal dance: a perky tune over a drone bass that imitates the pipe and tabor.",
  mutopia(487, "Durand, 1895"), tambourinData,
);
export const scarlattiSonataC = piece(
  "scarlatti-sonata-c", "Sonata in C major", "Domenico Scarlatti", "hard", 216, 12,
  "Sparkling harpsichord writing in a lilting 12/8, from the 555 sonatas Scarlatti wrote for the Spanish court.",
  mutopia(139, "Bartholf Senff, 1880s"), scarlattiData,
);

// ─── Béla Bartók ────────────────────────────────────────────────────────────

export const romanianFolkDance = piece(
  "romanian-folk-dance", "Romanian Folk Dance No. 2 (Brâul)", "Béla Bartók", "easy", 144, 2,
  "The sash dance from Bartók's Romanian Folk Dances: a short, snappy tune full of folk-music swagger.",
  mutopia(2162, "Universal Edition, 1918"), romanianDanceData,
);

// ─── Friedrich Kuhlau: Sonatina in C, Op. 20 No. 1 ──────────────────────────

const KUHLAU = "Friedrich Kuhlau";
const KUHLAU_ED = "B. Schott's Söhne, 19th century";

export const kuhlauAllegro = piece(
  "kuhlau-sonatina-allegro", "Sonatina in C, Op. 20 No. 1: I. Allegro", KUHLAU, "intermediate", 120, 4,
  "Bold C-major arpeggios and scales: the classic student sonatina that sounds like a little symphony.",
  mutopia(232, KUHLAU_ED), kuhlauAllegroData,
);
export const kuhlauAndante = piece(
  "kuhlau-sonatina-andante", "Sonatina in C, Op. 20 No. 1: II. Andante", KUHLAU, "easy", 144, 6,
  "A gentle song in F major and 6/8: the calm middle movement between two bright ones.",
  mutopia(233, KUHLAU_ED), kuhlauAndanteData,
);
export const kuhlauRondo = piece(
  "kuhlau-sonatina-rondo", "Sonatina in C, Op. 20 No. 1: III. Rondo", KUHLAU, "intermediate", 132, 2,
  "A happy, bouncing rondo tune that keeps coming back between livelier episodes. The sonatina's finale.",
  mutopia(234, KUHLAU_ED), kuhlauRondoData,
);

// ─── Pyotr Ilyich Tchaikovsky ───────────────────────────────────────────────

const TCHAIKOVSKY = "Pyotr Ilyich Tchaikovsky";

export const woodenSoldiers = piece(
  "march-of-the-wooden-soldiers", "March of the Wooden Soldiers, Op. 39 No. 5", TCHAIKOVSKY, "easy", 120, 2,
  "A toy-soldier march from the Album for the Young: crisp dotted rhythms and staccato chords, all within easy reach.",
  mutopia(1806, "Schirmer, 1904"), woodenSoldiersData,
);
export const seasonsFebruary = piece(
  "seasons-february", "The Seasons: February (Carnival)", TCHAIKOVSKY, "hard", 132, 2,
  "The Russian Shrovetide carnival: brilliant, festive chords and rushing passages.",
  mutopia(1398, "Rob. Forberg, Leipzig"), februaryData,
);
export const seasonsAugust = piece(
  "seasons-august", "The Seasons: August (Harvest)", TCHAIKOVSKY, "hard", 252, 6,
  "A breathless scherzo of busy harvesters in B minor, around a calmer middle section.",
  mutopia(803, "Rob. Forberg, Leipzig"), augustData,
);

// ─── Friedrich Burgmüller: 25 Easy Studies, Op. 100 ─────────────────────────

const BURGMULLER = "Friedrich Burgmüller";
const OP100 = "Collection Litolff, 19th century";

export const progres = piece(
  "progres", "Progrès (Progress), Op. 100 No. 6", BURGMULLER, "easy", 120, 4,
  "Upward and onward: cheerful scales and broken chords in C major, a confidence-booster in sixteen bars.",
  mutopia(215, OP100), progresData,
);
export const petiteReunion = piece(
  "la-petite-reunion", "La Petite Réunion (The Little Party), Op. 100 No. 4", BURGMULLER, "easy", 132, 4,
  "A happy little gathering of friends, chattering away in C major.",
  mutopia(219, OP100), petiteReunionData,
);
export const pastorale = piece(
  "la-pastorale", "La Pastorale, Op. 100 No. 3", BURGMULLER, "easy", 160, 6,
  "A shepherd's song in 6/8 with gentle chords and little turns, like a pipe tune in the hills.",
  mutopia(218, OP100), pastoraleData,
);
export const tendreFleur = piece(
  "tendre-fleur", "Tendre Fleur (Tender Flower), Op. 100 No. 10", BURGMULLER, "easy", 100, 4,
  "Delicate and light, like falling petals: a study in a gentle, even touch.",
  mutopia(221, OP100), tendreFleurData,
);
export const gracieuse = piece(
  "la-gracieuse", "La Gracieuse (Grace), Op. 100 No. 8", BURGMULLER, "intermediate", 100, 3,
  "Elegant and light on its feet, with dainty turns and ornaments in the right hand.",
  mutopia(217, OP100), gracieuseData,
);
export const courantLimpide = piece(
  "le-courant-limpide", "Le Courant Limpide (The Clear Stream), Op. 100 No. 7", BURGMULLER, "intermediate", 152, 4,
  "A babbling brook of right-hand sixteenths over a calm left hand. Keep it even and sparkling.",
  mutopia(216, OP100), courantLimpideData,
);
export const adieu = piece(
  "l-adieu", "L'Adieu (Farewell), Op. 100 No. 12", BURGMULLER, "intermediate", 152, 4,
  "A heartfelt, restless farewell: a singing tune over agitated broken chords.",
  mutopia(223, OP100), adieuData,
);
export const laChasse = piece(
  "la-chasse", "La Chasse (The Hunt), Op. 100 No. 9", BURGMULLER, "intermediate", 240, 6,
  "Galloping horses and hunting horns in 6/8: one of the most exciting pieces in Burgmüller's famous set.",
  mutopia(220, OP100), laChasseData,
);
export const burgmullerBallade = piece(
  "burgmuller-ballade", "Ballade, Op. 100 No. 15", BURGMULLER, "intermediate", 176, 3,
  "A dark, galloping tale in C minor with a mysterious staccato theme and a bright major-key middle.",
  mutopia(227, OP100), burgmullerBalladeData,
);

// ─── Carl Czerny: 50 Melodic Studies, Op. 840 ───────────────────────────────

const CZERNY = "Carl Czerny";
const OP840 = "Schott, Mainz, c. 1855";

export const czerny4 = piece(
  "czerny-study-4", "Melodic Study, Op. 840 No. 4", CZERNY, "intermediate", 152, 3,
  "A bright study in 3/4: a singing right-hand tune over a lively accompaniment.",
  mutopia(2149, OP840), czerny4Data,
);
export const czerny7 = piece(
  "czerny-study-7", "Melodic Study, Op. 840 No. 7", CZERNY, "intermediate", 120, 2,
  "Allegretto grazioso: a graceful, dancing study in G major, light and cheerful.",
  mutopia(2152, OP840), czerny7Data,
);
export const czerny8 = piece(
  "czerny-study-8", "Melodic Study, Op. 840 No. 8", CZERNY, "intermediate", 120, 2,
  "Allegretto vivace: perky staccato chords and quick figures that make your fingers dance.",
  mutopia(2153, OP840), czerny8Data,
);
export const czerny9 = piece(
  "czerny-study-9", "Melodic Study, Op. 840 No. 9", CZERNY, "intermediate", 120, 2,
  "A sprightly tune decorated with quick grace notes, over a steady left hand.",
  mutopia(2154, OP840), czerny9Data,
);
export const czerny10 = piece(
  "czerny-study-10", "Melodic Study, Op. 840 No. 10", CZERNY, "intermediate", 120, 4,
  "A bold tune in G major that turns to a warm E-major middle section.",
  mutopia(2177, OP840), czerny10Data,
);

// ─── Felix Mendelssohn ──────────────────────────────────────────────────────

const MENDELSSOHN = "Felix Mendelssohn";

export const mendelssohnPresto = piece(
  "mendelssohn-presto-op102-3", "Song Without Words, Op. 102 No. 3", MENDELSSOHN, "hard", 280, 6,
  "Presto in C major: a fizzing, staccato song without words that never stops for breath.",
  mutopia(589, "Breitkopf & Härtel, Leipzig"), mendelssohnPrestoData,
);
export const mendelssohnScherzo = piece(
  "mendelssohn-scherzo-e-minor", "Scherzo in E minor, Op. 16 No. 2", MENDELSSOHN, "hard", 120, 4,
  "Fairy-light and fast, in the spirit of his Midsummer Night's Dream music. From the Three Fantasies or Caprices.",
  mutopia(1653, "Edition from IMSLP"), mendelssohnScherzoData,
);
export const volkslied = piece(
  "mendelssohn-volkslied", "Song Without Words, Op. 53 No. 5 (Volkslied)", MENDELSSOHN, "hard", 112, 4,
  "Allegro con fuoco: a stirring folk-style tune in A minor over rolling, fiery accompaniment.",
  mutopia(592, "Breitkopf & Härtel, Leipzig"), volksliedData,
);

// ─── Giuseppe Verdi: La Traviata for piano ──────────────────────────────────

const VERDI = "Giuseppe Verdi";
const TOLEDO = "Piano transcription by N. Toledo, Nueva Biblioteca Musical Económica, 1857–69";

export const brindisi = piece(
  "traviata-brindisi", "Brindisi (Libiamo) from La Traviata", VERDI, "hard", 192, 3,
  "Opera's most famous drinking song: a swinging, joyful waltz tune passed around a party in full swing.",
  mutopia(1215, TOLEDO), brindisiData,
);
export const gypsyChorus = piece(
  "traviata-gypsies", "Gypsy Chorus from La Traviata", VERDI, "hard", 108, 4,
  "The masked fortune-tellers' chorus from Act 2: rhythmic, colourful and theatrical.",
  mutopia(1512, TOLEDO), gypsiesData,
);

// ─── Franz Schubert ─────────────────────────────────────────────────────────

const SCHUBERT = "Franz Schubert";

export const schubertImpromptu = piece(
  "schubert-impromptu-e-flat", "Impromptu in E♭, D. 899 No. 2", SCHUBERT, "hard", 150, 3,
  "Cascades of right-hand triplets race up and down the keyboard, broken by a fierce, stamping middle section.",
  mutopia(1551, "Breitkopf & Härtel, 1888"), impromptuData,
);
export const momentMusical = piece(
  "moment-musical-3", "Moment Musical No. 3 in F minor, D. 780", SCHUBERT, "intermediate", 88, 2,
  "Schubert's best-loved short piece: a jaunty, Russian-flavoured tune over a crisp staccato bass.",
  mutopia(1023, "Sauer & Leidersdorf, Vienna, 1827"), momentMusicalData,
);
export const hungarianMelody = piece(
  "hungarian-melody", "Hungarian Melody, D. 817", SCHUBERT, "intermediate", 76, 2,
  "A wistful dance tune in B minor with a Hungarian accent: snapped rhythms and a pulsing left hand.",
  mutopia(758, "Neue Schubert-Ausgabe"), hungarianMelodyData,
);

// ─── Scriabin, Wanhal and Pleyel ────────────────────────────────────────────

export const scriabinPrelude = piece(
  "scriabin-prelude-c", "Prelude in C, Op. 11 No. 1", "Alexander Scriabin", "hard", 112, 4,
  "Vivace: a shimmering, rushing wave of five-note groups that rises and falls across the keyboard.",
  mutopia(1779, "M. P. Belaieff, 1895"), scriabinData,
);
export const wanhalRondo = piece(
  "wanhal-rondo", "Rondo in C, Op. 42 No. 1", "Johann Baptist Wanhal", "easy", 108, 2,
  "A merry Classical-era rondo whose catchy tune keeps coming back. Ideal after the beginner pieces.",
  mutopia(192, "Late 19th-century edition"), wanhalData,
);
export const pleyelRondo = piece(
  "pleyel-rondo", "Rondo in C", "Ignaz Pleyel", "easy", 104, 3,
  "A friendly, graceful rondo by Haydn's star pupil: clear phrases, simple hands, lots of charm.",
  mutopia(191, "Late 19th-century edition"), pleyelData,
);
