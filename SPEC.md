# Morning Reset build spec

## What we are building

Morning Reset is a six-minute, eyes-closed morning ritual in Kannada, Hindi, Telugu or English. You tap how you woke up, or say it aloud, and it plays guided breathing and real singing bowls to suit that mood.

- **For:** people who want a calm start but won’t read a screen or browse a meditation library.
- **Different because:** the bowls are real recordings from a sound bath practitioner, and the guide’s words are new each morning.
- **Later:** a take-home morning practice for sound bath guests and corporate wellness clients.

**Done means:** a first-time user opens a link on a phone, agrees to the short notice, taps or says a mood, closes their eyes and finishes a full session without touching the screen again.

**Look:** earth and leaf. Moods are arched windows into six places (a marigold garden at sunrise, a quiet beach, a river at dusk, a forest at first light, a courtyard, a lamp-lit room) on a screen of early light and leaf shadows; the chosen place then fills the steps before and after the session; before a session, people choose to sit or lie down; the session is dark, with a figure in that position among seven bowls that glow and ripple as they are struck, and a soft light that follows the breath. `design-reference.html` holds every screen, colour and line of text. The line “Morning Reset by Align Wellness” appears above the greeting on the first-visit and mood screens, in English in every language.

## The six-minute session

The first screen asks “How did you wake up today?” and shows six mood buttons. Tapping one starts the session. A microphone button below them, “Or say it”, lets people answer in their own words.

| Button | Session mood | Breathing (in / out) | Bowls |
| --- | --- | --- | --- |
| Feeling good | Glad | 4 s / 6 s, 12 rounds | Mid and high, playful |
| Just okay | Even | 5 s / 7 s, 10 rounds | Low and mid, widely spaced |
| Restless | Settle | 5 s / 7 s, 10 rounds | Low, sparse |
| Tired | Lift | 4 s / 6 s, 12 rounds | Mid and high, brighter |
| Busy day ahead | Focus | 4 s / 6 s, 12 rounds | Mid and high, evenly spaced |
| Feeling low | Ease | 5 s / 7 s, 10 rounds | Low and mid, warm |

A session lasts about six minutes and never ends while anything is still sounding. The breathing part lasts 2:00 and always finishes its last out-breath, with four quiet seconds after it. Box breathing (4 s in, hold, out, hold) runs for eight rounds. It plays only if the person chooses it.

| Time | Part | What the user hears | What changes |
| --- | --- | --- | --- |
| 0:00–0:40 | Arrive | One bowl strike, then a pre-made greeting for the chosen mood | Greeting and bowl; the decay covers the wait for new lines |
| 0:40–1:00 | Settle in | One line that meets the mood, one line to settle the body | Both lines, new each day |
| 1:00–3:00 | Breathe | Guided breaths with nature sound rising and falling, and no bowls. Every breath is spoken, a little more softly each round | Pace and place |
| 3:04–4:21 | Sound bath | Layered bowls, no speech | Bowls and density |
| 4:21–4:36 | Intention | One sentence to carry into the day | The sentence, new each day |
| 4:36–5:12 | Affirmations | An invitation, then three short “I” sentences, each with a silence to repeat it in: two for the mood and one for the weekday | The weekday line |
| 5:12–5:29 | Close | The last bowl, left to ring out | Nothing |
| 5:29–5:51 | Return | “Slowly come back… open your eyes”, then nature alone, which fades under the next screen | Nothing |

After the chime, the screen shows “How do you feel now?” with four choices: Calm, Fresh, Focused, Still heavy. Each leads to a card for the day with the chosen place and one new line. “Still heavy” also offers the help line. The answer is saved with the streak.

**First-screen question in Kannada:** "ಶುಭೋದಯ. ಇವತ್ತು ಎದ್ದಾಗ ಹೇಗನ್ನಿಸಿತು?" Read every Kannada line aloud and correct it by ear before generating the final audio.

**Draft screen text in all four languages.** A native speaker should check each column before launch.

| English | Kannada | Hindi | Telugu |
| --- | --- | --- | --- |
| Good morning. How did you wake up today? | ಶುಭೋದಯ. ಇವತ್ತು ಎದ್ದಾಗ ಹೇಗನ್ನಿಸಿತು? | सुप्रभात। आज उठकर कैसा लगा? | శుభోదయం. ఈ రోజు లేవగానే ఎలా అనిపించింది? |
| Restless | ಚಡಪಡಿಕೆ | बेचैनी | అశాంతి |
| Tired | ಆಯಾಸ | थकान | అలసట |
| Busy day ahead | ಇಂದು ತುಂಬಾ ಕೆಲಸ | आज बहुत काम है | ఈ రోజు చాలా పని |
| Feeling low | ಮನಸ್ಸು ಭಾರ | मन भारी है | మనసు భారంగా ఉంది |

The app remembers the last language used. Changing it changes the screen text and the guide’s voice together.

Anyone who doesn’t want to choose can tap a small “Just start” link, which plays the ease session.

### If the user speaks instead

1. The first tap on the microphone shows the voice consent screen. Later taps skip it.
2. The app records for up to 15 seconds and stops on silence or on “Done”. No bowls play while it listens.
3. Saaras turns the speech into text, and Prism picks one of the six moods.
4. The session starts, and the guide’s first line reflects what the person said.

If the app can’t tell the mood, or hears nothing, it returns to the mood buttons. If Prism flags distress, no session starts and the help screen opens.

## Scope

Build one excellent session, not a library.

**Must have**

- Phone web app with six mood buttons, an optional microphone and a language switch: Kannada, Hindi, Telugu, English
- New guide lines each morning, based on mood and weekday
- Six session moods: glad, even, settle, lift, focus, ease
- Real bowl recordings mixed under the voice
- Streak and end-of-session answer, stored on the phone
- One real person’s cloned voice as the guide, used with permission, in all four languages, with a Bulbul voice as backup
- First-visit consent, separate voice consent and a full notice

**Later, if time allows**

- A shareable card showing the streak

**Leave out**

- Listening during the session, accounts, payments, app store builds, reminders
- AI-generated music

**Guided meditation**

The sound bath is always the main path. Breathing exercises and guided meditations are under More practices: breath awareness, body scan, loving-kindness or gratitude, with one suggested for each mood. It lasts 3 minutes at first and grows by one minute after every three finished sittings, up to 10. Nature plays throughout, with one bowl to begin and one to end. Sarvam 105B writes every step, in six fixed stages; Mayura and Prism check them; and a fixed line covers any that fail. The closing words are always fixed.

**If something fails, the session still plays**

| Failure | What happens |
| --- | --- |
| Microphone refused or silent, Sarvam unreachable, or speech not understood | Return to the mood buttons, with a message that says which |
| Any Sarvam call fails, or lines are not ready by 0:40 | Use the pre-made lines for the chosen mood |
| Network drops mid-session | Continue from audio already on the phone |

## Sound library

All sounds come from one recording made by the Align Wellness practitioner. Four moods have their own 75-second stretch of continuous playing for the sound bath, with no speech in it. The glad and even moods use strikes from the same stretch, arranged into new sequences. Four single strikes serve the opening, the breathing and the close.

## Architecture

The phone plays a session it can finish alone; Sarvam prepares that day’s lines in the first 40 seconds.

*Diagram: The phone runs the session; Sarvam only shapes it (architecture · mood tap to voice clips)*

Phone browser\
Your server, holding the Sarvam key\
Tap a mood, or say it · Voice needs its own · consent first\
Sound library · Your bowls, breath cues · and pre-made voice lines\
Session player · One audio clock for · timing and fades\
Saaras v4 · Turns speech into text\
Sarvam Prism · Picks the mood; distress · opens the help screen\
Sarvam 105B · Writes three short · lines in English\
Mayura · Turns them into · the chosen language\
Cloned voice · Speaks each line · as its own clip\
tapped mood\
spoken answer\
three voice clips

**Stack:** a Next.js web app in TypeScript, hosted on Vercel, with Web Audio for playback. The Sarvam key stays in a server environment variable and never reaches the browser or the public repo.

### Sarvam calls

| Step | Model | Endpoint | Settings that matter |
| --- | --- | --- | --- |
| If spoken: turn speech into text | saaras:v4 | POST /speech-to-text | mode: translate, straight to English; WebM and MP4 accepted; 30 seconds at most |
| If spoken: pick the mood, check for distress | sarvam-prism | POST /v2/systemone | One choice question; one yes/no (noul) question, flagged from 0.3 upwards |
| Write three drafts directly in the chosen language | `sarvam-105b` | `POST /v2/chat/completions` | `response_format: json_schema`, strict |
| Turn each line back into English for the safety check | `mayura:v1` | `POST /translate` | `mode: formal`, because the colloquial modes mix in English words; 1,000 characters at most; skipped for English |
| Speak them in the guide’s voice | Instant Voice Cloning (beta) | POST /voices/clone | Saved voice\_id; pace 0.5–2.0, start at 0.8; 1,000 characters at most |
| Backup voice if cloning fails | `bulbul:v3` | `POST /text-to-speech` | `pace` 0.5–2.0, start at 0.8; `kn-IN`, hi-IN, te-IN or `en-IN` |

Each line is written directly in its language, turned back into English by Mayura for one shared word check, and scored by Prism. Lines that fail, or score below 1.2 out of 2, give way to a fixed line.

### Three design rules

1. **Timing belongs to the player.** Bulbul has no SSML or pause tag, so never ask it for silence. Generate one clip per line and schedule each on the audio clock.
2. **Code sets breath counts.** The language model writes words only. It never chooses breathing lengths, session length or bowls.
3. **Fixed lines are made once.** Generate greetings, breath cues and fallback lines during development and ship them as files. Only three lines per session are generated live.

### Session plan returned by the server

```json
{
  "mood": "settle",
  "language": "kn-IN",
  "lines": {
    "meet": "A restless start is fine. There is nowhere to rush to.",
    "settle": "Let your shoulders drop, and feel the chair hold you.",
    "intention": "Today, one thing at a time."
  },
  "audio": { "meet": "base64", "settle": "base64", "intention": "base64" }
}
```

The request sends mood, language and weekday, plus the recording if the person chose to speak. The server discards the recording and its text once the lines are written. Each line has at most 18 words, uses no medical language and makes no promise about results. The server rejects any line containing a word from the avoid list and uses the pre-made one.

**Record your voice first.** The simplest way is Sarvam’s Content Studio, which records about 10 seconds in the browser and saves the voice. Its voice ID goes in the server variable SARVAM\_VOICE\_ID. Record only you speaking, slowly and softly, with no bowls or background noise. The clip’s language doesn’t have to match the output, so one recording covers all four languages. Listen to each language with a native speaker, and use a Bulbul voice for any that sounds wrong.

## Safety, claims and privacy

Morning Reset is a relaxation routine, not treatment, and the app should say so on its first screen.

- **Breathing:** gentle in and out by default. Box breathing has four-second holds, shows a caution and is never suggested or pre-selected. No rapid breathing.
- **First-screen note:** “Do this sitting or lying down, never while driving. Breathe normally and stop if you feel dizzy or unwell. If you are pregnant or have a heart, lung or seizure condition, or sound sensitivity, ask your doctor first.”
- **Distress in speech:** Prism checks every spoken answer for signs of risk or crisis. The low threshold of 0.3 makes the app lean towards offering help. No automatic check is reliable enough to replace the help link.
- **Finding help:** a small “Need to talk to someone?” link sits on the first and last screens. It also appears clearly after “Feeling low” sessions and “Not better” answers.
- **Help screen:** shown in the chosen language, with a tap-to-call link to [Tele MANAS, 14416](https://pib.gov.in/PressReleasePage.aspx?PRID=1866498), India’s free 24-hour mental health line, and 112 for immediate danger. Use fixed wording, never generated text.
- **Words to use:** calm, routine, rest, fresh start. **Words to avoid:** heal, cure, treat, therapy, detox, anxiety relief.
- **Privacy:** voice is recorded only after a tap and is not kept by the app. The streak, end-of-session answers and consent choices stay on the phone. Sarvam’s speech page says it keeps no audio by default and doesn’t train on it, but its privacy policy lists audio inputs and model training more broadly. Get written confirmation from Sarvam before using this with clients.

## Disclaimer and consent

The app asks for consent twice, each time only for what is needed next. The mood buttons always work without the microphone.

| When | What the person agrees to | How |
| --- | --- | --- |
| First visit | Safety points, not medical care, aged 18 or older, basic data use | Unticked box, then Continue |
| First tap on the microphone | Recording up to 15 seconds and sending it to Sarvam | Separate “Allow microphone” button |
| Any time later | Turning the microphone off, or reading the full notice | “Before you begin” screen |

Save the notice version and the date of each choice on the phone. Ask again if the notice changes.

### Full notice, draft 1

A lawyer should review this before real clients use the app. Translate it only after the English is final.

**What this app is.** Morning Reset is run by Align Wellness. It offers guided breathing and singing-bowl sound for relaxation. It is not medical or mental health care, and results are not promised.

**Before you use it.** You must be 18 or older. Sit or lie down, and never use it while driving. Breathe normally and stop if you feel dizzy or unwell. Ask your doctor first if you are pregnant, have a heart, lung or seizure condition, or are sensitive to sound.

**What we use, and why.** Your mood, language and the day of the week, to prepare your session. If you choose to speak, up to 15 seconds of your voice and the words in it, to find your mood and to notice if you may need help.

**Who receives it.** Align Wellness’s server and Sarvam AI, which processes speech and creates the guide’s voice. The guide’s voice is an AI copy of a real person’s voice, used with permission.

**What we keep.** We keep no recording and no transcript. Your streak, answers and consent choices stay on your phone, and clearing the browser’s data removes them.

**Changing your mind.** Turn the microphone off at any time under “Before you begin”. The mood buttons will still work.

**Questions or complaints.** Write to Align Wellness at \[CONTACT EMAIL\]. You may also complain to the Data Protection Board of India.

**If you need help now.** Call Tele MANAS on 14416, free at any hour. In immediate danger, call 112.

### Why it is built this way

India’s data protection rules call for a clear, standalone notice that lists each item of data and its purpose, and says how to withdraw consent. These notice duties are [reported to apply from 13 May 2027](https://www.privacyosglobal.com/dpdp-rules-2025). Building to them now avoids rework.

## Acceptance tests

- [ ] The session finishes every breath, word and bowl before the next screen, on Android Chrome and iPhone Safari
- [ ] No gap, click or abrupt cut between bowls
- [ ] The browser asks for the microphone only after voice consent, and the app works fully without it
- [ ] Turning the network off at 1:30 doesn’t stop the session
- [ ] The same mood on two days gives different lines
- [ ] The screen stays awake, or audio continues if it locks
- [ ] The API key isn’t in the repo or in browser traffic
- [ ] The help link shows after “Feeling low” and “Not better”, and both numbers dial
- [ ] A native speaker has approved the screen text and voice in each language
- [ ] No feature opens before the first-visit box is ticked
- [ ] A spoken sentence expressing serious distress opens the help screen, tested in all four languages
- [ ] Turning the microphone off makes the next tap ask for consent again

## Sources

Checked on 23 December 2026:

- [Sarvam models](https://docs.sarvam.ai/api/getting-started/models): model names and languages
- [Bulbul](https://docs.sarvam.ai/api/models/bulbul): pace range and no SSML support
- [Text processing](https://docs.sarvam.ai/api/api-guides-tutorials/text-processing): translation modes and limits
- [Voice cloning](https://docs.sarvam.ai/api-reference/voice-cloning/clone): limits, languages and pace
- [Speech to text](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/overview) and [Decisions API](https://docs.sarvam.ai/api/token-factory/decisions-api): voice input
- Sarvam’s [speech page](https://www.sarvam.ai/speech-to-text) and [privacy policy](https://www.sarvam.ai/privacy-policy): data handling, from search extracts
