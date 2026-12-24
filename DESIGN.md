# RoomSync • Pip edition

## Page structure

1. Sticky navigation holds the home link, section switches, motion control, profile and scroll progress. At 900 px and below the four section switches move to a fixed bottom bar with safe-area padding.
2. The meadow banner shows the local date, active roommate, whether they have unfinished chores due today or earlier, and an Add button for the current section. Pip is a button too. Tap or use Enter to say hello.
3. Household controls show the room name or active section, member portraits and invite button.
4. The overview has three cards for expenses, chores and groceries. At 960 px and below it uses two columns with groceries spanning both. At 680 px and below it stacks. The section tabs open full lists. The expense view includes individual balances. Checkboxes save directly and tapping a row opens an editor.
5. A native modal dialog handles creation, editing, and household settings. At 720 px and below it rests against the bottom edge. Escape dismisses it. Empty lists have an add button with a curious Pip. Invalid room links show a recovery screen.

## Tokens

| Role | Value |
| --- | --- |
| Ink, canvas | #27213E, #FFFBF2 |
| Sky, primary action, progress | #BDEAFF, #FFDA51, #6741CC |
| Expense, chore, grocery panels | #BDEED9, #DED3FF, #FFDBBD |
| Type | Locally bundled Nunito Variable, 15 px body, 23 px card titles, 30–66 px greeting, 800–1000 emphasis |
| Layout | 1140 px maximum, 20 px grid gap, 16 px compact hero padding, 36 px desktop vertical padding |
| Shape | 2 px ink border, 16 px CTA radius, 24 px cards, 30 px banner, 3–4 px solid shadows |

## Motion and customization

Edit the exported lines object in Pip.jsx for greetings, hints, completion messages and the rotating tap replies. The Pip component draws the kitten in a 300 × 260 SVG viewBox. Change fills there for new fur, scarf or paw colors. Preserve the group classes and pivot points when replacing paths. The useGuide hook coordinates reactions and scroll state. Call guide.say(text, mood) with normal, happy or curious. The latest reply replaces the previous one for 2.6 seconds.

| Trigger | Behavior |
| --- | --- |
| First paint | Pip rises from 75% below its position at 72% scale over 700 ms. Spring curve is cubic-bezier(.2,1.55,.45,1). |
| Idle | 3.6 s breathing cycle, blink at 45–49% of each 4.8 s cycle, wave in the first fifth of 5 s, tail alternates 14 degrees every 2.4 s. |
| Pointer or touch | One scheduled frame per input batch. Face travels up to 9 × 6 SVG units in 140 ms, head turns up to 5 degrees in 250 ms. |
| Scroll | Progress uses scroll offset divided by available travel. Banner Pip drifts by 16% of scroll up to 28 px over 180 ms. When the banner bottom passes 135 px the compact guide enters the header in 360 ms. Its label follows the first card ending below 38% of viewport height. |
| Hover or focus | Add buttons prompt a hint. The main button follows a mouse up to 4 px per axis in 250 ms. Cards lift 4 px and tilt up to 1.5 degrees per axis in 320 ms on fine pointers. |
| Tap or save | Happy eyes, a 12 px hop over 550 ms and a 1 s wave. Banner confetti disperses over 850 ms. Saves trigger feedback after API confirmation. Validation errors use a tilted head and a text explanation. |
| Motion preferences | Pause persists in localStorage under pipPause. System reduced motion takes precedence. Both stop animated transitions, tracking, confetti and tilt while keeping text feedback and progress available. |

Run npm run dev in one terminal. In another, run npm test and node interaction.mjs. The latter checks touch input, keyboard dialog controls, reduced motion, the persistent pause setting, docking and widths from 320 through 1280 px. Both tests create demo rooms. Set CHROMIUM_PATH for the interaction test if Chromium is outside /usr/bin/chromium.
