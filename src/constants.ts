export const ASSETS = {
  heroSuite: '/src/assets/images/hero_editing_suite_1797512470882.jpg',
  storyDesk: '/src/assets/images/story_grading_desk_1797512470726.jpg',
  workCommercial: '/src/assets/images/work_commercial_cut_1797512471391.jpg',
  workMusic: '/src/assets/images/work_music_rhythm_1797512471484.jpg',
  workDocumentary: '/src/assets/images/work_documentary_story_1797512473070.jpg',
  workTitle: '/src/assets/images/work_title_grade_1797512473111.jpg',
} as const;

export interface ServiceItem {
  title: string;
  caption: string;
  image: string;
  alt: string;
}

export const SERVICES: ServiceItem[] = [
  {
    title: 'Commercials',
    caption: 'High-impact pacing for global campaigns.',
    image: ASSETS.workCommercial,
    alt: 'Luxury automotive commercial film still at twilight',
  },
  {
    title: 'Music videos',
    caption: 'Kinetic cuts locked to every beat.',
    image: ASSETS.workMusic,
    alt: 'Musician performing in warm tungsten studio light',
  },
  {
    title: 'Documentary',
    caption: 'Patient structure, human truth first.',
    image: ASSETS.workDocumentary,
    alt: 'Watchmaker working at a wooden bench under brass lamp light',
  },
  {
    title: 'Title & grade',
    caption: 'Cohesive color and tactile typography.',
    image: ASSETS.workTitle,
    alt: 'Architectural limestone colonnade film title still',
  },
];

export interface WorkReelItem {
  id: string;
  reelLabel: string;
  title: string;
  category: string;
  durationLabel: string;
  durationFrames: number;
  offset: number;
  /** Paste a .gif URL here to override the animated film preview */
  gifUrl: string;
  /** Paste the Google Drive link here when ready */
  driveUrl: string;
  frames: string[];
}

export const WORK_REELS: WorkReelItem[] = [
  {
    id: 'reel-01',
    reelLabel: 'REEL 01',
    title: 'Apex Night Run',
    category: 'Commercial',
    durationLabel: '01:15:00',
    durationFrames: 1800,
    offset: 0,
    gifUrl: '',
    driveUrl:
      'https://drive.google.com/file/d/1MWWr6dm0B9MfKmAQVPvVb4RPCuqhNfd7/view?usp=drive_link',
    frames: [ASSETS.workCommercial, ASSETS.heroSuite, ASSETS.workTitle],
  },
  {
    id: 'reel-02',
    reelLabel: 'REEL 02',
    title: 'Velvet Session 04',
    category: 'Music Video',
    durationLabel: '03:40:12',
    durationFrames: 5292,
    offset: 0.04,
    gifUrl: '',
    driveUrl:
      'https://drive.google.com/file/d/1NDhrpCSC3Qj0ZqCyChGFmx8UUGWXZMsT/view?usp=drive_link',
    frames: [ASSETS.workMusic, ASSETS.storyDesk, ASSETS.workCommercial],
  },
  {
    id: 'reel-03',
    reelLabel: 'REEL 03',
    title: 'Chrono Atelier',
    category: 'Documentary',
    durationLabel: '04:20:08',
    durationFrames: 6248,
    offset: 0.12,
    gifUrl: '',
    driveUrl:
      'https://drive.google.com/file/d/1rAlz2QnuMJkIFWK3GzH_mQEy8RPQjYhd/view?usp=drive_link',
    frames: [ASSETS.workDocumentary, ASSETS.workTitle, ASSETS.storyDesk],
  },
];

export const DRIVE_ARCHIVE_URL =
  'https://drive.google.com/drive/folders/10MMu0RUM_M019afkgfowQqicrK65Mqp7';

export const DECK_KEYS = [
  'I/O',
  '24P',
  '4K',
  'IN',
  'LOG',
  'LUT',
  '60',
  'OUT',
  'SFX',
  'MIX',
  'EXP',
  'CUT',
] as const;

export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}
