/** Full notice, version 3. English only until a lawyer has reviewed it; change NOTICE_VERSION if the meaning changes. */
export function Notice({ back, onBack }: { back: string; onBack: () => void }) {
  return (
    <main className="page notice" lang="en">
      <button className="back" onClick={onBack}>{back}</button>
      <h1 className="h-inner">Disclaimer and privacy notice</h1>
      <h2>What this app is</h2>
      <p>Morning Reset is run by Align Wellness. It offers guided breathing, meditation and singing-bowl sound for relaxation. It is not medical or mental health care, and results are not promised.</p>
      <h2>Before you use it</h2>
      <p>You must be 18 or older. Sit or lie down, and never use it while driving. Breathe normally and stop if you feel dizzy or unwell. Ask your doctor first if you are pregnant, have a heart, lung or seizure condition, or are sensitive to sound. Box breathing includes short breath holds, so it plays only if you choose it. Do not use it if you are pregnant or have a heart, lung, blood pressure or seizure condition.</p>
      <h2>What we use, and why</h2>
      <p>Your mood, language and the day of the week, to prepare your session. How you feel afterwards, to write the line on your card. If you choose to speak, up to 15 seconds of your voice and the words in it, to find your mood, recognise your language, shape the guide&apos;s words and notice if you may need help. Your internet address is held briefly in memory to limit overuse.</p>
      <h2>Who receives it</h2>
      <p>Align Wellness&apos;s server, hosted by Vercel, and Sarvam AI, which processes speech and creates the guide&apos;s voice. Fonts come from Google. The guide&apos;s voice is an AI copy of an Align Wellness practitioner&apos;s voice, used with permission.</p>
      <h2>What we keep</h2>
      <p>We keep no recording and no transcript. Your streak, answers and consent choices stay on your phone, and clearing the browser&apos;s data removes them.</p>
      <h2>Changing your mind</h2>
      <p>Turn the microphone off at any time under &ldquo;Before you begin&rdquo;. The mood buttons will still work.</p>
      <h2>Questions or complaints</h2>
      <p>Write to Align Wellness through <a href="https://github.com/hoy-playground/morning-reset/issues">the project page</a>. It is public, so please leave out private details. You may also complain to the Data Protection Board of India.</p>
      <h2>If you need help now</h2>
      <p>Call Tele MANAS on <a href="tel:14416">14416</a>, free at any hour. In immediate danger, call <a href="tel:112">112</a>.</p>
    </main>
  );
}
