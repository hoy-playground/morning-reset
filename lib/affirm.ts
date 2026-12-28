import type { Lang, Mood } from "./config.ts";

/**
 * Short, believable sentences to carry into the day. People repeat them silently after the guide.
 * They are fixed, not written by a model: they speak as "I", so each one must be safe for anyone to say.
 * They promise nothing, and the Hindi ones fit every gender.
 */
type Affirm = { lead: string; mood: Record<Mood, [string, string]>; day: [string, string, string, string, string, string, string] };

export const AFFIRM: Record<Lang, Affirm> = {
  en: {
    lead: "Now, say these softly in your mind.",
    mood: {
      glad: ["I carry this lightness with me.", "I share my good mood freely."],
      even: ["An ordinary day can be a good day.", "I am open to what today brings."],
      settle: ["I can slow down.", "I do one thing at a time."],
      lift: ["I do what I can today, and that is enough.", "I rest when I need to."],
      focus: ["I begin with what matters most.", "I go one step at a time."],
      ease: ["It is all right to feel this way.", "I can be kind to myself today."],
    },
    day: ["I have time for what I love.", "I can start fresh today.", "I trust myself.", "My small steps count.", "I speak with kindness, to others and to myself.", "I notice the good around me.", "I am thankful for this morning."],
  },
  kn: {
    lead: "ಈಗ ಈ ಮಾತುಗಳನ್ನು ಮನಸ್ಸಿನಲ್ಲೇ ಹೇಳಿಕೊಳ್ಳಿ.",
    mood: {
      glad: ["ಈ ಖುಷಿಯನ್ನು ನನ್ನ ಜೊತೆ ಕೊಂಡೊಯ್ಯುತ್ತೇನೆ.", "ನನ್ನ ಖುಷಿಯನ್ನು ಎಲ್ಲರ ಜೊತೆ ಹಂಚಿಕೊಳ್ಳುತ್ತೇನೆ."],
      even: ["ಸಾಮಾನ್ಯ ದಿನವೂ ಒಳ್ಳೆಯ ದಿನವಾಗಬಹುದು.", "ಈ ದಿನವನ್ನು ತೆರೆದ ಮನಸ್ಸಿನಿಂದ ಸ್ವಾಗತಿಸುತ್ತೇನೆ."],
      settle: ["ನಾನು ನಿಧಾನವಾಗಿ ಸಾಗಬಲ್ಲೆ.", "ಒಂದು ಸಮಯಕ್ಕೆ ಒಂದೇ ಕೆಲಸ ಮಾಡುತ್ತೇನೆ."],
      lift: ["ಇವತ್ತು ನನ್ನ ಕೈಲಾದಷ್ಟು ಮಾಡುತ್ತೇನೆ, ಅದು ಸಾಕು.", "ಬೇಕೆನಿಸಿದಾಗ ವಿಶ್ರಾಂತಿ ತೆಗೆದುಕೊಳ್ಳುತ್ತೇನೆ."],
      focus: ["ಮುಖ್ಯವಾದ ಕೆಲಸದಿಂದ ಶುರು ಮಾಡುತ್ತೇನೆ.", "ಒಂದೊಂದೇ ಹೆಜ್ಜೆ ಮುಂದಿಡುತ್ತೇನೆ."],
      ease: ["ಹೀಗನ್ನಿಸುವುದು ತಪ್ಪಲ್ಲ.", "ಇವತ್ತು ನನ್ನ ಬಗ್ಗೆ ನಾನು ಮೃದುವಾಗಿರುತ್ತೇನೆ."],
    },
    day: ["ನನಗೆ ಇಷ್ಟವಾದುದಕ್ಕೆ ನನ್ನ ಬಳಿ ಸಮಯವಿದೆ.", "ಇವತ್ತು ಹೊಸದಾಗಿ ಶುರು ಮಾಡಬಲ್ಲೆ.", "ನನ್ನ ಮೇಲೆ ನನಗೆ ನಂಬಿಕೆ ಇದೆ.", "ನನ್ನ ಚಿಕ್ಕ ಹೆಜ್ಜೆಗಳೂ ಮುಖ್ಯ.", "ಎಲ್ಲರ ಜೊತೆಯೂ, ನನ್ನ ಜೊತೆಯೂ ಪ್ರೀತಿಯಿಂದ ಮಾತನಾಡುತ್ತೇನೆ.", "ನನ್ನ ಸುತ್ತಲಿನ ಒಳ್ಳೆಯದನ್ನು ಗಮನಿಸುತ್ತೇನೆ.", "ಈ ಬೆಳಗಿಗೆ ನನ್ನ ಧನ್ಯವಾದ."],
  },
  hi: {
    lead: "अब ये बातें मन ही मन दोहराइए।",
    mood: {
      glad: ["यह खुशी आज मेरे साथ है।", "मेरी खुशी औरों तक भी पहुँचे।"],
      even: ["एक आम दिन भी अच्छा दिन हो सकता है।", "आज का दिन जैसा भी हो, उसका स्वागत है।"],
      settle: ["मुझे जल्दी करने की ज़रूरत नहीं।", "एक समय में, बस एक काम।"],
      lift: ["आज जितना मुझसे हो सके, उतना काफ़ी है।", "ज़रूरत हो, तो मेरा आराम करना ठीक है।"],
      focus: ["सबसे पहले वही, जो सबसे ज़रूरी है।", "एक-एक कदम, आराम से।"],
      ease: ["मेरा ऐसा महसूस करना ठीक है।", "आज मेरे मन में अपने लिए भी प्यार है।"],
    },
    day: ["जो मुझे प्रिय है, उसके लिए मेरे पास समय है।", "आज मेरी एक नई शुरुआत है।", "मुझे खुद पर भरोसा है।", "मेरे छोटे कदम भी मायने रखते हैं।", "मेरे शब्दों में सबके लिए प्यार है, और मेरे लिए भी।", "मेरे आसपास बहुत कुछ अच्छा है।", "इस सुबह के लिए मेरा धन्यवाद।"],
  },
  te: {
    lead: "ఇప్పుడు ఈ మాటలను మనసులోనే అనుకోండి.",
    mood: {
      glad: ["ఈ సంతోషాన్ని నాతో తీసుకెళ్తాను.", "నా సంతోషాన్ని అందరితో పంచుకుంటాను."],
      even: ["మామూలు రోజు కూడా మంచి రోజు కావచ్చు.", "ఈ రోజును తెరిచిన మనసుతో స్వాగతిస్తాను."],
      settle: ["నేను నెమ్మదిగా సాగగలను.", "ఒకసారి ఒక పనే చేస్తాను."],
      lift: ["ఈ రోజు నాకు చేతనైనంత చేస్తాను, అది చాలు.", "అవసరమైనప్పుడు విశ్రాంతి తీసుకుంటాను."],
      focus: ["ముఖ్యమైన పనితో మొదలుపెడతాను.", "ఒక్కో అడుగు ముందుకు వేస్తాను."],
      ease: ["ఇలా అనిపించడం తప్పు కాదు.", "ఈ రోజు నా పట్ల నేను దయగా ఉంటాను."],
    },
    day: ["నాకు ఇష్టమైన వాటికి నా దగ్గర సమయం ఉంది.", "ఈ రోజు కొత్తగా మొదలుపెట్టగలను.", "నా మీద నాకు నమ్మకం ఉంది.", "నా చిన్న అడుగులు కూడా ముఖ్యమే.", "అందరితోనూ, నాతోనూ ప్రేమగా మాట్లాడతాను.", "నా చుట్టూ ఉన్న మంచిని గమనిస్తాను.", "ఈ ఉదయానికి నా ధన్యవాదాలు."],
  },
};

/** Every affirmation of a language by its key. */
export function affirmLines(lang: Lang): Record<string, string> {
  const a = AFFIRM[lang], out: Record<string, string> = { "affirm-lead": a.lead };
  for (const [mood, pair] of Object.entries(a.mood)) pair.forEach((text, i) => { out[`affirm-${mood}-${i}`] = text; });
  a.day.forEach((text, i) => { out[`affirm-day-${i}`] = text; });
  return out;
}

/** What to say today: two for the mood, with one for the weekday (0 is Sunday) between them. A short preview has only one. */
export const affirmKeys = (mood: Mood, day: number, count: number) =>
  (count < 4 ? ["affirm-lead", `affirm-${mood}-0`] : ["affirm-lead", `affirm-${mood}-0`, `affirm-day-${day}`, `affirm-${mood}-1`]);
