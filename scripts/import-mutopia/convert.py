"""Convert Mutopia MIDI files into Eighty-Eight Keys song data.

Usage: python3 -I convert.py <mutopia dir> <out dir> [piece-id ...]
Reads MIDI only as data. Writes <out dir>/<id>.json:
  {"ticksPerBeat": n, "R": [[midi, start, duration], ...], "L": [...]}
"""
import json, os, sys
from collections import Counter, defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from smf import parse

Q = 384  # LilyPond's MIDI resolution (ticks per quarter)

# segments: (start, end) in *quarter notes* of the MIDI as printed; played in this order.
PIECES = {
    "gymnopedie-1": dict(file="gymnopedie/gymnopedie_1.mid", R=["treble:"], L=["bass:"], unit=1,
                         segments=[(0, 93), (93, 117), (0, 93), (117, 141)], split_chords=True),
    "fur-elise": dict(file="furelise/fur_Elise_WoO59.mid", R=["up:"], L=["down:"], unit=0.5, pickup=0.5,
                      # in eighths: [0,24) [0,22) [24,27) | [27,69) [27,66) [69,72) | [72,313)
                      segments=[(0, 12), (0, 11), (12, 13.5), (13.5, 34.5), (13.5, 33), (34.5, 36), (36, 156.5)]),
    "prelude-in-c": dict(file="prelude/wtk1-prelude1.mid", R=["upper:"], L=["lower:2"], unit=1),
    "moonlight-sonata": dict(file="moonlight/x/moonlight1.mid", R=["up"], L=["down"], unit=1),
    "hall-of-the-mountain-king": dict(file="mountain/Dans_l_antre_du_roi_de_la_montagne.mid", R=["right:solo"], L=["left:"], unit=1),
    "minuet-in-g": dict(file="minuet/anna-magdalena-04.mid", R=["one:"], L=["two:"], unit=1,
                        segments=[(0, 48), (0, 48), (48, 96), (48, 96)]),
    "greensleeves": dict(file="greensleeves/GreensleevesAcc.mid", R=["treble"], L=["bass"], unit=1, pickup=1),
    # Right hand: Brahms' piano part for the introduction, then the sung melody.
    "brahms-lullaby": dict(file="brahms/x/Wiegenlied.mid", R=["mel", ("upper", 0, 5.5)], L=["lower"], unit=1, pickup=0.5),
    "canon-in-d": dict(file="canon3/x/canon_per_3_violini_e_basso.mid", R=["violinI:"], L=["violoncello:"], unit=1),
    # Repeats are already written out in this MIDI.
    "the-entertainer": dict(file="entertainer/entertainer.mid", R=["up:"], L=["down:"], unit=1),
    "maple-leaf-rag": dict(file="maple/maple.mid", R=["up:"], L=["down:"], unit=1, pickup=0.5),
    # Sections are played once (the score's repeats have no alternate endings). Tracks are unnamed: use numbers.
    "rondo-alla-turca": dict(file="turca/KV331_3_RondoAllaTurca.mid", R=["#1"], L=["#2"], unit=1, pickup=1),
    "minute-waltz": dict(file="minute/chopin_valse_op64_no1.mid", R=["rh:"], L=["lh:"], unit=1),
    # 9/8: one beat = one eighth note.
    "clair-de-lune": dict(file="clair/debussy_Ste_Bergamesq_Clair.mid", R=["upper"], L=["lower"], unit=0.5),
    "arabesque-1": dict(file="arabesque/debussy_Arabesque_1.mid", R=["upper"], L=["lower"], unit=1),
    "chopin-prelude-e-minor": dict(file="chopin4/Chop-28-4.mid", R=["rh:"], L=["lh:"], unit=1, pickup=1),
    "chopin-prelude-a-major": dict(file="chopin7/Chop-28-7.mid", R=["rh:"], L=["lh:"], unit=1, pickup=1),
    # Hymns: soprano + alto in the right hand, tenor + bass in the left.
    "amazing-grace": dict(file="amazing/new_britain.mid", R=["upper"], L=["lower"], unit=1, pickup=1),
    "o-come-all-ye-faithful": dict(file="adeste/adeste_fideles.mid", R=["upper"], L=["lower"], unit=1, pickup=1),
    # Chopin Preludes Op. 28 (no repeats).
    "chopin-prelude-b-minor": dict(file="chopin6/Chop-28-6.mid", R=["#1"], L=["#2"], unit=1),
    "raindrop-prelude": dict(file="chopin15/Chop-28-15.mid", R=["rh:"], L=["lh:"], unit=1),
    "chopin-prelude-c-minor": dict(file="chopin20/Chop-28-20.mid", R=["rh:"], L=["lh:"], unit=1),
    # Ragtime: these editions write their repeats out in the MIDI.
    "bethena": dict(file="bethena/bethena.mid", R=["rh:"], L=["lh:"], unit=1),
    "a-breeze-from-alabama": dict(file="breeze/a-breeze-from-alabama.mid", R=["RH:"], L=["LH:"], unit=1),
    "the-easy-winners": dict(file="easywinners/winners.mid", R=["up:VA"], L=["down:"], unit=1),
    "elite-syncopations": dict(file="elite/EliteSyncopations.mid", R=["upper"], L=["lower"], unit=1),
    "pineapple-rag": dict(file="pineapple/PineappleRag.mid", R=["right:"], L=["left:"], unit=1),
    "search-light-rag": dict(file="searchlight/search.mid", R=["up:"], L=["down:"], unit=1),
    "sun-flower-slow-drag": dict(file="sunflower/sun-flower-slow-drag.mid", R=["upper:"], L=["lower:"], unit=1),
    "solace": dict(file="solace/solace.mid", R=["rh:"], L=["lh:"], unit=1),
    "sugar-cane": dict(file="sugarcane/sugar-cane.mid", R=["upper:"], L=["lower:"], unit=1),
    # 19th-century popular songs: the sung melody in the right hand, the composer's piano
    # part where the voice rests (introductions, interludes, endings), the piano bass left.
    "hard-times": dict(file="hardtimes/x/hardtimes.mid", R=["#1", ("fill", "#2")], L=["#3"], unit=1, pickup=1),
    "home-sweet-home": dict(file="homesweet/homeshome.mid", R=["#1", ("fill", "#5")], L=["#6"], unit=1, pickup=1),
    "the-loreley": dict(file="loreley/loreley.mid", R=["#1", ("fill", "#5")], L=["#6"], unit=0.5, pickup=0.5),
    "old-oaken-bucket": dict(file="oaken/oakbucket.mid", R=["#1", ("fill", "#5")], L=["#6"], unit=0.5, pickup=0.5),
    # More classics: marches, sonatas, dances and studies. Each edition has one upper and one lower
    # staff; repeats without alternate endings are played once. Hungarian Melody's MIDI has no time signature.
    "stars-and-stripes-forever": dict(file="stars-and-stripes-forever/TheStarsAndStripesForever.mid", R=["#1"], L=["#2"], unit=1),
    "liberty-bell-march": dict(file="liberty-bell-march/TheLibertyBell.mid", R=["#1"], L=["#2"], unit=0.5),
    "the-gladiator": dict(file="the-gladiator/TheGladiator.mid", R=["#1"], L=["#2"], unit=1),
    "invincible-eagle": dict(file="invincible-eagle/TheInvincibleEagle.mid", R=["#1"], L=["#2"], unit=0.5),
    "transit-of-venus": dict(file="transit-of-venus/TransitOfVenus.mid", R=["#1"], L=["#2"], unit=0.5),
    "king-cotton": dict(file="king-cotton/KingCotton.mid", R=["#1"], L=["#2"], unit=0.5),
    "haydn-sonata-g-allegro": dict(file="haydn-sonata-g-allegro/hob-xvi-27-i-allegro-con-brio.mid", R=["#1"], L=["#2"], unit=1, pickup=0.5),
    "haydn-sonata-g-presto": dict(file="haydn-sonata-g-presto/hob-xvi-27-iii-presto.mid", R=["#1"], L=["#2"], unit=1, pickup=0.5),
    "haydn-sonata-e-flat-allegro": dict(file="haydn-sonata-e-flat-allegro/hob-xvi-28-i-allegro-moderato.mid", R=["#1"], L=["#2"], unit=1),
    "haydn-sonata-e-flat-presto": dict(file="haydn-sonata-e-flat-presto/hob-xvi-28-iii-presto.mid", R=["#1"], L=["#2"], unit=1, pickup=0.5),
    "handel-toccata": dict(file="handel-toccata/04-toccata.mid", R=["#1"], L=["#2"], unit=1),
    "handel-allegro": dict(file="handel-allegro/11-allegro.mid", R=["#1"], L=["#2"], unit=1),
    "handel-concerto": dict(file="handel-concerto/07-concerto.mid", R=["#1"], L=["#2"], unit=1),
    "handel-gavotte": dict(file="handel-gavotte/03-gavotte.mid", R=["#1"], L=["#2"], unit=1, pickup=1.0),
    "handel-entree": dict(file="handel-entree/02-entree.mid", R=["#1"], L=["#2"], unit=1, pickup=0.5),
    "handel-impertinence": dict(file="handel-impertinence/06-impertinence.mid", R=["#1"], L=["#2"], unit=1, pickup=1.0),
    "les-sauvages": dict(file="les-sauvages/sauvages.mid", R=["#1"], L=["#2"], unit=1),
    "rameau-tambourin": dict(file="rameau-tambourin/tambourin.mid", R=["#1"], L=["#2"], unit=1, pickup=2.0),
    "scarlatti-sonata-c": dict(file="scarlatti-sonata-c/ds_sonate_c.mid", R=["#1"], L=["#2"], unit=0.5, pickup=1.5),
    "romanian-folk-dance": dict(file="romanian-folk-dance/rom_folk_dance_1_bartok.mid", R=["#1"], L=["#2"], unit=1),
    "kuhlau-sonatina-allegro": dict(file="kuhlau-sonatina-allegro/sonatine-1-allegro.mid", R=["#1"], L=["#2"], unit=1),
    "kuhlau-sonatina-andante": dict(file="kuhlau-sonatina-andante/sonatine-1-andante.mid", R=["#1"], L=["#2"], unit=0.5, pickup=0.5),
    "kuhlau-sonatina-rondo": dict(file="kuhlau-sonatina-rondo/sonatine-1-rondo.mid", R=["#1"], L=["#2"], unit=1, pickup=0.5),
    "march-of-the-wooden-soldiers": dict(file="march-of-the-wooden-soldiers/05MarchOfTheWoodenSoldiers.mid", R=["#1"], L=["#2"], unit=1),
    "seasons-february": dict(file="seasons-february/Tschaikowsky-op37.2.mid", R=["#1"], L=["#3"], unit=1),
    "seasons-august": dict(file="seasons-august/Tschaikowsky-op37.8.mid", R=["#1"], L=["#2"], unit=0.5, pickup=1.5),
    "la-chasse": dict(file="la-chasse/25EF-09.mid", R=["#1"], L=["#2"], unit=0.5, pickup=0.5),
    "le-courant-limpide": dict(file="le-courant-limpide/25EF-07.mid", R=["#1"], L=["#2"], unit=1),
    "la-petite-reunion": dict(file="la-petite-reunion/25EF-04.mid", R=["#1"], L=["#2"], unit=1),
    "progres": dict(file="progres/25EF-06.mid", R=["#1"], L=["#2"], unit=1),
    "l-adieu": dict(file="l-adieu/25EF-12.mid", R=["#1"], L=["#2"], unit=1, pickup=1.5),
    "burgmuller-ballade": dict(file="burgmuller-ballade/25EF-15.mid", R=["#1"], L=["#2"], unit=0.5),
    "tendre-fleur": dict(file="tendre-fleur/25EF-10.mid", R=["#1"], L=["#2"], unit=1),
    "czerny-study-4": dict(file="czerny-study-4/op840-4.mid", R=["#1"], L=["#2"], unit=1, pickup=1.0),
    "czerny-study-8": dict(file="czerny-study-8/op840-8.mid", R=["#1"], L=["#2"], unit=1),
    "czerny-study-9": dict(file="czerny-study-9/op840-9.mid", R=["#1"], L=["#2"], unit=1, trim=True),
    "czerny-study-10": dict(file="czerny-study-10/op840-10.mid", R=["#1"], L=["#2"], unit=1),
    "mendelssohn-presto-op102-3": dict(file="mendelssohn-presto-op102-3/SongWW_opus102no3.mid", R=["#1"], L=["#2"], unit=0.5),
    "mendelssohn-scherzo-e-minor": dict(file="mendelssohn-scherzo-e-minor/mendelssohn-scherzo-eminor.mid", R=["#1"], L=["#2"], unit=1, pickup=0.5),
    "mendelssohn-volkslied": dict(file="mendelssohn-volkslied/SongWW_opus53no5.mid", R=["#1"], L=["#2"], unit=1, pickup=0.5),
    "traviata-brindisi": dict(file="traviata-brindisi/Traviata_02.mid", R=["#1"], L=["#2"], unit=0.5),
    "traviata-gypsies": dict(file="traviata-gypsies/Traviata_11.mid", R=["#1"], L=["#2"], unit=1),
    "schubert-impromptu-e-flat": dict(file="schubert-impromptu-e-flat/SchubertF-D899-2-Impromptu.mid", R=["#1"], L=["#2"], unit=1, pickup=1.0, trim=True),
    "moment-musical-3": dict(file="moment-musical-3/MomentsNo3.mid", R=["#1"], L=["#2"], unit=1),
    "hungarian-melody": dict(file="hungarian-melody/Ungarische.mid", R=["#1"], L=["#2"], unit=1, time=[2, 4]),
    "scriabin-prelude-c": dict(file="scriabin-prelude-c/Scriabin_prelude_op11no1.mid", R=["#1"], L=["#2"], unit=1, pickup=0.8),
    "wanhal-rondo": dict(file="wanhal-rondo/wanhal-rondo.mid", R=["#1"], L=["#2"], unit=1),
    "pleyel-rondo": dict(file="pleyel-rondo/pleyel-menuett.mid", R=["#1"], L=["#2"], unit=1),
    "la-gracieuse": dict(file="la-gracieuse/25EF-08.mid", R=["#1"], L=["#2"], unit=1),
    "la-pastorale": dict(file="la-pastorale/25EF-03.mid", R=["#1"], L=["#2"], unit=0.5),
    "czerny-study-7": dict(file="czerny-study-7/op840-7.mid", R=["#1"], L=["#2"], unit=1),
    "handel-sonatina": dict(file="handel-sonatina/sonatina-in-b-flat-major.mid", R=["#1"], L=["#2"], unit=1),
}

FILL_MIN_GAP = 2 * Q  # a voice rest must be at least this long (ticks) to be filled from the piano part

def unfold(notes, segments):
    out = []
    pos = 0
    for a, b in segments:
        A, B = round(a * Q), round(b * Q)
        for n in notes:
            if A <= n["start"] < B:
                out.append({**n, "start": n["start"] - A + pos, "end": min(n["end"], B) - A + pos})
        pos += B - A
    return out, pos

def convert(base, pid, cfg):
    m = parse(os.path.join(base, cfg["file"]))
    assert m["division"] == Q, m["division"]
    by_name = {t["name"]: t for t in m["tracks"]}
    hands = {"R": [], "L": []}
    for hand in "RL":
        track_of = lambda name: m["tracks"][int(name[1:])] if name.startswith("#") else by_name[name]
        for spec in cfg[hand]:
            if isinstance(spec, tuple) and spec[0] == "fill":
                continue  # handled below, once the main tracks are known
            name, lo, hi = (spec, None, None) if isinstance(spec, str) else spec
            track = track_of(name)
            hands[hand] += [{**n, "hand": hand} for n in track["notes"]
                            if (lo is None or n["start"] >= lo * Q) and (hi is None or n["start"] < hi * Q)]
    # "fill": take notes from another track only where this hand's notes leave a long gap.
    for hand in "RL":
        for spec in cfg[hand]:
            if not (isinstance(spec, tuple) and spec[0] == "fill"):
                continue
            main = sorted(hands[hand], key=lambda n: n["start"])
            filler = track_of(spec[1])["notes"]
            song_end = max(n["end"] for t in m["tracks"] for n in t["notes"])
            gaps, cursor = [], 0
            for n in main:
                if n["start"] - cursor >= FILL_MIN_GAP:
                    gaps.append((cursor, n["start"]))
                cursor = max(cursor, n["end"])
            if song_end - cursor >= FILL_MIN_GAP:
                gaps.append((cursor, song_end))
            added = [{**n, "hand": hand, "end": min(n["end"], b)} for n in filler for a, b in gaps if a <= n["start"] < b]
            hands[hand] += added
            print(f"  filled {len(gaps)} rests with {len(added)} piano notes")
    total = max(n["end"] for h in hands.values() for n in h)

    if cfg.get("split_chords"):
        # Accompaniment chords written on the upper staff but played by the left hand:
        # onsets on beat 2 of a 3/4 bar with 3+ notes lasting ~2 beats -> lowest three go left.
        groups = defaultdict(list)
        for n in hands["R"]:
            groups[n["start"]].append(n)
        moved = 0
        for start, g in groups.items():
            long_notes = sorted([n for n in g if n["end"] - n["start"] >= 1.9 * Q], key=lambda n: n["midi"])
            if (start // Q) % 3 == 1 and len(long_notes) >= 3:
                for n in long_notes[:3]:
                    n["hand"] = "L"; moved += 1
        hands = {"R": [n for n in hands["R"] if n["hand"] == "R"],
                 "L": hands["L"] + [n for n in hands["R"] if n["hand"] == "L"]}
        print(f"  moved {moved} chord notes to the left hand")

    segments = cfg.get("segments", [(0, total / Q)])
    result = {}
    length = 0
    for hand, notes in hands.items():
        unfolded, length = unfold(notes, segments)
        result[hand] = unfolded

    # Ornament/grace notes come out as tiny notes; drop anything shorter than a 32nd (in quarters: 1/8).
    tiny = []
    for hand in "RL":
        keep = []
        for n in result[hand]:
            (keep if n["end"] - n["start"] >= Q // 8 else tiny).append(n)
        result[hand] = keep

    # Leading silence (or a grace note that pushed everything late) before the first real note.
    if cfg.get("trim"):
        first = min(n["start"] for hand in "RL" for n in result[hand])
        for hand in "RL":
            result[hand] = [{**n, "start": n["start"] - first, "end": n["end"] - first} for n in result[hand]]
        length -= first

    # Same key, same moment in both hands (unison doublings): keep one, prefer the right hand.
    seen = {(n["start"], n["midi"]) for n in result["R"]}
    dup = [n for n in result["L"] if (n["start"], n["midi"]) in seen]
    result["L"] = [n for n in result["L"] if (n["start"], n["midi"]) not in seen]
    for hand in "RL":  # and duplicates within a hand
        uniq = {}
        for n in result[hand]:
            k = (n["start"], n["midi"])
            if k not in uniq or n["end"] > uniq[k]["end"]:
                uniq[k] = n
        result[hand] = sorted(uniq.values(), key=lambda n: (n["start"], n["midi"]))

    # Shift so a pickup ends exactly at the first bar line.
    tpb = round(Q * cfg["unit"])  # ticks per song beat
    pickup = cfg.get("pickup", 0)
    beats_per_bar = None
    ts = [t for track in m["tracks"] for t in track["timesigs"]]
    num, den = cfg["time"] if "time" in cfg else (ts[0][1], ts[0][2])
    assert len({(a, b) for _, a, b in ts}) <= 1, f"time signature changes: {ts}"
    bar_ticks = round(Q * 4 * num / den)
    shift = (bar_ticks - round(pickup * Q)) % bar_ticks if pickup else 0

    data = {"ticksPerBeat": tpb, "R": [], "L": []}
    for hand in "RL":
        data[hand] = [[n["midi"], n["start"] + shift, n["end"] - n["start"]] for n in result[hand]]
    end = length + shift
    print(f"  {num}/{den}, {len(data['R'])} R + {len(data['L'])} L notes, {end / bar_ticks:.2f} bars, "
          f"dropped {len(tiny)} tiny, {len(dup)} unison doublings, starts off-grid: "
          f"{sum(1 for h in 'RL' for x in data[h] if x[1] % (Q // 8))}")
    return data, dict(beatsPerBar=bar_ticks // tpb, bars=end / bar_ticks)

if __name__ == "__main__":
    base, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    ids = sys.argv[3:] or list(PIECES)
    for pid in ids:
        print(pid)
        data, meta = convert(base, pid, PIECES[pid])
        with open(os.path.join(out, f"{pid}.json"), "w") as f:
            json.dump(data, f, separators=(",", ":"))
        print("  ", meta)
