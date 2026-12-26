![Surfing Poverty](assets/banner.svg)

**▶ [Play free](https://games.sensicode99.com/surfing-poverty/)** · 📱 Mobile ready · [MIT License](LICENSE) · [All SensiCode99 games](https://games.sensicode99.com)

# 🏄 Surfing Poverty

An original 3D buddy-surf game set at **Poverty Beach in Cape May, New Jersey** — a real stretch of sand at the north end of town where no lifeguard ever sits. So you don't surf it alone.

## The game

You are not Pete. You're just a surfer who showed up at dawn — and Pete is already there. He's the peaceful long-haired man — clean-cut hippie, hair falling all the way to his hips, tidy beard, cream linen shirt and wooden beads — standing by the **POVERTY BEACH · CAPE MAY** sign with his board in the sand. You start the day out back beside him; the first time you wipe out he pulls you in, and you meet properly in a real 3D scene on the beach — he says hello (he never says the same thing twice — his dialogue is randomized every run), and you paddle back out together, because out here your buddy *is* your lifeguard. Pete is relentlessly positive: he carries **100 affirmations** and has one for every situation — paddling out, riding, inside the barrel, wipeouts, lulls, small waves, big sets, and whatever the weather is doing.

The weather is different every run too — Golden Dawn, Bright Morning, Overcast, Misty, Sunset, or a Passing Shower — and it changes the light, the water, and the size of the sets.

Ride procedurally rolling waves side by side with Pete: carve along the face, trim up and down, and hold the glowing **pocket** to build your combo. Every third wave pitches a **barrel** — be in the pocket when the lip throws and you're *in the tube*: camera pushed in close, light shimmering through the curl, spit streaming past, score ticking fast. Wipe out, and Pete paddles over and pulls you back onto your board. Three wipeouts, and Pete calls it a day — kindly. The day ends the way it should: the two of you sitting on the empty lifeguard stand, boards stuck in the sand, watching the light change.

## How to play

- **You start in the water:** a run opens in the lineup, and the first wave of the day rolls in fast, so a first ride lands inside the first half-minute.
- **Meet Pete:** wipe out once and Pete pulls you in — then he introduces himself properly on the sand. SPACE / ENTER or the TAP button advances his lines; after the third, you paddle out together. The **⏩ SKIP TO THE SURF** button on screen during his intro drops you straight back into the lineup.
- **Paddle:** SPACE / TAP paddles hard and meets the incoming wave sooner.
- **Carve:** ◀ ▶ or A / D steers you along the wave face — with momentum: speed builds as you drive, coasts out when you let go, and a hard slash back across your own speed throws a rooster tail of spray (and you can hear the board hiss harder). The pocket drifts — chase it, don't outrun it.
- **The wave is alive:** it breaks progressively — a break point travels down the line with the pocket. Ahead of it the face stands tall and smooth; at it, the lip pitches and throws spray; behind it the section has already broken into churning whitewater that slowly washes out. Ride the unbroken face — behind the break the wave has already collapsed.
- **Trim:** ▲ ▼ or W / S moves you up and down the face. The pocket sits high — around the upper third. Sag too low and you bog down; climb too high and you go over the falls.
- **The tube:** on barrel waves (watch for the callout), hold the pocket as the lip throws. Stay in the pocket inside the tube for fast bonus ticks and a clean-exit TUBE BONUS. Pete will throw you a shaka. 🤙
- **Wipeouts:** leave the face either way and you're in the wash. Pete saves you — twice. The third one ends the run.
- **Score** builds from riding, carving, combo (up to ×8 in the pocket) and tube time. Your best is saved, and a Top-10 finish earns a spot on the hub leaderboard.

## Controls

| Action | Desktop | Mobile |
|---|---|---|
| Talk to Pete / paddle hard | SPACE or ENTER | TAP button |
| Skip the intro | ⏩ SKIP TO THE SURF button | ⏩ SKIP TO THE SURF button |
| Carve along the face | ◀ ▶ or A / D | ◀ ▶ buttons |
| Trim up / down the face | ▲ ▼ or W / S | ▲ ▼ buttons |
| Mute music / sound | M | 🎵 MUSIC button |
| Start / surf again | Click the button | Tap the button |

## Tech

One self-contained `index.html` (~830 KB) — Three.js (r160, official minified build) embedded inline, zero CDN, zero external assets; every mesh, texture and sound is generated in code. Characters, the hero wave with its morphing lip and traveling break point, the barrel rig, weather presets and the score/combo system are all procedural. The sound is a generative sleep-Hz soundscape — soft sine tones and a sparse, quiet melody over a periodic ocean wash, with water in your ears while you paddle and rushing water inside the barrel — synthesized live with WebAudio. No build step, no dependencies, works offline. Just open the file in a browser.

Play it on the games hub: https://games.sensicode99.com

## License

MIT — see [LICENSE](LICENSE). Copyright (c) 2026 SensiCode99.
