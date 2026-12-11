import React, { useState } from 'react';
import { PostDraft, isVideoUrl } from '../types';
import { FolderHeart, Plus, Trash2, Calendar, Sparkles, FolderOpen } from 'lucide-react';

interface DraftsPanelProps {
  drafts: PostDraft[];
  activeDraftId: string;
  onSelectDraft: (id: string) => void;
  onDeleteDraft: (id: string) => void;
  onCreateNewDraft: () => void;
}

export default function DraftsPanel({
  drafts,
  activeDraftId,
  onSelectDraft,
  onDeleteDraft,
  onCreateNewDraft
}: DraftsPanelProps) {
  return (
    <div id="drafts-panel" className="flex flex-col h-full bg-white divide-y divide-zinc-100 border-l border-zinc-100 overflow-hidden w-64 md:w-72 shrink-0">
      
      {/* Drafts Top Title Box */}
      <div className="p-5 flex items-center justify-between bg-zinc-50/50">
        <div className="flex items-center gap-2">
          <FolderHeart className="w-4 h-4 text-zinc-800" />
          <h2 className="text-sm font-semibold tracking-tight text-zinc-900 font-sans">Schedules & Drafts</h2>
        </div>
        <button
          id="btn-create-new-draft"
          onClick={onCreateNewDraft}
          className="p-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 transition-colors border border-zinc-250 flex items-center justify-center cursor-pointer"
          title="Create New Blank Post"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Drafts Row Items Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {drafts.length === 0 ? (
          <div className="p-6 border border-dashed border-zinc-200 rounded-xl text-center space-y-2 select-none">
            <FolderOpen className="w-8 h-8 text-zinc-300 mx-auto" />
            <h3 className="text-xs font-semibold text-zinc-800">No feed drafts saved</h3>
            <p className="text-[10px] text-zinc-400">
              Click &quot;Save Draft&quot; in the configuration editor to preserve custom themes here.
            </p>
          </div>
        ) : (
          drafts.map((draftItem) => {
            const hasImages = draftItem.images.length > 0;
            const isActive = draftItem.id === activeDraftId;
            
            return (
              <div
                id={`draft-card-${draftItem.id}`}
                key={draftItem.id}
                onClick={() => onSelectDraft(draftItem.id)}
                className={`group relative flex items-center gap-3 p-2.5 rounded-xl border cursor-pointer select-none transition-all ${
                  isActive 
                    ? 'border-zinc-900 bg-zinc-50/70 ring-2 ring-zinc-100' 
                    : 'border-zinc-200 bg-white hover:border-zinc-350 hover:shadow-xs'
                }`}
              >
                {/* Thumb preview card picture */}
                <div className="w-11 h-11 rounded-lg bg-zinc-100 overflow-hidden border border-zinc-200 shrink-0 relative flex items-center justify-center">
                  {hasImages ? (
                    isVideoUrl(draftItem.images[0]) ? (
                      <video src={draftItem.images[0]} className="w-full h-full object-cover" muted playsInline />
                    ) : (
                      <img src={draftItem.images[0]} alt="" className="w-full h-full object-cover" />
                    )
                  ) : (
                    <div className="w-full h-full bg-zinc-200 flex items-center justify-center text-[9px] text-zinc-400 font-bold">MOCK</div>
                  )}
                  
                  {/* Multi-image carousel visual indicator dot badge */}
                  {draftItem.images.length > 1 && (
                    <span className="absolute bottom-0.5 right-0.5 bg-black/60 text-[7px] text-white px-1 py-0.2 rounded font-mono font-bold">
                      {draftItem.images.length}
                    </span>
                  )}
                </div>

                {/* Details info */}
                <div className="min-w-0 flex-grow">
                  <h3 className="text-xs font-bold text-zinc-900 truncate tracking-tight pr-5">
                    {draftItem.name || 'Untitled Post'}
                  </h3>
                  <p className="text-[10px] text-zinc-450 truncate font-mono pt-0.5">
                    @{draftItem.username || 'unknown'}
                  </p>
                  
                  <div className="flex items-center gap-1.5 pt-1 text-[9.5px] text-zinc-400 font-sans">
                    <Calendar className="w-3 h-3" />
                    <span>
                      {draftItem.createdAt 
                        ? (() => {
                            const d = new Date(draftItem.createdAt);
                            return isNaN(d.getTime()) ? 'Recent' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                          })() 
                        : 'Recent'}
                    </span>
                  </div>
                </div>

                {/* Delete button (hidden by default, shows on hover or active selection) */}
                <button
                  id={`btn-delete-draft-${draftItem.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteDraft(draftItem.id);
                  }}
                  className="absolute right-2 top-2 p-1 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition opacity-0 group-hover:opacity-100 focus:opacity-100 pointer-events-auto shrink-0"
                  title="Remove template draft"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Branding block */}
      <div className="p-4 bg-zinc-50 border-t border-zinc-100 text-center select-none shrink-0">
        <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-zinc-700">
          <Sparkles className="w-3.5 h-3.5 text-zinc-950" />
          <span>Prev.u Suite</span>
        </div>
        <p className="text-[9px] text-zinc-400 mt-1 font-mono uppercase tracking-wider">
          Feed & Story Planner Tools
        </p>
      </div>

    </div>
  );
}
