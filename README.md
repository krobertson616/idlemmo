# Lantern & Ladle

A single-player idle guild RPG in JavaScript and Three.js. Lead a party through a riverside village, train a second crew while the first hunts gear, then gather four parties for the Drowned Belfry.

## Run locally

Use Node.js 22 or newer with npm. From the repository root run

```sh
npm ci
npm start
```

Open [localhost:5173](http://127.0.0.1:5173). Restart after editing the source. To generate a portable build, run `npm run build` and open `dist/index.html` in a modern browser. The build contains all scripts, styles, fonts and third-party license notices. No network access is needed to play. Use WebGL 2 for the animated preview. The controls also work without it.

## Your first session

1. Create a hero. Drag the 3D view to turn them around. Choose an equipment reward and send them to the landing.
2. Choose Fishing, Herbalism or Mining. The ferryman makes your first dungeon supply. Recruit a second hero and pick two leads. Fill the last three slots at the ferry and scout the mill road.
3. To automate the opening instead, use **Plan the full rescue** and approve the lineup. The simulated work takes 55 minutes without pauses for decisions. To try it quickly, click **1×** beside the timer and skip one hour.
4. Keep an interrupt ready for Flood. A missed interrupt on the first run leaves a checkpoint at Widow Wick. Open the Log to see why a run failed.
5. After the first clear, select **+ Party 2**. New crews learn twice as fast while below the guild's highest level. Free heroes patrol until assigned new jobs. Group orders replace individual work. Choose a party route to bring gatherers back to leveling.
6. Select a hero in Guild to change their build, give them a job under Trades, or equip them in the Vault. Each piece can be worn by one hero. Buy a chosen drop with eight stamps, or use the automatic hunt for a dungeon's first listed item.

## Progression

| Expedition | Minimum level | Heroes | Time | First clear |
| --- | ---: | ---: | ---: | --- |
| The Mill Below | 5 | 5 | 20 min | Kitchen and second party |
| Salt Works | 15 | 5 | 25 min | Third party |
| Crooked Shipyard | 25 | 5 | 30 min | Fourth party |
| Drowned Belfry | 30 | 20 | 60 min | Rescue Wickbank |

A party needs a defender (Wildheart or Warden) and a healer (Lamplighter or Tidecaller). The remaining three deal damage. Retrain at the inn if a party lacks a role. Each encounter checks power, guard or tactics at the end of the stage. The animation shows the selected adventurer facing a representative foe. It does not determine outcomes. Later runs need equipment. Farm Shipyard gear across all four groups to prepare for the raid.

In the raid, each crew covers a job. Click an assignment to swap with the next party. Bridge and stair favor defense, winch and choir favor damage. Assign a Ranger to the winch for extra power. Check the choir interrupt. Each successful raid stage persists through a wipe or recall.

## Saves and time

The browser stores one local save per origin under `wickbank.v1`. Use one tab at a time. Keep using the same address and browser profile. Moving the HTML file, clearing site data or using private browsing can lose access to progress. There are no accounts, online servers or cloud saves.

The game resolves up to 48 hours away when reopened. Foreground speed controls reset on tab changes and reloads. Time skips permanently advance the current save. Settings includes a confirmed reset. Audio cues are optional.

## Development

- `src/game.js` implements the simulation, ordered completions, seeded rewards, inventory and encounters. Time inputs use seconds except for the wall clock in milliseconds.
- `src/scene.js` builds the procedural village, equipment, adventurers and enemies with Three.js.
- `src/main.js` handles UI, orders and local saves. `src/style.css` defines the responsive layout.
- `build.js` bundles a single HTML file with esbuild.
- `npm test` runs Node's built-in test runner. Coverage includes the introductory combinations, offline equivalence, trading, wipes, repeated loot hunts and the twenty-person raid.

This is an initial playable version. Combat uses simulated stage checks. The village is a diorama, and questing happens through timed orders. Broader crafting trees, individual skill rotations, extra zones and multiplayer are outside this build.

## Watch Light the Landing

Send a founder to the ferry to see the river walk, lamp, six rat encounters and reward chest. The animation uses the active order's remaining time, including after reloading. The gold action button advances the opening quest to just before the next action. Leaving it alone still completes the quest in two minutes.

After completion, open **Log → Replay • Light the Landing**. The replay uses your founder’s current appearance and offers pause, seek and 1×, 2× or 4× playback. It awards no additional loot. Live jobs continue while you watch. The 3D scene needs WebGL 2. Without it, the quest progress and controls still work.

## Explore Wickbank

Patrolling heroes and Light the Landing share a 3D village. Select **View map** for an isometric overview with a gold diamond above the hero, then **Follow hero** to return. The route passes the well, crosses the creek and bends past a windmill onto the ferry dock. The patrol animation loops for atmosphere. Quest and replay positions come from the quest clock. Character creation still uses a close-up preview.
