import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppShell } from "@/components/layout/AppShell";
import { useApplyTheme } from "@/components/layout/theme";
import { InputProvider } from "@/input/InputProvider";
import FreePlay from "./pages/FreePlay";
import NotFound from "./pages/NotFound";
import Practice from "./pages/Practice";
import Songs from "./pages/Songs";

const App = () => {
  useApplyTheme();
  return (
    <TooltipProvider delayDuration={300}>
      <InputProvider />
      <Toaster />
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<Songs />} />
            <Route path="/play" element={<FreePlay />} />
            <Route path="/songs/:songId" element={<Practice />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  );
};

export default App;
