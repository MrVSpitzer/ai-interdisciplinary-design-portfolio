(() => {
  const field = document.querySelector("#ribbon-field");
  const toggle = document.querySelector("#laugh-sound");
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!field || !toggle || !Audio) return;

  const scale = [0, 2, 4, 7, 9, 12]; // Major pentatonic, including the octave.
  const patterns = [[0, 2, 3], [4, 3, 1], [1, 4, 2], [2, 2, 4, 5], [3, 1, 3, 0]];
  const beats = [0, .092, .192, .305];
  const floor = .0001;
  let enabled = true;
  let context;
  let phrase;
  let busyUntil = 0;
  let starting = false;
  let toggleVersion = 0;

  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    enabled = !enabled;
    toggleVersion += 1;
    toggle.textContent = enabled ? "Sound on" : "Sound off";
    toggle.setAttribute("aria-pressed", String(enabled));
    if (!enabled && phrase) phrase.gain.setTargetAtTime(0, context.currentTime, .004);
  });

  function strike(frequency, at, peak, output) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    // Like the game's marimba: triangle oscillator with a quick exponential attack and decay.
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(frequency, at);
    envelope.gain.setValueAtTime(floor, at);
    envelope.gain.exponentialRampToValueAtTime(peak, at + .012);
    envelope.gain.exponentialRampToValueAtTime(floor, at + .083);
    oscillator.connect(envelope);
    envelope.connect(output);
    oscillator.start(at);
    oscillator.stop(at + .087);
    return oscillator;
  }

  field.addEventListener("laugh-added", async () => {
    if (!enabled || starting || (context && context.currentTime < busyUntil)) return;
    starting = true;
    const version = toggleVersion;
    try {
      context ||= new Audio();
      if (context.state !== "running") await context.resume();
      if (!enabled || version !== toggleVersion || context.state !== "running") return;
      const pattern = patterns[Math.floor(Math.random() * patterns.length)];
      const root = 392 * 2 ** ((Math.random() * 2.8 - 1.4) / 12);
      const start = context.currentTime + .008;
      // A single phrase at a time, with no note overlap or queued sounds on rapid input.
      busyUntil = start + beats[pattern.length - 1] + .105;
      const output = context.createGain();
      phrase = output;
      output.connect(context.destination);
      pattern.forEach((step, i) => {
        const oscillator = strike(root * 2 ** (scale[step] / 12), start + beats[i], .065 - i * .009, output);
        if (i === pattern.length - 1) oscillator.onended = () => {
          output.disconnect();
          if (phrase === output) phrase = null;
        };
      });
    } catch {
      // The drawing toy stays usable if the browser can't start audio.
    } finally {
      starting = false;
    }
  });
})();
