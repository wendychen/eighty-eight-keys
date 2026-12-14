import { Portrait } from "@/components/Portrait";
import { ALL_PORTRAITS } from "@/features/songs/portraits";
import { SONGS } from "@/features/songs/catalog";

const Credits = () => {
  const scored = SONGS.filter((s) => s.source);
  return (
    <div className="mx-auto w-full max-w-4xl px-4 pt-10">
      <p className="smallcaps text-sm text-muted-foreground">With thanks</p>
      <h1 className="mt-2 text-5xl font-semibold tracking-tight">Credits</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        Everything you play and see here is either in the public domain, shared under an open licence, or written for
        this app. Copyrighted songs are not included.
      </p>

      <section className="rule-double mt-10 pt-4">
        <h2 className="font-display text-2xl">Portraits</h2>
        <p className="mt-1 text-sm text-muted-foreground">Public-domain paintings and photographs from Wikimedia Commons.</p>
        <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 md:grid-cols-5">
          {ALL_PORTRAITS.map((p) => (
            <li key={p.composer}>
              <Portrait composer={p.composer} shape="plate" className="aspect-[4/5] w-full" />
              <p className="mt-2 font-display leading-snug">{p.composer}</p>
              <a href={p.commons} target="_blank" rel="noreferrer" className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
                {p.credit}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="rule-double mt-12 pt-4">
        <h2 className="font-display text-2xl">Scores</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Converted note for note from{" "}
          <a className="underline underline-offset-2" href="https://www.mutopiaproject.org" target="_blank" rel="noreferrer">
            Mutopia Project
          </a>{" "}
          editions.
        </p>
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="border-b text-left text-muted-foreground">
              <th className="py-2 pr-4 font-normal">Piece</th>
              <th className="py-2 pr-4 font-normal">Edition</th>
              <th className="py-2 font-normal">Licence</th>
            </tr>
          </thead>
          <tbody>
            {scored.map((s) => (
              <tr key={s.id} className="border-b last:border-0">
                <td className="py-2 pr-4">
                  <span className="font-display">{s.title}</span>
                  <span className="block text-xs text-muted-foreground">{s.composer}</span>
                </td>
                <td className="py-2 pr-4">
                  <a href={s.source!.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-primary">
                    {s.source!.credit ?? s.source!.name}
                  </a>
                </td>
                <td className="py-2 text-muted-foreground">{s.source!.license}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="rule-double mt-12 pt-4">
        <h2 className="font-display text-2xl">Sound</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          <a className="underline underline-offset-2" href="https://archive.org/details/SalamanderGrandPianoV3" target="_blank" rel="noreferrer">
            Salamander Grand Piano V3
          </a>{" "}
          by Alexander Holm, CC BY 3.0.
        </p>
      </section>
    </div>
  );
};

export default Credits;
