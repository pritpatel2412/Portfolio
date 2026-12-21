/* =====================================================================
   PRIT'S TOP 10 CODING SOUNDTRACK — LIVE SPOTIFY REGISTRY
   To swap any track, replace spotifyId (the 22-character code after
   /track/ in a Spotify share link) plus title / artist / coverUrl.
   When spotifyId is empty, the deck falls back to the built-in lo-fi
   Rhodes loop so the turntable always works offline.
   ===================================================================== */

export interface SoundtrackTrack {
  id: number;
  title: string;
  artist: string;
  vibe: string;
  bpm: number;
  color: string;
  /** Spotify track ID (22 chars) used for the "open full song on Spotify ↗" link. */
  spotifyId: string;
  /** Official public preview stream (or your own licensed /assets/audio/*.mp3). */
  previewUrl?: string;
  /** Optional album art URL displayed on the spinning vinyl center label. */
  coverUrl?: string;
  /** Four MIDI-note chords for the built-in offline Rhodes fallback. */
  chords: number[][];
}

export const TRACKS: SoundtrackTrack[] = [
  {
    id: 1,
    title: 'Ishq Hai',
    artist: 'Anurag Saikia, Romy & Cast',
    vibe: 'Mismatched S3 · 2024',
    bpm: 96,
    color: '#d9483b',
    spotifyId: '3vCzLB6kS2lGcIpm1OOUsy',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/7a/86/dc/7a86dc44-2a7e-36f1-b993-306560a9f2da/mzaf_12904955291707972180.plus.aac.p.m4a',
    coverUrl: 'https://i.scdn.co/image/ab67616d0000b27379f4a87c23143f0abb14c279',
    chords: [
      [53, 57, 60, 64],
      [52, 55, 59, 62],
      [50, 53, 57, 60],
      [48, 52, 55, 59],
    ],
  },
  {
    id: 2,
    title: 'I Think They Call This Love',
    artist: 'Matthew Ifield',
    vibe: 'Cover · 2024',
    bpm: 92,
    color: '#c9a26b',
    spotifyId: '14mT8BCOXiUUcGlb7KujkT',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/a8/71/60/a87160fe-4719-62c0-eced-c468e04d17f1/mzaf_10184207026701062205.plus.aac.p.m4a',
    coverUrl: 'https://i.scdn.co/image/ab67616d0000b2732c0448b550da2511854404d9',
    chords: [
      [55, 59, 62, 66],
      [52, 55, 59, 64],
      [50, 54, 57, 62],
      [48, 52, 55, 60],
    ],
  },
  {
    id: 3,
    title: 'Sailor Song',
    artist: 'Gigi Perez',
    vibe: 'Indie Folk · 2024',
    bpm: 95,
    color: '#345e7d',
    spotifyId: '2262bWmqomIaJXwCRHr13j',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/6d/fe/18/6dfe184e-7612-f171-0356-0b7a84112e9a/mzaf_9760607751711758843.plus.aac.p.m4a',
    coverUrl: 'https://i.scdn.co/image/ab67616d0000b273e6065f209e0a01986206bd53',
    chords: [
      [50, 53, 57, 62],
      [48, 52, 55, 60],
      [46, 50, 53, 58],
      [45, 48, 52, 55],
    ],
  },
  {
    id: 4,
    title: 'End of Beginning',
    artist: 'Djo',
    vibe: 'DECIDE · 2022',
    bpm: 80,
    color: '#2d72b8',
    spotifyId: '3qhlB30KknSejmIvZZLjOD',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/38/81/10/38811007-ad71-7ca0-bb8c-fd26a0290add/mzaf_5172426609768569448.plus.aac.p.m4a',
    coverUrl: 'https://i.scdn.co/image/ab67616d0000b273987466cc3363ea26094ca3c4',
    chords: [
      [57, 60, 64, 67],
      [53, 57, 60, 64],
      [55, 59, 62, 65],
      [52, 55, 59, 62],
    ],
  },
  {
    id: 5,
    title: 'Chaand Baaliyan',
    artist: 'Aditya A',
    vibe: 'Indie Pop · 2020',
    bpm: 94,
    color: '#f2b134',
    spotifyId: '0snQrp1VaY5Pj1YIHRJpRJ',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/66/b9/24/66b924d3-43d2-7a22-a3c2-d0dde2a7f779/mzaf_12864867457310936312.plus.aac.p.m4a',
    coverUrl: 'https://i.scdn.co/image/ab67616d0000b2734be3b1a83cd1a2edb28800fc',
    chords: [
      [48, 52, 55, 59],
      [53, 57, 60, 64],
      [55, 59, 62, 67],
      [52, 55, 59, 62],
    ],
  },
  {
    id: 6,
    title: 'The Winner Takes It All',
    artist: 'ABBA',
    vibe: 'Classic · 1994',
    bpm: 126,
    color: '#b82820',
    spotifyId: '2LCOlwwe5SErpR1yzLglk6',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/c5/c2/5c/c5c25c08-6a9a-97ad-7039-df4917cf75eb/mzaf_6139688684729849765.plus.aac.p.m4a',
    coverUrl: 'https://i.scdn.co/image/ab67616d0000b2735f96e866b646da41248009d0',
    chords: [
      [45, 48, 52, 55],
      [43, 47, 50, 55],
      [41, 45, 48, 52],
      [40, 43, 47, 52],
    ],
  },
  {
    id: 7,
    title: 'Perfect',
    artist: 'Ed Sheeran',
    vibe: '÷ Deluxe · 2017',
    bpm: 95,
    color: '#2596be',
    spotifyId: '0tgVpDi06FyKpA1z0VMD4v',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/c7/ba/bc/c7babc66-f598-aaa6-bcf6-307281795817/mzaf_16337361235117168274.plus.aac.p.m4a',
    coverUrl: 'https://i.scdn.co/image/ab67616d0000b273ba5db46f4b838ef6027e6f96',
    chords: [
      [55, 59, 62, 67],
      [57, 60, 64, 67],
      [53, 57, 60, 64],
      [55, 59, 62, 65],
    ],
  },
  {
    id: 8,
    title: 'Khwab',
    artist: 'Iqlipse Nova, Aditya A',
    vibe: 'Single · 2023',
    bpm: 88,
    color: '#7a4f9e',
    spotifyId: '59alvnjzlbX6LaHhXGDZYv',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/3d/66/30/3d66304c-ba07-73dc-b740-6f024f755a66/mzaf_10385293354141578592.plus.aac.p.m4a',
    coverUrl: 'https://i.scdn.co/image/ab67616d0000b273243943c201caa984b7761b51',
    chords: [
      [52, 55, 59, 62],
      [48, 52, 55, 59],
      [50, 54, 57, 62],
      [55, 59, 62, 66],
    ],
  },
  {
    id: 9,
    title: 'Dooron Dooron',
    artist: 'Paresh Pahuja, Shiv Tandan',
    vibe: 'Single · 2022',
    bpm: 82,
    color: '#d98a4a',
    spotifyId: '0q5e5KtUOhYQujmhLP0pKd',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/c0/98/e4/c098e4a1-1431-8def-6f7e-de8c36c870d6/mzaf_12911525669649078652.plus.aac.p.m4a',
    coverUrl: 'https://i.scdn.co/image/ab67616d0000b2739fd839ed5ae2fd87ee8ac923',
    chords: [
      [50, 53, 57, 60],
      [55, 59, 62, 65],
      [52, 55, 59, 64],
      [57, 60, 64, 67],
    ],
  },
  {
    id: 10,
    title: 'The Night We Met',
    artist: 'Lord Huron',
    vibe: 'Strange Trails · 2015',
    bpm: 87,
    color: '#3c8d7a',
    spotifyId: '5yJaXWIErrrsjQ3J0eR5aK',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/64/b4/f3/64b4f3e5-d4f9-ec10-e6af-b6c26bde9b47/mzaf_8621887946764980860.plus.aac.p.m4a',
    coverUrl: 'https://i.scdn.co/image/ab67616d0000b273b4916183f769aca218acb85f',
    chords: [
      [48, 52, 55, 60],
      [50, 53, 57, 62],
      [52, 55, 59, 64],
      [53, 57, 60, 64],
    ],
  },
];
