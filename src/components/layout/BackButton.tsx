import type { MouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Whether this tab has an earlier page in the app to go back to. */
const hasInAppHistory = () => {
  // React Router keeps the history index in history.state; 0 is the page the tab opened on.
  const idx = (window.history.state as { idx?: number } | null)?.idx;
  return typeof idx === "number" && idx > 0;
};

/**
 * The in-app back arrow. It behaves like the browser's Back button, returning to
 * wherever you came from with its filters and scroll position (e.g. the Rock tab
 * halfway down the song list). If the page was opened directly, there's nothing
 * in the app to go back to, so it goes to `fallback` instead.
 */
export const BackButton = ({ fallback, label }: { fallback: string; label: string }) => {
  const navigate = useNavigate();
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    // Let modified clicks (open in a new tab, etc.) follow the plain link.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!hasInAppHistory()) return;
    e.preventDefault();
    navigate(-1);
  };
  return (
    <Button variant="ghost" size="icon" asChild aria-label={label}>
      <Link to={fallback} onClick={onClick}>
        <ArrowLeft className="h-4 w-4" />
      </Link>
    </Button>
  );
};
