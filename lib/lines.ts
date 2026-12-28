import { affirmLines } from "./affirm.ts";
import { BACK, SCRIPTS, STYLES } from "./meditation.ts";
import type { Feeling, Lang, Mood, Pose } from "./config.ts";

// Fixed lines the guide can always speak, even if every live call fails.
// Kannada, Hindi and Telugu are drafts for a native speaker to check.

type ByMood = Record<Mood, string>;
type Lines = { greet: ByMood; pose: Record<Pose, string>; meet: ByMood; settle: string; intention: ByMood; in: string; hold: string; out: string; card: Record<Feeling, string> };

export const LINES: Record<Lang, Lines> = {
  en: {
    hold: "Hold softly",
    card: {
      calm: "Today, keep this quiet close, and move at its pace.",
      fresh: "Today, begin one small thing while the morning is bright.",
      focused: "Today, give your best hour to what matters most.",
      heavy: "Today, carry only what you must. The rest can wait.",
    },
    pose: {
      sit: "Sit comfortably, with your hands resting. Let your eyes close.",
      lie: "Lie down comfortably, with your arms loose. Let your eyes close.",
    },
    greet: {
      glad: "Good morning. A lovely way to begin. Let the sound join you.",
      even: "Good morning. Nothing to chase just now. Simply listen.",
      settle: "Good morning. You're here now. Let the sound settle around you.",
      lift: "Good morning. No need to rush. Let the sound wake you gently.",
      focus: "Good morning. Before the day begins, this time is yours.",
      ease: "Good morning. Come as you are. Just rest with the sound.",
    },
    meet: {
      glad: "You woke up feeling good. Rest in that for a while.",
      even: "An ordinary morning is good too. Just be here.",
      settle: "A restless start is fine. There is nowhere to rush to.",
      lift: "Tired is fine. We will begin slowly.",
      focus: "A full day is waiting. It can wait a little.",
      ease: "A heavy morning is allowed. You don't have to change it.",
    },
    settle: "Let your shoulders drop, and feel the ground hold you.",
    intention: {
      glad: "Today, share a little of this joy.",
      even: "Today, notice one small good thing.",
      settle: "Today, one thing at a time.",
      lift: "Today, a gentle pace is enough.",
      focus: "Today, start with what matters most.",
      ease: "Today, be kind to yourself.",
    },
    in: "Breathe in", out: "Breathe out",
  },
  kn: {
    hold: "ಹಾಗೇ ತಡೆಯಿರಿ",
    card: {
      calm: "ಇವತ್ತು, ಈ ಶಾಂತಿಯನ್ನು ಜೊತೆಯಲ್ಲಿಟ್ಟುಕೊಂಡು ನಿಧಾನವಾಗಿ ಸಾಗಿ.",
      fresh: "ಇವತ್ತು, ಈ ಉಲ್ಲಾಸದಲ್ಲಿ ಒಂದು ಚಿಕ್ಕ ಕೆಲಸ ಶುರು ಮಾಡಿ.",
      focused: "ಇವತ್ತು, ಮುಖ್ಯವಾದ ಒಂದು ಕೆಲಸಕ್ಕೆ ಪೂರ್ತಿ ಮನಸ್ಸು ಕೊಡಿ.",
      heavy: "ಇವತ್ತು, ಬೇಕಾದಷ್ಟನ್ನೇ ಹೊರಿ. ಉಳಿದದ್ದು ಕಾಯಲಿ.",
    },
    pose: {
      sit: "ಆರಾಮವಾಗಿ ಕುಳಿತುಕೊಳ್ಳಿ. ಕೈಗಳು ಸುಮ್ಮನೆ ಇರಲಿ. ಕಣ್ಣುಗಳು ಮುಚ್ಚಲಿ.",
      lie: "ಆರಾಮವಾಗಿ ಮಲಗಿ. ಕೈಗಳು ಸಡಿಲವಾಗಿರಲಿ. ಕಣ್ಣುಗಳು ಮುಚ್ಚಲಿ.",
    },
    greet: {
      glad: "ಶುಭೋದಯ. ದಿನ ಚೆನ್ನಾಗಿ ಶುರುವಾಗಿದೆ. ಈ ನಾದವೂ ನಿಮ್ಮ ಜೊತೆಗಿರಲಿ.",
      even: "ಶುಭೋದಯ. ಯಾವ ಆತುರವೂ ಇಲ್ಲ. ಈ ನಾದವನ್ನು ಸುಮ್ಮನೆ ಕೇಳಿ.",
      settle: "ಶುಭೋದಯ. ಈಗ ನೀವು ಇಲ್ಲಿದ್ದೀರಿ. ಈ ನಾದ ನಿಮ್ಮ ಸುತ್ತ ನೆಲೆಸಲಿ.",
      lift: "ಶುಭೋದಯ. ಆತುರ ಬೇಡ. ಈ ನಾದ ನಿಮ್ಮನ್ನು ಮೆಲ್ಲಗೆ ಎಚ್ಚರಿಸಲಿ.",
      focus: "ಶುಭೋದಯ. ದಿನ ಶುರುವಾಗುವ ಮುನ್ನ, ಈ ಸಮಯ ನಿಮ್ಮದು.",
      ease: "ಶುಭೋದಯ. ಇದ್ದ ಹಾಗೆಯೇ ಬನ್ನಿ. ಈ ನಾದದೊಂದಿಗೆ ಸುಮ್ಮನೆ ವಿಶ್ರಮಿಸಿ.",
    },
    meet: {
      glad: "ಮನಸ್ಸು ಖುಷಿಯಾಗಿದೆ. ಆ ಖುಷಿಯಲ್ಲೇ ಸ್ವಲ್ಪ ಹೊತ್ತು ಇರಿ.",
      even: "ಸಾಮಾನ್ಯ ಬೆಳಗ್ಗೆಯೂ ಚೆನ್ನಾಗಿಯೇ ಇರುತ್ತದೆ. ಹೀಗೇ ಸುಮ್ಮನೆ ಇರಿ.",
      settle: "ಮನಸ್ಸು ಚಡಪಡಿಸಿದರೂ ಪರವಾಗಿಲ್ಲ. ಎಲ್ಲಿಗೂ ಓಡಬೇಕಿಲ್ಲ.",
      lift: "ಆಯಾಸವಾಗಿದ್ದರೂ ಪರವಾಗಿಲ್ಲ. ನಿಧಾನವಾಗಿ ಶುರು ಮಾಡೋಣ.",
      focus: "ತುಂಬಾ ಕೆಲಸ ಕಾಯುತ್ತಿದೆ. ಅದು ಸ್ವಲ್ಪ ಕಾಯಲಿ.",
      ease: "ಮನಸ್ಸು ಭಾರವಾಗಿದ್ದರೂ ಪರವಾಗಿಲ್ಲ. ಅದನ್ನು ಬದಲಿಸಬೇಕಿಲ್ಲ.",
    },
    settle: "ಭುಜಗಳನ್ನು ಸಡಿಲಗೊಳಿಸಿ. ನೆಲ ನಿಮ್ಮನ್ನು ಹೊತ್ತಿದೆ ಎಂದು ಅನುಭವಿಸಿ.",
    intention: {
      glad: "ಇವತ್ತು, ಈ ಖುಷಿಯನ್ನು ಯಾರ ಜೊತೆಗಾದರೂ ಹಂಚಿಕೊಳ್ಳಿ.",
      even: "ಇವತ್ತು, ಒಂದು ಚಿಕ್ಕ ಒಳ್ಳೆಯ ವಿಷಯವನ್ನು ಗಮನಿಸಿ.",
      settle: "ಇವತ್ತು, ಒಂದೊಂದೇ ಕೆಲಸ.",
      lift: "ಇವತ್ತು, ನಿಧಾನವಾದರೂ ಸಾಕು.",
      focus: "ಇವತ್ತು, ಮುಖ್ಯವಾದದ್ದರಿಂದ ಶುರು ಮಾಡಿ.",
      ease: "ಇವತ್ತು, ನಿಮ್ಮ ಮೇಲೆ ನಿಮಗೆ ಕರುಣೆ ಇರಲಿ.",
    },
    in: "ಉಸಿರು ಒಳಗೆ ತೆಗೆದುಕೊಳ್ಳಿ", out: "ಉಸಿರು ಹೊರಗೆ ಬಿಡಿ",
  },
  hi: {
    hold: "हल्के से रोकें",
    card: {
      calm: "आज, इस शांति को साथ रखिए और धीरे-धीरे चलिए।",
      fresh: "आज, इस ताज़गी में एक छोटा काम शुरू कीजिए।",
      focused: "आज, जो सबसे ज़रूरी है, उसे पूरा मन दीजिए।",
      heavy: "आज, बस ज़रूरी बोझ उठाइए। बाकी इंतज़ार कर सकता है।",
    },
    pose: {
      sit: "आराम से बैठिए। हाथों को ढीला छोड़ दीजिए। आँखें बंद होने दीजिए।",
      lie: "आराम से लेट जाइए। बाँहों को ढीला छोड़ दीजिए। आँखें बंद होने दीजिए।",
    },
    greet: {
      glad: "सुप्रभात। दिन की शुरुआत अच्छी हुई है। इस ध्वनि को भी साथ रहने दीजिए।",
      even: "सुप्रभात। कहीं पहुँचने की जल्दी नहीं। बस इस ध्वनि को सुनिए।",
      settle: "सुप्रभात। अब आप यहाँ हैं। इस ध्वनि को अपने चारों ओर ठहरने दें।",
      lift: "सुप्रभात। कोई जल्दी नहीं। इस ध्वनि को आपको धीरे से जगाने दें।",
      focus: "सुप्रभात। दिन शुरू होने से पहले, यह समय आपका है।",
      ease: "सुप्रभात। जैसे हैं, वैसे ही आइए। बस इस ध्वनि के साथ ठहरिए।",
    },
    meet: {
      glad: "आज मन खुश है। थोड़ी देर इसी खुशी में रहिए।",
      even: "साधारण सुबह भी अच्छी होती है। बस यूँ ही रहिए।",
      settle: "मन बेचैन है, कोई बात नहीं। कहीं भागना नहीं है।",
      lift: "थकान है, कोई बात नहीं। हम धीरे-धीरे शुरू करेंगे।",
      focus: "बहुत काम इंतज़ार कर रहा है। वह थोड़ी देर रुक सकता है।",
      ease: "मन भारी है, कोई बात नहीं। उसे बदलना ज़रूरी नहीं।",
    },
    settle: "कंधों को ढीला छोड़ें। महसूस करें कि ज़मीन आपको सँभाले हुए है।",
    intention: {
      glad: "आज, यह खुशी किसी के साथ बाँटिए।",
      even: "आज, एक छोटी अच्छी बात पर ध्यान दीजिए।",
      settle: "आज, एक समय में एक ही काम।",
      lift: "आज, धीमी चाल भी काफ़ी है।",
      focus: "आज, सबसे ज़रूरी काम से शुरू करें।",
      ease: "आज, अपने साथ नरमी रखें।",
    },
    in: "साँस अंदर लीजिए", out: "साँस बाहर छोड़िए",
  },
  te: {
    hold: "మెల్లగా ఆపండి",
    card: {
      calm: "ఈ రోజు, ఈ ప్రశాంతతను వెంట ఉంచుకుని నెమ్మదిగా సాగండి.",
      fresh: "ఈ రోజు, ఈ ఉత్సాహంతో ఒక చిన్న పని మొదలుపెట్టండి.",
      focused: "ఈ రోజు, ముఖ్యమైన ఒక్క పనికి పూర్తి మనసు పెట్టండి.",
      heavy: "ఈ రోజు, అవసరమైనంతే మోయండి. మిగతాది వేచి ఉంటుంది.",
    },
    pose: {
      sit: "సౌకర్యంగా కూర్చోండి. చేతులను వదులుగా ఉంచండి. కళ్ళు మూసుకోండి.",
      lie: "సౌకర్యంగా పడుకోండి. చేతులను వదులుగా ఉంచండి. కళ్ళు మూసుకోండి.",
    },
    greet: {
      glad: "శుభోదయం. రోజు బాగా మొదలైంది. ఈ నాదం కూడా మీతో ఉండనివ్వండి.",
      even: "శుభోదయం. తొందర ఏమీ లేదు. ఈ నాదాన్ని అలా వింటూ ఉండండి.",
      settle: "శుభోదయం. ఇప్పుడు మీరు ఇక్కడ ఉన్నారు. ఈ నాదం మీ చుట్టూ నెమ్మదిగా నిండనివ్వండి.",
      lift: "శుభోదయం. తొందర ఏమీ లేదు. ఈ నాదం మిమ్మల్ని మెల్లగా మేల్కొలపనివ్వండి.",
      focus: "శుభోదయం. రోజు మొదలయ్యే ముందు, ఈ సమయం మీది.",
      ease: "శుభోదయం. మీరు ఎలా ఉన్నారో అలాగే రండి. ఈ నాదంతో కాసేపు ఉండండి.",
    },
    meet: {
      glad: "మనసు సంతోషంగా ఉంది. ఆ సంతోషంలోనే కాసేపు ఉండండి.",
      even: "మామూలు ఉదయం కూడా మంచిదే. ఇలాగే హాయిగా ఉండండి.",
      settle: "మనసు అశాంతిగా ఉన్నా పర్వాలేదు. ఎక్కడికీ పరుగెత్తాల్సిన పని లేదు.",
      lift: "అలసటగా ఉన్నా పర్వాలేదు. నెమ్మదిగా మొదలుపెడదాం.",
      focus: "చాలా పని ఎదురుచూస్తోంది. అది కాసేపు ఆగగలదు.",
      ease: "మనసు భారంగా ఉన్నా పర్వాలేదు. దాన్ని మార్చాల్సిన పని లేదు.",
    },
    settle: "భుజాలను వదులు చేయండి. నేల మిమ్మల్ని మోస్తోందని గమనించండి.",
    intention: {
      glad: "ఈ రోజు, ఈ సంతోషాన్ని ఎవరితోనైనా పంచుకోండి.",
      even: "ఈ రోజు, ఒక చిన్న మంచి విషయాన్ని గమనించండి.",
      settle: "ఈ రోజు, ఒక్కొక్క పని.",
      lift: "ఈ రోజు, నెమ్మదిగా నడిచినా చాలు.",
      focus: "ఈ రోజు, ముఖ్యమైన దానితో మొదలుపెట్టండి.",
      ease: "ఈ రోజు, మీ పట్ల మీరు దయగా ఉండండి.",
    },
    in: "శ్వాస లోపలికి తీసుకోండి", out: "శ్వాస బయటికి వదలండి",
  },
};

/** Looks up a fixed line by a short key such as "in", "settle" or "greet-lift". */
export function fixedLine(lang: Lang, key: string): string | null {
  const l = LINES[lang];
  if (key === "in" || key === "out" || key === "hold" || key === "settle") return l[key];
  if (key === "back") return BACK[lang];
  if (key.startsWith("affirm-")) { const all = affirmLines(lang); return Object.hasOwn(all, key) ? all[key] : null; }
  const step = /^sit-([a-z]+)-([0-5])$/.exec(key), style = STYLES.find((x) => x === step?.[1]);
  if (step) return style ? SCRIPTS[lang][style][Number(step[2])] : null;
  const [kind, mood] = key.split("-");
  if (kind === "pose") return mood === "sit" || mood === "lie" ? l.pose[mood] : null;
  if ((kind === "greet" || kind === "meet" || kind === "intention") && Object.hasOwn(l[kind], mood)) return l[kind][mood as Mood];
  return null;
}

/** Every fixed line of a language by its key, the same keys `fixedLine` takes. */
export function allFixed(lang: Lang): Record<string, string> {
  const l = LINES[lang], out: Record<string, string> = { settle: l.settle, in: l.in, hold: l.hold, out: l.out, "pose-sit": l.pose.sit, "pose-lie": l.pose.lie };
  out.back = BACK[lang];
  Object.assign(out, affirmLines(lang));
  for (const style of STYLES) SCRIPTS[lang][style].forEach((text, i) => { out[`sit-${style}-${i}`] = text; });
  for (const kind of ["greet", "meet", "intention"] as const) for (const [mood, text] of Object.entries(l[kind])) out[`${kind}-${mood}`] = text;
  return out;
}

/** Finished examples for the line writer, one set per language. A description alone tends to be repeated back. */
export const STYLE: Record<Lang, { said: string; meet: string; settle: [string, string, string] }> = {
  en: { said: "the baby kept me up all night", meet: "The baby kept you awake. You can rest here now.",
    settle: ["Let your jaw go soft, and your face feel light.", "Let your hands open, and feel them grow heavy.", "Let your belly be soft, and your back rest."] },
  kn: { said: "ಮಗು ರಾತ್ರಿಯೆಲ್ಲ ಮಲಗಲು ಬಿಡಲಿಲ್ಲ", meet: "ಮಗು ರಾತ್ರಿಯೆಲ್ಲ ನಿದ್ದೆ ಬಿಡಲಿಲ್ಲ. ಈಗ ನೀವು ಸ್ವಲ್ಪ ವಿಶ್ರಮಿಸಿ.",
    settle: ["ದವಡೆ ಸಡಿಲವಾಗಲಿ. ಮುಖ ಹಗುರವಾಗಲಿ.", "ಅಂಗೈಗಳು ತೆರೆದಿರಲಿ. ಕೈಗಳು ಭಾರವಾಗಲಿ.", "ಹೊಟ್ಟೆ ಮೃದುವಾಗಲಿ. ಬೆನ್ನು ಆರಾಮವಾಗಿರಲಿ."] },
  hi: { said: "बच्चे ने रात भर सोने नहीं दिया", meet: "बच्चे ने रात भर जगाए रखा। अब आप थोड़ा आराम कीजिए।",
    settle: ["जबड़े को ढीला छोड़ दीजिए। चेहरा हल्का होने दीजिए।", "हथेलियाँ खुली रहने दीजिए। हाथों को भारी होने दीजिए।", "पेट को नरम रहने दीजिए। पीठ को आराम दीजिए।"] },
  te: { said: "పాప రాత్రంతా నిద్రపోనివ్వలేదు", meet: "పాప రాత్రంతా మేలుకొలిపింది. ఇప్పుడు కాస్త విశ్రాంతి తీసుకోండి.",
    settle: ["దవడను వదులుగా ఉంచండి. ముఖం తేలికగా ఉండనివ్వండి.", "అరచేతులు తెరిచి ఉంచండి. చేతులు బరువుగా అనిపించనివ్వండి.", "పొట్టను మెత్తగా ఉండనివ్వండి. వీపుకు విశ్రాంతి ఇవ్వండి."] },
};
