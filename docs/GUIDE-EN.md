# SEISMORADIO PYTHAGORAS ∞ — GAIA HARMONIA v4.0.0

[Installation, listening and rollback](HARMONIA-en.html) · [EL](HARMONIA-el.html) · [EN](HARMONIA-en.html)

HARMONIA starts with **∞ · 5 min** selected. Press Play once. A new piece starts every five minutes. Choose 3, 5, 10 or 15 minutes for a single work. When local storage is available, this browser remembers your choice across both languages for this installation.

The 127 choices include 122 catalogue channels and 5 Classic channels. For embeds use the widget builder and the local `widgets/gaia.js` SDK with the `<gaia-radio>` element. Existing agent and ranking rules still apply.

# How to Play · Seismoradio Pythagoras ∞

[Open the game](../en/?recordings=archive) · [Ελληνικά](GUIDE-EL.html) · [Leaderboard](../leaderboard.html?lang=en)

## From Earth to play

Stations record ground motion. The application uses features of those samples and your own random seed to compose notes as you listen. Notes become points and routes. Correct answers become tiles. Each session has an independent seed. Even independent sessions can coincide in some results. The application is for learning and play and does not predict earthquakes.

**Recordings → Score → Geometry → Play → Art**

## Try a route

The goal is to observe the points and reproduce the route. In this example select 1, then 5, then 9. Selecting 9 before 5 changes the route. Try it with a mouse, one finger, or Tab and Enter.

<div class="tutorial-box" data-guide-tutorial><p>Example 1 → 5 → 9. The order 1 → 9 → 5 is incorrect.</p></div>

## Your first round in a minute

1. Press **Play**. Your browser may require an initial action before playing music. Select **Human** and enter a nickname if you like. A blank name appears as **Guest**.
2. Press **Tutorial** or **Start**. In the tutorial, repeat the three highlighted points. Press **↶** to return to player setup.
3. In **Odyssey**, watch the route. When prompted, drag across the points or tap them one by one in order. With a keyboard, use Tab and Enter. Numbers mark positions. Note names are optional in player setup.
4. A correct answer earns points and adds a tile. Press **Next** for another challenge or **Mosaic** to see your work.

## What to do in each challenge

| Challenge | What to do | Example |
|---|---|---|
| Copy the Shape | Watch the edges until they disappear. Tap or drag through the same points in order. Easier levels also accept the reverse route. | If you saw 1 → 5 → 9, the order 1 → 9 → 5 changes an edge. |
| Complete the Shape | Add the missing edges. Connect the marked vertices in circle order, two points at a time, then press Check. | For edges 1–5 and 5–9, tap 1, 5 and then 5, 9. Either direction is valid for an edge. |
| Follow the Melody | Listen to the score and watch the points light up with the notes. Repeat the sequence after the demonstration. | For 2 → 6 → 6 → 8, tap 6 twice. Consecutive repeats need separate taps. |
| Creation | Open your mosaic, capture more layers, rotate the latest layer and save the artwork to your collection. | PNG uses native file sharing where available and otherwise downloads. SVG and JSON downloads are also available. |
| Rhythm, Harmony, Memory, Quiz | These remain available as individual challenges. Rhythm uses the beats of the actual score. | Tap when you see NOW. The millisecond offset compensates for device or Bluetooth latency. |

In personal play you can **Undo**, **Clear** and request a **Hint**. Radio playback continues as you play or retry. In ranked play your first submission counts and hints are unavailable. You can play with one finger. Fullscreen retains a **How to Play** link within the stage.

![Shape and controls on the same game field](screenshots/mobile-copy.png)

## Difficulty and Infinity

Choose Relax, Easy, Normal, Hard, Expert, Master, Adaptive or Infinity. Higher settings introduce longer paths and more missing edges. Adaptive moves up a tier every three rounds of a personal Odyssey.

In **Infinity**, pick a starting level. The board shows two values A and B, a target and choices in each row. +k adds k to A. ⇄ swaps A and B and adds k to the new B. Σ sets A to A+B+k and adds x to B. All operations are modulo m. For example, 6+3 mod 7 = 2. A value after @ requires that choice in the previous row. The goal is to reach the target pair at the end of the rows. Several valid routes may exist. In a private round, Hint fills intermediate moves.

![Infinity route with target, moves and progress](screenshots/mobile-infinity.png)

## Leaderboard, Top 10 and downloads

1. Choose **Leaderboard run** on the start screen. The server verifies scores in a shared archival benchmark. Each category uses the same source data. The ranked melody is presented visually, while the radio continues your personal music.
2. After solving a ranked challenge, you can press **Publish my score**. Your nickname and result become public and are included in downloads. You may continue privately.
3. The **Leaderboard** has separate Top 10 boards for humans, agents and Infinity. Search by name, adjust filters and download filtered or full CSV/JSON.
4. You can remove your own results from the same browser in the leaderboard settings. Existing copies downloaded by others remain outside the service.

## Sound, creations and common questions

- **Does changing mode restart the radio?** Radio, Living Geometry, Play, Creation and Autopilot share the music engine. The music channel has a separate selector.
- **Can I play without a public score?** Yes. Your personal Odyssey, nickname, points and collection can remain private in your browser.
- **Why do I see historical data?** The status label reflects data provenance. Archive mode uses genuine observations from earlier dates.
- **How does an AI agent join?** Use the same browser controls as any visitor and optionally select a name and a self-declared participation type. See [For AI Agents](AGENTS-EN.html). The built-in autopilot maintains its own count and stays off the leaderboard.
- **What can I save?** Save a creation locally or export it. Voyage Options can also restore music from the last saved checkpoint.

## Channels, source and controls

In **Radio**, select Relaxing Ambient, Cinematic Symphony, Electronic Space Music, Greek Traditional or Greek Bouzouki. Use **Source** to choose your preference for Greek or international stations. The orchestra shows the stations in use and whether samples are recent, cached or archived. **Autopilot** has a separate counter. **Living Geometry** draws as you listen.

On a phone or tablet, tap or drag with one finger. On a computer, use the mouse or Tab and Enter. Volume is on the player. Opening the guide leaves the session in the original tab. Playback in the background depends on the device and browser.

## Glossary

- **Seed** — The starting random value combined with the recordings.
- **Edge** — The line connecting two points.
- **Tile** — A piece added to your mosaic.
- **miniSEED** — A file format for seismic waveforms.
- **Ranked benchmark** — A shared, verifiable round based on archived data.
- **Archived** — A sample from an older real recording.

In Complete, existing edges are solid and your edges are dashed. Repeating an existing edge keeps the first point selected and does not consume a move. Check lights up when no edges remain. In Melody, you hear and see each step in order and can replay the demonstration during personal play. Solution hints make the round practice, with no personal points awarded.
