export const FILTERS = ['All', 'Health', 'Sports', 'Music']

export const CATEGORIES = [
  {
    key: 'social_media',
    filter: 'All',
    title: 'Social Media',
    cards: [
      {
        title: 'TikTok',
        subtitle: 'Generate My Video Hashtags',
        prompt: 'Give me 15 trending TikTok hashtags for a short video about productivity tips.',
      },
      {
        title: 'Telegram',
        subtitle: 'Generate popular Channels in telegram',
        prompt: 'Suggest 10 popular Telegram channel ideas around personal finance.',
      },
      {
        title: 'Twitter',
        subtitle: 'Generate My Trending Hooks',
        prompt: 'Write 5 attention grabbing Twitter hook lines for a post about AI productivity tools.',
      },
    ],
  },
  {
    key: 'health',
    filter: 'Health',
    title: 'Health',
    cards: [
      {
        title: 'Medicine',
        subtitle: 'Generate Text For My All Medicine',
        prompt: 'Explain in simple terms what ibuprofen is commonly used for and general safety notes.',
      },
      {
        title: 'Disease',
        subtitle: 'Generate Text For All Disease problems',
        prompt: 'Give a simple overview of the common cold, its symptoms, and general home care tips.',
      },
      {
        title: 'Natural',
        subtitle: 'Generate Natural Remedies overview',
        prompt: 'Suggest a few well known natural ways to improve sleep quality.',
      },
    ],
  },
  {
    key: 'sports',
    filter: 'Sports',
    title: 'Sports',
    cards: [
      {
        title: 'Training',
        subtitle: 'Generate a Weekly Training Plan',
        prompt: 'Create a simple 3 day per week beginner strength training plan.',
      },
      {
        title: 'Rules',
        subtitle: 'Explain Sport Rules Quickly',
        prompt: 'Explain the offside rule in football in simple terms.',
      },
    ],
  },
  {
    key: 'music',
    filter: 'Music',
    title: 'Music',
    cards: [
      {
        title: 'Playlist',
        subtitle: 'Generate a Playlist Idea',
        prompt: 'Suggest a 10 song focus playlist for deep work, mixing lo-fi and ambient tracks.',
      },
      {
        title: 'Lyrics',
        subtitle: 'Help With Song Lyrics',
        prompt: 'Help me write a short 4 line chorus about starting over, upbeat tone.',
      },
    ],
  },
]
