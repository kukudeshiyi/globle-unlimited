export const capitalsSite = {
  "title": "Globle Capitals — Daily Capital City Guessing Game",
  "description": "Play Globle Capitals and guess the mystery capital city each day. Follow color and distance clues, or reveal a hint or the answer if you get stuck.",
  "route": "/globle-capitals/",
  "image": "/images/globle-capitals-share.png",
  "imageAlt": "Globle Capitals daily capital city guessing game"
};

export const capitalsIntro = "Globle Capitals is a daily geography game. Guess the mystery capital city and use color and distance clues to find it.";
export const capitalsSteps = [
  "<strong>Start with a capital city.</strong> Enter a national capital you know and submit your guess. Your first guess gives you a point on the globe and a distance clue.",
  "<strong>Compare your guesses.</strong> Check how far each city is from the mystery capital. The line between consecutive guesses changes color along the way, showing which parts of the route come closer to the answer.",
  "<strong>Keep narrowing it down.</strong> Try another capital in the region your clues point to. The correct guess is shown in deep red and completes the puzzle."
];
export const capitalsClueCopy = [
  "Warmer colors mark places closer to the mystery capital. Guesses 8,000 km or more away share the darkest shade. Check Your guesses for their distances.",
  "Starting with your second guess, “warmer” means closer than your previous guess and “cooler” means farther away. To find your best guess overall, look for “Closest so far”.",
  "Distances follow Earth’s surface. Use the toggle in Your guesses to switch between kilometers and miles. Values below 10 display as “&lt; 10” in the selected unit, and the rest round to the nearest 10."
];
export const capitalsExample = "Imagine Paris is the answer. London is warmer than Tokyo, so try a capital near London next.";
export const capitalsDailyCopy = [
  "Globle Capitals has one puzzle per day. Wondering “what is the globe of the day?” Refresh or reopen the page after midnight in your time zone for the new puzzle. If you leave the tab open, you can finish the puzzle you started.",
  "Your browser saves your guesses, wins, and streaks, so you can refresh and pick up where you left off on the same day. Clearing site data erases those records. After a win, you can share your guess count and a spoiler-free color grid."
];
export const capitalsHints = [
  [
    "Need a Globle hint today?",
    "Select [Show hint](#show-hint) to see the first letter of the mystery capital’s English name."
  ],
  [
    "Today’s Globle Capitals answer",
    "Select [Reveal today’s answer](#reveal-today) to see the daily Globle answer. If you’re asking “what is the globe today?” or arrived by searching “todays globle answer” or “what is todays global”, check the date shown with the answer."
  ],
  [
    "Yesterday’s puzzle",
    "If you missed the Globle answer yesterday, select [Reveal yesterday’s answer](#reveal-yesterday) to see the capital from the day before the displayed puzzle date."
  ]
];
export const capitalsRevealNote = "You can keep guessing after revealing the Globle game answer.";
export const capitalsFaq = [
  [
    "Which cities can I guess?",
    "Globle Capitals accepts primary national capitals and alternate spellings in its city list. Turn on Capital suggestions in Settings to see matching cities as you type. Pick one, then select Guess."
  ],
  [
    "How many guesses do I get?",
    "Searching for “globe game unlimited”? In Globle Capitals, you can make unlimited guesses in each daily puzzle. Only new, valid guesses count toward your total."
  ]
];

const paragraphs = items => items.map(item => `<p>${item}</p>`).join('');
const renderQuestions = items => items.map(([question, answer]) => `<h3>${question}</h3><p>${answer.replace(
 /\[([^\]]+)\]\((#[^)]+)\)/g, '<a href="$2">$1</a>'
)}</p>`).join('');

export function capitalsReading(example) {
 return `<div class="reading-content">
  <p class="site-intro">${capitalsIntro}</p>
  <section aria-labelledby="how-to-play">
   <h2 id="how-to-play">How to play Globle Capitals</h2>
   <ol>${capitalsSteps.map(step => `<li>${step}</li>`).join('')}</ol>
   <h2>Read the color and distance clues</h2>
   ${paragraphs(capitalsClueCopy)}
   <h3>A worked example</h3><p>${capitalsExample}</p>
   <ol class="demo-guesses" role="list">
    ${example.map(({ city, color, distance }) => `<li>
     <span class="clue-dot" aria-hidden="true" style="background:${color}"></span>
     <strong>${city}</strong>
     <span class="distance">${distance}</span>
    </li>`).join('')}
   </ol>
   <h2>Daily puzzles and your statistics</h2>
   ${paragraphs(capitalsDailyCopy)}
  </section>
  <section aria-labelledby="hints-and-answers">
   <h2 id="hints-and-answers">Globle Capitals Hints and Answers</h2>
   ${renderQuestions(capitalsHints)}
   <p>${capitalsRevealNote}</p>
  </section>
  <section aria-labelledby="faq"><h2 id="faq">Frequently asked questions</h2>
   ${renderQuestions(capitalsFaq)}
  </section>
 </div>`;
}
