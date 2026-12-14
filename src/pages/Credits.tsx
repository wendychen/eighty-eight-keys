import { Portrait } from "@/components/Portrait";
import { ALL_PORTRAITS } from "@/features/songs/portraits";
import { SONGS } from "@/features/songs/catalog";
import { AsideSection, PageIntro, WithAside } from "@/components/layout/Page";

const Credits = () => {
  const scored = SONGS.filter((s) => s.source);
  return (
    <div className="shell space-y-12 pt-10">
      <PageIntro eyebrow="With thanks" title="Credits">
        Everything you play and see here is either in the public domain, shared under an open licence, or written for
        this app. Copyrighted songs are not included.
      </PageIntro>

      <section className="rule-double pt-4">
        <h2 className="font-display text-2xl">Portraits</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Public-domain paintings and photographs from Wikimedia Commons.
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 md:grid-cols-5 xl:grid-cols-9">
          {ALL_PORTRAITS.map((p) => (
            <li key={p.composer}>
              <Portrait composer={p.composer} shape="plate" className="aspect-[4/5] w-full" />
              <p className="mt-2 font-display leading-snug">{p.composer}</p>
              <a
                href={p.commons}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
              >
                {p.credit}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <WithAside
        aside={
          <>
            <AsideSection title="Sound">
              <p className="text-sm text-muted-foreground">
                <a
                  className="underline underline-offset-2"
                  href="https://archive.org/details/SalamanderGrandPianoV3"
                  target="_blank"
                  rel="noreferrer"
                >
                  Salamander Grand Piano V3
                </a>{" "}
                by Alexander Holm, CC BY 3.0.
              </p>
            </AsideSection>
            <AsideSection title="Licences at a glance">
              <ul className="space-y-1.5 text-sm">
                {Object.entries(
                  scored.reduce<Record<string, number>>(
                    (all, s) => ({ ...all, [s.source!.license]: (all[s.source!.license] ?? 0) + 1 }),
                    {},
                  ),
                ).map(([licence, n]) => (
                  <li key={licence} className="flex justify-between gap-3">
                    <span>{licence}</span>
                    <span className="tabular-nums text-muted-foreground">
                      {n} {n === 1 ? "score" : "scores"}
                    </span>
                  </li>
                ))}
                <li className="flex justify-between gap-3">
                  <span>Written for this app</span>
                  <span className="tabular-nums text-muted-foreground">{SONGS.length - scored.length} pieces</span>
                </li>
              </ul>
            </AsideSection>
          </>
        }
      >
        <section className="rule-double pt-4">
          <h2 className="font-display text-2xl">Scores</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Converted note for note from{" "}
            <a
              className="underline underline-offset-2"
              href="https://www.mutopiaproject.org"
              target="_blank"
              rel="noreferrer"
            >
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
                    <a
                      href={s.source!.url}
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-2 hover:text-primary"
                    >
                      {s.source!.credit ?? s.source!.name}
                    </a>
                  </td>
                  <td className="py-2 text-muted-foreground">{s.source!.license}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </WithAside>
    </div>
  );
};

export default Credits;
