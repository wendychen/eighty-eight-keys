import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Page layout pieces shared by the reading pages (songs, lessons, progress,
 * credits). Everything sits in the same column as the header; wide screens get
 * a main column plus a sidebar instead of one narrow column and empty space.
 */

export const PageIntro = ({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) => (
  <header className="max-w-3xl">
    <p className="smallcaps text-sm text-muted-foreground">{eyebrow}</p>
    <h1 className="mt-2 text-5xl font-semibold tracking-tight">{title}</h1>
    {children && <div className="mt-4 leading-relaxed text-muted-foreground">{children}</div>}
  </header>
);

/**
 * Main column plus a sidebar on wide screens (the sidebar stays in view while the
 * main column scrolls). On narrow screens they stack; `asideFirst` puts the
 * sidebar on top there (e.g. filters above the list they filter).
 */
export const WithAside = ({
  aside,
  children,
  asideFirst = false,
  hideAsideOnMobile = false,
  className,
}: {
  aside: ReactNode;
  children: ReactNode;
  asideFirst?: boolean;
  hideAsideOnMobile?: boolean;
  className?: string;
}) => (
  <div className={cn("grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_20rem]", className)}>
    <div className="min-w-0">{children}</div>
    <aside
      className={cn(
        "min-w-0 lg:sticky lg:top-20 lg:self-start",
        asideFirst && "order-first lg:order-none",
        hideAsideOnMobile && "hidden lg:block",
      )}
    >
      {aside}
    </aside>
  </div>
);

/** A titled block in a sidebar, under a programme-style double rule. */
export const AsideSection = ({ title, children, className }: { title: string; children: ReactNode; className?: string }) => (
  <section className={cn("rule-double pt-3 [&+&]:mt-8", className)}>
    <h2 className="smallcaps font-sans text-xs font-medium text-muted-foreground">{title}</h2>
    <div className="mt-3">{children}</div>
  </section>
);
