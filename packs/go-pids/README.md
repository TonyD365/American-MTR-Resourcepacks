---
name: GO Platform Display
author: "@TonyD365"
version: 1.1.0
type: eyecandy
country: Canada
city: Greater Toronto and Hamilton Area
agency: GO Transit
short: GO
color: "#148460"
tags: [Station, Platform, Signage]
minecraft: [1.21.4]
mtr: 4.0.5
license: CC BY-NC-SA 4.0
---

# GO Platform Display

The outdoor platform screen (PIDS) of GO Transit stations, in its grey weatherproof housing, as eye candy for MTR 4.

**Download:** [go-pids-pack.zip](go-pids-pack.zip). On that page, click the **Download raw file** button (⬇).

**Works with:** MTR 4.0.5 or newer

![The display on its pole](thumbnail.png)

## Objects

Place an **Eye Candy** block from MTR, open it and pick one of these:

| In MTR's eye candy list | What it is |
|---|---|
| GO Platform Display 1–4 (on a pole) | Free-standing on a post, screen at eye level above the platform. |
| GO Platform Display 1–4 (hangs below the block) | Hangs from two rods: place the block right under a canopy or ceiling. |
| GO Platform Display 1–4 (wall-mounted) | The housing alone, to put against a wall or column. |

The number is the platform shown in the top bar ("Platform | Quai 2"). Turn or shift it with the eye candy block's own settings.

## Features

- Deep grey weatherproof housing with a thin light frame, a stepped rain hood and the small sensor under the screen, after the screens on GO platforms.
- The screen as it looks in a photo of the real display: train icon, platform and accessibility symbol,
  the GO logo and clock, the next train (15:41 **LW** Lakeshore West to West Harbour) with its stops,
  "Arrived / Arrivé", "12 Coaches | Voitures" and a bilingual service notice at the bottom.
- The screen is painted at high resolution so the small text stays readable up close.

The eye candy screen is a **picture, not live**: MTR 4 eye candy is a fixed model, so it can't show your
world's trains or the real time. For live arrivals, use the live display below.

## Live display

The pack also restyles MTR's own **PIDS (single arrival)** block as a GO display: a deep grey housing with a
rain hood on a grey cabinet, a landscape screen, and the "Platform | Quai" top bar with the accessibility symbol and GO logo. MTR fills the screen
with your world's next train, the way the real screen shows it:

- minutes to arrival and the platform;
- route number and destination, e.g. `LW West Harbour` (give the route a number in MTR's route settings);
- the first four stops it calls at.

Good to know:

- It replaces **every** single-arrival PIDS in the world. MTR's other PIDS keep their look.
- The block is placed two high: the cabinet fills the lower block, the screen sits on top at eye level and
  reaches one block to the right.
- MTR lists up to ten stops and the coach count below them; the cabinet covers those rows so the screen stays
  landscape like the real one. Trains with more than four stops show only the first four.
- MTR draws the train's text itself, in its own pixel font, orange (the coach count in red), in a narrow column
  on the left. A resource pack can't change that.
- The pack blanks MTR's "Stops at" line so the stops follow the destination, and renames the coach count
  "Coaches | Voitures" (seen on MTR's other PIDS).

![Live display with sample arrivals](preview-live.png)

![All three mountings](preview-variants.png)

![The screen](preview-screen.png)

## Credits

- Models, textures and pack: [@TonyD365](https://github.com/TonyD365), made from scratch after photos of the real displays.

Unofficial fan work, not affiliated with Metrolinx or GO Transit.
