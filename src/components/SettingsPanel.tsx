import React, { useRef, useState } from 'react';
import { 
  Camera, 
  Plus, 
  Trash2, 
  Activity, 
  Check, 
  ArrowUp, 
  ArrowDown, 
  MapPin, 
  User, 
  Image as ImageIcon,
  Heart, 
  MessageSquare, 
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { PostDraft, CommentItem, isVideoUrl } from '../types';
import { PRESET_AVATARS, PRESET_IMAGES } from '../presets';

interface SettingsPanelProps {
  draft: PostDraft;
  onChange: (updates: Partial<PostDraft>) => void;
  onSaveDraft: () => void;
  onReset: () => void;
}

export default function SettingsPanel({
  draft,
  onChange,
  onSaveDraft,
  onReset
}: SettingsPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  
  const [newCommentText, setNewCommentText] = useState('');
  const [newCommentUser, setNewCommentUser] = useState('');
  const [isDragOverMedia, setIsDragOverMedia] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'media' | 'caption' | 'comments'>('profile');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Load file as base64 helper
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, target: 'avatar' | 'media') => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (target === 'avatar') {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onChange({ avatarUrl: reader.result });
        }
      };
      reader.readAsDataURL(files[0]);
    } else {
      (Array.from(files) as File[]).forEach((file: File) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            onChange({ images: [...draft.images, reader.result] });
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  // Drag and drop events for Media
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOverMedia(true);
  };

  const handleDragLeave = () => {
    setIsDragOverMedia(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOverMedia(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      (Array.from(files) as File[]).forEach((file: File) => {
        if (file.type && (file.type.startsWith('image/') || file.type.startsWith('video/'))) {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              onChange({ images: [...draft.images, reader.result] });
            }
          };
          reader.readAsDataURL(file);
        }
      });
    }
  };

  // Image actions
  const removeImage = (index: number) => {
    const newImages = [...draft.images];
    newImages.splice(index, 1);
    onChange({ images: newImages });
  };

  const moveImage = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === draft.images.length - 1) return;

    const newImages = [...draft.images];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const temp = newImages[index];
    newImages[index] = newImages[targetIndex];
    newImages[targetIndex] = temp;
    onChange({ images: newImages });
  };

  // Add mock comment
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const username = newCommentUser.trim().toLowerCase().replace(/[^a-z0-9_.]/g, '') || 'insta_lover';
    const newComment: CommentItem = {
      id: Math.random().toString(36).substring(2, 9),
      username,
      avatarUrl: PRESET_AVATARS[Math.floor(Math.random() * PRESET_AVATARS.length)].url,
      text: newCommentText.trim(),
      likesCount: 0,
      timeElapsed: '1m',
      isLikedByMe: false
    };

    onChange({ comments: [...draft.comments, newComment] });
    setNewCommentText('');
    setNewCommentUser('');
  };

  const removeComment = (id: string) => {
    onChange({ comments: draft.comments.filter(c => c.id !== id) });
  };

  // Simple clean string for handle sanitizing
  const handleUsernameChange = (val: string) => {
    const clean = val.toLowerCase().replace(/[^a-z0-9_.]/g, '');
    onChange({ username: clean });
  };

  return (
    <div id="settings-panel-container" className="flex flex-col h-full bg-white border-r border-zinc-100 divide-y divide-zinc-100 overflow-hidden">
      
      {/* Settings Top Header Actions */}
      <div className="p-5 flex items-center justify-between bg-zinc-50/50">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-zinc-900 font-sans">Configuration Editor</h2>
          <p className="text-xs text-zinc-500 font-mono">Build & Preview</p>
        </div>
        <div className="flex gap-2 items-center">
          {showResetConfirm ? (
            <div className="flex gap-1.5 items-center bg-zinc-100 p-1 rounded-lg border border-zinc-200">
              <span className="text-[10px] font-bold px-1 text-zinc-700">Are you sure?</span>
              <button
                id="btn-confirm-reset"
                onClick={() => {
                  onReset();
                  setShowResetConfirm(false);
                }}
                className="px-2 py-1 text-[10px] font-bold text-white bg-red-600 hover:bg-red-700 rounded transition-colors"
              >
                Reset
              </button>
              <button
                id="btn-cancel-reset"
                onClick={() => setShowResetConfirm(false)}
                className="px-2 py-1 text-[10px] font-bold text-zinc-600 bg-white border border-zinc-250 hover:bg-zinc-50 rounded transition-colors"
              >
                No
              </button>
            </div>
          ) : (
            <button
              id="btn-reset-preview"
              onClick={() => setShowResetConfirm(true)}
              className="px-3 py-1.5 text-xs font-semibold text-zinc-600 bg-zinc-100 hover:bg-zinc-200 transition-colors rounded-lg font-sans border border-zinc-200"
            >
              Reset
            </button>
          )}
          <button
            id="btn-save-draft"
            onClick={onSaveDraft}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-855 transition-all rounded-lg shadow-sm font-sans"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Save Draft
          </button>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex bg-white px-2 pt-2 border-b border-zinc-100 overflow-x-auto shrink-0 no-scrollbar">
        {[
          { id: 'profile', label: 'Identity', icon: User },
          { id: 'media', label: 'Media Feed', icon: ImageIcon },
          { id: 'caption', label: 'Caption', icon: MessageSquare },
          { id: 'comments', label: 'Comments', icon: Heart }
        ].map((tab) => {
          const IconComp = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              id={`tab-btn-${tab.id}`}
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border-b-2 transition-all whitespace-nowrap outline-none ${
                isActive 
                  ? 'border-zinc-950 text-zinc-950 font-semibold' 
                  : 'border-transparent text-zinc-400 hover:text-zinc-650 hover:border-zinc-200'
              }`}
            >
              <IconComp className={`w-3.5 h-3.5 ${isActive ? 'text-zinc-950' : 'text-zinc-400'}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Settings Tabs ContentScroll Area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        
        {/* TAB 1: PROFILE IDENTITY */}
        {activeTab === 'profile' && (
          <div className="space-y-5 animate-fade-in">
            {/* Template Title */}
            <div>
              <label htmlFor="draft-title" className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono mb-2">
                Draft Template Name
              </label>
              <input
                id="draft-title"
                type="text"
                placeholder="E.g., Autumn Outdoors Vibe"
                value={draft.name}
                onChange={(e) => onChange({ name: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 transition-colors"
              />
            </div>

            {/* Profile Avatar Selection & Upload */}
            <div>
              <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono mb-3">
                Avatar Image
              </label>
              
              <div className="flex items-center gap-4 mb-4">
                <div className="relative group w-14 h-14 rounded-full overflow-hidden bg-zinc-100 border border-zinc-200 select-none shrink-0">
                  <img
                    id="profile-avatar-preview"
                    src={draft.avatarUrl}
                    alt="avatar preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    id="btn-trigger-avatar"
                    onClick={() => avatarInputRef.current?.click()}
                    className="absolute inset-0 bg-black/45 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Camera className="w-4 h-4 text-white" />
                  </button>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'avatar')}
                    className="hidden"
                  />
                </div>

                <div className="space-y-2 flex-grow">
                  <span className="text-[11px] text-zinc-500 block">Select a Preset Avatar:</span>
                  <div className="flex gap-2 overflow-x-auto py-1">
                    {PRESET_AVATARS.map((item, idx) => (
                      <button
                        id={`btn-preset-avatar-${idx}`}
                        key={idx}
                        onClick={() => onChange({ avatarUrl: item.url })}
                        className={`w-8 h-8 rounded-full overflow-hidden border transition-all ${
                          draft.avatarUrl === item.url ? 'border-zinc-900 ring-2 ring-zinc-150 scale-105' : 'border-zinc-200 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Identity Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="input-username" className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono mb-2">
                  Username
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-zinc-405 text-sm">@</span>
                  <input
                    id="input-username"
                    type="text"
                    value={draft.username}
                    onChange={(e) => handleUsernameChange(e.target.value)}
                    placeholder="creator"
                    className="w-full pl-7 pr-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="input-location" className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono mb-2">
                  Location
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 text-zinc-400 w-4 h-4" />
                  <input
                    id="input-location"
                    type="text"
                    value={draft.location}
                    onChange={(e) => onChange({ location: e.target.value })}
                    placeholder="San Francisco, CA"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Status indicators */}
            <div className="space-y-3 pt-2">
              <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono">
                Badges & Partnership
              </label>

              <div className="flex items-center justify-between p-3.5 bg-zinc-50 border border-zinc-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <span className="bg-sky-500 rounded-full p-1 text-white block">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                  <div>
                    <span className="text-sm font-semibold text-zinc-800 block">Verified Account Badge</span>
                    <span className="text-[11px] text-zinc-500 block">Adds blue aesthetic tick</span>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    id="toggle-verified"
                    type="checkbox"
                    checked={draft.isVerified}
                    onChange={(e) => onChange({ isVerified: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-zinc-900"></div>
                </label>
              </div>

              <div className="flex flex-col p-3.5 bg-zinc-50 border border-zinc-200 rounded-lg gap-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm font-semibold text-zinc-800 block">Paid Partnership Label</span>
                    <span className="text-[11px] text-zinc-500 block">Simulates sponsored tier posts</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      id="toggle-sponsored"
                      type="checkbox"
                      checked={draft.isSponsored}
                      onChange={(e) => onChange({ isSponsored: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-zinc-900"></div>
                  </label>
                </div>
                {draft.isSponsored && (
                  <div className="animate-fade-in">
                    <label htmlFor="input-sponsor" className="block text-[10px] uppercase font-bold text-zinc-500 tracking-wider mb-1.5 font-mono">
                      Partner Brand Name
                    </label>
                    <input
                      id="input-sponsor"
                      type="text"
                      value={draft.sponsorName}
                      onChange={(e) => onChange({ sponsorName: e.target.value })}
                      placeholder="BrandPartner"
                      className="w-full px-3 py-1.5 text-xs border border-zinc-200 rounded focus:outline-none focus:border-zinc-800 bg-white"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MEDIA FEED */}
        {activeTab === 'media' && (
          <div className="space-y-5 animate-fade-in">
            {/* Aspect Ratio Box */}
            <div>
              <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono mb-3">
                Canvas Post Ratio
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: '1:1', label: '1:1', desc: 'Square' },
                  { id: '4:5', label: '4:5', desc: 'Portrait' },
                  { id: '16:9', label: '16:9', desc: 'Landscape' },
                  { id: '9:16', label: '9:16', desc: 'Story/Reel' }
                ].map((ratio) => (
                  <button
                    id={`ratio-btn-${ratio.id.replace(':', '-')}`}
                    key={ratio.id}
                    onClick={() => onChange({ aspectRatio: ratio.id as any })}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-lg border transition-all text-center ${
                      draft.aspectRatio === ratio.id 
                        ? 'border-zinc-900 bg-zinc-50 ring-2 ring-zinc-100 font-semibold' 
                        : 'border-zinc-200 hover:bg-zinc-50 text-zinc-500'
                    }`}
                  >
                    <span className="text-sm tracking-tight block">{ratio.label}</span>
                    <span className="text-[9px] text-zinc-400 font-mono tracking-wider">{ratio.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Media Image Files Queue */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono">
                  Carousel Media Items ({draft.images.length})
                </label>
                <span className="text-[10px] text-purple-600 font-medium bg-purple-50 px-1.5 py-0.5 rounded">Multiple creates Swipe</span>
              </div>

              {/* Drag and Drop Zone */}
              <div
                id="media-dropzone"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                  isDragOverMedia 
                    ? 'border-zinc-900 bg-zinc-50/50 scale-[0.99]' 
                    : 'border-zinc-200 hover:border-zinc-400 hover:bg-zinc-50/30'
                }`}
              >
                <div className="flex flex-col items-center gap-1.5 text-zinc-500">
                  <ImageIcon className="w-6 h-6 stroke-[1.5]" />
                  <span className="text-xs font-semibold text-zinc-800">Drag & drop files here</span>
                  <span className="text-[10px]">Or click to browse on device (Images/Videos)</span>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={(e) => handleFileChange(e, 'media')}
                  className="hidden"
                />
              </div>

              {/* Preset Image Loader */}
              <div className="mt-4 pt-3.5 border-t border-zinc-100">
                <span className="text-[11px] text-zinc-500 block mb-2 font-mono">Quick Preset Canvas:</span>
                <div className="grid grid-cols-6 gap-1.5">
                  {PRESET_IMAGES.map((img) => (
                    <button
                      id={`btn-preset-media-${img.id}`}
                      key={img.id}
                      onClick={() => onChange({ images: [...draft.images, img.url] })}
                      className="relative h-11 rounded overflow-hidden group border border-zinc-150 hover:scale-105 transition-all"
                      title={`${img.category} - ${img.title}`}
                    >
                      <img src={img.url} alt={img.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <Plus className="w-3.5 h-3.5 text-white" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Uploaded List View */}
              {draft.images.length > 0 && (
                <div className="mt-5 space-y-2">
                  <span className="text-[11px] text-zinc-400 uppercase font-mono tracking-wider block">Arrange Feed Order</span>
                  
                  <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                    {draft.images.map((img, idx) => (
                      <div 
                        id={`media-item-row-${idx}`}
                        key={idx} 
                        className="flex items-center gap-2.5 p-2 bg-zinc-50 border border-zinc-200 rounded-lg group"
                      >
                        <span className="text-[10px] font-bold text-zinc-400 font-mono w-4 text-center">{idx + 1}</span>
                        <div className="w-10 h-10 rounded overflow-hidden border border-zinc-200 bg-white shrink-0 flex items-center justify-center relative">
                          {isVideoUrl(img) ? (
                            <video src={img} className="w-full h-full object-cover" />
                          ) : (
                            <img src={img} alt="" className="w-full h-full object-cover" />
                          )}
                          {isVideoUrl(img) && (
                            <span className="absolute inset-0 bg-black/20 flex items-center justify-center text-[10px] text-white">▶</span>
                          )}
                        </div>
                        <span className="text-[11px] text-zinc-500 truncate flex-grow">
                          {isVideoUrl(img) ? 'Video Asset' : 'Image Asset'} {idx + 1}
                        </span>
                        
                        <div className="flex gap-1">
                          <button
                            id={`btn-move-media-${idx}-up`}
                            disabled={idx === 0}
                            onClick={() => moveImage(idx, 'up')}
                            className="p-1 rounded text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200 disabled:opacity-30 disabled:pointer-events-none transition-all"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            id={`btn-move-media-${idx}-down`}
                            disabled={idx === draft.images.length - 1}
                            onClick={() => moveImage(idx, 'down')}
                            className="p-1 rounded text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200 disabled:opacity-30 disabled:pointer-events-none transition-all"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            id={`btn-delete-media-${idx}`}
                            onClick={() => removeImage(idx)}
                            className="p-1 rounded text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-all opacity-80 group-hover:opacity-100"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: CAPTION & ENGAGEMENT */}
        {activeTab === 'caption' && (
          <div className="space-y-5 animate-fade-in">
            {/* Likes count */}
            <div>
              <label htmlFor="input-likes-count" className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono mb-2">
                Simulated Likes Count
              </label>
              <div className="flex gap-4 items-center">
                <input
                  id="range-likes-slider"
                  type="range"
                  min="0"
                  max="50000"
                  step="50"
                  value={draft.likesCount}
                  onChange={(e) => onChange({ likesCount: parseInt(e.target.value) || 0 })}
                  className="w-full h-1.5 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-zinc-900"
                />
                <input
                  id="input-likes-count"
                  type="number"
                  value={draft.likesCount}
                  onChange={(e) => onChange({ likesCount: parseInt(e.target.value) || 0 })}
                  className="w-24 px-2 py-1 text-xs text-right border border-zinc-200 rounded focus:outline-none focus:border-zinc-900 font-mono"
                />
              </div>
            </div>

            {/* Post Caption */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="textarea-caption" className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono">
                  Primary Caption
                </label>
                <span className="text-[11px] text-zinc-400 font-mono font-semibold">
                  {draft.caption.length}/2200 Chars
                </span>
              </div>
              
              <textarea
                id="textarea-caption"
                rows={5}
                value={draft.caption}
                onChange={(e) => onChange({ caption: e.target.value })}
                placeholder="Write caption here, break lines as requested... #tags #aesthetic"
                className="w-full p-3.5 text-sm border border-zinc-250 rounded-lg focus:outline-none focus:border-zinc-900 font-sans"
              />

              {/* Character Limit indicator bar */}
              <div className="w-full h-1 bg-zinc-100 rounded-full mt-2 overflow-hidden">
                <div 
                  className={`h-full transition-all ${draft.caption.length > 2200 ? 'bg-red-500' : 'bg-zinc-800'}`} 
                  style={{ width: `${Math.min((draft.caption.length / 2200) * 100, 100)}%` }} 
                />
              </div>

              {/* Quick Hashtags list */}
              <div className="mt-4">
                <span className="text-[11px] text-zinc-500 block mb-2 font-mono">Suggested Creative Tags:</span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    '#minimalism',
                    '#creativejourney',
                    '#designdetails',
                    '#workspaceinspo',
                    '#curated_style',
                    '#visualdiary',
                    '#flatlay',
                    '#aestheticlife'
                  ].map((tag, idx) => (
                    <button
                      id={`btn-suggested-tag-${idx}`}
                      key={idx}
                      onClick={() => {
                        const spacer = draft.caption === '' || draft.caption.endsWith(' ') ? '' : ' ';
                        onChange({ caption: draft.caption + spacer + tag });
                      }}
                      className="px-2.5 py-1 text-xs bg-zinc-50 border border-zinc-200 text-zinc-600 rounded-md hover:bg-zinc-100 hover:text-zinc-850 hover:border-zinc-300 transition-colors"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: MOCK COMMENTS */}
        {activeTab === 'comments' && (
          <div className="space-y-5 animate-fade-in">
            {/* Create mock comment */}
            <div>
              <span className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono mb-3">
                Append Mock Comments ({draft.comments.length})
              </span>
              
              <form onSubmit={handleAddComment} className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-lg space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div className="relative col-span-2">
                    <span className="absolute left-2.5 top-2 text-zinc-400 text-xs">@</span>
                    <input
                      id="input-new-comment-user"
                      type="text"
                      placeholder="username"
                      value={newCommentUser}
                      onChange={(e) => setNewCommentUser(e.target.value)}
                      className="w-full pl-6 pr-2 py-1 text-xs border border-zinc-200 rounded focus:outline-none focus:border-zinc-900 bg-white"
                    />
                  </div>
                </div>
                <div>
                  <textarea
                    id="textarea-new-comment-text"
                    rows={2}
                    placeholder="Nice choice of lenses! 📸"
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    className="w-full p-2 text-xs border border-zinc-200 rounded focus:outline-none focus:border-zinc-900 bg-white resize-none"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    id="btn-submit-comment"
                    type="submit"
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 rounded transition"
                  >
                    <Plus className="w-3 h-3" />
                    Add Mock Comment
                  </button>
                </div>
              </form>
            </div>

            {/* List current comments */}
            <div className="space-y-2">
              <span className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono">
                Existing Comments
              </span>
              
              {draft.comments.length === 0 ? (
                <div className="p-4 border border-dashed border-zinc-200 rounded-lg text-center text-xs text-zinc-400">
                  No comments created. Add some above to populate. Let users inspect detailed replies.
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {draft.comments.map((comment) => (
                    <div
                      id={`comment-row-item-${comment.id}`}
                      key={comment.id}
                      className="flex items-start justify-between gap-2 p-2.5 bg-zinc-50 border border-zinc-150 rounded"
                    >
                      <div className="flex gap-2 min-w-0">
                        <img src={comment.avatarUrl} alt="" className="w-6 h-6 rounded-full object-cover shrink-0" />
                        <div className="min-w-0 leading-tight">
                          <span className="text-xs font-bold text-zinc-900 truncate block">@{comment.username}</span>
                          <span className="text-xs text-zinc-600 break-words block">{comment.text}</span>
                        </div>
                      </div>
                      <button
                        id={`btn-remove-comment-${comment.id}`}
                        onClick={() => removeComment(comment.id)}
                        className="p-1 rounded text-zinc-400 hover:text-red-500 hover:bg-zinc-100 transition shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
