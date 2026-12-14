"""Minimal Standard MIDI File reader: notes, tempos, time signatures, track names."""
import struct, sys, json

def read_varlen(b, i):
    v = 0
    while True:
        c = b[i]; i += 1
        v = (v << 7) | (c & 0x7F)
        if not c & 0x80: return v, i

def parse(path):
    b = open(path, "rb").read()
    assert b[:4] == b"MThd", "not a MIDI file"
    fmt, ntracks, division = struct.unpack(">HHH", b[8:14])
    assert not division & 0x8000, "SMPTE time not supported"
    i = 14
    tracks = []
    for _ in range(ntracks):
        assert b[i:i+4] == b"MTrk"
        length = struct.unpack(">I", b[i+4:i+8])[0]
        data = b[i+8:i+8+length]; i += 8 + length
        t = 0; j = 0; status = None
        name = ""; notes = []; on = {}; tempos = []; timesigs = []; keysigs = []
        while j < len(data):
            dt, j = read_varlen(data, j); t += dt
            c = data[j]
            if c == 0xFF:
                typ = data[j+1]; ln, k = read_varlen(data, j+2); payload = data[k:k+ln]; j = k + ln
                if typ == 0x03: name = payload.decode("latin-1")
                elif typ == 0x51: tempos.append((t, int.from_bytes(payload, "big")))
                elif typ == 0x58: timesigs.append((t, payload[0], 2 ** payload[1]))
                elif typ == 0x59: keysigs.append((t, int.from_bytes(payload[:1], "big", signed=True), payload[1]))
                continue
            if c in (0xF0, 0xF7):
                ln, k = read_varlen(data, j+1); j = k + ln; continue
            if c & 0x80: status = c; j += 1
            cmd = status & 0xF0; ch = status & 0x0F
            if cmd in (0xC0, 0xD0): j += 1; continue
            d1, d2 = data[j], data[j+1]; j += 2
            if cmd == 0x90 and d2 > 0:
                on.setdefault((ch, d1), []).append((t, d2))
            elif cmd == 0x80 or (cmd == 0x90 and d2 == 0):
                stack = on.get((ch, d1))
                if stack:
                    st, vel = stack.pop(0)
                    notes.append({"midi": d1, "start": st, "end": t, "ch": ch, "vel": vel})
        tracks.append({"name": name, "notes": sorted(notes, key=lambda n: (n["start"], n["midi"])), "tempos": tempos, "timesigs": timesigs, "keysigs": keysigs})
    return {"division": division, "format": fmt, "tracks": tracks}

if __name__ == "__main__":
    m = parse(sys.argv[1])
    print("division", m["division"], "format", m["format"])
    for k, tr in enumerate(m["tracks"]):
        ns = tr["notes"]
        end = max((n["end"] for n in ns), default=0)
        print(f" track {k} {tr['name']!r}: {len(ns)} notes, ends {end/m['division']:.2f} beats, "
              f"range {min((n['midi'] for n in ns), default='-')}-{max((n['midi'] for n in ns), default='-')}, "
              f"chans {sorted(set(n['ch'] for n in ns))} tempos {[(t//m['division'], round(6e7/u)) for t,u in tr['tempos']][:4]} timesig {tr['timesigs'][:3]}")
