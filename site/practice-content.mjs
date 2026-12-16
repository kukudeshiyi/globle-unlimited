export const practiceSite = {
 title: 'Globle Practice — Guess Countries in Unlimited Rounds',
 description: "Play Globle Practice and guess a mystery country using color and distance clues. Get a hint if you're stuck, or start a new round whenever you're ready.",
 route: '/globle-practice/',
 image: '/images/globle-practice-share.png',
 imageAlt: 'Globle Practice game screen with color-coded guesses on the globe',
 intro: 'In Globle Practice, use color and distance clues to find a mystery country. There’s no guess limit, and you can start a new round whenever you like.',
};

export const practiceReading = `<div class="reading-content">
 <section id="how-to-play" class="content-section">
  <h2>How to play Globle Practice</h2>
  <p>${practiceSite.intro}</p>
  <ol class="steps">
   <li><strong>Guess a country.</strong> Enter any country to put your first guess on the globe.</li>
   <li><strong>Follow the clues.</strong> With the default colors, warmer shades mean a closer guess. The distance shows the approximate gap between country borders. A shared border can give you a distance of zero even when your guess is wrong.</li>
   <li><strong>Find the answer.</strong> Use your previous guesses to narrow down where to look. The correct country turns green and finishes the round.</li>
  </ol>
 </section>
 <section class="content-section">
  <h2>Hints, answers, and new rounds</h2>
  <p>Choose <strong>Show hint</strong> to see the first letter of the country’s English name. <strong>Reveal answer</strong> shows the country without adding a guess or ending the round. Select <strong>New round</strong> whenever you want a different country. The new round starts with an empty guess list.</p>
 </section>
 <section id="faq" class="content-section">
  <h2>Frequently asked questions</h2>
  <div class="faq-list">
   <div class="faq-item">
    <h3>Does my practice round reset at midnight?</h3>
    <p>You can keep playing the same round past midnight. If browser storage is available, you can also resume it after reloading or coming back another day.</p>
   </div>
   <div class="faq-item">
    <h3>How are practice statistics counted?</h3>
    <p>Your stats show how many practice rounds you’ve won and your average guesses across those wins. You can reset your practice stats while keeping your current round.</p>
   </div>
  </div>
 </section>
</div>`;
