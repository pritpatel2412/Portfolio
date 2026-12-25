import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { InkProvider } from './context/InkContext';
import { PaperGrain } from './components/PaperGrain';
import { Nav } from './components/Nav';
import { FountainPen } from './components/FountainPen';
import { WorldFX } from './components/WorldFX';
import { PageTurnOverlay } from './components/PageTurnOverlay';
import { MarginNotes } from './components/MarginNotes';
import { DeskToolbar } from './components/DeskToolbar';
import { NotebookIndex } from './components/NotebookIndex';
import { DreamsBoard } from './components/DreamsBoard';
import { HomePage } from './pages/HomePage';
import { ProcessPage } from './pages/ProcessPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ExperiencePage } from './pages/ExperiencePage';
import { ResumePage } from './pages/ResumePage';
import { ContactPage } from './pages/ContactPage';
import { NowPage } from './pages/NowPage';
import { GuestbookPage } from './pages/GuestbookPage';

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      // Wait a single frame so the new route paints cleanly, then jump straight to the anchor
      const id = requestAnimationFrame(() => {
        const target = document.querySelector(hash) as HTMLElement | null;
        if (target) {
          window.scrollTo({ top: Math.max(0, target.offsetTop - 40), behavior: 'auto' });
        }
      });
      return () => cancelAnimationFrame(id);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <InkProvider>
        <PaperGrain />
        <Nav />
        <PageTurnOverlay />
        <MarginNotes />
        <WorldFX />
        <FountainPen />
        <DeskToolbar />
        <NotebookIndex />
        <DreamsBoard mode="drawer" />
        <ScrollManager />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/process" element={<ProcessPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectDetailPage />} />
          <Route path="/experience" element={<ExperiencePage />} />
          <Route path="/resume" element={<ResumePage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/now" element={<NowPage />} />
          <Route path="/guestbook" element={<GuestbookPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </InkProvider>
    </BrowserRouter>
  );
}
