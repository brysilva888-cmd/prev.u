import React, { useState, useRef, useEffect } from 'react';
import { 
  Heart, 
  MessageCircle, 
  Send, 
  Bookmark, 
  MoreHorizontal, 
  Check, 
  ChevronLeft, 
  ChevronRight,
  Maximize2,
  ZoomIn,
  Grid,
  Phone,
  Sun,
  Moon,
  Trash2,
  Lock,
  Music,
  Download,
  AlertCircle,
  User,
  Volume2,
  VolumeX,
  Image as ImageIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PostDraft, PostTag, isVideoUrl } from '../types';
import * as htmlToImage from 'html-to-image';

interface PreviewSimulatorProps {
  draft: PostDraft;
  onChange: (updates: Partial<PostDraft>) => void;
}

export default function PreviewSimulator({
  draft,
  onChange
}: PreviewSimulatorProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isCaptionExpanded, setIsCaptionExpanded] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  
  // Floating Tag Creation State
  const [isTaggingActive, setIsTaggingActive] = useState(false);
  const [tagInputUsername, setTagInputUsername] = useState('');
  const [pendingTagPosition, setPendingTagPosition] = useState<{ x: number; y: number } | null>(null);
  
  // Capture Ref
  const captureRef = useRef<HTMLDivElement>(null);

  // Time stamp state
  const [currentTime, setCurrentTime] = useState('09:41');

  useEffect(() => {
    // Keep internal simulated dev clock matched in format
    const checkTime = () => {
      const d = new Date();
      let hours = d.getHours().toString().padStart(2, '0');
      let minutes = d.getMinutes().toString().padStart(2, '0');
      setCurrentTime(`${hours}:${minutes}`);
    };
    checkTime();
    const interval = setInterval(checkTime, 30000);
    return () => clearInterval(interval);
  }, []);

  // Update active image index if list shrinks
  useEffect(() => {
    if (activeImageIndex >= draft.images.length && draft.images.length > 0) {
      setActiveImageIndex(draft.images.length - 1);
    }
  }, [draft.images, activeImageIndex]);

  // Handle click on post image to place tag or view tags
  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isTaggingActive) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setPendingTagPosition({ x, y });
  };

  const handleSaveTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tagInputUsername.trim() || !pendingTagPosition) return;

    const cleanName = tagInputUsername.toLowerCase().trim().replace(/[^a-z0-9_.]/g, '');
    const newTag: PostTag = {
      id: Math.random().toString(36).substring(2, 9),
      username: cleanName,
      x: Math.round(pendingTagPosition.x),
      y: Math.round(pendingTagPosition.y)
    };

    onChange({ tags: [...draft.tags, newTag] });
    setTagInputUsername('');
    setPendingTagPosition(null);
    setIsTaggingActive(false);
  };

  const removeTag = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange({ tags: draft.tags.filter(t => t.id !== id) });
  };

  // Helper parser for Captions & Hashtags
  const formatCaption = (text: string) => {
    if (!text) return '';
    const parts = text.split(/(\s+)/);
    return parts.map((part, index) => {
      if (part.startsWith('#')) {
        return <span key={index} className="text-sky-600 hover:underline cursor-pointer font-medium">{part}</span>;
      }
      if (part.startsWith('@')) {
        return <span key={index} className="text-sky-700 hover:underline cursor-pointer font-semibold">{part}</span>;
      }
      return part;
    });
  };

  // HTML To Image capture feature
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  const handleExportPNG = async () => {
    if (!captureRef.current) return;
    setIsExporting(true);
    setExportError('');

    try {
      // Small delay to let images fully complete rendering
      await new Promise(r => setTimeout(r, 400));
      
      const dataUrl = await htmlToImage.toPng(captureRef.current, {
        quality: 1.0,
        pixelRatio: 2, // Retinal detail level
        cacheBust: true,
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left',
        }
      });

      const link = document.createElement('a');
      link.download = `instagram-post-${draft.username || 'preview'}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err: any) {
      console.error(err);
      setExportError('Export issue: Some remote images failed to render CORS headers. Try uploading local images.');
    } finally {
      setIsExporting(false);
    }
  };

  // Dynamic Aspect classes mapping
  const getAspectClass = () => {
    switch (draft.aspectRatio) {
      case '1:1': return 'aspect-square';
      case '4:5': return 'aspect-[4/5]';
      case '16:9': return 'aspect-[16/9]';
      case '9:16': return 'aspect-[9/16]';
      default: return 'aspect-square';
    }
  };

  return (
    <div id="preview-simulator-view" className="flex flex-col items-center justify-between h-full bg-zinc-50 p-6 overflow-y-auto">
      
      {/* Simulation Device Toolbar Navigation */}
      <div className="w-full max-w-sm mb-4 flex items-center justify-between gap-3 bg-white border border-zinc-200 shadow-sm rounded-xl p-2.5">
        
        {/* View Mode Choice (Feed / Stories / Explore) */}
        <div className="flex bg-zinc-100 p-1 rounded-lg gap-1 select-none grow">
          {[
            { id: 'feed', name: 'Post Feed' },
            { id: 'reel', name: 'Reel' },
            { id: 'story', name: 'Story Frame' },
            { id: 'explore', name: 'Explore Search' }
          ].map(view => (
            <button
              id={`view-tab-${view.id}`}
              key={view.id}
              onClick={() => {
                const updates: Partial<PostDraft> = { viewMode: view.id as any };
                if (view.id === 'story' || view.id === 'reel') {
                  updates.aspectRatio = '9:16';
                } else if (view.id === 'feed' && draft.aspectRatio === '9:16') {
                  updates.aspectRatio = '4:5';
                }
                onChange(updates);
              }}
              className={`flex-1 text-center py-1.5 text-[11px] font-semibold rounded-md transition-all ${
                draft.viewMode === view.id 
                  ? 'bg-white text-zinc-950 shadow-sm font-bold' 
                  : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              {view.name}
            </button>
          ))}
        </div>

        {/* Real-time Theme Simulator */}
        <div className="flex bg-zinc-100 p-1 rounded-lg gap-0.5 select-none shrink-0">
          <button
            id="theme-toggle-light"
            onClick={() => onChange({ previewTheme: 'light' })}
            className={`p-1 rounded-md transition ${draft.previewTheme === 'light' ? 'bg-white text-yellow-500 shadow-sm' : 'text-zinc-400 hover:text-zinc-700'}`}
            title="Switch mockup to Light Mode"
          >
            <Sun className="w-3.5 h-3.5" />
          </button>
          <button
            id="theme-toggle-dark"
            onClick={() => onChange({ previewTheme: 'dark' })}
            className={`p-1 rounded-md transition ${draft.previewTheme === 'dark' ? 'bg-white text-indigo-500 shadow-sm' : 'text-zinc-400 hover:text-zinc-700'}`}
            title="Switch mockup to Dark Mode"
          >
            <Moon className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

      {/* Simulator Device Frame */}
      <div className="relative flex-grow flex items-center justify-center p-2 select-none w-full">
        
        {/* Capture Wrapper - Exports ONLY the phone screen content */}
        <div 
          ref={captureRef}
          id="device-capture-wrapper"
          className={`relative shadow-[0_25px_60px_-15px_rgba(0,0,0,0.25)] rounded-[44px] border-[10px] border-zinc-900 bg-black overflow-hidden flex flex-col transition-all max-w-[360px] w-full ${
            draft.viewMode === 'story' || draft.viewMode === 'reel' ? 'aspect-[9/19]' : 'aspect-auto'
          }`}
        >
          
          {/* Hardware Camera Notch Sensor */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-[18px] bg-black rounded-full z-50 flex items-center justify-between px-3">
            <div className="w-1.5 h-1.5 rounded-full bg-zinc-900"></div>
            <div className="w-9 h-1 bg-zinc-900 rounded-full"></div>
            <div className="w-1 h-1 rounded-full bg-blue-950"></div>
          </div>

          {/* Software Status Bar */}
          <div className={`pt-3.5 px-6 flex justify-between text-xs font-semibold z-40 relative select-none shrink-0 ${
            draft.previewTheme === 'dark' || draft.viewMode === 'story' || draft.viewMode === 'reel' ? 'text-white' : 'text-zinc-900'
          } ${
            draft.previewTheme === 'light' && draft.viewMode !== 'story' && draft.viewMode !== 'reel' ? 'bg-white' : 'bg-transparent'
          }`}>
            <span className="font-sans pl-1 tracking-tight text-[11px]">{currentTime}</span>
            <div className="flex items-center gap-1 text-[10px]">
              {/* Cellular */}
              <svg className="w-3.5 h-3" fill="currentColor" viewBox="0 0 16 16">
                <rect x="1" y="8" width="1.5" height="3" rx="0.3"></rect>
                <rect x="4" y="6" width="1.5" height="5" rx="0.3"></rect>
                <rect x="7" y="4" width="1.5" height="7" rx="0.3"></rect>
                <rect x="10" y="2" width="1.5" height="9" rx="0.3"></rect>
                <rect x="13" y="0" width="1.5" height="11" rx="0.3" opacity="0.3"></rect>
              </svg>
              {/* Wifi */}
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 16 16">
                <path d="M15.384 6.115a.485.485 0 0 0-.047-.736A12.444 12.444 0 0 0 8 3 12.44 12.44 0 0 0 .663 5.379a.485.485 0 0 0-.048.736.518.518 0 0 0 .668.05A11.448 11.448 0 0 1 8 4c2.507 0 4.827.802 6.716 2.164.205.148.49.13.668-.049z"></path>
                <path d="M13.229 8.271a.482.482 0 0 0-.063-.745A9.455 9.455 0 0 0 8 6c-1.905 0-3.68.56-5.166 1.526a.48.48 0 0 0-.063.745.525.525 0 0 0 .652.065A8.46 8.46 0 0 1 8 7a8.46 8.46 0 0 1 4.577 1.336c.205.132.48.108.652-.065zm-2.183 2.183c.226-.226.185-.605-.1-.75A6.473 6.473 0 0 0 8 9c-1.187 0-2.302.318-3.264.873-.284.164-.326.544-.1.77l.012.012c.19.19.496.182.65-.018H8a5.448 5.448 0 0 1 2.302-1.071c.154.2 46.19.1.65.018z"></path>
                <path d="M9.06 12.56a1.5 1.5 0 1 1-2.12 0 1.5 1.5 0 0 1 2.12 0z"></path>
              </svg>
              {/* Battery */}
              <div className="w-5 h-2.5 border border-current rounded-[3px] p-[1px] flex items-center relative gap-[1px]">
                <div className="h-full bg-current rounded-[1px]" style={{ width: '85%' }}></div>
                <div className="w-0.5 h-1 bg-current absolute -right-1 top-0.5 rounded-r-[1px]"></div>
              </div>
            </div>
          </div>

          {/* MAIN CONTAINER PREVIEW SCREEN */}
          <div className={`flex-1 overflow-y-auto flex flex-col no-scrollbar ${
            draft.previewTheme === 'dark' ? 'bg-[#000000] text-white' : 'bg-[#FFFFFF] text-[#262626]'
          }`}>
            
            {/* VIEW MODE 1: FEED VIEW */}
            {draft.viewMode === 'feed' && (
              <div className="pb-16 flex flex-col">
                
                {/* Post Top Header Menu */}
                <div className={`sticky top-0 z-30 px-3 py-2.5 flex items-center justify-between border-b ${
                  draft.previewTheme === 'dark' ? 'border-[#262626]/40 bg-black' : 'border-[#efefef]/80 bg-white'
                }`}>
                  <div className="flex items-center gap-2 min-w-0">
                    {/* Ring wrapper (gradient if story ring mock is enabled, else clean) */}
                    <div className="p-[1.5px] rounded-full bg-linear-to-tr from-yellow-400 via-red-500 to-purple-600">
                      <div className="p-[1.5px] bg-white rounded-full dark:bg-black">
                        <img 
                          src={draft.avatarUrl} 
                          alt="avatar" 
                          className="w-8 h-8 rounded-full object-cover block border border-zinc-200/50" 
                        />
                      </div>
                    </div>
                    
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold truncate leading-none">
                          {draft.username || 'username'}
                        </span>
                        {draft.isVerified && (
                          <svg className="w-3.5 h-3.5 text-sky-500 fill-current ml-0.5 shrink-0" viewBox="0 0 24 24">
                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"></path>
                          </svg>
                        )}
                      </div>
                      
                      {/* Sponsor tag / location */}
                      {draft.isSponsored ? (
                        <span className={`text-[10px] block font-light leading-none pt-0.5 ${
                          draft.previewTheme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'
                        }`}>
                          Paid partnership with <b className="font-semibold">{draft.sponsorName || 'Partner'}</b>
                        </span>
                      ) : draft.location ? (
                        <span className={`text-[10px] block font-light truncate leading-none pt-0.5 ${
                          draft.previewTheme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'
                        }`}>
                          {draft.location}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <button className="p-1 hover:opacity-75">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>

                {/* Primary Media Post Canvas Frame */}
                <div 
                  id="media-canvas-viewport"
                  onClick={handleImageClick}
                  className={`relative w-full overflow-hidden shrink-0 select-none bg-zinc-100 ${getAspectClass()}`}
                >
                  {draft.images.length === 0 ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-zinc-400 gap-2 bg-zinc-200">
                      <ImageIcon className="w-10 h-10 stroke-[1.2] text-zinc-500" />
                      <div>
                        <span className="text-xs font-bold text-zinc-700 block">No Media Inserted</span>
                        <span className="text-[10px] block">Upload/Preset images in the Media tab</span>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Pictures Slides */}
                      {isVideoUrl(draft.images[activeImageIndex]) ? (
                        <video
                          key={`feed-video-${activeImageIndex}`}
                          src={draft.images[activeImageIndex]}
                          autoPlay
                          loop
                          muted={isVideoMuted}
                          playsInline
                          className="w-full h-full object-cover select-none pointer-events-none"
                        />
                      ) : (
                        <img
                          id="active-post-image"
                          src={draft.images[activeImageIndex]}
                          alt="Instagram Preview"
                          className="w-full h-full object-cover select-none pointer-events-none"
                        />
                      )}

                      {/* Video mute/unmute floating control */}
                      {isVideoUrl(draft.images[activeImageIndex]) && (
                        <button
                          id="btn-toggle-feed-video-mute"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsVideoMuted(!isVideoMuted);
                          }}
                          className="absolute bottom-3 right-3 p-1.5 rounded-full bg-black/60 text-white z-20 hover:scale-110 active:scale-95 transition-all pointer-events-auto cursor-pointer"
                        >
                          {isVideoMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        </button>
                      )}

                      {/* Floating Person Tag Markers */}
                      <AnimatePresence>
                        {draft.tags.map(tag => (
                          <motion.div
                            initial={{ scale: 0.85, opacity: 0 }}
                            animate={{ scale: 1, opacity: 0.92 }}
                            exit={{ scale: 0.85, opacity: 0 }}
                            key={tag.id}
                            className="absolute -translate-x-1/2 -translate-y-[24px]"
                            style={{ left: `${tag.x}%`, top: `${tag.y}%`, zIndex: 30 }}
                          >
                            <div className="relative bg-black/90 text-white rounded px-2.5 py-1 text-[9px] font-semibold flex items-center gap-1.5 shadow-md">
                              <span className="truncate max-w-[80px]">@{tag.username}</span>
                              <button 
                                id={`btn-delete-tag-bubble-${tag.id}`}
                                onClick={(e) => removeTag(tag.id, e)}
                                className="w-3.5 h-3.5 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center select-none"
                              >
                                &times;
                              </button>
                              
                              {/* Anchor arrow pointing to click point */}
                              <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[4px] border-t-black/90"></div>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>

                      {/* Tag Input Overlay Prompt */}
                      {pendingTagPosition && (
                        <div className="absolute inset-0 bg-black/45 flex items-center justify-center z-40 p-4">
                          <form onSubmit={handleSaveTag} className="bg-white text-zinc-900 rounded-xl p-3.5 shadow-xl max-w-[200px] w-full text-center">
                            <span className="text-[10px] font-bold text-zinc-400 block mb-2 uppercase font-mono tracking-wider">Tag Person Handle</span>
                            <div className="relative mb-2.5">
                              <span className="absolute left-2.5 top-1.5 text-zinc-400 text-xs">@</span>
                              <input
                                id="input-tag-user-overlay"
                                type="text"
                                autoFocus
                                required
                                value={tagInputUsername}
                                onChange={(e) => setTagInputUsername(e.target.value)}
                                placeholder="name"
                                className="w-full pl-6 pr-2 py-1 text-xs border border-zinc-200 rounded"
                              />
                            </div>
                            <div className="flex gap-1.5 justify-center">
                              <button
                                id="btn-cancel-tag"
                                type="button"
                                onClick={() => setPendingTagPosition(null)}
                                className="px-2.5 py-1 text-[10px] bg-zinc-100 rounded text-zinc-600 hover:bg-zinc-200 transition font-bold"
                              >
                                Cancel
                              </button>
                              <button
                                id="btn-save-tag-bubble"
                                type="submit"
                                className="px-3 py-1 text-[10px] bg-zinc-900 rounded text-white hover:bg-zinc-800 transition font-bold"
                              >
                                Save Tag
                              </button>
                            </div>
                          </form>
                        </div>
                      )}

                      {/* Carousel Arrow Chrevron selectors */}
                      {draft.images.length > 1 && (
                        <>
                          {activeImageIndex > 0 && (
                            <button
                              id="btn-carousel-left"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveImageIndex(prev => prev - 1);
                              }}
                              className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/45 hover:bg-black/60 text-white z-10 font-bold transition-all hover:scale-105"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                          )}
                          {activeImageIndex < draft.images.length - 1 && (
                            <button
                              id="btn-carousel-right"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveImageIndex(prev => prev + 1);
                              }}
                              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/45 hover:bg-black/60 text-white z-10 font-bold transition-all hover:scale-105"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          )}

                          {/* Top Right index indicator pill */}
                          <div className="absolute top-2.5 right-2.5 bg-black/70 text-white text-[9px] font-bold tracking-tight rounded-full px-2 py-0.5 z-10 font-mono">
                            {activeImageIndex + 1}/{draft.images.length}
                          </div>
                        </>
                      )}

                      {/* Tag placement prompt indicator */}
                      {isTaggingActive && (
                        <div className="absolute top-2.5 left-2.5 bg-purple-600/90 text-white text-[9.5px] font-semibold tracking-tight rounded-full px-2.5 py-0.5 z-10 flex items-center gap-1 animate-pulse">
                          <AlertCircle className="w-3 h-3" />
                          Click picture to place tag
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Lower Action Icons Tray */}
                <div className="px-3 py-2.5 flex justify-between items-center bg-transparent">
                  <div className="flex items-center gap-4">
                    <button 
                      id="btn-mock-heart"
                      onClick={() => setIsLiked(!isLiked)}
                      className="hover:opacity-75 transition"
                    >
                      <Heart className={`w-[22px] h-[22px] ${isLiked ? 'text-red-500 fill-red-500 scale-110' : ''}`} />
                    </button>
                    <button className="hover:opacity-75 transition">
                      <MessageCircle className="w-[22px] h-[22px]" />
                    </button>
                    <button className="hover:opacity-75 transition">
                      <Send className="w-[22px] h-[22px]" />
                    </button>
                  </div>

                  {/* Carousel Center Dots */}
                  {draft.images.length > 1 && (
                    <div className="flex gap-1.5 select-none mt-1">
                      {draft.images.map((_, i) => (
                        <span
                          key={i}
                          className={`w-[6px] h-[6px] rounded-full transition-all duration-200 ${
                            activeImageIndex === i 
                              ? (draft.previewTheme === 'dark' ? 'bg-sky-400 scale-110' : 'bg-sky-500 scale-110') 
                              : (draft.previewTheme === 'dark' ? 'bg-zinc-700' : 'bg-zinc-300')
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  <div className="flex gap-3.5 items-center">
                    {/* Tag mode helper button */}
                    <button 
                      id="btn-activate-tag-mode"
                      onClick={() => setIsTaggingActive(!isTaggingActive)}
                      className={`p-1.5 rounded-full transition ${isTaggingActive ? 'bg-purple-100 text-purple-700' : 'hover:opacity-75'}`}
                      title="Activate Custom Picture Tags"
                    >
                      <User className="w-[18px] h-[18px]" />
                    </button>

                    <button 
                      id="btn-mock-bookmark"
                      onClick={() => setIsBookmarked(!isBookmarked)}
                      className="hover:opacity-75 transition"
                    >
                      <Bookmark className={`w-[22px] h-[22px] ${isBookmarked ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Metadata & Description Captions Section */}
                <div className="px-3 text-xs space-y-1.5 bg-transparent">
                  
                  {/* Caption & Comments view */}
                  <div className="leading-snug">
                    <span className="font-bold mr-1.5 inline-block">
                      {draft.username || 'username'}
                    </span>
                    
                    <span className="inline">
                      {isCaptionExpanded || draft.caption.length <= 80 ? (
                        <span className="whitespace-pre-wrap">{formatCaption(draft.caption)}</span>
                      ) : (
                        <>
                          <span>{formatCaption(draft.caption.slice(0, 80))}...</span>
                          <button
                            id="btn-caption-readmore"
                            onClick={() => setIsCaptionExpanded(true)}
                            className={`ml-1 focus:outline-none font-semibold ${
                              draft.previewTheme === 'dark' ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-black'
                            }`}
                          >
                            more
                          </button>
                        </>
                      )}
                    </span>
                  </div>

                  {/* Mock Comments block */}
                  {draft.comments.length > 0 && (
                    <div className="pt-1.5 space-y-1 bg-transparent">
                      <span className={`text-[10.5px] font-semibold tracking-tight uppercase block pb-0.5 ${
                        draft.previewTheme === 'dark' ? 'text-zinc-500' : 'text-zinc-400'
                      }`}>
                        Simulated Comments ({draft.comments.length})
                      </span>

                      <div className="space-y-1">
                        {draft.comments.slice(0, 4).map(comment => (
                          <div key={comment.id} className="leading-tight flex justify-between items-start gap-2">
                            <div className="min-w-0">
                              <span className="font-bold mr-1.5">@{comment.username}</span>
                              <span className="text-zinc-650 dark:text-zinc-300 break-words">{comment.text}</span>
                            </div>
                            <Heart className="w-3 h-3 text-zinc-400 shrink-0 mt-0.5 cursor-pointer hover:text-red-500 transition-all" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>

                {/* Bottom interactive send bar emulator */}
                <div className={`mt-4 mx-3 px-3 py-2 border rounded-full flex items-center gap-2 ${
                  draft.previewTheme === 'dark' ? 'border-[#262626]/80 bg-[#121212]' : 'border-zinc-200 bg-zinc-50'
                }`}>
                  <img src={draft.avatarUrl} alt="" className="w-5 h-5 rounded-full object-cover shrink-0" />
                  <span className="text-[11px] text-zinc-400 flex-grow">Add a comment to this mockup...</span>
                  <div className="flex gap-1.5 text-zinc-400">
                    <span>❤️</span>
                    <span>🙌</span>
                    <span>👏</span>
                  </div>
                </div>

              </div>
            )}

            {/* VIEW MODE: REEL PREVIEW */}
            {draft.viewMode === 'reel' && (
              <div className="relative flex-1 flex flex-col justify-between bg-zinc-950 p-4 select-none overflow-hidden">
                
                {/* Background Full media backing */}
                <div className="absolute inset-0 select-none overflow-hidden h-full w-full">
                  {draft.images.length === 0 ? (
                    <div className="absolute inset-0 bg-zinc-900 flex flex-col items-center justify-center gap-2 text-zinc-500">
                      <ImageIcon className="w-10 h-10 opacity-70" />
                      <span className="text-xs">No media uploaded</span>
                    </div>
                  ) : isVideoUrl(draft.images[activeImageIndex]) ? (
                    <video
                      key={`reel-main-video-${activeImageIndex}`}
                      src={draft.images[activeImageIndex]}
                      autoPlay
                      loop
                      muted={isVideoMuted}
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img 
                      src={draft.images[activeImageIndex]} 
                      alt="" 
                      className="w-full h-full object-cover" 
                    />
                  )}
                  {/* Subtle dark gradient overlay from bottom to top and top to bottom */}
                  <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60"></div>
                </div>

                {/* Reels Top Navigation Header */}
                <div className="relative z-20 flex items-center justify-between text-white font-sans">
                  <div className="flex items-center gap-1.5 pt-1">
                    <span className="text-base font-bold tracking-tight">Reels</span>
                    <span className="text-white/80">
                      <svg className="w-4 h-4 mt-0.5 fill-current" viewBox="0 0 24 24">
                        <path d="M7 10l5 5 5-5z"/>
                      </svg>
                    </span>
                  </div>
                  <button className="p-1 hover:scale-105 active:scale-95 transition">
                    <svg className="w-5.5 h-5.5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </button>
                </div>

                {/* Video mute/unmute floating control */}
                {draft.images.length > 0 && isVideoUrl(draft.images[activeImageIndex]) && (
                  <button
                    id="btn-toggle-reel-video-mute"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsVideoMuted(!isVideoMuted);
                    }}
                    className="absolute top-16 right-4 p-1.5 rounded-full bg-black/50 text-white z-20 hover:scale-110 active:scale-95 transition-all pointer-events-auto cursor-pointer border border-white/10"
                  >
                    {isVideoMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                )}

                {/* Left side swipe controls overlay */}
                {draft.images.length > 1 && (
                  <div className="absolute inset-x-0 top-1/4 bottom-1/4 flex select-none z-10">
                    <div 
                      onClick={() => {
                        if (activeImageIndex > 0) setActiveImageIndex(activeImageIndex - 1);
                      }} 
                      className="w-1/4 h-full cursor-west-resize"
                      title="Previous media"
                    />
                    <div 
                      onClick={() => {
                        if (activeImageIndex < draft.images.length - 1) setActiveImageIndex(activeImageIndex + 1);
                      }} 
                      className="w-3/4 h-full cursor-east-resize"
                      title="Next media"
                    />
                  </div>
                )}

                {/* Dot slider indicators for multiple slides in Reels */}
                {draft.images.length > 1 && (
                  <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 flex gap-1 bg-black/20 px-2 py-1 rounded-full backdrop-blur-xs">
                    {draft.images.map((_, i) => (
                      <div 
                        key={i} 
                        className={`w-1.5 h-1.5 rounded-full transition-all ${
                          activeImageIndex === i ? 'bg-white scale-110' : 'bg-white/40'
                        }`} 
                      />
                    ))}
                  </div>
                )}

                {/* Reels Interactive Sidebar Buttons Right */}
                <div className="absolute bottom-6 right-3.5 flex flex-col items-center gap-4.5 z-20 text-white">
                  {/* Like Button */}
                  <button 
                    onClick={(e) => { e.stopPropagation(); setIsLiked(!isLiked); }} 
                    className="flex flex-col items-center gap-1 group active:scale-95 transition"
                  >
                    <div className="p-2.5 bg-black/35 hover:bg-black/55 rounded-full transition-colors border border-white/5">
                      <Heart className={`w-[22px] h-[22px] stroke-[2] ${isLiked ? 'text-red-500 fill-current' : 'text-white'}`} />
                    </div>
                    <span className="text-[10px] font-semibold text-white tracking-tight text-center shadow-xs select-none">
                      {isLiked ? draft.likesCount + 1 : draft.likesCount}
                    </span>
                  </button>

                  {/* Comment Button */}
                  <button className="flex flex-col items-center gap-1 active:scale-95 transition">
                    <div className="p-2.5 bg-black/35 hover:bg-black/55 rounded-full transition-colors border border-white/5">
                      <MessageCircle className="w-[22px] h-[22px] text-white stroke-[2]" />
                    </div>
                    <span className="text-[10px] font-semibold text-white tracking-tight text-center shadow-xs select-none">
                      {draft.comments.length}
                    </span>
                  </button>

                  {/* Share button mock */}
                  <button className="flex flex-col items-center gap-1 active:scale-95 transition">
                    <div className="p-2.5 bg-black/35 hover:bg-black/55 rounded-full transition-colors border border-white/5">
                      <Send className="w-[22px] h-[22px] text-white stroke-[2] -rotate-12" />
                    </div>
                    <span className="text-[10px] font-semibold text-white/90 select-none font-sans">Share</span>
                  </button>

                  {/* Bookmark Toggle */}
                  <button 
                    onClick={(e) => { e.stopPropagation(); setIsBookmarked(!isBookmarked); }}
                    className="flex flex-col items-center gap-1 active:scale-95 transition"
                  >
                    <div className="p-2.5 bg-black/35 hover:bg-black/55 rounded-full transition-colors border border-white/5">
                      <Bookmark className={`w-[22px] h-[22px] stroke-[2] ${isBookmarked ? 'text-yellow-500 fill-current' : 'text-white'}`} />
                    </div>
                    <span className="text-[10px] font-semibold text-white/90 select-none font-sans">Save</span>
                  </button>

                  {/* More Horiz Options */}
                  <button className="flex flex-col items-center active:scale-95 transition">
                    <div className="p-2.5 bg-black/35 hover:bg-black/55 rounded-full transition-colors border border-white/5">
                      <MoreHorizontal className="w-5 h-5 text-white stroke-[2]" />
                    </div>
                  </button>

                  {/* Audio Vinyl Indicator */}
                  <div className="w-[26px] h-[26px] rounded-sm border-2 border-white/80 overflow-hidden flex items-center justify-center animate-spin shrink-0 shadow-md" style={{ animationDuration: '4s' }}>
                    <img src={draft.avatarUrl} alt="" className="w-full h-full object-cover" />
                  </div>
                </div>

                {/* Bottom Left Reels Context Info */}
                <div className="relative z-20 flex flex-col gap-2.5 max-w-[72%] text-white text-left select-none mt-auto pr-2">
                  
                  {/* Profile Header & Follow button */}
                  <div className="flex items-center gap-2">
                    <img src={draft.avatarUrl} alt="" className="w-8 h-8 rounded-full border border-white/20 object-cover shrink-0" />
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-xs font-bold font-sans truncate pr-0.5">{draft.username}</span>
                      {draft.isVerified && (
                        <svg className="w-3.5 h-3.5 text-sky-400 fill-current shrink-0" viewBox="0 0 24 24">
                          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"></path>
                        </svg>
                      )}
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 border border-white/30 rounded bg-white/10 hover:bg-white/20 transition cursor-pointer select-none shrink-0 border-solid font-sans">
                      Follow
                    </span>
                  </div>

                  {/* Sponsored Paid Partnership flag if activated */}
                  {draft.isSponsored && (
                    <div className="text-[9px] font-sans text-white/95 bg-black/30 w-max px-2 py-0.5 rounded leading-none border border-white/10 border-solid">
                      Paid Partnership with {draft.sponsorName || 'partner'}
                    </div>
                  )}

                  {/* Caption representation */}
                  {draft.caption && (
                    <div className="text-xs leading-normal text-white/95 max-h-32 overflow-y-auto no-scrollbar pr-1">
                      <p className="whitespace-pre-line font-medium drop-shadow-sm font-sans">{draft.caption}</p>
                    </div>
                  )}

                  {/* Music/Audio track indicator line */}
                  <div className="flex items-center gap-1.5 text-[10.5px] bg-black/25 px-2.5 py-1 rounded-full w-max max-w-full text-white/90">
                    <Music className="w-3 h-3 animate-pulse shrink-0" />
                    <span className="truncate font-medium tracking-tight font-sans">Original audio · {draft.username}</span>
                  </div>

                </div>

              </div>
            )}

            {/* VIEW MODE 2: STORY FRAME PREVIEW */}
            {draft.viewMode === 'story' && (
              <div className="relative flex-1 flex flex-col justify-between bg-zinc-950 p-3 select-none">
                
                {/* Background Full media backing (blurred or dark) */}
                <div className="absolute inset-0 select-none overflow-hidden h-full w-full">
                  {isVideoUrl(draft.images[activeImageIndex]) ? (
                    <video
                      key={`bg-video-${activeImageIndex}`}
                      src={draft.images[activeImageIndex]}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover opacity-30 scale-105 blur-xs"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-cover bg-center h-full w-full" style={{ backgroundImage: `url(${draft.images[activeImageIndex] || ''})` }} />
                  )}
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-xs"></div>
                </div>

                {/* Story Top Progress timelines */}
                <div className="relative z-20 flex gap-1 pt-1 select-none">
                  {draft.images.map((_, i) => (
                    <div key={i} className="h-0.5 flex-1 bg-white/30 rounded-full overflow-hidden">
                      <div 
                        className={`h-full bg-white transition-all duration-300 ${
                          activeImageIndex === i ? 'w-full' : activeImageIndex > i ? 'w-full bg-white/90' : 'w-0'
                        }`}
                      />
                    </div>
                  ))}
                </div>

                {/* User Story Header Overlay */}
                <div className="relative z-20 flex items-center justify-between pt-2.5">
                  <div className="flex items-center gap-2">
                    <img src={draft.avatarUrl} alt="" className="w-8 h-8 rounded-full border border-white/40 object-cover" />
                    <div className="leading-tight text-white">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold font-sans">{draft.username}</span>
                        {draft.isVerified && (
                          <svg className="w-3.5 h-3.5 text-sky-400 fill-current" viewBox="0 0 24 24">
                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"></path>
                          </svg>
                        )}
                        <span className="text-[10px] text-white/70 font-mono ml-1.5">3h</span>
                      </div>
                      
                      {draft.isSponsored && (
                        <span className="text-[8.5px] block font-light text-white/80 leading-none">
                          Paid partnership
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-white">
                    <MoreHorizontal className="w-4 h-4" />
                  </div>
                </div>

                {/* Middle Story Visual Content Area */}
                <div className="relative flex-grow flex items-center justify-center my-4 overflow-hidden rounded-xl border border-white/10 shadow-lg select-none">
                  {draft.images.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 text-white/55">
                      <ImageIcon className="w-9 h-9 opacity-80" />
                      <span className="text-xs">No media uploaded</span>
                    </div>
                  ) : isVideoUrl(draft.images[activeImageIndex]) ? (
                    <video
                      key={`front-video-${activeImageIndex}`}
                      src={draft.images[activeImageIndex]}
                      autoPlay
                      loop
                      muted={isVideoMuted}
                      playsInline
                      className="w-full h-full object-cover select-none pointer-events-none"
                    />
                  ) : (
                    <img 
                      src={draft.images[activeImageIndex]} 
                      alt="" 
                      className="w-full h-full object-cover select-none pointer-events-none" 
                    />
                  )}

                  {/* Video mute/unmute floating control in Story view */}
                  {isVideoUrl(draft.images[activeImageIndex]) && (
                    <button
                      id="btn-toggle-story-video-mute"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsVideoMuted(!isVideoMuted);
                      }}
                      className="absolute bottom-3 right-3 p-1.5 rounded-full bg-black/60 text-white z-20 hover:scale-110 active:scale-95 transition-all pointer-events-auto cursor-pointer"
                    >
                      {isVideoMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    </button>
                  )}

                  {/* Direct Swipe Control triggers */}
                  {draft.images.length > 1 && (
                    <div className="absolute inset-0 flex select-none z-10">
                      <div 
                        onClick={() => {
                          if (activeImageIndex > 0) setActiveImageIndex(activeImageIndex - 1);
                        }} 
                        className="w-1/3 h-full cursor-west-resize"
                      />
                      <div 
                        onClick={() => {
                          if (activeImageIndex < draft.images.length - 1) setActiveImageIndex(activeImageIndex + 1);
                        }} 
                        className="w-2/3 h-full cursor-east-resize"
                      />
                    </div>
                  )}
                </div>

                {/* Bottom message overlay input tray */}
                <div className="relative z-20 flex items-center gap-3.5 pt-1 text-white select-none">
                  <div className="flex-grow flex items-center border border-white/35 bg-black/35 rounded-full px-4 py-2">
                    <span className="text-xs text-white/70">Send message...</span>
                  </div>
                  <button className="hover:scale-105 transition">
                    <Heart className="w-5.5 h-5.5 text-white stroke-[2]" />
                  </button>
                  <button className="hover:scale-105 transition">
                    <Send className="w-5.5 h-5.5 text-white stroke-[2]" />
                  </button>
                </div>

              </div>
            )}

            {/* VIEW MODE 3: EXPLORE SEARCH GRID VIEW */}
            {draft.viewMode === 'explore' && (
              <div className="flex-grow flex flex-col">
                
                {/* Search Header Bar Emulator */}
                <div className={`px-3 py-3 border-b flex items-center gap-2 shrink-0 ${
                  draft.previewTheme === 'dark' ? 'border-zinc-850 bg-black' : 'border-zinc-150 bg-white'
                }`}>
                  <div className={`flex-grow flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs leading-none ${
                    draft.previewTheme === 'dark' ? 'bg-zinc-900 text-zinc-500' : 'bg-zinc-100 text-zinc-500'
                  }`}>
                    <span>🔍</span>
                    <span>Search</span>
                  </div>
                </div>

                {/* Profile Grid 3x3 Mock Representation */}
                <div className="p-1 grid grid-cols-3 gap-0.5 overflow-y-auto flex-1 bg-transparent">
                  {/* Mock Post 1 (preset) */}
                  <div className="aspect-square relative overflow-hidden bg-zinc-200">
                    <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=300&auto=format&fit=crop" className="w-full h-full object-cover" />
                  </div>
                  {/* Our Draft Post positioned prominent as Column 2 */}
                  <div className="aspect-square relative overflow-hidden bg-zinc-850 border-2 border-sky-500 shadow-md">
                    {draft.images.length > 0 ? (
                      isVideoUrl(draft.images[0]) ? (
                        <video src={draft.images[0]} className="w-full h-full object-cover" muted playsInline />
                      ) : (
                        <img src={draft.images[0]} alt="" className="w-full h-full object-cover" />
                      )
                    ) : (
                      <div className="w-full h-full bg-linear-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-[10px] text-white font-bold uppercase">Mock</div>
                    )}
                    {/* Glowing highlight tag for users */}
                    <div className="absolute top-1 right-1 bg-sky-500 text-white text-[8px] font-bold px-1 rounded shadow">YOURS</div>
                    {draft.images.length > 1 && (
                      <div className="absolute bottom-1 right-1 text-white text-[8px]">▢</div>
                    )}
                  </div>
                  {/* Mock Post 3 */}
                  <div className="aspect-square relative overflow-hidden bg-zinc-200">
                    <img src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=300&auto=format&fit=crop" className="w-full h-full object-cover" />
                  </div>
                  {/* Mock Post 4 */}
                  <div className="aspect-square relative overflow-hidden bg-zinc-200">
                    <img src="https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=300&auto=format&fit=crop" className="w-full h-full object-cover" />
                  </div>
                  {/* Mock Post 5 */}
                  <div className="aspect-square relative overflow-hidden bg-zinc-200">
                    <img src="https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?q=80&w=300&auto=format&fit=crop" className="w-full h-full object-cover" />
                  </div>
                  {/* Mock Post 6 */}
                  <div className="aspect-square relative overflow-hidden bg-zinc-200">
                    <img src="https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?q=80&w=300&auto=format&fit=crop" className="w-full h-full object-cover" />
                  </div>
                </div>

                {/* Explore Grid disclaimer */}
                <div className={`p-4 text-center text-[10.5px] font-mono border-t ${
                  draft.previewTheme === 'dark' ? 'text-zinc-500 border-zinc-850' : 'text-zinc-400 border-zinc-150'
                }`}>
                  Grid view shows thumbnail sizing and composition comparison.
                </div>

              </div>
            )}

          </div>

          {/* Software Device Home bar indicator */}
          <div className={`py-2.5 flex items-center justify-center select-none shrink-0 ${
            draft.previewTheme === 'dark' || draft.viewMode === 'story' || draft.viewMode === 'reel' ? 'bg-[#000000]' : 'bg-[#FFFFFF]'
          }`}>
            <div className={`w-32 h-1 rounded-full ${
              draft.previewTheme === 'dark' || draft.viewMode === 'story' || draft.viewMode === 'reel' ? 'bg-white/50' : 'bg-black/30'
            }`}></div>
          </div>

        </div>

      </div>

      {/* Simulator Bottom Frame Action Buttons (Download Preview, Clear Tags) */}
      <div className="w-full max-w-sm mt-4 space-y-3">
        {exportError && (
          <div className="p-3 bg-red-55 border border-red-200 rounded-lg flex items-start gap-2 text-xs text-red-600 animate-fade-in font-sans">
            <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>{exportError}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3.5">
          <button
            id="btn-remove-all-tags"
            onClick={() => onChange({ tags: [] })}
            disabled={draft.tags.length === 0}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-zinc-650 bg-white border border-zinc-200 hover:bg-zinc-50 rounded-xl transition shadow-xs disabled:opacity-40 disabled:pointer-events-none font-sans"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Tags ({draft.tags.length})
          </button>

          <button
            id="btn-trigger-capture-download"
            onClick={handleExportPNG}
            disabled={draft.images.length === 0 || isExporting}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-zinc-950 hover:bg-zinc-800 rounded-xl transition shadow-md disabled:bg-zinc-300 disabled:pointer-events-none font-sans"
          >
            {isExporting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
                Exporting...
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                Download PNG
              </>
            )}
          </button>
        </div>

        <div className="text-center">
          <p className="text-[10px] text-zinc-400 font-mono tracking-wide leading-relaxed">
            ✨ Pro-tip: Toggle <b>Identity</b> verified status, or click tag mode (👤 icon) directly in the simulator to visual map items.
          </p>
        </div>
      </div>

    </div>
  );
}
