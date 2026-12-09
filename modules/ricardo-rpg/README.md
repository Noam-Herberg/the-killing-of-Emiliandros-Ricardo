# The Ricardo Affair: solo RPG

Serve the repository root, then open `/modules/ricardo-rpg/index.html`. The game is static and uses the original module’s character sheets and art. The original tabletop module is not changed by the solo game.

## Playing

- Follow a character’s prologue, then use the hive map to travel to leads you’ve found. Check the **Investigation board** to review case notes and work through supported conclusions.
- After the mortuary, the ruined hab unit is your first opportunity to examine the official story. The damage and the public account tell different stories.
- In the opening, **Other approaches** keeps additional conversations and routes nearby without putting them on the main action list. The first concourse visit calls out two starting leads; **More locations** still contains every known destination. Dossiers, logs, notes and stats can be opened when you need them.
- In the **Evidence dataslate**, select two clues and **Test connection**. To put a deduction or item to a witness, switch to **Present** and select one. This view shows clues the current witness can respond to, including any still-relevant filed evidence. Searching and testing combinations do not advance time. Spent clues move to **Filed evidence**. If a source can still support a different connection, it stays active.
- At the transit concourse, **Consult the Emperor’s Tarot** for up to three optional hints per investigator save. The candle shrine offers questions about leads you’ve already uncovered; revisiting a reading is free and nothing advances the world clock.
- The **Investigation board** keeps supported conclusions and their sources; filing a clue never erases it from a saved investigation.
- Speak to potential companions before inviting them along. They want different things from the inquiry, and some can open routes that aren’t available on your own.
- Some witness statements unlock a new way through an encounter. Establish what a person knows before deciding whose account to trust.
- When a precinct filing draws a response, revisit the archive. The scene reflects whose name you put on the correction.
- The bar, market, and Observatory can react to how you pursue a lead. Decisions can change who helps, what survives in the record, and which follow-up scenes you see. A private reconstruction can still be completed when an optional witness or exhibit is lost.
- **Review case outcome** opens a private reconstruction. **Prepare a case filing** lets you select findings, corroborate each one with exhibits and decide what to circulate. You can continue investigating after a limited filing.
- Encounters are turn-based scenes, not grids. Read the advertised move and its likely effect, then defend, press the opponent or pursue your objective. Locations matter: fire from cover, cross the exposed lane to close in, or reach the objective. Reloading takes an exchange. Your investigator, room and prior leads give you alternatives. Old mid-fight saves keep their wounds and resources.
- **Useful kit here** shows contextual uses for gear. Equipment lists remaining supplies; confirmed trades and consumable uses persist. Some items offer individual puzzle routes or combat options.
- **Music** plays an original ambient loop. It is off on each page load and is generated in the browser only when enabled.
- Each character gets one local autosave. On the roster, use **Move saves to another device** to download and import a JSON backup. An import preserves matching local saves unless you explicitly replace them. A save from the original solo game is kept as the first slot for its character.

## Development and checks

Run the rules and persistence tests from the repository root:

```sh
node --test modules/ricardo-rpg/*.test.cjs
for script in modules/ricardo-rpg/*.js; do node --check "$script"; done
```

With Playwright and Chromium available, serve the root on port 8317 and run the UI suite from another terminal:

```sh
python3 -m http.server 8317 --bind 127.0.0.1
```

```sh
node modules/ricardo-rpg/browser-smoke.cjs
node modules/ricardo-rpg/witness-arcs.browser.cjs
node modules/ricardo-rpg/reactions.browser.cjs
node modules/ricardo-rpg/encounters.browser.cjs
node modules/ricardo-rpg/kit.browser.cjs
node modules/ricardo-rpg/art.browser.cjs
node modules/ricardo-rpg/opening.browser.cjs
node modules/ricardo-rpg/verdict.browser.cjs
node modules/ricardo-rpg/hab.browser.cjs
node modules/ricardo-rpg/score.browser.cjs
node modules/ricardo-rpg/tarot.browser.cjs
node modules/ricardo-rpg/district-inquiry.browser.cjs
node modules/ricardo-rpg/districts-atmosphere.browser.cjs
node modules/ricardo-rpg/cleanup.browser.cjs
node modules/ricardo-rpg/late-fail-forward.browser.cjs
node modules/ricardo-rpg/molly-consequence.browser.cjs
node modules/ricardo-rpg/market-consequence.browser.cjs
node modules/ricardo-rpg/observatory-consequence.browser.cjs
```

Set `BASE_URL` to use a different server. `PW_MODULE` can point to an installed Playwright module and `BROWSER_EXECUTABLE` to a Chromium executable. The browser suite uses isolated contexts; it does not use your live save. Set `RICARDO_TEST_SEED` to a number in `[0, 1)` to repeat a different set of combat rolls. Set `RICARDO_ALL_CHARACTERS=1` to play the full campaign through each investigator’s personal ending.

## Where to extend it

- `campaign.js`: witness lines and final questions.
- `evidence.js`: evidence names, combinations, and witness responses. A deduction should open an action or support a conclusion, not just add an entry.
- `investigation.js`: what the player can inspect and the clues that unlock it.
- `casebook.js`: spoiler-safe notes, routes, and endings derived from flags.
- `combat.js` presents encounters; `encounters.js` owns intent, forecasts and exchange rules. `world.js` owns faction developments. Keep a delayed route viable when a faction moves a lead.
- `companion-scenes.js`, `suspect-arcs.js`, `witness-arcs.js`: staged conversations and alternate routes.
- `hab.js`: the landing, deterministic kit/companion options for the cordon, and follow-up scenes. The outcome persists as flags; filing rules live in `verdict.js`.
- `molly-consequence.js`, `market-consequence.js`, `observatory-consequence.js`: locally authored choices and later effects, stored in the existing save flags.
- `opening.js`: presentation rules for the first few scenes. Fold options into disclosures rather than removing playable routes.
- `tarot.js`: spoiler-gated guidance and viewable reading history. Keep readings tied to a known lead rather than awarding new evidence or revealing a full solution.
- `kit.js`: sheet-based gear, trade choices and item-use rules.
- `saves.js`: local storage and portable backups. Keep the original save readable when changing structure.


## Art and caching

The original archive PNGs are the source art. The solo game selects a size-matched, lossless WebP rendition for each display slot and falls back to the original PNG if necessary. This leaves the artwork at its original quality where it is shown, rather than downloading full print-sized art for every small portrait.

```sh
python modules/ricardo-rpg/tools/build-art.py         # after changing artwork (Pillow with WebP)
python modules/ricardo-rpg/tools/version-static.py    # after editing served JS/CSS
python modules/ricardo-rpg/tools/version-static.py --check
```

The art generator verifies the decoded WebP is identical to the resized source pixels. Individual content hashes keep unchanged scripts and styles cached between updates.

The solo-only scene illustrations are separate from the archive art. Each has two WebP sizes, requested only on visiting that location. Eleven locations have distinct procedural melodies and room ambience, rendered only when Music is enabled. The base score continues under them; the rooms fade out before the next layer comes in.
