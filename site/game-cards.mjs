// Card copy is shared across placements and independent of page metadata.
export const gameCards = {
 country: {
  title: 'Globle Unlimited',
  description: 'Guess today’s mystery country. Warmer colors show which guesses are closer.',
  href: '/',
  thumbnail: '/images/game-card-country.png',
  thumbnailAlt: 'Globe illustration for Globle Unlimited.',
 },
 capitals: {
  title: 'Globle Capitals',
  description: 'Find the mystery capital using color and distance clues.',
  href: '/globle-capitals/',
  thumbnail: '/images/game-card-capitals.png',
  thumbnailAlt: 'Globe illustration for Globle Capitals.',
 },
 practice: {
  title: 'Globle Practice',
  description: 'Guess a mystery country and start a fresh round anytime.',
  href: '/globle-practice/',
  thumbnail: '/images/game-card-practice.webp',
  thumbnailAlt: 'Globe illustration for Globle Practice.',
 },
};

gameCards.dailyChallenge = { ...gameCards.country, title: 'Daily challenge', description: "Guess today's mystery country.", thumbnailAlt: 'Globe illustration for the Daily challenge.' };
gameCards.archive = {
 title: 'Globle Archive',
 description: 'Replay a past country puzzle or look up its answer by date.',
 href: '/globle-archive/',
 thumbnail: '/images/game-card-archive.png',
 thumbnailAlt: 'Globe illustration for Globle Archive.',
};
