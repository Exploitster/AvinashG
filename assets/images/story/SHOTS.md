# Story mode: shot list

Every file in this folder is published to `docs/images/story/` by the build.
A chapter plays a clip only once it is listed in `STORY_VIDEO` in
`design/avinash-console.html`, for example:

```js
var STORY_VIDEO = { open: "open", turn: "turn", beyond: "beyond", close: "close" };
```

For each listed chapter, put two files here:

- `<name>.mp4`: H.264, 16:9, 6–10 s, no audio track (the narration plays over it), under about 4 MB.
- `<name>.webp`: the first frame, used as the poster and as the fallback.

## Rules for every shot

- **Mood:** these are mood plates behind the narration, not illustrations of the résumé, so nothing in a shot claims a fact the site doesn't state.
- **People:** a rider or trekker is always seen from behind, in silhouette, or far away. No identifiable face, and nothing that passes for a real person.
- **Text and branding:** no text, no logos and no brand marks anywhere in frame. Logos stay on the still frames.
- **Look:** 35mm film look, natural light, gentle grain and slow camera moves. Never fast cuts.
- **Prompt ending:** end each prompt with `cinematic, shallow depth of field, anamorphic, no text, no logos`.

## Shots

| Chapter | File | Prompt |
| --- | --- | --- |
| `open`: Fourteen thousand feet | `open` | Dawn on a high Himalayan pass in Himachal Pradesh, a lone trekker seen from behind carrying a heavy expedition backpack, climbing a narrow rocky trail, thin mist, low sun breaking over snow ridges, slow drone push-in from behind and above |
| `pune`: The wrong first question | `pune` | Night in a college hostel room in Pune, rain on the window, a laptop screen's glow lighting lines of code reflected in the glass, slow dolly toward the window, city lights blurred beyond |
| `fest`: No budget, no mandate | `fest` | Timelapse at dawn on an empty college ground as stalls, banners and string lights go up, figures moving fast and small in the distance, morning light sweeping across |
| `aiesec`: The world went quiet | `aiesec` | 2020 lockdown, an empty city street seen from an apartment window at dusk, a laptop with a grid of video calls glowing in the foreground, still air, slow rack focus from the street to the screen |
| `turn`: The turn | `turn` | A motorcycle seen from behind leaning into a hairpin bend on a winding mountain road, golden hour, camera tracking alongside then letting it go round the corner |
| `yapita`: Will anyone use it? | `yapita` | Close-up of hands holding a phone in soft morning light in a calm clinic waiting room, abstract soft interface glow on the face of the screen, shallow focus |
| `cordelia`: A cruise line with no app | `cordelia` | Aerial of a white cruise ship crossing the Arabian Sea off Mumbai at golden hour, long wake behind it, slow orbit |
| `chat360`: Make the machine sound human | `chat360` | A sound waveform made of light pulsing across a dark room, thousands of faint phone-call lines converging into one clean voice wave, slow push-in, teal and amber |
| `nosh`: Every metric is personal | `nosh` | A small warm café in Mumbai at night, steam rising from a coffee cup on a wooden table, soft chatter-blur of people in the background, rain outside the glass, slow push-in |
| `fusion`: Decks for the executive room | `fusion` | An empty executive boardroom at dusk, city skyline through the glass, a projector beam lighting dust in the air, slow lateral slide |
| `beyond`: The long way round | `beyond` | A lone motorcyclist seen from behind riding a long empty highway from the dry plains of Rajasthan toward the green Parvati valley, pine forest and a river below, camera rising from behind the rider into a wide aerial |
| `now`: The next chapter | `now` | Gurugram at blue hour, glass towers lighting up one by one, a slow aerial drift toward a modern campus, calm traffic trails below |
| `close`: That's the story so far | `close` | A motorcycle parked on an open mountain road at sunrise, a rider in silhouette standing beside it looking out over the valley, camera slowly rising and pulling back to reveal the road ahead |

## Generating (inference.sh)

This uses the `ai-video-generation` skill's CLI, `belt`, and needs `belt login` first:

```bash
belt app run google/veo-3-1-fast --input '{"prompt": "<prompt from the table>", "aspect_ratio": "16:9", "duration": 8}'
```

Kling (`klingai/video-v4`) and Seedance (`bytedance/seedance-2-5`) are the cinematic alternatives. Strip any audio and make the poster with:

```bash
ffmpeg -i clip.mp4 -an -c:v libx264 -crf 26 -preset slow -movflags +faststart -vf scale=1280:-2 <name>.mp4
```

```bash
ffmpeg -i <name>.mp4 -frames:v 1 -c:v libwebp -quality 80 <name>.webp
```

## Voice-over

The narrator is the visitor's best built-in voice unless recorded lines are present.

**Recording:** for a voice-actor read, record or generate one file per line, named `<chapter id>-<line number>.mp3` (`open-1.mp3`, `open-2.mp3`, …), and set `STORY_AUDIO = "images/story"`.

**Direction:** each line in `STORY` has a mood (hush, punch, lift, warm), and every `…` is a held beat. Those are the actor's directions.
