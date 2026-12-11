export const PRESET_AVATARS = [
  {
    name: 'Minimalist Portrait',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
  },
  {
    name: 'Tech Creator',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
  },
  {
    name: 'Aesthetic Floral',
    url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=200&auto=format&fit=crop',
  },
  {
    name: 'Creative Direct',
    url: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=200&auto=format&fit=crop',
  },
];

export const PRESET_IMAGES = [
  {
    id: 'pr-1',
    category: 'Architecture',
    title: 'Warm Archways',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 'pr-2',
    category: 'Nature',
    title: 'Misty Pines',
    url: 'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 'pr-3',
    category: 'Street/Cyber',
    title: 'Tokyo Rain',
    url: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 'pr-4',
    category: 'Lifestyle',
    title: 'Workspace Coffee',
    url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 'pr-5',
    category: 'Minimalism',
    title: 'Beige Sculptures',
    url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 'pr-6',
    category: 'Adventure',
    title: 'Desert Dunes',
    url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?q=80&w=1000&auto=format&fit=crop',
  },
];

export const DEFAULT_DRAFT = {
  id: 'default',
  name: 'Minimal Workspace Post',
  username: 'prev.u',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
  location: 'Studio, Creative district',
  isVerified: true,
  isSponsored: false,
  sponsorName: 'BrandPartner',
  images: [
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1000&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=1000&auto=format&fit=crop'
  ],
  aspectRatio: '4:5' as const,
  likesCount: 1248,
  caption: 'Crafting interfaces that breathe. ☕️\n\nAesthetic boundaries and typography details define modern curation. What is your go-to lens for framing daily life?\n\n#creative #designcommunity #minimalism #curated',
  tags: [
    { id: 't1', username: 'aesthetic_feed', x: 25, y: 35 },
    { id: 't2', username: 'minimal_mood', x: 70, y: 65 }
  ],
  comments: [
    {
      id: 'c1',
      username: 'design_curator',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
      text: 'This lighting details are outstanding! 📐',
      likesCount: 12,
      timeElapsed: '1h',
      isLikedByMe: false
    },
    {
      id: 'c2',
      username: 'studio_flora',
      avatarUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=200&auto=format&fit=crop',
      text: 'Beautiful depth of field.',
      likesCount: 3,
      timeElapsed: '45m',
      isLikedByMe: true
    }
  ],
  createdAt: new Date().toISOString(),
  viewMode: 'feed' as const,
  previewTheme: 'light' as const
};
