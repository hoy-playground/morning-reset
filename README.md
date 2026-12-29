# Morning Reset

**A six-minute, eyes-closed morning ritual with singing bowls and a guide who speaks Kannada, Hindi, Telugu or English.** By Align Wellness, for the Sarvam Year-End Hackathon.

**Short on time? Try the two-minute version: https://morning-reset-i9n5.vercel.app/?quick=1** (use headphones)

The full six minutes: https://morning-reset-i9n5.vercel.app

Watch the demo video (1 min 37 s, in Kannada with English text): https://x.com/hoysala_g/status/2137111983006892205

You tap how you woke up, or say it in your own words. The app then guides your breathing, plays a short sound bath and leaves you with one sentence for the day. The guide's words are new each morning.

## How Sarvam AI is used

| Product | Job in the app | Code |
| --- | --- | --- |
| Sarvam 105B | Writes three drafts of the guide's lines each morning, directly in the person's language, to suit the mood and their own words. Writes whole guided meditations, and the card's line to suit how they feel afterwards | `writeLines`, `writeMeditation`, `writeCard` |
| Mayura | Turns every draft line back into English for a second word check, after the first one in its own language | `toEnglish` |
| Prism | Chooses the session and notices if someone may need help. Also reads each line in its own language, blocks anything unsuitable and judges how natural and kind it sounds, so only the best is spoken | `readMood`, `rate` |
| Instant Voice Cloning | Speaks every line in one real person's voice, used with permission, in all four languages | `speakCloned` |
| Bulbul | Backup voice, so the guide is never silent | `speakBulbul` |
| Saaras | Understands a spoken answer, both in the person's language and in English | `transcribe` |
| Language identification | Recognises which language was spoken, and the guide follows | `identify` |
| Transliteration | Shows Hindi in English letters, used only when it matches the original's sounds | `romanise` |

All of these calls are in [`lib/sarvam.ts`](lib/sarvam.ts).

## Built to be calm and careful

- **Two taps to begin.** Say how you woke up, then sit or lie down, and the sound bath starts. Breathing exercises and meditations are under More practices.
- **Sit or lie down.** People choose how to rest, and the guide settles them into that position.
- **A sound bath you can see.** Seven bowls surround a resting figure. Each one glows and ripples when it is struck, timed to the real recordings.
- **Guided meditation that grows with you.** Breath awareness, body scan, loving-kindness or gratitude. It starts at 3 minutes and adds one after every three finished sittings, up to 10. Sarvam writes the whole script fresh each time. Add `?minutes=10` to the address to preview a long one.
- **A protected voice.** The guide is a real person's cloned voice, so the server speaks only words it has just written and checked.
- **Six moods, six places.** Feeling good opens a marigold garden, and an ordinary morning opens a quiet beach. The others are a river at dusk, a forest at first light, a courtyard and a lamp-lit room. Each has its own bowls and real nature sound.
- **You can see it listening.** The circle grows with your voice, the app shows the words it heard, and it says plainly if the microphone is blocked or silent.
- **A calm mix.** The voice and bowls lead. Nature stays about 20 decibels behind and steps back further whenever the guide speaks.
- **Sound around you.** With headphones, each bowl rings from where it sits in the picture.
- **Made for closed eyes.** The screen darkens during the sound bath and the meditations. A tap brings it back.
- **Read it your way.** Kannada, Hindi and Telugu can all be shown in English letters.
- **An ending that lets you go gently.** After the bowls come one new sentence for the day and three short affirmations, each with a silence to repeat it in. One changes with the weekday. Then a last bowl rings out, the guide brings you back, and nature carries on softly under the next screen. The session waits for the sound, never the other way round.
- **It always finishes.** The whole session is scheduled on the phone at the start. If Sarvam or the internet fails, it carries on with fixed lines.
- **Code sets the breathing, not AI.** About two minutes of gentle breaths, with no holds, guided to the very last one. The cues are so short that a cloned voice can wander, so Saaras listens to three takes and the best one is used. Box breathing (4 · 4 · 4 · 4) is under More practices, with a caution, and is never suggested.
- **Nature breathes with you.** No bowls play during the breathing. A breeze and the sounds of the place rise on the inhale and fall on the exhale.
- **Every practice has its own picture.** Box breathing follows a square, gentle breathing opens a flower, and each meditation has its own: drifting air, a light that scans the body, a lotus, or lamps on water.
- **A card for the day.** Say how you feel at the end, and Sarvam writes one line to suit it, on a picture to save or share.
- **Feedback in one line.** After the card, people can write how it was and send it from their own apps. The app never receives or keeps it.
- **No medical claims.** Every AI line passes three checks before it is spoken: a word check in its own language, Prism reading the original, and a word check on Mayura's translation. A line that fails any of them is replaced.
- **Help is close by.** If a spoken answer suggests a crisis, no session starts and India's free Tele MANAS line (14416) is shown instead.
- **Private by design.** No account. Recordings and transcripts are never stored. Voice has its own consent and is optional.

This is a relaxation routine, not medical care.

## Run it yourself

You need Node 22.18 or later and a [Sarvam API key](https://indus.sarvam.ai/key-management).

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill it in:
   - `SARVAM_API_KEY`: your key
   - `SARVAM_VOICE_ID`: a voice saved in Content Studio, starting with `svc-`. Leave it empty to use Bulbul.
3. `npm run dev`, then open http://localhost:3000

**To deploy on Vercel:** import this repo, add the same two variables, and deploy.

- `/test` tests your microphone, and checks every Sarvam product one language at a time.
- Add `?quick=1` to the address for a two-minute preview session.
- `npm test` runs the checks on timing, wording and safety.

## Sounds

Every bowl you hear was played and recorded by the Align Wellness practitioner. They are in `public/sounds`:

- `bath-settle.mp3`, `bath-lift.mp3`, `bath-focus.mp3` and `bath-ease.mp3`: a different stretch of live playing for each mood
- `bath-glad.mp3` and `bath-even.mp3`: strikes from the same playing, arranged into two new sequences
- `low.mp3`, `mid.mp3`, `high.mp3` and `close.mp3`: single strikes for the opening, the sound test and the end

The bowl recordings are not licensed for reuse. If one can't load, a simple tone takes its place.

The nature sounds, `place-*.mp3` and `breeze.mp3`, are edited from free recordings: birds by kvgarlic, a stream by gluckose and wind by felix.blume (all CC0, Freesound), and crickets by Lisa Redfern and a fire by ezwa (both public domain, SoundBible). The sea is edited from [waves by Luftrum](https://freesound.org/people/Luftrum/sounds/48412/) (Freesound, Creative Commons Attribution). They were collected by the [Blanket](https://github.com/rafaelmardojai/blanket) project.

## More

- [`SPEC.md`](SPEC.md): the full specification
- [`design-reference.html`](design-reference.html): the design prototype's source

The Kannada, Hindi and Telugu text is still being checked by native speakers.
