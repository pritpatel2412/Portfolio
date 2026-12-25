import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ME, PROJECTS } from '../data/portfolio';
import { useInk } from '../context/InkContext';
import { WORLD_ORDER, WORLDS } from '../data/themes';

interface IndexEntry {
  id: string;
  group: 'Pages' | 'Case Studies' | 'Worlds' | 'Actions';
  label: string;
  hint: string;
  action: () => void;
}

export function NotebookIndex() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const {
    theme,
    setTheme,
    triggerBottleDip,
    toggleNotesMode,
    togglePenCap,
    toggleSound,
    inkName,
    notesMode,
    penCapped,
    soundEnabled,
  } = useInk();

  const entries = useMemo<IndexEntry[]>(() => {
    const close = () => setOpen(false);
    return [
      { id: 'home', group: 'Pages', label: 'Home / Cover Sheet', hint: '/', action: () => { navigate('/'); close(); } },
      { id: 'process', group: 'Pages', label: 'Process & Build Journey', hint: '/process', action: () => { navigate('/process'); close(); } },
      { id: 'projects', group: 'Pages', label: 'All Projects Gallery', hint: '/projects', action: () => { navigate('/projects'); close(); } },
      { id: 'experience', group: 'Pages', label: 'Work Experience & OSS', hint: '/experience', action: () => { navigate('/experience'); close(); } },
      { id: 'resume', group: 'Pages', label: 'Résumé (PDF + Drive)', hint: '/resume', action: () => { navigate('/resume'); close(); } },
      { id: 'now', group: 'Pages', label: 'Dreams & Bucket List Pinboard', hint: 'D · /now', action: () => { navigate('/now'); close(); } },
      { id: 'guestbook', group: 'Pages', label: 'Time Capsule / Ink Guestbook', hint: '/guestbook', action: () => { navigate('/guestbook'); close(); } },
      { id: 'contact', group: 'Pages', label: 'Write a Note / DM', hint: '/contact', action: () => { navigate('/contact'); close(); } },
      ...PROJECTS.map((p) => ({
        id: `proj-${p.slug}`,
        group: 'Case Studies' as const,
        label: p.name,
        hint: p.category,
        action: () => { navigate(`/projects/${p.slug}`); close(); },
      })),
      ...WORLD_ORDER.map((id) => ({
        id: `world-${id}`,
        group: 'Worlds' as const,
        label: WORLDS[id].label,
        hint: theme === id ? 'active ✓' : 'switch (T)',
        action: () => { setTheme(id); close(); },
      })),
      {
        id: 'act-pdf',
        group: 'Actions',
        label: 'Download Résumé PDF',
        hint: '↓ PDF',
        action: () => {
          const a = document.createElement('a');
          a.href = ME.resumePdf;
          a.download = 'Prit_Resume.pdf';
          a.click();
          close();
        },
      },
      { id: 'act-dip', group: 'Actions', label: `Dip Ink Bottle (now: ${inkName})`, hint: 'colour', action: () => { triggerBottleDip(); close(); } },
      { id: 'act-dreams', group: 'Actions', label: 'Open Secret Dreams Pinboard', hint: 'D', action: () => { close(); window.dispatchEvent(new Event('open-dreams-board')); } },
      { id: 'act-notes', group: 'Actions', label: notesMode ? 'Hide Margin Notes' : 'Show Margin Notes', hint: 'N', action: () => { toggleNotesMode(); close(); } },
      { id: 'act-cap', group: 'Actions', label: penCapped ? 'Uncap Fountain Pen' : 'Cap Fountain Pen', hint: 'quiet', action: () => { togglePenCap(); close(); } },
      { id: 'act-sound', group: 'Actions', label: soundEnabled ? 'Mute Paper Sounds' : 'Enable Paper Sounds', hint: 'audio', action: () => { toggleSound(); close(); } },
      {
        id: 'act-wa',
        group: 'Actions',
        label: 'WhatsApp Prit',
        hint: ME.phone,
        action: () => { window.open(ME.whatsapp, '_blank', 'noopener,noreferrer'); close(); },
      },
      {
        id: 'act-mail',
        group: 'Actions',
        label: 'Copy Email Address',
        hint: ME.email,
        action: () => { navigator.clipboard?.writeText(ME.email).catch(() => {}); close(); },
      },
    ];
  }, [navigate, theme, setTheme, triggerBottleDip, toggleNotesMode, togglePenCap, toggleSound, inkName, notesMode, penCapped, soundEnabled]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) => e.label.toLowerCase().includes(q) || e.hint.toLowerCase().includes(q) || e.group.toLowerCase().includes(q));
  }, [entries, query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
        setQuery('');
        setActiveIdx(0);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    const onCustomOpen = () => {
      setOpen(true);
      setQuery('');
      setActiveIdx(0);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('open-notebook-index', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('open-notebook-index', onCustomOpen);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  if (!open) return null;

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!filtered.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (i - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      filtered[activeIdx]?.action();
    }
  };

  return (
    <div className="index-backdrop" role="dialog" aria-modal="true" aria-label="Notebook table of contents" onClick={() => setOpen(false)}>
      <div className="index-card" onClick={(e) => e.stopPropagation()}>
        <div className="index-head">
          <span className="index-title">Table of Contents</span>
          <button type="button" className="index-close" onClick={() => setOpen(false)} aria-label="Close index">
            esc ✕
          </button>
        </div>

        <input
          ref={inputRef}
          className="index-input"
          type="text"
          placeholder="Jump to a page, project, or action…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIdx(0);
          }}
          onKeyDown={onInputKey}
        />

        <div className="index-list">
          {filtered.length === 0 ? (
            <div className="index-empty">No matching notebook entry.</div>
          ) : (
            filtered.map((item, idx) => {
              const showGroup = idx === 0 || filtered[idx - 1].group !== item.group;
              return (
                <div key={item.id}>
                  {showGroup && <div className="index-group">{item.group}</div>}
                  <button
                    type="button"
                    className={`index-item${idx === activeIdx ? ' is-active' : ''}`}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={item.action}
                  >
                    <span className="index-item-label">{item.label}</span>
                    <span className="index-item-hint">{item.hint}</span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
