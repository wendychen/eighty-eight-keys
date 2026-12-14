import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const NotFound = () => (
  <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
    <h1 className="text-5xl font-semibold">404</h1>
    <p className="text-muted-foreground">That page hit a wrong note.</p>
    <Button asChild>
      <Link to="/">Back to songs</Link>
    </Button>
  </div>
);

export default NotFound;
