# The World of the Ocean

[中文](README.md) | **English**

A 3D top-down real-time naval strategy game. Build a fleet, find the enemy in the fog of war with spotting, radar and aircraft, and command many warships at once.

The whole game is one HTML file. It runs in a desktop or phone browser, in Chinese, English and Japanese.

![Battle](docs/battle.jpg)

![Ship viewer](docs/dock.jpg)

## Features

- **273 warships**: 157 from WWII, 78 from the Cold War and 38 flagships, from the US, Japan, Germany, the UK, the USSR, France, Italy, China and Russia, plus the Netherlands, Poland, Sweden, Canada, Australia, Spain, South Korea and India.
- **Five modes**: battles against the AI (a ranked ladder of 45 levels, from Iron to Grandmaster), a campaign (4 fronts, 38 missions), missions (a daily challenge and random missions), a sandbox (up to 40 v 40) and online battles for 2–4 players.
- **Online**: free-for-all, 2v2 teams, or co-op against the computer; teammates share sight and can mark the map and send quick signals.
- **Weapons and detection**: guns, torpedoes, missiles (Cold War ships and later), depth charges, mines, carrier squadrons, anti-submarine helicopters, submarines, smoke, radar and sonar.
- **35 maps**: 23 of them follow the shape of real waters, such as Ironbottom Sound, Surigao Strait, the Sunda Strait, the Hawaiian Islands, Scapa Flow and the Strait of Gibraltar.
- **Harbours**: one near every starting point; ships are repaired there and carriers get new aircraft.
- **3D graphics**: all 273 ships, the sea, mountains, forests, villages and harbours are three-dimensional, lit according to the time of day and the weather. Four quality steps in the settings, or go back to the classic 2D picture.
- **Dockyard**: search ships by name; filter by nation, trait, equipment and era; tap a picture to turn and zoom the ship's 3D model.
- **Capture points**, module damage and damage control, day/night and weather, 29 captains, ranks and national traits.
- **Medals and achievements**: 17 battle medals and 13 long-term achievements in three steps.
- **Room rules**: online, the host can decide how torpedoes, missiles and aircraft are controlled, and limit ship types, eras, fleet size, map size and more.
- **Battle report**: damage, hit rate, spotting and kills of every ship on both sides.
- Every hotkey can be changed. All sound and music is synthesised at run time.

## Play

Download the repository and open `index.html`. Progress is saved in your browser.

While the web version is open it checks in with the online server once a minute, only to count players: a random number that changes every day, and whether you are in the menu, a battle or an online battle. Turn it off under Settings → Player count. The numbers are at https://world-of-the-ocean.onrender.com/stats.

## Folders

| Path | Purpose |
|---|---|
| `index.html` | The built game |
| `source/` | Game source, translations and build script; `source/gl/` holds the 3D graphics and the ship models |
| `online-server/` | Relay server for online battles (Node.js) |
| `render.yaml` | Render deployment settings |
| `steam-app/` | Desktop build (Electron) |

## Online battles

The game uses `wss://world-of-the-ocean.onrender.com` by default, a relay on Render's free plan, so there is nothing to set up. It sleeps when nobody uses it; the game wakes it and waits, which takes about a minute.

To run your own relay instead:

### Free hosting on Render

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/YUKIkryptos/world-of-the-ocean)

The settings are in `render.yaml`. When the deploy finishes, paste the `https://….onrender.com` address into Online → Server in the game. Every player uses the same address.

### On your own computer

1. Install Node.js 20 or later.
2. In `online-server`, run `npm install`, then `npm start`.
3. In the game, open Online and set the server to `ws://localhost:8787`. Other computers on the same network use `ws://YOUR-IP:8787`.
4. One player creates a room; the others join with its 4-digit code.

If the game page is opened over `https://` (GitHub Pages, for example), the server address must start with `wss://`.

The host's device runs the battle, so the host must keep the game in the foreground.

## Build

```
cd source
python3 build_standalone.py
```

This rebuilds `index.html` and `steam-app/app/index.html` from `source/game.html` and `source/i18n/dict.json`.

## Notes

- Ship data is based on public World of Warships figures and historical sources, simplified for this game. This is an unofficial fan game. It is not affiliated with Wargaming and uses none of its art, models or sounds.
- Gold is only an in-game number. It cannot be obtained at the moment and has no use yet; no payment service is connected and it cannot be bought.
- See [THIRD_PARTY.md](THIRD_PARTY.md) for third-party licences and [CHANGELOG.md](CHANGELOG.md) for changes. Older versions are kept in their own `version/…` branches.
