import { createRequire } from 'node:module';
const config = createRequire(import.meta.url)('../src/data/archive-config.json');
const start = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${config.start}T00:00:00Z`));
export const archiveSite = {
 title: 'Globle Archive: Past Puzzles and Answers',
 description: 'Browse the Globle archive by date to find past answers, replay earlier country puzzles, and revisit past daily challenges.',
 route: '/globle-archive/',
 image: '/images/globle-archive-share.png',
 imageAlt: 'Globle Archive title beside a globe.',
};
export const archiveIntro = 'Browse the Globle archive for earlier country puzzles. Choose a date to play or reveal the answer.';
export const archiveFaq = [
 ['Which dates does the Globle Archive cover?', `The Globle Archive covers this site's daily country puzzles from ${start} through yesterday, based on your device's local date.`],
 ['Can I find Globle answers by date?', 'Yes. Find a date and select Show answer to see the mystery country without opening the game or changing your guesses.'],
 ['Can I continue or replay an archived puzzle?', 'Yes. Returning to a date restores the guesses you made there on this device. After you finish, select Play again to clear that date’s guesses and start another attempt. Other archived dates keep their own progress.'],
];
export const archiveSteps = [
 'Choose a date from the Globle Archive to open that day’s puzzle. Select a recent date or use the date picker to find an older archived puzzle.',
 'Play the puzzle by selecting a country on the globe or searching for one by name. Each guess stays in your list and gives color and distance clues about how close you are to the mystery country.',
 'Review or replay the puzzle after you find the answer. Use Show answer when you are ready, then select Play again to clear that date’s guesses and start another attempt.',
];
export const archiveHowToPlay = 'Choose any date in the archive to revisit its country puzzle. The game uses the globe, country search, distance feedback, and guess list that make each round easy to follow. Start with a country you know, then use the warmer and colder feedback to decide where to search next. A guess closer to the answer appears warmer, while a distant guess appears colder. The map and list keep previous attempts visible, so you can compare guesses and narrow the mystery country without a guess limit. If you only need the result, use Show answer from the date list or inside the puzzle. Returning to a date restores its saved guesses on this device, and Play again lets you restart that date when you want another attempt.';
export const archiveReading = `<div class="reading-content">
 <section aria-labelledby="how-to-play"><h2 id="how-to-play" tabindex="-1">How to Play Past Globle Puzzles</h2>
 <p>${archiveHowToPlay}</p>
 <ol>${archiveSteps.map(step => `<li>${step}</li>`).join('')}</ol></section>
 <section aria-labelledby="archive-faq"><h2 id="archive-faq">Globle Archive FAQ</h2>
 ${archiveFaq.map(([question, answer]) => `<h3>${question}</h3><p>${answer}</p>`).join('')}</section>
</div>`;
export const archivePicker = `<div id="archive-static">
 <h2>${config.findHeading}</h2>
 <form class="archive-form"><div class="archive-date-field"><label for="archive-static-date">${config.dateLabel}</label>
 <input id="archive-static-date" type="date" min="${config.start}" disabled></div><button class="primary-button" type="submit" disabled>${config.findButton}</button></form>
 <h2>${config.recentHeading}</h2><p>${config.recentDescription}</p>
</div><noscript><p>${config.noScript}</p></noscript>`;
