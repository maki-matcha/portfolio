# Maki animation notes

These are lessons from pixel-art tutorials, applied to Maki's sprites (32×49 frames). Each item notes which Maki animation uses it.

## Walk ("Simple Walk Cycle Animation", Alexey Lugovoy)
- The in-between frame rises 1 px and the contact frames drop 1 px. Shade the far leg where the legs overlap.
- Whites are slightly blue-tinted, never pure white. Shadows are the same hue, darker and a little more saturated.
- Walk and run are drawn in three-quarter view, so the face and jacket front stay visible. The head turns toward the direction of travel.
- Add a casual variant with the hand in the pocket.

## Jump ("Animation Basics - Jumping", Lukas Irzl)
- Start from plain up-and-down movement, then layer the principles on top.
- **Anticipation:** a short crouch (squash) before take-off, and another after landing.
- **Stretch** while moving fast (rise and fall), and return to normal at the peak.
- **Secondary action:** dust puffs at take-off and landing, and the jacket and hair trail the body.
- **Double jump:** tuck into a ball (spin) at the second jump.

## Squash and stretch ("Squash and Stretch with Aseprite", Maxwell Vador)
- **Keep the volume:** when he gets taller he gets narrower, and vice versa. Maki is pixel art, so for him this means 1–2 px of change, not reshaping the whole sprite.
- **Fast in:** reach the full landing squash within 2 frames. Add one frame of slight hold, then spring back through a normal-size frame.
- **Ease into the peak:** slow near the top, fast near the ground. The fall starts slow and speeds up.
- A rebound or bounce never goes as high as the drop.
- **Amount sets the material:** a big squash feels like a water balloon and a small one like a tennis ball. Maki should feel like a tennis ball.
- Animate key poses "on twos" and add in-betweens only where the timing needs them.

## Idle ("Simple Character Idle Animation", AdamCYounis)
- At 64 px or smaller, even 1 px of bob reads as big. Keep breathing subtle so he doesn't look out of breath.
- Two key states, inhale and exhale: move everything above the hips down 1 px.
- **Hold, then breathe:** hold the still pose for 1–2 s, play the breath, then return to the hold. Don't loop the breath constantly.
- **Soften the transition:** step part of the move through mid-tones (sub-pixel) over about 3 frames. Start at the chest and work outward to the limbs.
- **Hands lag the body:** they react a couple of frames late, moving outward rather than down. The last moves land almost at the end, then settle.
- **Hair:** when the body drops, the hair flares out, dips, and settles over 2 frames. A slight cartoon bounce is fine.
- **Legs keep their silhouette:** only the shadow shifts.
- Bigger expressive moves (shifting weight, looking around) go in roughly every 5 s, which is our fidget timer.

## Climb ("How to Animate Climbing a Ladder", AnxiousCynic, 3D Mine-imator, improvised)
- It works like a walk cycle: mirror the pose for the other half.
- **Planted hands and feet don't slide:** one arm pulls and the opposite leg pushes, and the gripping hand stays on its spot.
- The reaching arm bends as it goes up, the head tilts up toward the goal, and the body moves up in a small bump on each push.

## Dances
- No useful tutorial was found. Use the walk and run method: plan key poses on the beat, then add in-betweens.

## Pulling up at a corner ("New Ledge Pull Up" clip, 3D game)
- Hang (long) -> quick pull, chest to edge -> arms press down, hips at edge -> knee over -> crouch -> stand.
- Hands stay planted on the edge; each pose stores where the hands are so the runtime lines them up.

## Landing from a height ("Body Mechanics: Jumping and Landing", Animation Mentor)
- One leg leads: it reaches down and touches first, for a one-two feel.
- Deep squash on impact with a hand on the ground (one-knee hero landing).
- The head lags the hips: hips start rising while the head still dips, then it ricochets up, overshoots and settles.

## Swinging ("How Spider-Man's Web-Swinging Works", Capeworks): physics and timing only
- Six beats: shot, tug, bottom, release, rise, landing. Kept original: a plain grapple line, his own outfit, no borrowed poses.
- Tug: the body jolts before the head moves (1-frame head lag). Bottom: the heaviest pull, body straight under the line.
- Weightless and slowest at the top, which is where the next shot goes out. A plain pendulum looks dull; the jolt, stretch and float sell it.
- The runtime pins his hand to the line and tilts him along it.

## Which landing plays
- Coming in fast sideways (e.g. letting go of the line): landing roll (tuck turned a quarter at a time, 8 px forward per turn).
- A big drop (about twice his height or more): hard landing.
- Anything else: the normal landing.
