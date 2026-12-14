import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppShell } from "@/components/layout/AppShell";
import { useApplyTheme } from "@/components/layout/theme";
import { InputProvider } from "@/input/InputProvider";
import Credits from "./pages/Credits";
import FreePlay from "./pages/FreePlay";
import Home from "./pages/Home";
import LessonPage from "./pages/Lesson";
import Lessons from "./pages/Lessons";
import NotFound from "./pages/NotFound";
import Practice from "./pages/Practice";
import ProgressPage from "./pages/ProgressPage";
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
            <Route path="/" element={<Home />} />
          <Route path="/lessons" element={<Lessons />} />
          <Route path="/lessons/:lessonId" element={<LessonPage />} />
          <Route path="/songs" element={<Songs />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/credits" element={<Credits />} />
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
