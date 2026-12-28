import type { Lang, Mood, Strike, Timeline } from "./config.ts";
import { PLAN, SINGLE } from "./config.ts";

export const STYLES = ["breath", "body", "kindness", "gratitude"] as const;
export type Style = (typeof STYLES)[number];
export const isStyle = (x: unknown): x is Style => STYLES.includes(x as Style);
export const SUGGEST: Record<Mood, Style> = { glad: "gratitude", even: "breath", settle: "body", lift: "gratitude", focus: "breath", ease: "kindness" };

export const SHORTEST = 3, LONGEST = 10, SITS_EACH = 3;
/** Practice grows by itself: one more minute after every three finished sittings. */
export const minutesFor = (sits: number) => Math.min(LONGEST, SHORTEST + Math.floor(sits / SITS_EACH));
export const sitsToGo = (sits: number) => (minutesFor(sits) >= LONGEST ? 0 : SITS_EACH - (sits % SITS_EACH));

export type Sitting = { end: number; steps: number[]; close: number; back: number };
/** The clock for one sitting. Longer sittings have more lines and also longer silences between them. */
export function sitting(minutes: number, quick = false): Sitting {
  if (quick) return { end: 92, steps: [28, 44], close: 60, back: 71 };
  const end = minutes * 60, span = end - 80, n = Math.round(span / (24 + (minutes - SHORTEST) * 2.6));
  return { end, steps: Array.from({ length: n }, (_, i) => Math.round(32 + (i * span) / n)), close: end - 38, back: end - 22 };
}
export const stepCount = (minutes: number, quick = false) => sitting(minutes, quick).steps.length;

/** Every style moves through six stages. This says which one each step belongs to. */
export const stageOf = (i: number, n: number) => (n < 2 ? 0 : Math.round((i * 5) / (n - 1)));

/** The same shape the player's other sessions use, with no breathing or sound bath in it. */
export const asTimeline = (s: Sitting): Timeline => ({ pose: 14, lines: Infinity, breathe: Infinity, rounds: 0, bath: Infinity, bathLength: 0, intention: Infinity, affirm: [], close: s.close, back: s.back, end: s.end });
export const sittingStrikes = (mood: Mood, s: Sitting): Strike[] => [{ at: 0, bowl: SINGLE[PLAN[mood].opening], force: 1 }, { at: s.close, bowl: 0, force: 1 }];

export const STAGES: Record<Style, string[]> = {
  breath: ["arriving in the body", "finding the breath", "following it in and out", "when the mind wanders", "watching without effort", "the whole body breathing"],
  body: ["forehead and eyes", "jaw, neck and shoulders", "arms and hands", "chest and belly", "hips and legs", "feet, then the whole body"],
  kindness: ["softness near the heart", "kind wishes for oneself", "kind wishes for someone dear", "kind wishes for a neighbour", "kind wishes for all beings", "resting in the warmth"],
  gratitude: ["simply being here", "one small good thing", "someone who helped", "one's own hands and feet", "water, food and light", "only the feeling of thanks"],
};

type Script = [string, string, string, string, string, string];
// Fixed scripts, used as examples for the writer and whenever a new line can't be used. Drafts for a native speaker to check.
export const SCRIPTS: Record<Lang, Record<Style, Script>> = {
  en: {
    breath: ["Feel the weight of your body, just as it is. There is nothing to fix.", "Notice where the breath touches you first. Perhaps the nose, perhaps the belly.", "Follow one breath all the way in, and all the way out.", "If the mind has wandered, that is natural. Come back gently to this breath.", "Let the breath come and go by itself. You only need to watch.", "Feel the whole body breathing. Rest here a little longer."],
    body: ["Bring your attention to your forehead and eyes. Let them be soft.", "Let the jaw loosen. Let the shoulders sink away from the ears.", "Feel your arms, all the way to the fingertips. Let them grow heavy.", "Notice the chest and belly moving. Let the belly be soft.", "Feel your hips and legs resting. Let the ground carry their weight.", "Move to the soles of your feet. Now feel the whole body at once."],
    kindness: ["Rest your attention near the heart. Let it be soft there.", "Say quietly to yourself: may I be at ease, may I be kind to myself.", "Think of someone dear to you. May they be safe, may they be happy.", "Think of someone you pass by each day. May their day go gently.", "Let the wish grow wide. May all beings live in peace.", "Let the words go. Stay with whatever warmth remains."],
    gratitude: ["Rest for a moment. You don't need to feel anything special.", "Remember one small good thing from yesterday or this morning.", "Think of someone who helped you, even a little. Thank them quietly.", "Thank your hands and feet for all they carry each day.", "Think of water, food and light. So much reaches us quietly.", "Let the thoughts go, and keep only the feeling of thanks."],
  },
  kn: {
    breath: ["ದೇಹದ ಭಾರವನ್ನು ಹಾಗೇ ಅನುಭವಿಸಿ. ಏನನ್ನೂ ಸರಿಪಡಿಸಬೇಕಿಲ್ಲ.", "ಉಸಿರು ಮೊದಲು ಎಲ್ಲಿ ತಾಗುತ್ತದೆ ಗಮನಿಸಿ. ಮೂಗಿನಲ್ಲಿ ಇರಬಹುದು, ಹೊಟ್ಟೆಯಲ್ಲಿ ಇರಬಹುದು.", "ಒಂದು ಉಸಿರು ಪೂರ್ತಿ ಒಳಗೆ ಬರುವುದನ್ನು, ಪೂರ್ತಿ ಹೊರಗೆ ಹೋಗುವುದನ್ನು ಗಮನಿಸಿ.", "ಮನಸ್ಸು ಬೇರೆ ಕಡೆ ಹೋದರೆ ಪರವಾಗಿಲ್ಲ. ಮೆಲ್ಲಗೆ ಈ ಉಸಿರಿಗೆ ಮರಳಿ ಬನ್ನಿ.", "ಉಸಿರು ತಾನಾಗಿಯೇ ಬಂದು ಹೋಗಲಿ. ನೀವು ಸುಮ್ಮನೆ ಗಮನಿಸಿದರೆ ಸಾಕು.", "ಇಡೀ ದೇಹ ಉಸಿರಾಡುವುದನ್ನು ಅನುಭವಿಸಿ. ಇನ್ನೂ ಸ್ವಲ್ಪ ಹೊತ್ತು ಹೀಗೇ ಇರಿ."],
    body: ["ಹಣೆ ಮತ್ತು ಕಣ್ಣುಗಳ ಕಡೆ ಗಮನ ತನ್ನಿ. ಅವು ಮೃದುವಾಗಿರಲಿ.", "ದವಡೆ ಸಡಿಲವಾಗಲಿ. ಭುಜಗಳು ಕೆಳಗಿಳಿಯಲಿ.", "ತೋಳುಗಳಿಂದ ಬೆರಳ ತುದಿಯವರೆಗೆ ಗಮನಿಸಿ. ಕೈಗಳು ಭಾರವಾಗಲಿ.", "ಎದೆ ಮತ್ತು ಹೊಟ್ಟೆ ಮೆಲ್ಲಗೆ ಏರಿಳಿಯುವುದನ್ನು ಗಮನಿಸಿ. ಹೊಟ್ಟೆ ಮೃದುವಾಗಿರಲಿ.", "ಸೊಂಟ ಮತ್ತು ಕಾಲುಗಳು ವಿಶ್ರಮಿಸಲಿ. ಅವುಗಳ ಭಾರವನ್ನು ನೆಲ ಹೊರಲಿ.", "ಪಾದಗಳ ಕಡೆ ಗಮನ ಕೊಡಿ. ಈಗ ಇಡೀ ದೇಹವನ್ನು ಒಟ್ಟಿಗೆ ಅನುಭವಿಸಿ."],
    kindness: ["ಎದೆಯ ಹತ್ತಿರ ಗಮನ ಇರಲಿ. ಅಲ್ಲಿ ಮೃದುತ್ವ ಇರಲಿ.", "ಮನಸ್ಸಿನಲ್ಲೇ ಹೇಳಿಕೊಳ್ಳಿ: ನಾನು ನೆಮ್ಮದಿಯಾಗಿರಲಿ, ನನ್ನ ಮೇಲೆ ನನಗೆ ಪ್ರೀತಿ ಇರಲಿ.", "ನಿಮಗೆ ಇಷ್ಟವಾದ ಒಬ್ಬರನ್ನು ನೆನೆಯಿರಿ. ಅವರು ಕ್ಷೇಮವಾಗಿರಲಿ, ಸಂತೋಷವಾಗಿರಲಿ.", "ದಿನವೂ ಕಾಣುವ ಒಬ್ಬರನ್ನು ನೆನೆಯಿರಿ. ಅವರ ದಿನ ಚೆನ್ನಾಗಿರಲಿ.", "ಈ ಹಾರೈಕೆ ಎಲ್ಲರಿಗೂ ತಲುಪಲಿ. ಎಲ್ಲರೂ ನೆಮ್ಮದಿಯಾಗಿರಲಿ.", "ಈಗ ಮಾತುಗಳನ್ನು ಬಿಡಿ. ಉಳಿದ ಬೆಚ್ಚಗಿನ ಭಾವದ ಜೊತೆ ಇರಿ."],
    gratitude: ["ಸ್ವಲ್ಪ ಹೊತ್ತು ಸುಮ್ಮನಿರಿ. ವಿಶೇಷವಾಗಿ ಏನೂ ಅನ್ನಿಸಬೇಕಿಲ್ಲ.", "ನಿನ್ನೆಯ ಅಥವಾ ಇವತ್ತಿನ ಒಂದು ಚಿಕ್ಕ ಒಳ್ಳೆಯ ಸಂಗತಿಯನ್ನು ನೆನೆಯಿರಿ.", "ನಿಮಗೆ ಸಹಾಯ ಮಾಡಿದ ಒಬ್ಬರನ್ನು ನೆನೆಯಿರಿ. ಮನಸ್ಸಿನಲ್ಲೇ ಧನ್ಯವಾದ ಹೇಳಿ.", "ದಿನವೂ ದುಡಿಯುವ ಕೈಕಾಲುಗಳಿಗೆ ಮನಸ್ಸಿನಲ್ಲೇ ಧನ್ಯವಾದ ಹೇಳಿ.", "ನೀರು, ಅನ್ನ, ಬೆಳಕು ನೆನೆಯಿರಿ. ಎಷ್ಟೊಂದು ನಮಗೆ ಸುಮ್ಮನೆ ಸಿಗುತ್ತದೆ.", "ಯೋಚನೆಗಳನ್ನು ಬಿಡಿ. ಧನ್ಯತೆಯ ಭಾವ ಮಾತ್ರ ಉಳಿಯಲಿ."],
  },
  hi: {
    breath: ["शरीर का भार जैसा है, वैसा ही महसूस कीजिए। कुछ ठीक नहीं करना है।", "देखिए, साँस सबसे पहले कहाँ छूती है। शायद नाक में, शायद पेट में।", "एक साँस को पूरा अंदर आते और पूरा बाहर जाते महसूस कीजिए।", "मन भटक जाए तो कोई बात नहीं। धीरे से इसी साँस पर लौट आइए।", "साँस को अपने आप आने-जाने दीजिए। आपको बस देखना है।", "पूरे शरीर को साँस लेते महसूस कीजिए। थोड़ी देर और ऐसे ही रहिए।"],
    body: ["ध्यान माथे और आँखों पर लाइए। उन्हें नरम रहने दीजिए।", "जबड़ा ढीला छोड़िए। कंधों को नीचे आने दीजिए।", "बाँहों को उँगलियों तक महसूस कीजिए। उन्हें भारी होने दीजिए।", "छाती और पेट का उठना और बैठना देखिए। पेट को नरम रहने दीजिए।", "कमर और पैरों को आराम दीजिए। उनका भार ज़मीन को सँभालने दीजिए।", "अब ध्यान तलवों पर लाइए। फिर पूरे शरीर को एक साथ महसूस कीजिए।"],
    kindness: ["ध्यान दिल के पास रखिए। वहाँ नरमी रहने दीजिए।", "मन ही मन कहिए: मैं सुकून से रहूँ, मैं अपने साथ प्यार से रहूँ।", "किसी अपने को याद कीजिए। वे सुरक्षित रहें, वे खुश रहें।", "किसी ऐसे को याद कीजिए जो रोज़ दिखता है। उनका दिन अच्छा जाए।", "इस दुआ को सब तक फैलने दीजिए। सब सुकून से रहें।", "अब शब्दों को जाने दीजिए। जो अपनापन बचा है, उसके साथ रहिए।"],
    gratitude: ["थोड़ी देर बस रुकिए। कुछ खास महसूस करना ज़रूरी नहीं है।", "कल की या आज सुबह की एक छोटी अच्छी बात याद कीजिए।", "किसी ऐसे को याद कीजिए जिसने आपकी मदद की। मन ही मन धन्यवाद कहिए।", "रोज़ इतना काम करने वाले हाथों और पैरों को धन्यवाद दीजिए।", "पानी, खाना और रोशनी को याद कीजिए। कितना कुछ चुपचाप हम तक आता है।", "अब विचारों को जाने दीजिए। बस आभार का एहसास रहने दीजिए।"],
  },
  te: {
    breath: ["శరీరం బరువును అలాగే గమనించండి. దేన్నీ సరిచేయాల్సిన పని లేదు.", "శ్వాస ముందుగా ఎక్కడ తాకుతుందో గమనించండి. ముక్కు దగ్గర కావచ్చు, పొట్ట దగ్గర కావచ్చు.", "ఒక శ్వాస పూర్తిగా లోపలికి రావడం, పూర్తిగా బయటికి వెళ్లడం గమనించండి.", "మనసు వేరే వైపు వెళ్తే పర్వాలేదు. మెల్లగా ఈ శ్వాస దగ్గరికి తిరిగి రండి.", "శ్వాసను దానంతట అదే రానివ్వండి, పోనివ్వండి. మీరు ఊరికే గమనిస్తే చాలు.", "శరీరమంతా శ్వాసిస్తున్నట్టు గమనించండి. ఇంకాసేపు ఇలాగే ఉండండి."],
    body: ["నుదురు, కళ్ళ మీదికి దృష్టి తీసుకురండి. వాటిని మెత్తగా ఉండనివ్వండి.", "దవడను వదులుగా ఉంచండి. భుజాలను కిందికి దిగనివ్వండి.", "చేతులను వేళ్ళ చివరి వరకు గమనించండి. వాటిని బరువుగా ఉండనివ్వండి.", "ఛాతీ, పొట్ట మెల్లగా కదలడం గమనించండి. పొట్టను మెత్తగా ఉంచండి.", "నడుము, కాళ్ళకు విశ్రాంతి ఇవ్వండి. వాటి బరువును నేల మోయనివ్వండి.", "పాదాల మీదికి దృష్టి తీసుకురండి. ఇప్పుడు శరీరమంతా ఒకేసారి గమనించండి."],
    kindness: ["దృష్టిని గుండె దగ్గర ఉంచండి. అక్కడ మెత్తదనం ఉండనివ్వండి.", "మనసులోనే అనుకోండి: నేను ప్రశాంతంగా ఉండాలి, నా పట్ల నేను ప్రేమగా ఉండాలి.", "మీకు ఇష్టమైన ఒకరిని తలచుకోండి. వారు క్షేమంగా ఉండాలి, సంతోషంగా ఉండాలి.", "రోజూ కనిపించే ఒకరిని తలచుకోండి. వారి రోజు బాగా గడవాలి.", "ఈ కోరిక అందరికీ చేరనివ్వండి. అందరూ ప్రశాంతంగా ఉండాలి.", "ఇప్పుడు మాటలను వదిలేయండి. మిగిలిన ఆ వెచ్చదనంతో ఉండండి."],
    gratitude: ["కాసేపు ఊరికే ఉండండి. ప్రత్యేకంగా ఏమీ అనిపించనవసరం లేదు.", "నిన్నటి లేదా ఈ ఉదయపు ఒక చిన్న మంచి విషయాన్ని తలచుకోండి.", "మీకు సాయం చేసిన ఒకరిని తలచుకోండి. మనసులోనే ధన్యవాదాలు చెప్పండి.", "రోజూ ఇంత పని చేసే చేతులకు, కాళ్ళకు ధన్యవాదాలు చెప్పండి.", "నీరు, అన్నం, వెలుగును తలచుకోండి. ఎంతో మనకు నిశ్శబ్దంగా అందుతుంది.", "ఇప్పుడు ఆలోచనలను వదిలేయండి. కృతజ్ఞతా భావం మాత్రమే మిగలనివ్వండి."],
  },
};
/** The last words of a sitting are always fixed, because they ask people to open their eyes. */
export const BACK: Record<Lang, string> = {
  en: "Slowly come back. Feel your hands and feet. When you are ready, open your eyes.",
  kn: "ನಿಧಾನವಾಗಿ ಮರಳಿ ಬನ್ನಿ. ಕೈಕಾಲುಗಳನ್ನು ಗಮನಿಸಿ. ಸಿದ್ಧವಾದಾಗ ಕಣ್ಣು ತೆರೆಯಿರಿ.",
  hi: "धीरे-धीरे लौट आइए। हाथों और पैरों को महसूस कीजिए। जब मन हो, आँखें खोलिए।",
  te: "నెమ్మదిగా తిరిగి రండి. చేతులు, కాళ్ళను గమనించండి. సిద్ధమైనప్పుడు కళ్ళు తెరవండి.",
};
