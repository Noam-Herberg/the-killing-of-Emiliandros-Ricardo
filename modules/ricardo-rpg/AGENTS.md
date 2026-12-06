# Ricardo solo RPG — development instructions

## Scope
Only modify modules/ricardo-rpg unless a change to the archive entry is required. The original tabletop module is the authoritative source for plot, character data and artwork; preserve it.

## Canon
Spoilers for developers: consult ../ricardo/gm.html and ../ricardo/characters.js before adding plot. Molly killed Ricardo and Renzo under Viper coercion; Halicor separately ordered the hab explosion. The four stashes, the Open Eye ritual, the Vault and the protagonists' competing interests must remain coherent. Added room descriptions and dialogue are adaptation material, not new tabletop canon.

## Workstreams
- Director: scope and integrate small, playable increments.
- Narrative: write branching dialogue, alternative evidence routes, character-specific choices.
- Engine: keep state transitions deterministic given explicit random input, version saves, separate rules from rendering.
- Simulation: make faction actions causally affect access, evidence and quests; provide warning and counterplay.
- Combat: develop positioning, enemy variety, equipment and character abilities.
- Art/UI: reuse existing assets; keep mobile and keyboard navigation usable.
- QA: test each protagonist, save/resume, death, missing clues, and contrasting endings.

## Architecture
rules.js contains reusable pure rules; campaign.js contains narrative data; mortuary.js contains opening chapter interactions; game.js integrates the interface and remaining encounters. Continue extracting other modules incrementally. Static hosting, no API keys in client code. AI dialogue is future work and must not change canonical facts or mutate state without validation.

## Acceptance checks
Run node modules/ricardo-rpg/rules.test.cjs. Syntax-check scripts. Browser-playtest the opening, alternate escape, a combat victory, a save/reload and the final investigation board before claiming a release is fully tested. Preserve existing save compatibility. Do not claim autonomous agents or deployed changes without verification.
