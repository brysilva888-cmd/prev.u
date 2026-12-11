import React, { useState, useEffect } from 'react';
import { PostDraft } from './types';
import { DEFAULT_DRAFT } from './presets';
import SettingsPanel from './components/SettingsPanel';
import PreviewSimulator from './components/PreviewSimulator';
import DraftsPanel from './components/DraftsPanel';
import { 
  Instagram, 
  Sparkles, 
  Flame, 
  Tv, 
  Sliders, 
  FolderHeart, 
  Maximize2,
  BookmarkCheck
} from 'lucide-react';

const safeLocalStorage = {
  getItem: (key: string): string | null => {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn('localStorage.getItem is blocked inside iframe fallback.', e);
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn('localStorage.setItem is blocked inside iframe fallback.', e);
    }
  }
};

export default function App() {
  const [drafts, setDrafts] = useState<PostDraft[]>([]);
  const [currentDraft, setCurrentDraft] = useState<PostDraft>(DEFAULT_DRAFT);
  
  // Responsive layout state tab choosing for mid & small screens
  const [mobileTab, setMobileTab] = useState<'editor' | 'preview' | 'drafts'>('preview');

  // Load from local storage
  useEffect(() => {
    try {
      const saved = safeLocalStorage.getItem('creatorflow_ig_drafts');
      if (saved) {
        const parsed = JSON.parse(saved) as PostDraft[];
        if (parsed && Array.isArray(parsed) && parsed.length > 0) {
          const sanitized = parsed.map(item => ({
            ...DEFAULT_DRAFT,
            ...item,
            images: Array.isArray(item.images) ? item.images : [],
            tags: Array.isArray(item.tags) ? item.tags : [],
            comments: Array.isArray(item.comments) ? item.comments : []
          }));
          setDrafts(sanitized);
          // Set active draft to the first item
          setCurrentDraft(sanitized[0]);
        } else {
          setDrafts([DEFAULT_DRAFT]);
          setCurrentDraft(DEFAULT_DRAFT);
        }
      } else {
        setDrafts([DEFAULT_DRAFT]);
        setCurrentDraft(DEFAULT_DRAFT);
      }
    } catch (e) {
      console.error('Local Storage error reading drafts:', e);
      setDrafts([DEFAULT_DRAFT]);
      setCurrentDraft(DEFAULT_DRAFT);
    }
  }, []);

  // Save current active draft updates
  const handleDraftChange = (updates: Partial<PostDraft>) => {
    setCurrentDraft(prev => {
      const next = { ...prev, ...updates, createdAt: new Date().toISOString() };
      
      // Auto-update in collection list as well
      setDrafts(prevCollection => {
        const nextCollection = prevCollection.map(item => 
          item.id === prev.id ? next : item
        );
        safeLocalStorage.setItem('creatorflow_ig_drafts', JSON.stringify(nextCollection));
        return nextCollection;
      });

      return next;
    });
  };

  // Add draft to local storage collection explicitly
  const handleSaveDraft = () => {
    setDrafts(prevCollection => {
      let nextCollection: PostDraft[] = [];
      const exists = prevCollection.some(item => item.id === currentDraft.id);
      
      if (exists) {
        // Update existing item
        nextCollection = prevCollection.map(item => 
          item.id === currentDraft.id ? { ...currentDraft, createdAt: new Date().toISOString() } : item
        );
      } else {
        // Add new
        nextCollection = [
          ...prevCollection, 
          { ...currentDraft, id: Math.random().toString(36).substring(2, 9), createdAt: new Date().toISOString() }
        ];
      }
      
      safeLocalStorage.setItem('creatorflow_ig_drafts', JSON.stringify(nextCollection));
      return nextCollection;
    });

    // Notify user with elegant temporary visual states or alerts
    const originalName = currentDraft.name;
    handleDraftChange({ name: originalName + ' (Saved)' });
    setTimeout(() => {
      handleDraftChange({ name: originalName });
    }, 1500);
  };

  // Load select draft
  const handleSelectDraft = (id: string) => {
    const selected = drafts.find(d => d.id === id);
    if (selected) {
      setCurrentDraft(selected);
      // Switch view to visual preview on small monitors so we see the target immediately
      setMobileTab('preview');
    }
  };

  // Delete draft
  const handleDeleteDraft = (id: string) => {
    const filterList = drafts.filter(d => d.id !== id);
    setDrafts(filterList);
    safeLocalStorage.setItem('creatorflow_ig_drafts', JSON.stringify(filterList));

    if (currentDraft.id === id) {
      if (filterList.length > 0) {
        setCurrentDraft(filterList[0]);
      } else {
        const fallback = { ...DEFAULT_DRAFT, id: 'default-' + Date.now() };
        setCurrentDraft(fallback);
        setDrafts([fallback]);
      }
    }
  };

  // Create new blank draft
  const handleCreateNewDraft = () => {
    const blankDraft: PostDraft = {
      id: Math.random().toString(36).substring(2, 9),
      name: `Draft #${drafts.length + 1}`,
      username: 'new_creator',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
      location: 'Studio Loft',
      isVerified: false,
      isSponsored: false,
      sponsorName: '',
      images: [],
      aspectRatio: '1:1',
      likesCount: 0,
      caption: 'Your fresh new instagram caption goes here... ✨',
      tags: [],
      comments: [],
      createdAt: new Date().toISOString(),
      viewMode: 'feed',
      previewTheme: 'light'
    };

    setDrafts(prev => {
      const next = [...prev, blankDraft];
      safeLocalStorage.setItem('creatorflow_ig_drafts', JSON.stringify(next));
      return next;
    });
    setCurrentDraft(blankDraft);
    setMobileTab('editor'); // Direct to configuration form
  };

  // Reset current draft back to presets
  const handleReset = () => {
    handleDraftChange({
      name: DEFAULT_DRAFT.name,
      username: DEFAULT_DRAFT.username,
      avatarUrl: DEFAULT_DRAFT.avatarUrl,
      location: DEFAULT_DRAFT.location,
      isVerified: DEFAULT_DRAFT.isVerified,
      isSponsored: DEFAULT_DRAFT.isSponsored,
      sponsorName: DEFAULT_DRAFT.sponsorName,
      images: [...DEFAULT_DRAFT.images],
      aspectRatio: DEFAULT_DRAFT.aspectRatio,
      likesCount: DEFAULT_DRAFT.likesCount,
      caption: DEFAULT_DRAFT.caption,
      tags: [...DEFAULT_DRAFT.tags],
      comments: [...DEFAULT_DRAFT.comments],
      viewMode: DEFAULT_DRAFT.viewMode,
      previewTheme: DEFAULT_DRAFT.previewTheme
    });
  };

  return (
    <div id="app-root-container" className="flex flex-col h-screen bg-zinc-50 overflow-hidden font-sans">
      
      {/* Top Universal Prev.u Header Bar */}
      <header className="bg-white border-b border-zinc-200 py-3.5 px-6 shrink-0 flex items-center justify-between select-none">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 bg-linear-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] rounded-xl flex items-center justify-center shadow-md">
            <Instagram className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-extrabold tracking-tight text-zinc-950">Prev.u</h1>
              <span className="text-[10px] font-bold text-sky-600 bg-sky-50 px-1.5 py-0.5 rounded uppercase tracking-wider">Preview Suite</span>
            </div>
            <p className="text-[11px] text-zinc-400 font-medium">Professional Instagram Feed & Post Composition Toolkit</p>
          </div>
        </div>

        {/* Small desktop metadata credits */}
        <div className="hidden md:flex items-center gap-2.5 font-mono text-[10px] text-zinc-400">
          <BookmarkCheck className="w-4 h-4 text-emerald-500" />
          <span>AUTOSAVED TO LOCALSTORAGE</span>
          <span className="text-zinc-300">|</span>
          <span>EST. TIME UTC</span>
        </div>
      </header>

      {/* Main Core Layout */}
      <main className="flex-grow flex flex-col md:flex-row overflow-hidden relative">
        
        {/* RESPONSIVE LAYOUT TABS (only shows on small viewports/mobile/narrow sidebar sizes) */}
        <div className="flex md:hidden bg-white border-b border-zinc-200 p-1.5 shrink-0 select-none gap-1">
          {[
            { id: 'editor', name: 'Identity & Details', icon: Sliders },
            { id: 'preview', name: 'Live Device', icon: Tv },
            { id: 'drafts', name: 'Saved Schedules', icon: FolderHeart }
          ].map(tab => {
            const IconComp = tab.icon;
            const isActive = mobileTab === tab.id;
            return (
              <button
                id={`mobile-nav-tab-${tab.id}`}
                key={tab.id}
                onClick={() => setMobileTab(tab.id as any)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all ${
                  isActive 
                    ? 'bg-zinc-900 text-white shadow-xs' 
                    : 'text-zinc-500 hover:text-zinc-850 hover:bg-zinc-100'
                }`}
              >
                <IconComp className="w-3.5 h-3.5" />
                {tab.name}
              </button>
            );
          })}
        </div>

        {/* COMPONENT 1: LEFT PANEL (Settings Input Editor Configuration) */}
        <div className={`md:flex w-full md:w-80 lg:w-[380px] shrink-0 h-full ${
          mobileTab === 'editor' ? 'flex' : 'hidden'
        }`}>
          <SettingsPanel
            draft={currentDraft}
            onChange={handleDraftChange}
            onSaveDraft={handleSaveDraft}
            onReset={handleReset}
          />
        </div>

        {/* COMPONENT 2: CENTER PANEL (Smartphone Interactive Preview Display Simulation) */}
        <div className={`flex-1 flex flex-col h-full bg-zinc-50 border-r border-zinc-150 ${
          mobileTab === 'preview' ? 'flex' : 'hidden md:flex'
        }`}>
          <PreviewSimulator
            draft={currentDraft}
            onChange={handleDraftChange}
          />
        </div>

        {/* COMPONENT 3: RIGHT PANEL (Schedules and drafts collection) */}
        <div className={`md:flex h-full shrink-0 ${
          mobileTab === 'drafts' ? 'flex w-full' : 'hidden'
        }`}>
          <DraftsPanel
            drafts={drafts}
            activeDraftId={currentDraft.id}
            onSelectDraft={handleSelectDraft}
            onDeleteDraft={handleDeleteDraft}
            onCreateNewDraft={handleCreateNewDraft}
          />
        </div>

      </main>

    </div>
  );
}
