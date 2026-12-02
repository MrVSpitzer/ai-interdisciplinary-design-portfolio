(function () {
  "use strict";

  const MESSAGES = Object.freeze({
    startTitle: "BrainSail",
    startOne: "Sail to rescue your princess. When a brainstorm hits, use a random word to spark a new idea for a creative solution to a problem and calm it.",
    startTwo: "Lateral thinking means solving a problem from a new angle.",
    brainstormTitle: "A Brainstorm hits!",
    instructions: Object.freeze({
      1: "Let’s do some lateral thinking! Pick one word. Use that random word to spark a new way to solve the problem. Type your idea before the clock runs out.",
      2: "Let’s continue our lateral thinking. Pick a word. Same as before, use that random word to ignite a new way to solve the problem. Type your idea before the clock runs out.",
      3: "No choice this time! Your word is ready. Let it provoke a new way to solve the problem. Type your idea before the clock runs out."
    }),
    lockedBox: "Pick a word and let your brainsailing begin with a new idea!",
    done: "Done! Is your answer clear for others to understand, and is it original?",
    timeUp: "Time’s up! Is your answer clear for others to understand, and is it original?",
    yes: "Yes, it's clear and original", no: "No, not yet",
    stormCalmed: "Storm calmed! Your new idea cleared the sky. Keep sailing to save your princess.",
    boatSunk: "Oh no! The brainstorm made your boat sink! No worries, your next idea is waiting... same level, with a new problem and new words. A hero never gives up!",
    rescued: (level) => `Princess rescued! Level ${level} complete. Congratulations Hero! Your lateral thinking worked. But oh no! The brainstorms got her again and now she’s stuck on another island! Get ready! The next level has more brainstorms and less time...`,
    gameComplete: "All three levels complete! You did it, hero! Your princess is safe. That was some incredible lateral thinking! Who would have thought that a random word would help you find a creative solution to a problem? Imagine what would happen if you practiced lateral thinking every day...",
    luckyIntro: "You reached your princess without hitting a brainstorm. Lucky you!",
    lucky: Object.freeze({
      1: "To get to Level 2, write down two reasons why lateral thinking is worth learning. You have 30 seconds.",
      2: "To get to Level 3, write down two ways you could apply lateral thinking. You have 30 seconds.",
      3: "To finish the game, give two examples of how you have shown lateral thinking in your life. You have 30 seconds."
    }),
    luckyFailed: "Oh no! Your boat got taken by the brainstorm and it’s out to sea! How will you leave the island with your princess?!? No worries, a hero never gives up! Let’s do it again!",
    doubleWow: "You reached your princess without hitting a brainstorm. Amazing! To get to Level 3, write down three reasons why lateral thinking is worth learning. You have 30 seconds.",
    doubleWowComplete: "Great thinking. On to Level 3.",
    pausedSailing: "Paused. Resume when you are ready.",
    pausedThinking: "Paused. Your clock is frozen. Resume when you are ready."
  });

  const STATES = Object.freeze({ READY: "Ready", SAILING: "Sailing", BRAINSTORM: "Brainstorm", LUCKY: "Lucky pass", PAUSED: "Paused", SUNK: "Boat sunk", COMPLETE: "Level complete", GAME_COMPLETE: "Game complete", CELEBRATION: "Celebration" });
  const DOUBLE_WOW = "Double Wow";
  const SHOW_OSBORN_SKETCH = true;
  const ideaJournal = [];

  const CREATIVE_QUOTES = Object.freeze([
    Object.freeze({ text: "I believe that all of us are endowed with a divine spark and that that spark is our creative imagination. By implementing it with willpower, we can acquire a habit of creative effort, and to my mind, creative effort is the key to a good life.", author: "Alex Osborn", source: "This I Believe" }),
    Object.freeze({ text: "Many highly intelligent people are poor thinkers. Many people of average intelligence are skilled thinkers. The power of the car is separate from the way the car is driven.", author: "Edward de Bono", source: "Future Positive" }),
    Object.freeze({ text: "There is no doubt that creativity is the most important human resource of all. Without creativity, there would be no progress, and we would be forever repeating the same patterns.", author: "Edward de Bono", source: "Sur/petition" })
  ]);

  const INTRO_WINDOWS = Object.freeze([
    Object.freeze({
      kicker: "A game to exercise your lateral thinking muscles.", title: "BrainSail",
      body: Object.freeze([{ type: "p", text: "Sail to rescue your princess. When a brainstorm hits, use a random word to spark a new idea for a creative solution to a problem and calm it." }]),
      button: "Begin.", icons: true
    }),
    Object.freeze({
      kicker: "", title: "",
      body: Object.freeze([{ type: "p", emphasis: Object.freeze(["How to Think Up"]), text: "The term \"brainstorming\" was introduced by advertising executive Alex Osborn in his 1942 book How to Think Up. However, over time, many people and organizations have forgotten the original rules of brainstorming. In many cases, we can fall into the trap of hallucinating that there is only one way to solve a problem, or that the process has to be logical." }]),
      button: "Next.", sketch: true
    }),
    Object.freeze({
      kicker: "", title: "The original rules of brainstorming.",
      body: Object.freeze([
        Object.freeze({ type: "p", className: "intro-source", emphasis: Object.freeze(["Applied Imagination"]), text: "From Applied Imagination by Alex Osborn (1953)." }),
        Object.freeze({ type: "list", highlights: Object.freeze([0, 2]), items: Object.freeze(["Defer judgment.", "Go for quantity.", "Seek wild and unusual ideas.", "Build on each other's ideas."]) }),
        Object.freeze({ type: "p", className: "intro-focus-line", text: "In BrainSail, we will focus on #1 and #3." })
      ]),
      button: "Next."
    }),
    Object.freeze({
      kicker: "", title: "One way to break out of the hallucination that there is only one *right answer is lateral thinking.",
      body: Object.freeze([{ type: "p", text: "The concept of lateral thinking was originated by Dr. Edward de Bono, who was a leading authority on the teaching of thinking as a skill. According to the Oxford English Dictionary, lateral thinking is \"a way of thinking which seeks the solution to intractable problems through unconventional or seemingly illogical methods.\"" }]),
      footnote: "*This might be the case in areas like mathematics or stating cut-and-dried facts. In many areas of life, however, there is not just \"one right answer,\" because it depends on your point of view, values, resources, and more.", button: "Next."
    }),
    Object.freeze({
      kicker: "", title: "",
      body: Object.freeze([{ type: "p", text: "In BrainSail, anytime you hit a \"brainstorm\" with your boat, you'll apply a widely used lateral thinking tool, the random word technique, to help you stimulate a new idea for the problem. Are you ready to save the princess?" }]),
      button: "Start.", icons: true
    })
  ]);

  const BRAINSTORM_EXAMPLES = Object.freeze([
    Object.freeze({ problem: "Your classroom is too noisy during group work.", word: "umbrella.", idea: "Each group sits under a big umbrella, a tiny pretend room, and uses an umbrella voice." }),
    Object.freeze({ problem: "Kids forget to return library books.", word: "boomerang.", idea: "Make the return slot a boomerang slide, and give a Comes Right Back sticker to every kid who returns a book on time." }),
    Object.freeze({ problem: "Lunch lines move too slowly.", word: "orchestra.", idea: "Turn each station into an instrument, and let the line step forward to a drumbeat." }),
    Object.freeze({ problem: "People leave the lights on.", word: "sleep.", idea: "Give every room a bedtime song. When the song plays, the last person out tucks the lights in." }),
    Object.freeze({ problem: "Homework feels boring.", word: "treasure.", idea: "Hide each question inside a treasure map, and let every right answer unlock the next X." }),
    Object.freeze({ problem: "The garden has too many weeds.", word: "pirate.", idea: "Hold a weed treasure hunt where every pulled weed earns a gold chocolate coin." }),
    Object.freeze({ problem: "Meetings run too long.", word: "volcano.", idea: "Put a paper volcano on the table that erupts at the end time, and whoever is talking brings snacks next time." }),
    Object.freeze({ problem: "Nobody wants to clean their room.", word: "robot.", idea: "Play robot cleaning: every item put away gets a beep, and the room is done when the robot powers down." }),
    Object.freeze({ problem: "It is hard to remember new names.", word: "bubble.", idea: "Everyone says their name while blowing a bubble, and the group remembers the name that pops." }),
    Object.freeze({ problem: "The class is shy about speaking up.", word: "microphone.", idea: "Make a cardboard microphone shaped like a banana, and whoever holds the banana gets a turn." })
  ]);

  /*
   * STORM TUNING DATA
   * All editable geometry, visual sizes, hit sizes, and speeds are in this block.
   * Coordinates use the 760 × 440 map. Every storm follows a smooth oval whose
   * geometry stays outside island A's safety circle without runtime snapping.
   */
  const STORM_DATA = Object.freeze({
    1: Object.freeze({ visualWidth: 168, visualHeight: 128, hitRadius: 71, paths: Object.freeze([
      { type: "loop", cx: 500, cy: 218, rx: 170, ry: 178, speed: 0.82, startAngle: 0.25 },
      { type: "loop", cx: 510, cy: 220, rx: 180, ry: 182, speed: -0.76, startAngle: 2.15 },
      { type: "loop", cx: 520, cy: 218, rx: 190, ry: 184, speed: 0.88, startAngle: 4.35 }
    ]) }),
    2: Object.freeze({ visualWidth: 176, visualHeight: 134, hitRadius: 80, paths: Object.freeze([
      { type: "loop", cx: 525, cy: 220, rx: 145, ry: 200, speed: 1.125, startAngle: 0 },
      { type: "loop", cx: 525, cy: 220, rx: 145, ry: 200, speed: 1.125, startAngle: 1.5707963268 },
      { type: "loop", cx: 525, cy: 220, rx: 145, ry: 200, speed: 1.125, startAngle: 3.1415926536 },
      { type: "loop", cx: 525, cy: 220, rx: 145, ry: 200, speed: 1.125, startAngle: 4.7123889804 }
    ]) }),
    3: Object.freeze({ visualWidth: 180, visualHeight: 138, hitRadius: 61, paths: Object.freeze([
      { type: "loop", cx: 570, cy: 220, rx: 190, ry: 200, speed: 1.41, startAngle: 0 },
      { type: "loop", cx: 570, cy: 220, rx: 190, ry: 200, speed: 1.41, startAngle: 0.897597901 },
      { type: "loop", cx: 570, cy: 220, rx: 190, ry: 200, speed: 1.41, startAngle: 1.7951958021 },
      { type: "loop", cx: 570, cy: 220, rx: 190, ry: 200, speed: 1.41, startAngle: 2.6927937031 },
      { type: "loop", cx: 570, cy: 220, rx: 190, ry: 200, speed: 1.41, startAngle: 3.5903916041 },
      { type: "loop", cx: 570, cy: 220, rx: 190, ry: 200, speed: 1.41, startAngle: 4.4879895051 },
      { type: "loop", cx: 570, cy: 220, rx: 190, ry: 200, speed: 1.41, startAngle: 5.3855874062 }
    ]) })
  });
  const STORM_PATH_CHANGES = Object.freeze({
    2: Object.freeze({ loopsPerChange: 3, angleMin: 30, angleMax: 60, blendSeconds: 2.2, warningSeconds: 1, staggerSeconds: .08 }),
    3: Object.freeze({ loopsPerChange: 2, angleMin: 40, angleMax: 90, blendSeconds: 2.2, warningSeconds: 1, staggerSeconds: .02 })
  });
  const LEVELS = Object.freeze({
    1: Object.freeze({ stormCount: 3, wordCount: 3, clockSeconds: 90, storms: STORM_DATA[1] }),
    2: Object.freeze({ stormCount: 4, wordCount: 2, clockSeconds: 60, storms: STORM_DATA[2] }),
    3: Object.freeze({ stormCount: 7, wordCount: 1, clockSeconds: 45, storms: STORM_DATA[3] })
  });
  const MAP = Object.freeze({ width: 760, height: 440, start: { x: 115, y: 365 }, goal: { x: 686, y: 91 }, minX: 42, maxX: 718, minY: 42, maxY: 398, step: 24, goalRadius: 46 });
  const START_SAFE_ZONE = Object.freeze({ x: MAP.start.x, y: MAP.start.y, radius: 118 });
  const MOVE_DELAY_MS = 120;
  const BOAT_HIT_DIAMETER = 12;
  /*
   * LEVEL ISLAND ART
   * Decorative SVG paths and princess-island crabs live here. These values do
   * not affect the fixed boat start, rescue zone, collisions, or storm paths.
   */
  const ISLAND_ART = Object.freeze({
    1: Object.freeze({
      heroSand: "M8 398 C8 354 48 334 104 341 C156 348 176 384 150 420 C118 437 43 438 14 420 Z",
      heroLand: "M17 396 C19 362 51 345 101 350 C143 355 158 382 140 411 C108 425 49 427 22 414 Z",
      princessSand: "M610 82 C610 38 662 14 711 27 C748 39 756 77 744 108 C720 139 650 143 616 112 Z",
      princessLand: "M620 80 C622 48 664 25 706 35 C738 44 750 73 735 99 C710 127 654 132 624 106 Z",
      crabs: Object.freeze([{ type: "small", x: 685, y: 104, scale: 0.9 }])
    }),
    2: Object.freeze({
      heroSand: "M8 399 C5 373 22 350 55 340 C81 331 102 338 120 344 C151 348 174 372 165 397 C160 418 131 432 98 434 C62 439 27 429 13 416 Z",
      heroLand: "M18 397 C17 374 34 355 60 349 C83 341 102 348 119 353 C145 357 157 375 154 395 C146 414 122 422 96 424 C65 429 36 420 23 409 Z",
      princessSand: "M610 83 C605 57 623 33 653 23 C680 14 701 23 719 29 C744 38 754 61 752 84 C756 120 738 154 702 169 C661 173 625 148 614 116 Z",
      princessLand: "M620 81 C618 60 634 42 658 33 C680 26 699 33 715 38 C735 45 744 62 743 82 C748 114 733 145 700 158 C666 162 640 142 623 111 Z",
      crabs: Object.freeze([{ type: "small", x: 684, y: 108, scale: 0.86 }, { type: "small", x: 710, y: 128, scale: 0.86 }])
    }),
    3: Object.freeze({
      heroSand: "M8 400 C3 378 17 356 42 346 C65 331 85 339 100 337 C123 336 148 346 158 364 C177 383 165 407 149 419 C127 438 94 432 72 437 C43 439 20 428 13 416 Z",
      heroLand: "M18 397 C14 378 29 360 49 352 C68 341 85 348 101 346 C122 345 142 354 149 369 C163 384 153 403 140 412 C121 426 95 421 72 426 C47 428 29 419 22 408 Z",
      princessSand: "M610 83 C603 62 617 40 640 29 C659 15 681 23 697 22 C721 21 742 34 750 52 C756 73 750 98 742 116 C735 145 710 174 675 181 C640 180 615 158 611 127 Z",
      princessLand: "M620 81 C616 63 629 46 647 37 C663 27 681 33 698 31 C718 31 735 41 742 57 C747 75 741 96 733 112 C726 137 704 160 674 169 C646 168 626 150 622 124 Z",
      crabs: Object.freeze([{ type: "giant", x: 670, y: 134, scale: 1.65 }])
    })
  });
  const GRACE_MS = 1700, LUCKY_SECONDS = 30;
  const banks = window.BRAINSAIL_BANKS;
  if (!banks || !Array.isArray(banks.problems) || !Array.isArray(banks.words)) throw new Error("BrainSail banks are missing.");

  const byId = (id) => document.getElementById(id);
  const screens = {
    [STATES.READY]: byId("ready-screen"), [STATES.SAILING]: byId("sailing-screen"),
    [STATES.BRAINSTORM]: byId("brainstorm-screen"), [STATES.LUCKY]: byId("brainstorm-screen"),
    [STATES.PAUSED]: byId("paused-screen"), [STATES.SUNK]: byId("sunk-screen"),
    [STATES.COMPLETE]: byId("complete-screen"), [STATES.GAME_COMPLETE]: byId("game-complete-screen"), [STATES.CELEBRATION]: byId("celebration-screen")
  };
  const uniqueScreens = [...new Set(Object.values(screens))];
  const els = {
    introFullText: byId("intro-full-text"), introKicker: byId("intro-kicker"), introTitle: byId("intro-title"), introBody: byId("intro-body"), introFootnote: byId("intro-footnote"), osbornSketch: byId("osborn-sketch"), introButton: byId("intro-button"), skipIntro: byId("skip-intro"), levelLabel: byId("level-label"), seaMap: byId("sea-map"), boat: byId("boat"), heroIslandSand: byId("hero-island-sand"), heroIslandLand: byId("hero-island-land"), princessIslandSand: byId("princess-island-sand"), princessIslandLand: byId("princess-island-land"), crabLayer: byId("crab-layer"), stormLayer: byId("storm-layer"), fishLayer: byId("fish-layer"), stormCounter: byId("storm-counter"), sailingMessage: byId("sailing-message"), pauseButton: byId("pause-button"), restartButton: byId("restart-button"), brainstormEyebrow: document.querySelector("#brainstorm-screen .eyebrow"), brainstormTitle: byId("brainstorm-title"), brainstormInstructions: byId("brainstorm-instructions"), brainstormExampleButton: byId("brainstorm-example-button"), brainstormExamplePanel: byId("brainstorm-example-panel"), brainstormExampleClose: byId("brainstorm-example-close"), brainstormExampleProblem: byId("brainstorm-example-problem"), brainstormExampleWord: byId("brainstorm-example-word"), brainstormExampleIdea: byId("brainstorm-example-idea"), problemBlock: byId("problem-block"), problemText: byId("problem-text"), wordCards: byId("word-cards"), ideaBox: byId("idea-box"), characterCount: byId("character-count"), finishIdeaButton: byId("finish-idea-button"), clock: byId("clock"), timeUpPanel: byId("time-up-panel"), timeUpQuestion: byId("time-up-question"), yesButton: byId("yes-button"), noButton: byId("no-button"), doubleWowResult: byId("double-wow-result"), doubleWowQuoteText: byId("double-wow-quote-text"), doubleWowQuoteAttribution: byId("double-wow-quote-attribution"), startLevel3Button: byId("start-level-3-button"), pausedMessage: byId("paused-message"), resumeButton: byId("resume-button"), pausedRestartButton: byId("paused-restart-button"), sunkMessage: byId("sunk-message"), tryAgainButton: byId("try-again-button"), completeMessage: byId("complete-message"), completeQuoteText: byId("complete-quote-text"), completeQuoteAttribution: byId("complete-quote-attribution"), nextLevelButton: byId("next-level-button"), gameCompleteMessage: byId("game-complete-message"), gameCompleteQuoteText: byId("game-complete-quote-text"), gameCompleteQuoteAttribution: byId("game-complete-quote-attribution"), playAgainButton: byId("play-again-button"), celebrationMap: byId("celebration-map"), celebrationBoat: byId("celebration-boat"), celebrationConfetti: byId("celebration-confetti"), celebrationPlayAgain: byId("celebration-play-again"), celebrationBack: byId("celebration-back"), tutorial: byId("sailing-tutorial"), tutorialStatus: byId("tutorial-status"), tutorialGhost: byId("tutorial-ghost-boat"), skipTutorial: byId("skip-tutorial")
  };
  const game = { state: STATES.READY, level: 1, boat: { ...MAP.start }, storms: [], stormsStarted: false, calmed: 0, stormHits: 0, currentStormId: null, pendingMoves: [], lastMoveAt: -Infinity, graceUntil: 0, remainingSeconds: LEVELS[1].clockSeconds, answering: false, lastFrameTime: 0, selectedWord: null, previousProblem: null, previousWordsKey: null, exampleDeck: [], lastExampleIndex: -1, pauseSource: null, challengeType: null, visualTime: 0, nextLightningAt: 2.4, nextFishAt: 1.8, fish: null, fishColorQueue: [], lastTickSecond: null, pathRotationTargets: [], pathWarnings: [], pathChanges: [] };
  const celebration = { boat: { x: 380, y: 270 }, lastMoveAt: -Infinity };
  const frameRate = { startedAt: 0, frames: 0 };

  /*
   * SOUND VOLUME TUNING
   * Every gain value lives here. The master ceiling is twice Revision 1's
   * ceiling and feeds a compressor/limiter before the speakers.
   */
  const SOUND_VOLUME = Object.freeze({
    master: 0.64,
    silenceFloor: 0.0001,
    ambience: 0.036,
    rainProximity: 0.10,
    defaultTone: 0.12,
    defaultNoise: 0.08,
    stormBloop: 0.18,
    clockTickTone: 0.040,
    clockTickNoise: 0.026,
    clockTickFrequency: 520,
    urgentTickTone: 0.052,
    urgentTickNoise: 0.032,
    urgentTickFrequency: 690,
    chime: 0.12,
    whistle: 0.15,
    luckyJingle: 0.09,
    trumpet: 0.036,
    trumpetDetune: 7,
    crowdCheer: 0.032,
    drumRoll: 0.027,
    thunder: 0.16,
    fishPlip: 0.065,
    /* MUSIC TUNING: two quiet, synthesized A A B A loops. */
    musicMaster: 0.30,
    musicDuck: 0.40,
    musicReverb: 0.11,
    musicMenuBpm: 84,
    musicSailingBpm: 104,
    musicLookahead: 0.34,
    musicSchedulerMs: 100,
    musicCrossfade: 1.20,
    musicJingleFade: 0.28,
    musicVoiceCap: 28,
    musicVibe: 0.050,
    musicMarimba: 0.048,
    musicBass: 0.040,
    musicStrings: 0.024,
    musicFlute: 0.030,
    musicDrum: 0.034,
    musicShaker: 0.010,
    musicBird: 0.022,
    /* WINDOW 4 EPIC LOOP: 8 bars of 4/4 at 76 bpm = 25.263 seconds. */
    epicBpm: 76,
    epicBars: 8,
    epicFull: 1,
    epicDuck: 0.40,
    epicFadeIn: 1.50,
    epicFadeOut: 0.80,
    epicLookahead: 0.38,
    epicSchedulerMs: 80,
    epicDrone: 0.032,
    epicPad: 0.022,
    epicTimpani: 0.044,
    epicHorn: 0.030,
    /* CELEBRATION GROOVE: 8 bars of 4/4 at 112 bpm = 17.143 seconds. */
    celebrationBpm: 112,
    celebrationBars: 8,
    celebrationFadeIn: 1.0,
    celebrationFadeOut: 0.8,
    celebrationKick: 0.068,
    celebrationClap: 0.027,
    celebrationHat: 0.012,
    celebrationBass: 0.044,
    celebrationChord: 0.022,
    celebrationHorn: 0.027,
    celebrationLead: 0.038
  });

  const STORAGE_KEY = "brainsail-preferences-v1";
  function readPreferences() {
    const fallback = { volume: 70, muted: false, tutorialSeen: false };
    try {
      const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
      if (!stored || typeof stored !== "object") return fallback;
      return {
        volume: Number.isFinite(stored.volume) ? Math.max(0, Math.min(100, stored.volume)) : fallback.volume,
        muted: typeof stored.muted === "boolean" ? stored.muted : fallback.muted,
        tutorialSeen: Boolean(stored.tutorialSeen)
      };
    } catch (_) { return fallback; }
  }
  const urlParams = new URLSearchParams(window.location.search);
  const preferences = readPreferences();
  function savePreferences() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences)); } catch (_) {}
  }
  if (urlParams.get("fresh") === "1") {
    preferences.tutorialSeen = false; savePreferences();
    document.body.dataset.freshStart = "true";
  }

  /* Web Audio synthesis only; no audio files are loaded. */
  const audio = { enabled: false, unlocked: false, ctx: null, master: null, limiter: null, effectsGain: null, timerGain: null, ambient: null, ambientGain: null, eventCounts: {}, musicMaster: null, musicDelay: null, musicDelayGain: null, music: null, musicFadeUntil: 0, musicTransitionTimer: null, epic: null, epicFadeUntil: 0, epicTransitionTimer: null, voices: new Set(), jingleTimer: null };
  function countSound(name) { audio.eventCounts[name] = (audio.eventCounts[name] || 0) + 1; document.body.dataset.lastSound = name; document.body.dataset.soundEvents = JSON.stringify(audio.eventCounts); }
  function ensureAudio() {
    if (audio.ctx) return audio.ctx;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    const ctx = new AudioContext();
    const master = ctx.createGain(); master.gain.value = preferences.muted ? 0 : SOUND_VOLUME.master * preferences.volume / 100;
    const limiter = ctx.createDynamicsCompressor(); limiter.threshold.value = -5; limiter.knee.value = 6; limiter.ratio.value = 18; limiter.attack.value = .003; limiter.release.value = .22;
    master.connect(limiter); limiter.connect(ctx.destination);
    const effectsGain = ctx.createGain(); effectsGain.gain.value = [STATES.BRAINSTORM, STATES.LUCKY].includes(game.state) ? 0 : 1; effectsGain.connect(master);
    const timerGain = ctx.createGain(); timerGain.gain.value = 1; timerGain.connect(master);
    const musicMaster = ctx.createGain(); musicMaster.gain.value = SOUND_VOLUME.musicMaster; musicMaster.connect(master);
    const delay = ctx.createDelay(.5); delay.delayTime.value = .19; const delayGain = ctx.createGain(); delayGain.gain.value = SOUND_VOLUME.musicReverb;
    delay.connect(delayGain); delayGain.connect(master);
    audio.ctx = ctx; audio.master = master; audio.limiter = limiter; audio.effectsGain = effectsGain; audio.timerGain = timerGain; audio.musicMaster = musicMaster; audio.musicDelay = delay; audio.musicDelayGain = delayGain;
    document.body.dataset.limiter = "threshold:-5,ratio:18"; return ctx;
  }
  const NOTES = Object.freeze({ B2:123.47, D3:146.83, E3:164.81, Fs3:185, A3:220, B3:246.94, Cs4:277.18, D4:293.66, E4:329.63, Fs4:369.99, Gs4:415.3, A4:440, B4:493.88, Cs5:554.37, D5:587.33, E5:659.25, Fs5:739.99, Gs5:830.61, A5:880, B5:987.77 });
  const MUSIC = Object.freeze({
    menu: { bpm: SOUND_VOLUME.musicMenuBpm, bars: 32, form: "AABA" },
    sailing: { bpm: SOUND_VOLUME.musicSailingBpm, bars: 32, form: "AABA" },
    celebration: { bpm: SOUND_VOLUME.celebrationBpm, bars: SOUND_VOLUME.celebrationBars, form: "eight-bar-funk-pop" }
  });
  function musicLoopSeconds(theme) { const data = MUSIC[theme]; return data.bars * 4 * 60 / data.bpm; }
  function registerVoice(sources, output) {
    if (audio.voices.size >= SOUND_VOLUME.musicVoiceCap) { sources.forEach((source) => { try { source.disconnect(); } catch (_) {} }); return false; }
    const voice = { sources, output }; audio.voices.add(voice);
    const last = sources[sources.length - 1]; last.addEventListener("ended", () => { audio.voices.delete(voice); try { output.disconnect(); } catch (_) {} }, { once: true });
    return true;
  }
  function synthNote(frequency, when, duration, gainValue, options = {}) {
    if (!audio.music || !audio.ctx) return;
    const ctx = audio.ctx; const gain = ctx.createGain(); const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = options.filter || 4200;
    const oscillator = ctx.createOscillator(); oscillator.type = options.type || "sine"; oscillator.frequency.setValueAtTime(frequency, when);
    if (options.pitchEnd) oscillator.frequency.exponentialRampToValueAtTime(options.pitchEnd, when + duration * .7);
    gain.gain.setValueAtTime(SOUND_VOLUME.silenceFloor, when); gain.gain.linearRampToValueAtTime(gainValue, when + (options.attack || .012)); gain.gain.exponentialRampToValueAtTime(SOUND_VOLUME.silenceFloor, when + duration);
    oscillator.connect(filter); filter.connect(gain); gain.connect(audio.music.bus); if (options.echo) gain.connect(audio.musicDelay);
    if (!registerVoice([oscillator], gain)) return; oscillator.start(when); oscillator.stop(when + duration + .03);
  }
  function synthStrings(frequencies, when, duration) {
    if (!audio.music || !audio.ctx || audio.voices.size >= SOUND_VOLUME.musicVoiceCap) return;
    const ctx = audio.ctx; const gain = ctx.createGain(); const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 1250;
    gain.gain.setValueAtTime(SOUND_VOLUME.silenceFloor, when); gain.gain.linearRampToValueAtTime(SOUND_VOLUME.musicStrings, when + .34); gain.gain.exponentialRampToValueAtTime(SOUND_VOLUME.silenceFloor, when + duration);
    const sources = frequencies.map((frequency, index) => { const oscillator = ctx.createOscillator(); oscillator.type = "sawtooth"; oscillator.frequency.value = frequency; oscillator.detune.value = index % 2 ? 5 : -5; oscillator.connect(filter); return oscillator; });
    filter.connect(gain); gain.connect(audio.music.bus); gain.connect(audio.musicDelay); if (!registerVoice(sources, gain)) return; sources.forEach((source) => { source.start(when); source.stop(when + duration + .03); });
  }
  function synthNoise(when, duration, gainValue, frequency) {
    if (!audio.music || !audio.ctx || audio.voices.size >= SOUND_VOLUME.musicVoiceCap) return;
    const ctx = audio.ctx; const frames = Math.max(1, Math.floor(ctx.sampleRate * duration)); const buffer = ctx.createBuffer(1, frames, ctx.sampleRate); const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const source = ctx.createBufferSource(); source.buffer = buffer; const filter = ctx.createBiquadFilter(); filter.type = "highpass"; filter.frequency.value = frequency; const gain = ctx.createGain(); gain.gain.setValueAtTime(gainValue, when); gain.gain.exponentialRampToValueAtTime(SOUND_VOLUME.silenceFloor, when + duration);
    source.connect(filter); filter.connect(gain); gain.connect(audio.music.bus); if (!registerVoice([source], gain)) return; source.start(when); source.stop(when + duration + .02);
  }
  function scheduleMenu(step, when, beat) {
    const section = Math.floor(step / 128); const local = step % 128; const eighth = local % 8 === 0; const quarter = local % 16 === 0; const bar = Math.floor(local / 16);
    const a = [NOTES.B4, NOTES.Cs5, NOTES.E5, NOTES.Fs5, NOTES.E5, NOTES.Cs5, NOTES.A4, NOTES.B4];
    const b = [NOTES.E5, NOTES.Fs5, NOTES.A5, NOTES.Gs5, NOTES.Fs5, NOTES.E5, NOTES.D5, NOTES.B4]; const melody = section === 2 ? b : a;
    if (eighth) {
      const note = melody[(local / 8) % 8];
      synthNote(note, when, beat * .8, SOUND_VOLUME.musicVibe, { type: "sine", echo: true });
      if (local % 16 === 8) synthNote(note * 2, when, beat * .34, SOUND_VOLUME.musicMarimba * .38, { type: "triangle", filter: 3200 });
    }
    if (quarter && local % 64 === 0) synthStrings(section === 2 ? [NOTES.E3, NOTES.B3, NOTES.Fs4] : [NOTES.B2, NOTES.Fs3, NOTES.Cs4], when, beat * 3.7);
    if (local % 16 === 4 || local % 16 === 12) synthNote(105, when, .10, SOUND_VOLUME.musicDrum, { type: "triangle", pitchEnd: 72, filter: 650 });
    if (local % 8 === 4) synthNoise(when, .045, SOUND_VOLUME.musicShaker, 4800);
    if (bar === 6 && local % 16 === 8) synthNote(NOTES.B5, when, beat * 1.4, SOUND_VOLUME.musicBird, { type: "sine", pitchEnd: NOTES.E5, echo: true });
  }
  function scheduleSailing(step, when, beat) {
    const section = Math.floor(step / 128); const local = step % 128; const eighth = local % 8 === 0; const quarter = local % 16 === 0;
    const a = [NOTES.B4, NOTES.Fs4, NOTES.Cs5, NOTES.E5, NOTES.Fs5, NOTES.E5, NOTES.Cs5, NOTES.A4];
    const b = [NOTES.E5, NOTES.B4, NOTES.Fs5, NOTES.A5, NOTES.Gs5, NOTES.Fs5, NOTES.D5, NOTES.B4]; const melody = section === 2 ? b : a;
    if (eighth) synthNote(melody[(local / 8) % 8], when, beat * .55, SOUND_VOLUME.musicMarimba, { type: "triangle", filter: 2800, echo: true });
    if (quarter) synthNote(section === 2 ? NOTES.E3 : (local % 64 < 32 ? NOTES.B2 : NOTES.A3), when, beat * .72, SOUND_VOLUME.musicBass, { type: "triangle", filter: 520 });
    if (local % 16 === 4 || local % 16 === 10) synthNote(150, when, .09, SOUND_VOLUME.musicDrum, { type: "triangle", pitchEnd: 88, filter: 780 });
    if (local % 8 === 4) synthNoise(when, .04, SOUND_VOLUME.musicShaker, 5200);
    if (local % 64 === 0) synthStrings(section === 2 ? [NOTES.E3, NOTES.B3, NOTES.Fs4] : [NOTES.B2, NOTES.Fs3, NOTES.Cs4], when, beat * 1.8);
    if (section === 2 && local % 32 === 16) synthNote([NOTES.B5, NOTES.A5, NOTES.Fs5, NOTES.E5][Math.floor(local / 32)], when, beat * 1.6, SOUND_VOLUME.musicFlute, { type: "sine", echo: true });
  }
  function scheduleCelebrationChord(frequencies, when, duration) {
    if (!audio.music || !audio.ctx || audio.voices.size >= SOUND_VOLUME.musicVoiceCap) return;
    const ctx = audio.ctx; const filter = ctx.createBiquadFilter(); const gain = ctx.createGain(); const sources = [];
    filter.type = "lowpass"; filter.frequency.value = 2100; filter.Q.value = .65;
    gain.gain.setValueAtTime(SOUND_VOLUME.silenceFloor, when); gain.gain.linearRampToValueAtTime(SOUND_VOLUME.celebrationChord, when + .025); gain.gain.setValueAtTime(SOUND_VOLUME.celebrationChord * .72, when + duration * .62); gain.gain.exponentialRampToValueAtTime(SOUND_VOLUME.silenceFloor, when + duration);
    frequencies.forEach((frequency, index) => { const oscillator = ctx.createOscillator(); oscillator.type = index === 1 ? "triangle" : "sawtooth"; oscillator.frequency.value = frequency; oscillator.detune.value = index === 0 ? -4 : index === 2 ? 4 : 0; oscillator.connect(filter); sources.push(oscillator); });
    filter.connect(gain); gain.connect(audio.music.bus); if (!registerVoice(sources, gain)) return; sources.forEach((source) => { source.start(when); source.stop(when + duration + .03); });
  }
  function scheduleCelebration(step, when, beat) {
    const local = step % 128, bar = Math.floor(local / 16), stepInBar = local % 16;
    const chordRoots = [130.81, 110, 87.31, 98];
    const chordSets = [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]];
    const chordIndex = Math.floor(bar / 2) % 4;
    if (stepInBar === 0) scheduleCelebrationChord(chordSets[chordIndex], when, beat * 3.75);
    if (stepInBar % 4 === 0) synthNote(118, when, .16, SOUND_VOLUME.celebrationKick, { type: "sine", pitchEnd: 52, filter: 520, attack: .004 });
    if (stepInBar === 4 || stepInBar === 12) {
      synthNoise(when, .095, SOUND_VOLUME.celebrationClap, 1250);
      synthNoise(when + .012, .065, SOUND_VOLUME.celebrationClap * .62, 2500);
    }
    if (stepInBar % 2 === 0) {
      const openHat = stepInBar % 4 === 2;
      synthNoise(when, openHat ? .16 : .045, SOUND_VOLUME.celebrationHat * (openHat ? 1.15 : .78), openHat ? 5400 : 7000);
    }
    if ([0, 3, 6, 10, 12, 15].includes(stepInBar)) {
      const bassLift = stepInBar === 6 || stepInBar === 15 ? 1.5 : 1;
      synthNote(chordRoots[chordIndex] * bassLift, when, beat * .34, SOUND_VOLUME.celebrationBass, { type: "square", filter: 620, attack: .008 });
    }
    if ([2, 6, 10, 14].includes(stepInBar) && bar % 2 === 1) {
      const hornRoot = chordSets[chordIndex][bar % 4 === 1 ? 1 : 2];
      [1, 1.25].forEach((ratio) => synthNote(hornRoot * ratio, when, beat * .22, SOUND_VOLUME.celebrationHorn, { type: "sawtooth", filter: 1750, attack: .006 }));
    }
    const lead = {
      0: 523.25, 4: 659.25, 7: 783.99, 10: 659.25, 14: 587.33,
      18: 659.25, 22: 523.25, 27: 440, 30: 523.25,
      34: 523.25, 38: 659.25, 42: 698.46, 46: 783.99,
      50: 880, 55: 783.99, 58: 659.25, 62: 587.33,
      66: 659.25, 70: 783.99, 74: 1046.5, 78: 880,
      82: 783.99, 87: 659.25, 90: 587.33, 94: 659.25,
      98: 698.46, 102: 783.99, 106: 880, 110: 783.99,
      114: 659.25, 118: 587.33, 122: 523.25, 126: 659.25
    };
    if (lead[local]) synthNote(lead[local], when, beat * (local === 126 ? .46 : .30), SOUND_VOLUME.celebrationLead, { type: "triangle", filter: 3200, attack: .012, echo: true });
  }
  function runMusicScheduler() {
    const player = audio.music; if (!player || !audio.ctx) return;
    while (player.nextTime < audio.ctx.currentTime + SOUND_VOLUME.musicLookahead) {
      const beat = 60 / player.bpm;
      if (player.theme === "menu") scheduleMenu(player.step, player.nextTime, beat); else if (player.theme === "celebration") scheduleCelebration(player.step, player.nextTime, beat); else scheduleSailing(player.step, player.nextTime, beat);
      const loopSteps = MUSIC[player.theme].bars * 16; player.step = (player.step + 1) % loopSteps; player.nextTime += beat / 4;
      if (player.step === 0) { player.loopCount += 1; document.body.dataset.musicLoopCount = String(player.loopCount); }
    }
  }
  function setMusicLevel(level, seconds = .18) {
    if (!audio.musicMaster || !audio.ctx) return; const now = audio.ctx.currentTime; const target = SOUND_VOLUME.musicMaster * level;
    audio.musicMaster.gain.cancelScheduledValues(now); audio.musicMaster.gain.setValueAtTime(Math.max(SOUND_VOLUME.silenceFloor, audio.musicMaster.gain.value), now); audio.musicMaster.gain.linearRampToValueAtTime(target, now + seconds); document.body.dataset.musicLevel = String(level);
  }
  function stopMusic(fade = .12) {
    const player = audio.music; if (!player) return; clearInterval(player.timer); const now = audio.ctx.currentTime; player.bus.gain.cancelScheduledValues(now); player.bus.gain.setValueAtTime(player.bus.gain.value, now); player.bus.gain.linearRampToValueAtTime(SOUND_VOLUME.silenceFloor, now + fade); window.setTimeout(() => { try { player.bus.disconnect(); } catch (_) {} }, (fade + .1) * 1000); audio.music = null; document.body.dataset.musicTheme = "stopped"; document.body.dataset.musicScheduler = "stopped";
  }
  function startMusic(theme) {
    if (!audio.enabled) return; const ctx = ensureAudio(); if (!ctx || !MUSIC[theme]) return;
    if (audio.music && audio.music.theme === theme) { setMusicLevel(1); return; }
    const old = audio.music; const bus = ctx.createGain(); const now = ctx.currentTime; const fade = theme === "celebration" ? SOUND_VOLUME.celebrationFadeIn : SOUND_VOLUME.musicCrossfade;
    bus.gain.setValueAtTime(SOUND_VOLUME.silenceFloor, now); bus.gain.linearRampToValueAtTime(1, now + fade); bus.connect(audio.musicMaster); bus.connect(audio.musicDelay);
    const player = { theme, bpm: MUSIC[theme].bpm, bus, step: 0, loopCount: 0, nextTime: now + .06, timer: null }; audio.music = player; runMusicScheduler(); player.timer = window.setInterval(runMusicScheduler, SOUND_VOLUME.musicSchedulerMs);
    if (old) { clearInterval(old.timer); old.bus.gain.cancelScheduledValues(now); old.bus.gain.setValueAtTime(old.bus.gain.value, now); old.bus.gain.linearRampToValueAtTime(SOUND_VOLUME.silenceFloor, now + fade); window.setTimeout(() => { try { old.bus.disconnect(); } catch (_) {} }, (fade + .1) * 1000); }
    document.body.dataset.musicTheme = theme; document.body.dataset.musicLoopSeconds = musicLoopSeconds(theme).toFixed(3); document.body.dataset.musicLoopCount = "0"; document.body.dataset.musicFadeIn = String(fade); document.body.dataset.musicForm = MUSIC[theme].form; document.body.dataset.musicScheduler = "running";
    setMusicLevel(1);
  }
  function scheduleEpicPad(player, frequencies, when, duration, cutoffStart) {
    const ctx = audio.ctx; const filter = ctx.createBiquadFilter(); const gain = ctx.createGain(); const sources = [];
    filter.type = "lowpass"; filter.Q.value = .7; filter.frequency.setValueAtTime(cutoffStart, when); filter.frequency.linearRampToValueAtTime(cutoffStart + 650, when + duration);
    gain.gain.setValueAtTime(SOUND_VOLUME.silenceFloor, when); gain.gain.linearRampToValueAtTime(SOUND_VOLUME.epicPad, when + .7); gain.gain.setValueAtTime(SOUND_VOLUME.epicPad, when + Math.max(.8, duration - .7)); gain.gain.exponentialRampToValueAtTime(SOUND_VOLUME.silenceFloor, when + duration);
    frequencies.forEach((frequency, index) => {
      const saw = ctx.createOscillator(); const triangle = ctx.createOscillator(); saw.type = "sawtooth"; triangle.type = "triangle"; saw.frequency.value = frequency; triangle.frequency.value = frequency / 2; saw.detune.value = index % 2 ? 7 : -7; triangle.detune.value = index % 2 ? -4 : 4; saw.connect(filter); triangle.connect(filter); sources.push(saw, triangle);
    });
    filter.connect(gain); gain.connect(player.bus); if (!registerVoice(sources, gain)) return; sources.forEach((source) => { source.start(when); source.stop(when + duration + .03); });
  }
  function scheduleEpicDrone(player, when, duration) {
    const ctx = audio.ctx; const filter = ctx.createBiquadFilter(); const gain = ctx.createGain(); const sources = [];
    filter.type = "lowpass"; filter.frequency.value = 310; gain.gain.setValueAtTime(SOUND_VOLUME.silenceFloor, when); gain.gain.linearRampToValueAtTime(SOUND_VOLUME.epicDrone, when + .8); gain.gain.setValueAtTime(SOUND_VOLUME.epicDrone, when + duration - .8); gain.gain.exponentialRampToValueAtTime(SOUND_VOLUME.silenceFloor, when + duration);
    [36.71, 73.42].forEach((frequency, index) => { const oscillator = ctx.createOscillator(); oscillator.type = index ? "triangle" : "sine"; oscillator.frequency.value = frequency; oscillator.detune.value = index ? 3 : -3; oscillator.connect(filter); sources.push(oscillator); });
    filter.connect(gain); gain.connect(player.bus); if (!registerVoice(sources, gain)) return; sources.forEach((source) => { source.start(when); source.stop(when + duration + .03); });
  }
  function scheduleEpicTimpani(player, when) {
    const ctx = audio.ctx; const duration = .46; const gain = ctx.createGain(); const drum = ctx.createOscillator(); const frames = Math.max(1, Math.floor(ctx.sampleRate * .15)); const buffer = ctx.createBuffer(1, frames, ctx.sampleRate); const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const burst = ctx.createBufferSource(); const noiseFilter = ctx.createBiquadFilter(); burst.buffer = buffer; noiseFilter.type = "lowpass"; noiseFilter.frequency.value = 240; drum.type = "sine"; drum.frequency.setValueAtTime(94, when); drum.frequency.exponentialRampToValueAtTime(52, when + .18);
    gain.gain.setValueAtTime(SOUND_VOLUME.silenceFloor, when); gain.gain.linearRampToValueAtTime(SOUND_VOLUME.epicTimpani, when + .012); gain.gain.exponentialRampToValueAtTime(SOUND_VOLUME.silenceFloor, when + duration);
    drum.connect(gain); burst.connect(noiseFilter); noiseFilter.connect(gain); gain.connect(player.bus); if (!registerVoice([burst, drum], gain)) return; drum.start(when); burst.start(when); drum.stop(when + duration + .03); burst.stop(when + .16);
  }
  function scheduleEpicHorn(player, frequency, when, duration) {
    const ctx = audio.ctx; const filter = ctx.createBiquadFilter(); const gain = ctx.createGain(); const vibrato = ctx.createOscillator(); const vibratoDepth = ctx.createGain(); const sources = [];
    filter.type = "lowpass"; filter.frequency.value = 1450; gain.gain.setValueAtTime(SOUND_VOLUME.silenceFloor, when); gain.gain.linearRampToValueAtTime(SOUND_VOLUME.epicHorn, when + .07); gain.gain.setValueAtTime(SOUND_VOLUME.epicHorn, when + duration * .65); gain.gain.exponentialRampToValueAtTime(SOUND_VOLUME.silenceFloor, when + duration);
    vibrato.type = "sine"; vibrato.frequency.value = 5; vibratoDepth.gain.value = 4.5; vibrato.connect(vibratoDepth);
    [-5, 5].forEach((detune) => { const oscillator = ctx.createOscillator(); oscillator.type = "sawtooth"; oscillator.frequency.value = frequency; oscillator.detune.value = detune; vibratoDepth.connect(oscillator.detune); oscillator.connect(filter); sources.push(oscillator); }); sources.push(vibrato);
    filter.connect(gain); gain.connect(player.bus); if (!registerVoice(sources, gain)) return; sources.forEach((source) => { source.start(when); source.stop(when + duration + .03); });
  }
  function scheduleEpicBeat(player, beatIndex, when) {
    const beat = 60 / player.bpm; const loopSeconds = player.loopSeconds;
    const chords = [[146.83, 174.61, 220], [116.54, 146.83, 174.61], [130.81, 174.61, 220], [130.81, 164.81, 196]];
    if (beatIndex === 0) scheduleEpicDrone(player, when, loopSeconds + .08);
    if (beatIndex % 8 === 0) scheduleEpicPad(player, chords[beatIndex / 8], when, beat * 8 + .08, 620 + beatIndex * 42);
    if (beatIndex % 4 === 0) scheduleEpicTimpani(player, when);
    if (beatIndex >= 24) {
      const melody = [293.66, 349.23, 440, 523.25, 440, 523.25, 587.33, 659.25];
      scheduleEpicHorn(player, melody[beatIndex - 24], when, beat * (beatIndex === 31 ? 1.45 : .78));
    }
  }
  function runEpicScheduler() {
    const player = audio.epic; if (!player || !audio.ctx) return;
    while (player.nextTime < audio.ctx.currentTime + SOUND_VOLUME.epicLookahead) {
      scheduleEpicBeat(player, player.beatIndex, player.nextTime); player.beatIndex += 1; player.nextTime += 60 / player.bpm;
      if (player.beatIndex >= SOUND_VOLUME.epicBars * 4) { player.beatIndex = 0; player.loopCount += 1; document.body.dataset.epicLoopCount = String(player.loopCount); }
    }
  }
  function setEpicLevel(level, seconds = .25) {
    const player = audio.epic; if (!player || !audio.ctx) return; const now = audio.ctx.currentTime;
    player.bus.gain.cancelScheduledValues(now); player.bus.gain.setValueAtTime(Math.max(SOUND_VOLUME.silenceFloor, player.bus.gain.value), now); player.bus.gain.linearRampToValueAtTime(level, now + seconds); document.body.dataset.epicLevel = String(level); document.body.dataset.epicLevelRamp = String(seconds);
  }
  function startEpicIntroMusic() {
    if (!audio.enabled) return; const ctx = ensureAudio(); if (!ctx) return;
    if (audio.epic) { setEpicLevel(intro.reading || document.body.dataset.introStatus === "reading" ? SOUND_VOLUME.epicDuck : SOUND_VOLUME.epicFull); return; }
    stopMusic(.04); clearTimeout(audio.epicTransitionTimer); audio.epicFadeUntil = 0;
    const bus = ctx.createGain(); const now = ctx.currentTime; const loopSeconds = SOUND_VOLUME.epicBars * 4 * 60 / SOUND_VOLUME.epicBpm; const target = intro.reading || document.body.dataset.introStatus === "reading" ? SOUND_VOLUME.epicDuck : SOUND_VOLUME.epicFull;
    bus.gain.setValueAtTime(SOUND_VOLUME.silenceFloor, now); bus.gain.linearRampToValueAtTime(target, now + SOUND_VOLUME.epicFadeIn); bus.connect(audio.musicMaster); bus.connect(audio.musicDelay);
    const player = { bus, bpm: SOUND_VOLUME.epicBpm, loopSeconds, beatIndex: 0, loopCount: 0, nextTime: now + .06, timer: null }; audio.epic = player; runEpicScheduler(); player.timer = window.setInterval(runEpicScheduler, SOUND_VOLUME.epicSchedulerMs);
    document.body.dataset.epicTheme = "opening-windows-1-4"; document.body.dataset.epicScheduler = "running"; document.body.dataset.epicSessionCount = String(Number(document.body.dataset.epicSessionCount || 0) + 1); document.body.dataset.epicBpm = String(player.bpm); document.body.dataset.epicLoopSeconds = loopSeconds.toFixed(3); document.body.dataset.epicLoopCount = "0"; document.body.dataset.epicLevel = String(target); document.body.dataset.epicFadeIn = String(SOUND_VOLUME.epicFadeIn);
  }
  function stopEpicIntroMusic(fade = SOUND_VOLUME.epicFadeOut) {
    const player = audio.epic; if (!player || !audio.ctx) return; clearInterval(player.timer); const now = audio.ctx.currentTime;
    player.bus.gain.cancelScheduledValues(now); player.bus.gain.setValueAtTime(Math.max(SOUND_VOLUME.silenceFloor, player.bus.gain.value), now); player.bus.gain.linearRampToValueAtTime(SOUND_VOLUME.silenceFloor, now + fade); audio.epic = null; audio.epicFadeUntil = performance.now() + fade * 1000;
    document.body.dataset.epicTheme = "fading"; document.body.dataset.epicScheduler = "stopped"; document.body.dataset.epicFadeOut = String(fade);
    window.setTimeout(() => { try { player.bus.disconnect(); } catch (_) {} if (!audio.epic) document.body.dataset.epicTheme = "stopped"; }, (fade + .08) * 1000);
  }
  function syncMusicForState() {
    const introReading = game.state === STATES.READY && document.body.dataset.introStatus === "reading";
    if (game.state === STATES.READY && intro.index >= 1) { stopMusic(.02); if (audio.enabled) startEpicIntroMusic(); return; }
    if (audio.epic) stopEpicIntroMusic();
    const epicFadeRemaining = audio.epicFadeUntil - performance.now();
    if (epicFadeRemaining > 0) { stopMusic(.02); clearTimeout(audio.epicTransitionTimer); audio.epicTransitionTimer = window.setTimeout(syncMusicForState, epicFadeRemaining + 25); return; }
    if (game.state === STATES.CELEBRATION) { startMusic("celebration"); return; }
    const musicFadeRemaining = audio.musicFadeUntil - performance.now();
    if (musicFadeRemaining > 0) { clearTimeout(audio.musicTransitionTimer); audio.musicTransitionTimer = window.setTimeout(syncMusicForState, musicFadeRemaining + 25); return; }
    if (!audio.enabled || introReading || game.state === STATES.PAUSED || [STATES.BRAINSTORM, STATES.LUCKY].includes(game.state)) { stopMusic(.02); return; }
    startMusic(game.state === STATES.READY ? "menu" : "sailing");
    setMusicLevel(1);
  }
  function fadeMusicForJingle(holdMilliseconds = 1500) {
    if (!audio.music) return; setMusicLevel(0, SOUND_VOLUME.musicJingleFade); clearTimeout(audio.jingleTimer); audio.jingleTimer = window.setTimeout(() => { if (audio.enabled && game.state !== STATES.PAUSED) setMusicLevel(1, SOUND_VOLUME.musicJingleFade); }, holdMilliseconds);
  }
  function tone(frequency, duration, options = {}) {
    if (!audio.enabled) return;
    const ctx = ensureAudio(); if (!ctx) return;
    const when = ctx.currentTime + (options.delay || 0); const oscillator = ctx.createOscillator(); const gain = ctx.createGain();
    oscillator.type = options.type || "sine"; oscillator.frequency.setValueAtTime(frequency, when);
    if (options.endFrequency) oscillator.frequency.exponentialRampToValueAtTime(options.endFrequency, when + duration);
    gain.gain.setValueAtTime(SOUND_VOLUME.silenceFloor, when); gain.gain.exponentialRampToValueAtTime(options.gain || SOUND_VOLUME.defaultTone, when + 0.018);
    gain.gain.exponentialRampToValueAtTime(SOUND_VOLUME.silenceFloor, when + duration); oscillator.connect(gain); gain.connect(options.bus === "timer" ? audio.timerGain : audio.effectsGain);
    oscillator.start(when); oscillator.stop(when + duration + 0.03);
  }
  function noise(duration, options = {}) {
    if (!audio.enabled) return;
    const ctx = ensureAudio(); if (!ctx) return;
    const frames = Math.max(1, Math.floor(ctx.sampleRate * duration)); const buffer = ctx.createBuffer(1, frames, ctx.sampleRate); const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const source = ctx.createBufferSource(); source.buffer = buffer; const filter = ctx.createBiquadFilter(); filter.type = options.filter || "lowpass"; filter.frequency.value = options.frequency || 480;
    const gain = ctx.createGain(); gain.gain.value = options.gain || SOUND_VOLUME.defaultNoise; source.connect(filter); filter.connect(gain); gain.connect(options.bus === "timer" ? audio.timerGain : audio.effectsGain); source.start();
  }
  function playSound(name, options = {}) {
    if (!audio.enabled || ([STATES.BRAINSTORM, STATES.LUCKY].includes(game.state) && name !== "tick")) return; countSound(name);
    if (name === "stormHit") tone(210, .42, { type: "sine", endFrequency: 82, gain: SOUND_VOLUME.stormBloop });
    if (name === "tick") {
      const urgent = Boolean(options.urgent); const frequency = urgent ? SOUND_VOLUME.urgentTickFrequency : SOUND_VOLUME.clockTickFrequency;
      tone(frequency, .052, { type: "sine", gain: urgent ? SOUND_VOLUME.urgentTickTone : SOUND_VOLUME.clockTickTone, bus: "timer" });
      noise(.026, { filter: "bandpass", frequency: frequency * 1.7, gain: urgent ? SOUND_VOLUME.urgentTickNoise : SOUND_VOLUME.clockTickNoise, bus: "timer" });
    }
    if (name === "yes") { [523, 659, 784].forEach((f, i) => tone(f, .34, { type: "sine", gain: SOUND_VOLUME.chime, delay: i * .11 })); }
    if (name === "sink") tone(620, .72, { type: "triangle", endFrequency: 105, gain: SOUND_VOLUME.whistle });
    if (name === "lucky") { [880, 1175, 1320].forEach((f, i) => tone(f, .28, { type: "sine", gain: SOUND_VOLUME.luckyJingle, delay: i * .075 })); }
    if (name === "thunder") noise(.62, { filter: "lowpass", frequency: 180, gain: SOUND_VOLUME.thunder });
    if (name === "fish") tone(540, .12, { type: "sine", endFrequency: 820, gain: SOUND_VOLUME.fishPlip });
  }
  function brassNote(frequency, delay, duration, gainValue = SOUND_VOLUME.trumpet) {
    if (!audio.enabled) return; const ctx = ensureAudio(); if (!ctx) return; const when = ctx.currentTime + delay; const filter = ctx.createBiquadFilter(); const gain = ctx.createGain();
    filter.type = "lowpass"; filter.frequency.setValueAtTime(1100, when); filter.frequency.linearRampToValueAtTime(3400, when + .08); filter.frequency.exponentialRampToValueAtTime(1500, when + duration);
    gain.gain.setValueAtTime(SOUND_VOLUME.silenceFloor, when); gain.gain.linearRampToValueAtTime(gainValue, when + .045); gain.gain.exponentialRampToValueAtTime(SOUND_VOLUME.silenceFloor, when + duration);
    [-SOUND_VOLUME.trumpetDetune, 0, SOUND_VOLUME.trumpetDetune].forEach((detune) => { const oscillator = ctx.createOscillator(); oscillator.type = "sawtooth"; oscillator.frequency.value = frequency; oscillator.detune.value = detune; oscillator.connect(filter); oscillator.start(when); oscillator.stop(when + duration + .03); });
    filter.connect(gain); gain.connect(audio.effectsGain);
  }
  function playWelcomeFanfare() {
    if (!audio.enabled) return;
    const ctx = ensureAudio(); if (!ctx) return;
    countSound("welcomeFanfare"); stopMusic(.02);
    const now = ctx.currentTime;
    const phrases = [
      { notes: [261.63, 329.63, 392], delay: 0, duration: .42, gain: .028 },
      { notes: [329.63, 415.3, 493.88], delay: .46, duration: .42, gain: .03 },
      { notes: [392, 493.88, 587.33], delay: .92, duration: .48, gain: .032 },
      { notes: [523.25, 659.25, 783.99, 1046.5], delay: 1.45, duration: 1.05, gain: .034 }
    ];
    phrases.forEach(({ notes, delay, duration, gain: gainValue }) => {
      const when = now + delay; const filter = ctx.createBiquadFilter(); const gain = ctx.createGain();
      filter.type = "lowpass"; filter.frequency.setValueAtTime(900, when); filter.frequency.linearRampToValueAtTime(3900, when + .09); filter.frequency.exponentialRampToValueAtTime(1700, when + duration);
      gain.gain.setValueAtTime(SOUND_VOLUME.silenceFloor, when); gain.gain.linearRampToValueAtTime(gainValue, when + .045); gain.gain.exponentialRampToValueAtTime(SOUND_VOLUME.silenceFloor, when + duration);
      const vibrato = ctx.createOscillator(); const vibratoDepth = ctx.createGain(); vibrato.type = "sine"; vibrato.frequency.value = 5.2; vibratoDepth.gain.value = 5.5; vibrato.connect(vibratoDepth);
      const oscillators = [];
      notes.forEach((frequency) => {
        [-6, 0, 6].forEach((detune) => {
          const oscillator = ctx.createOscillator(); oscillator.type = "sawtooth"; oscillator.frequency.value = frequency; oscillator.detune.value = detune; vibratoDepth.connect(oscillator.detune); oscillator.connect(filter); oscillators.push(oscillator);
        });
      });
      filter.connect(gain); gain.connect(audio.effectsGain);
      vibrato.start(when); oscillators.forEach((oscillator) => oscillator.start(when));
      vibrato.stop(when + duration + .03); oscillators.forEach((oscillator) => oscillator.stop(when + duration + .03));
    });
    document.body.dataset.welcomeFanfare = "playing";
    window.setTimeout(() => { document.body.dataset.welcomeFanfare = "complete"; }, 2500);
  }
  function celebrationNoise(delay, duration, gainValue, frequency = 900) {
    if (!audio.enabled) return; const ctx = ensureAudio(); if (!ctx) return; const frames = Math.max(1, Math.floor(ctx.sampleRate * duration)); const buffer = ctx.createBuffer(1, frames, ctx.sampleRate); const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (.55 + Math.random() * .45);
    const source = ctx.createBufferSource(); const filter = ctx.createBiquadFilter(); const gain = ctx.createGain(); const when = ctx.currentTime + delay; source.buffer = buffer; filter.type = "bandpass"; filter.frequency.value = frequency; filter.Q.value = .55;
    gain.gain.setValueAtTime(SOUND_VOLUME.silenceFloor, when); gain.gain.linearRampToValueAtTime(gainValue, when + .08); gain.gain.exponentialRampToValueAtTime(SOUND_VOLUME.silenceFloor, when + duration); source.connect(filter); filter.connect(gain); gain.connect(audio.effectsGain); source.start(when); source.stop(when + duration + .02);
  }
  function playCelebration(grand = false) {
    if (!audio.enabled) return; countSound(grand ? "gameFanfare" : "levelFanfare"); const hold = grand ? 7200 : 3800; fadeMusicForJingle(hold);
    const phrase = grand
      ? [[392,0,.38],[494,.42,.38],[587,.84,.58],[523,1.5,.34],[659,1.88,.42],[784,2.34,.82],[587,3.35,.32],[659,3.7,.32],[784,4.05,.38],[988,4.52,1.25]]
      : [[392,0,.34],[494,.38,.34],[587,.76,.5],[523,1.42,.3],[659,1.78,.38],[784,2.22,.82]];
    phrase.forEach(([frequency, delay, duration]) => brassNote(frequency, delay, duration));
    if (grand) { for (let i = 0; i < 22; i += 1) celebrationNoise(i * .11, .075, SOUND_VOLUME.drumRoll, 180); celebrationNoise(4.45, 2.2, SOUND_VOLUME.crowdCheer * 1.18, 1150); }
    else celebrationNoise(2.15, 1.35, SOUND_VOLUME.crowdCheer, 1050);
  }
  function makeLoopingNoise() {
    const ctx = ensureAudio(); if (!ctx) return null;
    const frames = ctx.sampleRate * 2; const buffer = ctx.createBuffer(1, frames, ctx.sampleRate); const data = buffer.getChannelData(0);
    let smooth = 0; for (let i = 0; i < frames; i += 1) { smooth = smooth * .96 + (Math.random() * 2 - 1) * .04; data[i] = smooth; }
    const source = ctx.createBufferSource(); source.buffer = buffer; source.loop = true; return source;
  }
  function startAmbient() {
    if (!audio.enabled || audio.ambient || game.state !== STATES.SAILING) return;
    const ctx = ensureAudio(); if (!ctx) return; const source = makeLoopingNoise(); const filter = ctx.createBiquadFilter(); const gain = ctx.createGain();
    filter.type = "bandpass"; filter.frequency.value = 620; filter.Q.value = .45; gain.gain.value = SOUND_VOLUME.ambience;
    source.connect(filter); filter.connect(gain); gain.connect(audio.master); source.start(); audio.ambient = source; audio.ambientGain = gain; document.body.dataset.ambient = "running";
  }
  function stopAmbient() { if (audio.ambient) { try { audio.ambient.stop(); } catch (_) {} } audio.ambient = null; audio.ambientGain = null; document.body.dataset.ambient = "stopped"; }
  function stopLoops() { stopAmbient(); }
  function syncEffectMix() {
    if (!audio.effectsGain || !audio.ctx) return;
    const challengeOpen = [STATES.BRAINSTORM, STATES.LUCKY].includes(game.state);
    audio.effectsGain.gain.setTargetAtTime(challengeOpen ? 0 : 1, audio.ctx.currentTime, .008);
    document.body.dataset.effectsMix = challengeOpen ? "timer-only" : "full";
  }
  function syncSoundForState() {
    stopLoops(); syncEffectMix(); if (!audio.enabled) { stopMusic(); return; }
    if (game.state === STATES.SAILING) startAmbient();
    syncMusicForState();
  }
  function updateSoundControls() {
    document.querySelectorAll(".volume-slider").forEach((slider) => { slider.value = String(preferences.volume); });
    document.querySelectorAll(".mute-button").forEach((button) => { button.textContent = preferences.muted ? "Unmute" : "Mute"; button.setAttribute("aria-pressed", String(preferences.muted)); });
    document.body.dataset.soundEnabled = String(audio.enabled && !preferences.muted);
    document.body.dataset.volume = String(preferences.volume);
    document.body.dataset.muted = String(preferences.muted);
  }
  function applyMasterVolume() {
    if (!audio.master || !audio.ctx) return;
    const target = preferences.muted ? 0 : SOUND_VOLUME.master * preferences.volume / 100;
    audio.master.gain.setTargetAtTime(target, audio.ctx.currentTime, .035);
    document.body.dataset.masterGain = target.toFixed(3);
  }
  function setSoundEnabled(enabled) {
    audio.enabled = Boolean(enabled) && !preferences.muted;
    updateSoundControls(); applyMasterVolume();
    if (audio.enabled) { const ctx = ensureAudio(); if (ctx) { applyMasterVolume(); ctx.resume().then(() => { document.body.dataset.audioState = ctx.state; syncSoundForState(); }); } }
    else { stopLoops(); stopMusic(); if (audio.ctx) audio.ctx.suspend().then(() => { document.body.dataset.audioState = audio.ctx.state; }); else document.body.dataset.audioState = "not-created"; }
  }
  function unlockSound() {
    if (audio.unlocked) return;
    audio.unlocked = true;
    if (!preferences.muted) setSoundEnabled(true); else updateSoundControls();
  }
  function setVolume(value) {
    preferences.volume = clamp(Number(value) || 0, 0, 100); savePreferences(); updateSoundControls(); applyMasterVolume();
  }
  function toggleMute() {
    preferences.muted = !preferences.muted; savePreferences();
    if (audio.unlocked) setSoundEnabled(!preferences.muted); else updateSoundControls();
  }
  function pauseAllSound() { stopLoops(); if (game.state !== STATES.CELEBRATION) stopMusic(); if (audio.epic) document.body.dataset.epicSuspended = "true"; if (audio.ctx && audio.ctx.state === "running") audio.ctx.suspend().then(() => { document.body.dataset.audioState = audio.ctx.state; }); }
  function resumeAllSound() { if (!audio.enabled || !audio.ctx) return; audio.ctx.resume().then(() => { document.body.dataset.audioState = audio.ctx.state; document.body.dataset.epicSuspended = "false"; syncSoundForState(); }); }

  function showState(nextState) {
    game.state = nextState;
    if ([STATES.BRAINSTORM, STATES.LUCKY].includes(nextState)) {
      if (game.fish) { game.fish.element.remove(); game.fish = null; }
      game.storms.forEach((storm) => { storm.strikeUntil = 0; storm.element.classList.remove("is-striking"); });
    }
    document.body.classList.toggle("motion-stopped", ![STATES.SAILING, STATES.CELEBRATION].includes(nextState));
    uniqueScreens.forEach((screen) => { const active = screen === screens[nextState]; screen.hidden = !active; screen.inert = !active; screen.setAttribute("aria-hidden", active ? "false" : "true"); });
    syncSoundForState();
  }
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const distance = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  function formatClock(seconds) { const whole = Math.max(0, Math.ceil(seconds)); return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`; }
  function setBoatPosition() { els.boat.setAttribute("transform", `translate(${game.boat.x} ${game.boat.y})`); }
  function crabMarkup(crab) {
    const sizeClass = crab.type === "giant" ? "giant-crab" : "small-crab";
    return `<g class="crab ${sizeClass}" transform="translate(${crab.x} ${crab.y}) scale(${crab.scale})" stroke-linecap="round" stroke-linejoin="round"><g class="crab-claw crab-claw-left"><path class="crab-arm" d="M-9 3 C-14 -1 -16 -7 -15 -12"></path><path class="crab-pincer" d="M-15 -12 C-18 -14 -19 -19 -17 -21 C-14 -22 -12 -19 -13 -16 Z"></path><path class="crab-pincer" d="M-15 -11 C-18 -9 -19 -6 -17 -4 C-14 -3 -11 -6 -12 -9 Z"></path><path class="crab-claw-tip" d="M-17 -21 Q-19 -19 -18 -16 L-15 -17 Q-15 -20 -17 -21 Z M-17 -4 Q-19 -5 -18 -8 L-15 -9 Q-15 -5 -17 -4 Z"></path></g><g class="crab-claw crab-claw-right"><path class="crab-arm" d="M9 3 C14 -1 16 -7 15 -12"></path><path class="crab-pincer" d="M15 -12 C18 -14 19 -19 17 -21 C14 -22 12 -19 13 -16 Z"></path><path class="crab-pincer" d="M15 -11 C18 -9 19 -6 17 -4 C14 -3 11 -6 12 -9 Z"></path><path class="crab-claw-tip" d="M17 -21 Q19 -19 18 -16 L15 -17 Q15 -20 17 -21 Z M17 -4 Q19 -5 18 -8 L15 -9 Q15 -5 17 -4 Z"></path></g><path class="crab-body" d="M-12 2 Q0 -11 12 2 L11 9 Q0 15 -11 9 Z"></path><path class="crab-legs" d="M-9 5 l-5 1 l-3 3 M-9 8 l-5 3 l-3 2 M-6 10 l-4 3 l-2 2 M9 5 l5 1 l3 3 M9 8 l5 3 l3 2 M6 10 l4 3 l2 2"></path><path class="crab-highlight" d="M-7 8 q7 4 14 0 M-16 -17 l3 -1 M13 -18 l3 1"></path><circle class="crab-eye" cx="-4" cy="0" r="3"></circle><circle class="crab-eye" cx="4" cy="0" r="3"></circle><circle class="crab-pupil" cx="-4" cy="0" r="1.15"></circle><circle class="crab-pupil" cx="4" cy="0" r="1.15"></circle><path class="crab-brow" d="M-8 -5 L-2 -2 M2 -2 L8 -5"></path><path class="crab-frown" d="M-5 8 Q0 2 5 8"></path><path class="crab-mouthparts" d="M-4 9 L-2 12 L0 9 L2 12 L4 9 L3 13 Q0 15 -3 13 Z"></path></g>`;
  }
  function updateIslandArt() {
    const art = ISLAND_ART[game.level];
    els.heroIslandSand.setAttribute("d", art.heroSand); els.heroIslandLand.setAttribute("d", art.heroLand);
    els.princessIslandSand.setAttribute("d", art.princessSand); els.princessIslandLand.setAttribute("d", art.princessLand);
    els.crabLayer.innerHTML = art.crabs.map(crabMarkup).join("");
    els.crabLayer.dataset.level = String(game.level);
  }
  function stormPoint(path, phase, rotation = 0) {
    const localX = Math.cos(phase) * path.rx, localY = Math.sin(phase) * path.ry;
    const cosine = Math.cos(rotation), sine = Math.sin(rotation);
    return { x: path.cx + localX * cosine - localY * sine, y: path.cy + localX * sine + localY * cosine };
  }
  function stormRainMarkup(tuning, stormIndex) {
    const count = 8;
    return Array.from({ length: count }, (_, dropIndex) => {
      const spread = ((dropIndex * 37 + stormIndex * 19) % 101) / 100;
      const x = -tuning.visualWidth * .34 + spread * tuning.visualWidth * .68;
      const y = tuning.visualHeight * (.08 + (dropIndex % 3) * .018);
      const landY = tuning.visualHeight * (.38 + (dropIndex % 2) * .025);
      const duration = 1.35 + (dropIndex % 4) * .18;
      const delay = -((dropIndex * .31 + stormIndex * .47) % duration);
      return `<g class="rain-cycle" style="--rain-duration:${duration.toFixed(2)}s;--rain-delay:${delay.toFixed(2)}s;--rain-fall:${(landY - y).toFixed(1)}px"><path class="rain-drop" d="M${x.toFixed(1)} ${y.toFixed(1)} l-2.4 10.5"></path><ellipse class="rain-ripple" cx="${(x - 2.4).toFixed(1)}" cy="${landY.toFixed(1)}" rx="7" ry="2.5"></ellipse></g>`;
    }).join("");
  }
  function createStorms() {
    els.stormLayer.replaceChildren(); const tuning = LEVELS[game.level].storms;
    const changeTuning = STORM_PATH_CHANGES[game.level];
    game.storms = tuning.paths.map((path, index) => {
      const group = document.createElementNS("http://www.w3.org/2000/svg", "g"); group.classList.add("storm"); group.dataset.stormId = String(index);
      group.style.setProperty("--storm-delay", `${(-index * .37).toFixed(2)}s`); group.dataset.rainDrops = "8";
      const x = -tuning.visualWidth / 2, y = -tuning.visualHeight / 2;
      group.innerHTML = `<ellipse class="storm-shadow" cx="0" cy="${Math.round(tuning.visualHeight * .40)}" rx="${Math.round(tuning.visualWidth * .32)}" ry="10"></ellipse><g class="storm-rain" aria-hidden="true">${stormRainMarkup(tuning, index)}</g><g class="storm-art"><g class="cloud-shake"><g class="cloud-puff"><use class="cloud-art" href="#bs-cloud" x="${x}" y="${y}" width="${tuning.visualWidth}" height="${tuning.visualHeight}"></use></g></g><use class="lightning-bolt" href="#bs-bolt" x="${x}" y="${y}" width="${tuning.visualWidth}" height="${tuning.visualHeight}"></use></g>`;
      const changeInterval = changeTuning ? changeTuning.loopsPerChange * Math.PI * 2 / Math.abs(path.speed) : Infinity;
      els.stormLayer.appendChild(group); return { id: index, path, phase: path.startAngle, rotation: 0, rotationFrom: 0, rotationTo: 0, blendStartedAt: -Infinity, changeCycle: 0, nextChangeAt: changeInterval + index * (changeTuning ? changeTuning.staggerSeconds : 0), warningFlashed: false, x: 0, y: 0, active: true, element: group };
    }); positionStorms();
  }
  function rotationTargetForCycle(cycle, tuning) {
    if (Number.isFinite(game.pathRotationTargets[cycle])) return game.pathRotationTargets[cycle];
    const prior = cycle > 0 ? rotationTargetForCycle(cycle - 1, tuning) : 0;
    const direction = Math.random() < .5 ? -1 : 1;
    const degrees = tuning.angleMin + Math.random() * (tuning.angleMax - tuning.angleMin);
    game.pathRotationTargets[cycle] = prior + direction * degrees * Math.PI / 180;
    return game.pathRotationTargets[cycle];
  }
  function updateStormPathChanges() {
    const tuning = STORM_PATH_CHANGES[game.level]; if (!tuning) return;
    game.storms.forEach((storm) => {
      if (!storm.warningFlashed && game.visualTime >= storm.nextChangeAt - tuning.warningSeconds) {
        storm.warningFlashed = true; storm.strikeUntil = Math.max(storm.strikeUntil || 0, game.visualTime + .38); storm.element.classList.add("is-striking");
        game.pathWarnings.push({ stormId: storm.id, cycle: storm.changeCycle, time: game.visualTime, changeAt: storm.nextChangeAt });
      }
      if (game.visualTime >= storm.nextChangeAt) {
        storm.rotationFrom = storm.rotation; storm.rotationTo = rotationTargetForCycle(storm.changeCycle, tuning); storm.blendStartedAt = storm.nextChangeAt;
        game.pathChanges.push({ stormId: storm.id, cycle: storm.changeCycle, time: game.visualTime, scheduledAt: storm.nextChangeAt, angle: storm.rotationTo });
        storm.changeCycle += 1; storm.nextChangeAt += tuning.loopsPerChange * Math.PI * 2 / Math.abs(storm.path.speed); storm.warningFlashed = false;
      }
      const progress = clamp((game.visualTime - storm.blendStartedAt) / tuning.blendSeconds, 0, 1);
      storm.rotation = storm.rotationFrom + (storm.rotationTo - storm.rotationFrom) * progress;
    });
  }
  function positionStorms() {
    game.storms.forEach((storm) => {
      const p = stormPoint(storm.path, storm.phase, storm.rotation);
      storm.x = p.x; storm.y = p.y; storm.element.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
    });
  }
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const FISH_COLORS = Object.freeze([
    { name: "white", fill: "#FBF8F1", spot: "#E95B4E" }, { name: "red", fill: "#E95B4E", spot: "#FBF8F1" },
    { name: "black", fill: "#1B1B1B", spot: "#F7D154" }, { name: "yellow", fill: "#F7D154", spot: "#E95B4E" },
    { name: "green", fill: "#3C9D57", spot: "#FBF8F1" }
  ]);
  const FISH_PHRASES = Object.freeze(["You can do it!", "Think laterally!", "Think outside the box!", "Think differently!"]);
  function refillFishColors() {
    game.fishColorQueue = [...FISH_COLORS];
    for (let i = game.fishColorQueue.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [game.fishColorQueue[i], game.fishColorQueue[j]] = [game.fishColorQueue[j], game.fishColorQueue[i]]; }
  }
  function fishStartPoint(direction) {
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const x = direction > 0 ? 120 + Math.random() * 400 : 240 + Math.random() * 400, y = 125 + Math.random() * 205;
      const samples = [0, .25, .5, .75, 1].map((progress) => ({ x: x + direction * 86 * progress, y: y - Math.sin(progress * Math.PI) * 54 }));
      const clearBoat = samples.every((point) => distance(point.x, point.y, game.boat.x, game.boat.y) > 120);
      const clearStorms = samples.every((point) => game.storms.every((storm) => !storm.active || distance(point.x, point.y, storm.x, storm.y) > 112));
      if (clearBoat && clearStorms) return { x, y };
    }
    return { x: direction > 0 ? 240 : 520, y: 382 };
  }
  function launchFish(forcedColor) {
    if (game.state !== STATES.SAILING || reducedMotion.matches || game.fish) return;
    if (!game.fishColorQueue.length) refillFishColors();
    let color = game.fishColorQueue.shift();
    if (forcedColor) color = FISH_COLORS.find((item) => item.name === forcedColor) || color;
    const direction = Math.random() < .5 ? -1 : 1, start = fishStartPoint(direction), phrase = FISH_PHRASES[Math.floor(Math.random() * FISH_PHRASES.length)];
    const element = document.createElementNS("http://www.w3.org/2000/svg", "g"); element.classList.add("fish"); element.dataset.color = color.name; element.dataset.direction = direction > 0 ? "right" : "left"; element.dataset.phrase = phrase;
    element.innerHTML = `<g class="fish-shape" transform="scale(${direction} 1)"><ellipse class="fish-body" cx="0" cy="0" rx="18" ry="10" fill="${color.fill}"></ellipse><path class="fish-body" d="M-16 0 L-30 -11 L-28 11 Z" fill="${color.fill}"></path><circle class="fish-spot" cx="6" cy="1" r="3.2" fill="${color.spot}"></circle><circle class="fish-eye" cx="11" cy="-3" r="4" fill="#FFFFFF"></circle><circle class="fish-pupil" cx="12" cy="-3" r="1.7" fill="#1B1B1B"></circle><path class="fish-smile" d="M8 3 Q13 8 17 3" fill="none"></path></g><g class="fish-speech"><rect x="-68" y="-52" width="136" height="28" rx="10"></rect><path d="M-7 -25 L1 -14 L9 -25 Z"></path><text x="0" y="-34" text-anchor="middle">${phrase}</text></g><ellipse class="fish-splash" cx="0" cy="0" rx="22" ry="6"></ellipse>`;
    els.fishLayer.replaceChildren(element); game.fish = { element, color: color.name, phrase, startX: start.x, startY: start.y, direction, startTime: game.visualTime, splashed: false };
  }
  function updateFish() {
    if (!game.fish) { if (game.visualTime >= game.nextFishAt) { launchFish(); game.nextFishAt = game.visualTime + 2.6 + Math.random() * 2.5; } return; }
    const fish = game.fish, elapsed = game.visualTime - fish.startTime, progress = elapsed / 1.25;
    if (progress <= 1) {
      const x = fish.startX + fish.direction * 86 * progress, y = fish.startY - Math.sin(progress * Math.PI) * 54;
      const tooClose = distance(x, y, game.boat.x, game.boat.y) < 62 || game.storms.some((storm) => storm.active && distance(x, y, storm.x, storm.y) < 72);
      if (tooClose) { fish.element.remove(); game.fish = null; game.nextFishAt = game.visualTime + 1.1; return; }
      fish.element.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    } else if (progress <= 1.36) {
      if (!fish.splashed) { fish.splashed = true; fish.element.classList.add("is-splashing"); playSound("fish"); }
    } else { fish.element.remove(); game.fish = null; }
  }
  function updateLightning() {
    game.storms.forEach((storm) => { storm.element.classList.toggle("is-striking", Boolean(storm.strikeUntil && game.visualTime < storm.strikeUntil)); });
    if (game.visualTime < game.nextLightningAt) return;
    const active = game.storms.filter((storm) => storm.active); if (!active.length) return;
    const storm = active[Math.floor(Math.random() * active.length)]; storm.strikeUntil = game.visualTime + .38; storm.element.classList.add("is-striking");
    game.nextLightningAt = game.visualTime + 2.2 + Math.random() * 3.4; playSound("thunder");
  }
  function updateRainDistance() {
    if (!audio.ambientGain || !game.storms.length) return;
    const nearest = Math.min(...game.storms.filter((storm) => storm.active).map((storm) => distance(game.boat.x, game.boat.y, storm.x, storm.y)), 500);
    const closeness = clamp(1 - nearest / 260, 0, 1); const target = SOUND_VOLUME.ambience + closeness * SOUND_VOLUME.rainProximity; audio.ambientGain.gain.setTargetAtTime(target, audio.ctx.currentTime, .12); document.body.dataset.rainGain = target.toFixed(4);
  }
  function updateLabels() { els.levelLabel.textContent = `Level ${game.level} of 3`; els.stormCounter.textContent = `Storms calmed ${game.calmed} of ${LEVELS[game.level].stormCount}`; }
  function shuffleExampleDeck(indices) {
    const shuffled = [...indices];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    if (shuffled.length > 1 && shuffled[0] === game.lastExampleIndex) shuffled.push(shuffled.shift());
    return shuffled;
  }
  function normalizeExampleText(value) { return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
  function exampleMatchesCurrentBrainstorm(example) {
    const currentProblem = normalizeExampleText(els.problemText.textContent);
    const currentWords = new Set([...els.wordCards.querySelectorAll("button")].map((button) => normalizeExampleText(button.textContent)));
    return normalizeExampleText(example.problem) === currentProblem || currentWords.has(normalizeExampleText(example.word));
  }
  function loadNextBrainstormExample() {
    if (!game.exampleDeck.length) game.exampleDeck = shuffleExampleDeck(BRAINSTORM_EXAMPLES.map((_, index) => index));
    let deckPosition = game.exampleDeck.findIndex((index) => !exampleMatchesCurrentBrainstorm(BRAINSTORM_EXAMPLES[index]));
    if (deckPosition < 0) {
      const eligible = BRAINSTORM_EXAMPLES.map((_, index) => index).filter((index) => !exampleMatchesCurrentBrainstorm(BRAINSTORM_EXAMPLES[index]));
      game.exampleDeck = shuffleExampleDeck(eligible); deckPosition = 0;
    }
    const exampleIndex = game.exampleDeck.splice(deckPosition, 1)[0];
    game.lastExampleIndex = exampleIndex;
    const example = BRAINSTORM_EXAMPLES[exampleIndex];
    els.brainstormExampleProblem.textContent = example.problem;
    els.brainstormExampleWord.textContent = example.word;
    els.brainstormExampleIdea.textContent = example.idea;
  }
  function closeBrainstormExample(returnFocus = false) {
    els.brainstormExamplePanel.hidden = true;
    els.brainstormExampleButton.hidden = game.state !== STATES.BRAINSTORM;
    screens[STATES.BRAINSTORM].classList.remove("example-is-open");
    if (returnFocus) {
      const target = !els.brainstormExampleButton.hidden ? els.brainstormExampleButton : els.wordCards.querySelector("button");
      if (target) target.focus({ preventScroll: true });
    }
  }
  function openBrainstormExample(options = {}) {
    if (game.state !== STATES.BRAINSTORM) return;
    loadNextBrainstormExample();
    els.brainstormExampleButton.hidden = true; els.brainstormExamplePanel.hidden = false; screens[STATES.BRAINSTORM].classList.add("example-is-open");
    if (options.focus !== false) els.brainstormExampleClose.focus({ preventScroll: true });
  }
  function resetChallengeUi() { game.answering = false; game.selectedWord = null; els.ideaBox.value = ""; els.characterCount.textContent = "0 / 500"; els.finishIdeaButton.hidden = false; els.finishIdeaButton.disabled = true; els.timeUpPanel.hidden = true; els.doubleWowResult.hidden = true; els.brainstormExampleButton.hidden = true; closeBrainstormExample(); }
  function resetLevel() {
    Object.assign(game.boat, MAP.start); game.stormsStarted = false; game.calmed = 0; game.stormHits = 0; game.currentStormId = null; game.pendingMoves.length = 0; game.lastMoveAt = -Infinity; game.graceUntil = performance.now() + GRACE_MS; game.remainingSeconds = LEVELS[game.level].clockSeconds; game.challengeType = null; game.visualTime = 0; game.nextLightningAt = 2.4; game.nextFishAt = 1.8; game.fish = null; game.lastTickSecond = null; game.pathRotationTargets = []; game.pathWarnings = []; game.pathChanges = []; els.fishLayer.replaceChildren(); resetChallengeUi();
    els.sailingMessage.textContent = "Steer around the storms and reach your princess."; setBoatPosition(); updateIslandArt(); createStorms(); updateLabels();
  }
  function startLevel(level = game.level) { game.level = clamp(level, 1, 3); resetLevel(); showState(STATES.SAILING); requestAnimationFrame(() => els.seaMap.focus({ preventScroll: true })); }
  function queueMove(direction, now = performance.now()) {
    if (game.state !== STATES.SAILING || now - game.lastMoveAt < MOVE_DELAY_MS) return false;
    game.lastMoveAt = now; game.stormsStarted = true; game.pendingMoves.push(direction); return true;
  }
  function applyPendingMoves() {
    while (game.pendingMoves.length) { const d = game.pendingMoves.shift(); if (d === "left") game.boat.x -= MAP.step; if (d === "right") game.boat.x += MAP.step; if (d === "up") game.boat.y -= MAP.step; if (d === "down") game.boat.y += MAP.step; game.boat.x = clamp(game.boat.x, MAP.minX, MAP.maxX); game.boat.y = clamp(game.boat.y, MAP.minY, MAP.maxY); } setBoatPosition();
  }
  function checkSailingEvents(now) {
    if (distance(game.boat.x, game.boat.y, MAP.goal.x, MAP.goal.y) <= MAP.goalRadius) { if (game.level === 2 && game.stormHits === 0) openDoubleWow(); else if (game.stormHits === 0) openLuckyPass(); else completeLevel(); return; }
    if (now < game.graceUntil) return; const radius = LEVELS[game.level].storms.hitRadius;
    const hit = game.storms.find((s) => s.active && distance(game.boat.x, game.boat.y, s.x, s.y) <= radius); if (hit) openBrainstorm(hit.id);
  }
  function pickDifferentProblem() { const choices = banks.problems.filter((p) => p !== game.previousProblem); const pool = choices.length ? choices : banks.problems; game.previousProblem = pool[Math.floor(Math.random() * pool.length)]; return game.previousProblem; }
  function drawWords(count) {
    let selected, key, attempts = 0; do { const pool = [...banks.words]; selected = []; while (selected.length < count) selected.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); key = [...selected].sort().join("|"); attempts += 1; } while (key === game.previousWordsKey && attempts < 20); game.previousWordsKey = key; return selected;
  }
  function renderWordCards(words, preselect = false) {
    els.wordCards.replaceChildren(); words.forEach((word) => { const button = document.createElement("button"); button.type = "button"; button.className = "word-card"; button.textContent = word; button.setAttribute("aria-pressed", "false"); button.addEventListener("click", () => selectWord(button, word)); els.wordCards.appendChild(button); if (preselect) selectWord(button, word); });
  }
  function selectWord(selectedButton, word) {
    if (game.state !== STATES.BRAINSTORM || game.remainingSeconds <= 0 || game.answering) return; game.selectedWord = word;
    [...els.wordCards.children].forEach((button) => { const chosen = button === selectedButton; button.classList.toggle("is-chosen", chosen); button.classList.toggle("is-dimmed", !chosen); button.setAttribute("aria-pressed", String(chosen)); });
    els.ideaBox.disabled = false; els.ideaBox.placeholder = "Type your idea here..."; updateFinishButton();
  }
  function updateFinishButton() { const ready = [STATES.LUCKY, DOUBLE_WOW].includes(game.challengeType) || Boolean(game.selectedWord); els.finishIdeaButton.disabled = !ready || els.ideaBox.value.length === 0 || game.answering; }
  function prepareChallenge(seconds) { game.remainingSeconds = seconds; game.lastTickSecond = Math.ceil(seconds); resetChallengeUi(); els.clock.textContent = formatClock(seconds); els.ideaBox.placeholder = MESSAGES.lockedBox; els.ideaBox.disabled = true; }
  function openBrainstorm(stormId) {
    game.challengeType = STATES.BRAINSTORM; game.currentStormId = stormId; game.stormHits += 1; prepareChallenge(LEVELS[game.level].clockSeconds);
    els.brainstormEyebrow.textContent = `Level ${game.level} of 3`; els.brainstormTitle.textContent = MESSAGES.brainstormTitle; els.brainstormInstructions.textContent = MESSAGES.instructions[game.level]; els.brainstormExampleButton.hidden = false; els.problemBlock.hidden = false; els.wordCards.hidden = false; els.problemText.textContent = pickDifferentProblem(); showState(STATES.BRAINSTORM);
    renderWordCards(drawWords(LEVELS[game.level].wordCount), game.level === 3); playSound("stormHit");
    if (game.level === 3) requestAnimationFrame(() => els.ideaBox.focus({ preventScroll: true }));
  }
  function openLuckyPass() {
    game.challengeType = STATES.LUCKY; game.currentStormId = null; prepareChallenge(LUCKY_SECONDS); els.brainstormEyebrow.textContent = `Lucky pass · Level ${game.level} of 3`; els.brainstormTitle.textContent = "WOW!"; els.brainstormInstructions.textContent = `${MESSAGES.luckyIntro} ${MESSAGES.lucky[game.level]}`; els.brainstormExampleButton.hidden = true; els.problemText.textContent = ""; els.wordCards.replaceChildren(); els.problemBlock.hidden = true; els.wordCards.hidden = true; els.ideaBox.disabled = false; els.ideaBox.placeholder = "Type your answer here..."; showState(STATES.LUCKY); playSound("lucky"); requestAnimationFrame(() => els.ideaBox.focus({ preventScroll: true }));
  }
  function renderRescueQuote(level, textElement, attributionElement) {
    const quote = CREATIVE_QUOTES[level - 1];
    textElement.textContent = `“${quote.text}”`;
    attributionElement.textContent = quote.author;
  }
  function openDoubleWow() {
    game.challengeType = DOUBLE_WOW; game.currentStormId = null; prepareChallenge(LUCKY_SECONDS);
    els.brainstormEyebrow.textContent = "Bonus challenge · Level 2 of 3"; els.brainstormTitle.textContent = "DOUBLE WOW!"; els.brainstormInstructions.textContent = MESSAGES.doubleWow; els.brainstormExampleButton.hidden = true;
    els.problemText.textContent = ""; els.wordCards.replaceChildren(); els.problemBlock.hidden = true; els.wordCards.hidden = true; els.ideaBox.disabled = false; els.ideaBox.placeholder = "Write three reasons here...";
    showState(STATES.LUCKY); playSound("lucky"); requestAnimationFrame(() => els.ideaBox.focus({ preventScroll: true }));
  }
  function finishDoubleWow() {
    if (game.challengeType !== DOUBLE_WOW || game.answering) return;
    recordJournalEntry();
    game.answering = true; els.ideaBox.disabled = true; els.finishIdeaButton.hidden = true; els.doubleWowResult.hidden = false;
    renderRescueQuote(2, els.doubleWowQuoteText, els.doubleWowQuoteAttribution); playCelebration(false); requestAnimationFrame(() => els.startLevel3Button.focus({ preventScroll: true }));
  }
  function showAnswerQuestion(question) { game.answering = true; closeBrainstormExample(); els.brainstormExampleButton.hidden = true; els.ideaBox.disabled = true; [...els.wordCards.children].forEach((button) => { button.disabled = true; }); els.finishIdeaButton.hidden = true; els.timeUpQuestion.textContent = question; els.timeUpPanel.hidden = false; els.yesButton.focus({ preventScroll: true }); }
  function finishClock() { game.remainingSeconds = 0; els.clock.textContent = "0:00"; if (game.challengeType === DOUBLE_WOW) { finishDoubleWow(); return; } showAnswerQuestion(MESSAGES.timeUp); }
  function finishIdeaEarly() { if (![STATES.BRAINSTORM, STATES.LUCKY].includes(game.state) || game.answering || game.remainingSeconds <= 0 || els.ideaBox.value.length === 0 || (game.state === STATES.BRAINSTORM && !game.selectedWord)) return; if (game.challengeType === DOUBLE_WOW) { finishDoubleWow(); return; } showAnswerQuestion(MESSAGES.done); }
  function calmCurrentStorm() {
    if (game.challengeType === STATES.LUCKY) { completeLevel(); return; }
    recordJournalEntry(MESSAGES.yes);
    const storm = game.storms.find((s) => s.id === game.currentStormId); if (!storm) return; storm.active = false; storm.element.classList.add("is-calmed"); game.calmed += 1; updateLabels();
    const dx = game.boat.x - storm.x, dy = game.boat.y - storm.y, magnitude = Math.hypot(dx, dy) || 1; game.boat.x = clamp(game.boat.x + dx / magnitude * 62, MAP.minX, MAP.maxX); game.boat.y = clamp(game.boat.y + dy / magnitude * 62, MAP.minY, MAP.maxY); setBoatPosition(); game.graceUntil = performance.now() + GRACE_MS; game.currentStormId = null; els.sailingMessage.textContent = MESSAGES.stormCalmed; showState(STATES.SAILING); playSound("yes"); requestAnimationFrame(() => els.seaMap.focus({ preventScroll: true }));
  }
  function sinkBoat() { recordJournalEntry(MESSAGES.no); els.sunkMessage.textContent = game.challengeType === STATES.LUCKY ? MESSAGES.luckyFailed : MESSAGES.boatSunk; showState(STATES.SUNK); playSound("sink"); requestAnimationFrame(() => els.tryAgainButton.focus({ preventScroll: true })); }

  function recordJournalEntry(judgment = "") {
    const isBrainstorm = game.challengeType === STATES.BRAINSTORM;
    if (!isBrainstorm && game.challengeType !== DOUBLE_WOW) return;
    const text = els.ideaBox.value;
    if (!text.trim()) return;
    ideaJournal.push({
      level: game.level,
      text,
      problem: isBrainstorm ? els.problemText.textContent : "",
      words: isBrainstorm ? Array.from(els.wordCards.children, (card) => card.textContent) : [],
      judgment
    });
  }

  function journalElement(tag, text, className = "") {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  function journalEntryDetails(entry) {
    return entry.judgment
      ? [
          `Problem: ${entry.problem}`,
          `Word cards: ${entry.words.join(", ")}`,
          entry.judgment === MESSAGES.yes ? "Judged: clear and original" : "Judged: not yet"
        ]
      : ["Double Wow · Three reasons"];
  }

  function journalGroups() {
    return [1, 2, 3].map((level) => ({
      level,
      entries: ideaJournal.filter((entry) => entry.level === level)
    })).filter(({ entries }) => entries.length);
  }

  function renderIdeaJournal() {
    const count = ideaJournal.filter((entry) => entry.judgment).length;
    byId("journal-count").textContent = count || ideaJournal.length
      ? `You had ${count} ${count === 1 ? "idea" : "ideas"}`
      : "Your journal is empty this time. Your next idea is waiting!";
    byId("journal-status").textContent = "";
    const container = byId("journal-entries");
    container.replaceChildren();
    for (const { level, entries } of journalGroups()) {
      const group = document.createElement("section");
      const list = document.createElement("ol");
      for (const entry of entries) {
        const item = document.createElement("li");
        item.append(journalElement("p", entry.text, "journal-answer"));
        const details = journalEntryDetails(entry);
        if (entry.judgment) {
          const tag = details.pop();
          item.append(...details.map((line) => journalElement("p", line, "journal-detail")));
          item.append(journalElement("p", tag, "journal-judgment"));
        } else {
          item.append(journalElement("p", details[0], "journal-detail"));
        }
        list.append(item);
      }
      group.append(journalElement("h3", `Level ${level}`), list);
      container.append(group);
    }
  }

  function printIdeaJournal() {
    byId("journal-date").textContent = new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: "long" }).format(new Date());
    window.print();
  }

  async function copyIdeaJournal() {
    const groups = journalGroups().map(({ level, entries }) =>
      [`Level ${level}`, ...entries.map((entry) => [entry.text, ...journalEntryDetails(entry)].join("\n"))].join("\n\n")
    );
    const status = byId("journal-status");
    status.textContent = "";
    try {
      await navigator.clipboard.writeText(["My BrainSail Idea Journal", byId("journal-count").textContent, ...groups].join("\n\n"));
      status.textContent = "Copied";
    } catch {
      status.textContent = "Couldn’t copy. You can select and copy your ideas above.";
    }
  }

  function clearIdeaJournal() {
    ideaJournal.length = 0;
    renderIdeaJournal();
  }
  function completeLevel() {
    game.pendingMoves.length = 0;
    if (game.level === 3) { els.gameCompleteMessage.textContent = MESSAGES.gameComplete; renderRescueQuote(3, els.gameCompleteQuoteText, els.gameCompleteQuoteAttribution); renderIdeaJournal(); showState(STATES.GAME_COMPLETE); playCelebration(true); requestAnimationFrame(() => els.playAgainButton.focus({ preventScroll: true })); }
    else { els.completeMessage.textContent = MESSAGES.rescued(game.level); renderRescueQuote(game.level, els.completeQuoteText, els.completeQuoteAttribution); showState(STATES.COMPLETE); playCelebration(false); requestAnimationFrame(() => els.nextLevelButton.focus({ preventScroll: true })); }
  }
  function pauseGame() { if (![STATES.SAILING, STATES.BRAINSTORM, STATES.LUCKY].includes(game.state)) return; game.pauseSource = game.state; els.pausedMessage.textContent = game.state === STATES.SAILING ? MESSAGES.pausedSailing : MESSAGES.pausedThinking; els.pausedRestartButton.hidden = game.state !== STATES.SAILING; showState(STATES.PAUSED); pauseAllSound(); }
  function resumeGame() { if (game.state !== STATES.PAUSED || !game.pauseSource) return; const prior = game.pauseSource; game.pauseSource = null; game.lastFrameTime = performance.now(); showState(prior); resumeAllSound(); requestAnimationFrame(() => (prior === STATES.SAILING ? els.seaMap : els.ideaBox).focus({ preventScroll: true })); }
  function buildCelebrationConfetti() {
    const colors = ["#F7D154", "#E95B4E", "#3C9D57", "#8E55C5", "#FBF8F1", "#F39A4A", "#4FA3C7"];
    els.celebrationConfetti.replaceChildren();
    for (let index = 0; index < 32; index += 1) {
      const piece = document.createElementNS("http://www.w3.org/2000/svg", index % 3 === 0 ? "circle" : "rect");
      const x = ((index % 8) - 3.5) * 7, y = -12 - (index % 5) * 5;
      piece.classList.add("confetti-piece"); piece.setAttribute("fill", colors[index % colors.length]); piece.setAttribute("stroke", "#1B1B1B"); piece.setAttribute("stroke-width", "1");
      if (piece.tagName.toLowerCase() === "circle") { piece.setAttribute("cx", String(x)); piece.setAttribute("cy", String(y)); piece.setAttribute("r", String(2.8 + index % 2)); }
      else { piece.setAttribute("x", String(x - 2.5)); piece.setAttribute("y", String(y - 4)); piece.setAttribute("width", String(5 + index % 3)); piece.setAttribute("height", String(8 + index % 4)); piece.setAttribute("rx", "1"); }
      piece.style.setProperty("--confetti-x", `${-118 + (index * 47) % 236}px`); piece.style.setProperty("--confetti-y", `${105 + (index * 31) % 132}px`); piece.style.setProperty("--confetti-turn", `${360 + (index % 5) * 180}deg`); piece.style.setProperty("--confetti-duration", `${2.5 + (index % 7) * .23}s`); piece.style.setProperty("--confetti-delay", `${-(index % 11) * .31}s`);
      els.celebrationConfetti.appendChild(piece);
    }
  }
  function setCelebrationBoatPosition() { els.celebrationBoat.setAttribute("transform", `translate(${celebration.boat.x} ${celebration.boat.y})`); }
  function queueCelebrationMove(direction, now = performance.now()) {
    if (game.state !== STATES.CELEBRATION || now - celebration.lastMoveAt < MOVE_DELAY_MS) return false;
    celebration.lastMoveAt = now;
    if (direction === "left") celebration.boat.x -= MAP.step; if (direction === "right") celebration.boat.x += MAP.step;
    if (direction === "up") celebration.boat.y -= MAP.step; if (direction === "down") celebration.boat.y += MAP.step;
    celebration.boat.x = clamp(celebration.boat.x, 68, 692); celebration.boat.y = clamp(celebration.boat.y, 75, 370); setCelebrationBoatPosition(); return true;
  }
  function openCelebrationScene() {
    stopMusic(0); audio.musicFadeUntil = 0; celebration.boat.x = 380; celebration.boat.y = 270; celebration.lastMoveAt = -Infinity; setCelebrationBoatPosition(); buildCelebrationConfetti();
    showState(STATES.CELEBRATION); requestAnimationFrame(() => els.celebrationMap.focus({ preventScroll: true }));
  }
  function playAgain() { clearIdeaJournal(); game.level = 1; resetLevel(); renderIntroWindow(0); showState(STATES.READY); }
  function leaveCelebration(callback) {
    stopMusic(SOUND_VOLUME.celebrationFadeOut); audio.musicFadeUntil = performance.now() + SOUND_VOLUME.celebrationFadeOut * 1000; document.body.dataset.musicFadeOut = String(SOUND_VOLUME.celebrationFadeOut); callback();
  }

  const intro = { index: 0, reading: false, complete: false, words: [], nextWord: 0, timers: [], fanfarePlayed: false, speed: 1, hop: null, squash: null, hopUntil: 0 };
  const introVisual = byId("intro-visual");
  const introBall = byId("intro-ball");
  const readingSpeed = byId("reading-speed");
  const introMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const INTRO_PENTATONIC = Object.freeze([523.25, 587.33, 659.25, 783.99, 880]);
  const INTRO_WORD_MS = Math.round(1000 / 3.5);
  const INTRO_ICONS = Object.freeze({
    sail: Object.freeze({ symbol: "#bs-boat", viewBox: "0 0 90 80", label: "hero in boat" }),
    boat: Object.freeze({ symbol: "#bs-boat", viewBox: "0 0 90 80", label: "hero in boat" }),
    princess: Object.freeze({ symbol: "#bs-princess-island", viewBox: "0 0 120 92", label: "princess on island" }),
    brainstorm: Object.freeze({ symbol: "#bs-cloud", viewBox: "0 0 160 120", label: "angry brainstorm cloud" }),
    idea: Object.freeze({ symbol: "#bs-light-bulb", viewBox: "0 0 72 88", label: "light bulb" })
  });
  function cancelIntroHop() {
    intro.hop?.cancel(); intro.hop = null;
    intro.squash?.cancel(); intro.squash = null;
  }
  function clearIntroTimers() {
    intro.timers.forEach((timer) => window.clearTimeout(timer)); intro.timers.length = 0;
    cancelIntroHop(); intro.hopUntil = 0; introBall.hidden = true;
  }
  function introBallPoint(word) {
    const text = document.createRange();
    text.selectNode(word.firstChild);
    const box = text.getBoundingClientRect();
    const origin = introVisual.getBoundingClientRect();
    return { x: box.left + box.width / 2 - origin.left - 6, y: box.top - origin.top - 12 };
  }
  function ballTransform(x, y) {
    return `translate(${x}px, ${y}px)`;
  }
  function landIntroBall(word, squash = false) {
    cancelIntroHop();
    const { x, y } = introBallPoint(word);
    introBall.style.transform = ballTransform(x, y);
    introBall.hidden = false;
    if (squash && !introMotion.matches && introBall.animate) {
      intro.squash = introBall.animate([{ scale: "1.16 .8" }, { scale: "1" }], { duration: 72, easing: "ease-out" });
    }
  }
  function hopIntroBall(from, to, duration) {
    if (introMotion.matches || !introBall.animate || duration <= 0) return;
    const a = introBallPoint(from);
    const b = introBallPoint(to);
    const lift = Math.min(29, 12 + Math.abs(b.x - a.x) * .045);
    const frames = Array.from({ length: 13 }, (_, i) => {
      const t = i / 12;
      const y = a.y + (b.y - a.y) * t - 4 * lift * t * (1 - t);
      return { transform: ballTransform(a.x + (b.x - a.x) * t, y) };
    });
    intro.hop = introBall.animate(frames, { duration, fill: "forwards" });
  }
  function alignIntroBall() {
    if (introBall.hidden || !intro.nextWord || screens[STATES.READY].hidden || tutorial.open) return;
    const current = intro.words[intro.nextWord - 1];
    const next = intro.words[intro.nextWord];
    landIntroBall(current);
    if (intro.reading && next && intro.hopUntil) hopIntroBall(current, next, intro.hopUntil - performance.now());
  }
  readingSpeed.addEventListener("input", () => {
    intro.speed = readingSpeed.valueAsNumber;
    const setting = intro.speed < 1 ? "Slower" : intro.speed > 1 ? "Faster" : "Normal";
    readingSpeed.setAttribute("aria-valuetext", setting);
    byId("reading-speed-setting").textContent = setting;
  });
  window.addEventListener("resize", alignIntroBall);
  introMotion.addEventListener("change", alignIntroBall);
  document.fonts?.addEventListener("loadingdone", alignIntroBall);
  function makeIntroIcon(icon) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    svg.classList.add("intro-inline-icon"); svg.setAttribute("viewBox", icon.viewBox); svg.setAttribute("aria-hidden", "true"); svg.dataset.icon = icon.label;
    use.setAttribute("href", icon.symbol); svg.appendChild(use); return svg;
  }
  function appendReadAlongWords(element, text, icons = null) {
    if (!text) return;
    text.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { element.appendChild(document.createTextNode(part)); return; }
      const word = document.createElement("span"); word.className = "read-word"; word.appendChild(document.createTextNode(part));
      const key = part.toLowerCase().replace(/[^a-z]/g, ""); if (icons && icons[key]) word.appendChild(makeIntroIcon(icons[key]));
      element.appendChild(word); intro.words.push(word);
    });
  }
  function appendReadAlongText(element, text, icons = null, emphasis = []) {
    if (!emphasis.length) { appendReadAlongWords(element, text, icons); return; }
    let cursor = 0;
    emphasis.forEach((phrase) => {
      const start = text.indexOf(phrase, cursor); if (start < 0) return;
      appendReadAlongWords(element, text.slice(cursor, start), icons);
      const italic = document.createElement("em"); appendReadAlongWords(italic, phrase, icons); element.appendChild(italic); cursor = start + phrase.length;
    });
    appendReadAlongWords(element, text.slice(cursor), icons);
  }
  function introFullText(data) {
    const body = data.body.map((item) => item.type === "list" ? item.items.map((text, index) => `${index + 1}. ${text}`).join(" ") : item.text).join(" ");
    return [data.kicker, data.title, body].filter(Boolean).join(" ");
  }
  function renderIntroWindow(index) {
    if (index === 0 && audio.epic) stopEpicIntroMusic();
    clearIntroTimers(); intro.index = index; intro.reading = false; intro.complete = false; intro.words = []; intro.nextWord = 0;
    const data = INTRO_WINDOWS[index]; els.introKicker.replaceChildren(); els.introTitle.replaceChildren(); els.introBody.replaceChildren();
    els.introKicker.hidden = !data.kicker; els.introTitle.hidden = !data.title;
    const showSketch = Boolean(data.sketch && SHOW_OSBORN_SKETCH); els.osbornSketch.hidden = !showSketch; screens[STATES.READY].classList.toggle("has-osborn-sketch", showSketch);
    els.introFootnote.hidden = !data.footnote; els.introFootnote.textContent = data.footnote || "";
    if (data.kicker) appendReadAlongText(els.introKicker, data.kicker);
    if (data.title) appendReadAlongText(els.introTitle, data.title);
    data.body.forEach((item) => {
      if (item.type === "list") {
        const list = document.createElement("ol"); item.items.forEach((text, itemIndex) => { const li = document.createElement("li"); if (item.highlights && item.highlights.includes(itemIndex)) li.classList.add("marker-highlight"); appendReadAlongText(li, text); list.appendChild(li); }); els.introBody.appendChild(list);
      } else { const paragraph = document.createElement("p"); if (item.className) paragraph.className = item.className; appendReadAlongText(paragraph, item.text, data.icons ? INTRO_ICONS : null, item.emphasis || []); els.introBody.appendChild(paragraph); }
    });
    els.introTitle.classList.toggle("intro-title-long", index === 3);
    els.introTitle.classList.toggle("intro-title-brand", index === 0);
    els.introFullText.textContent = introFullText(data); els.introButton.textContent = data.button; els.introButton.disabled = false;
    els.introButton.classList.toggle("is-dim", index !== 0); els.introButton.classList.toggle("is-lit", index === 0); els.introButton.classList.toggle("is-begin", index === 0);
    document.body.dataset.introWindow = String(index); document.body.dataset.introStatus = index === 0 ? "waiting" : "reading";
    if (index >= 1) startEpicIntroMusic();
    if (index > 0) intro.timers.push(window.setTimeout(startIntroReadAlong, 120));
  }
  function playIntroNote(wordIndex) {
    document.body.dataset.introWord = String(wordIndex + 1);
    if (!audio.enabled) return;
    countSound("readAlong"); tone(INTRO_PENTATONIC[wordIndex % INTRO_PENTATONIC.length], .11, { type: "triangle", gain: .048 });
  }
  function finishIntroReadAlong(lightRemaining = false) {
    clearIntroTimers(); if (lightRemaining) intro.words.forEach((word) => word.classList.add("is-lit")); intro.nextWord = intro.words.length;
    intro.reading = false; intro.complete = true; els.introButton.disabled = false; els.introButton.textContent = intro.index < INTRO_WINDOWS.length - 1 ? "Next." : "Start."; els.introButton.classList.remove("is-dim", "is-begin"); els.introButton.classList.add("is-lit"); document.body.dataset.introStatus = "complete";
    if (intro.words.length) landIntroBall(intro.words[intro.words.length - 1], !lightRemaining);
    if (intro.index >= 1) setEpicLevel(SOUND_VOLUME.epicFull, .4);
  }
  function scheduleIntroWord(delay = INTRO_WORD_MS) {
    intro.timers.push(window.setTimeout(() => {
      if (!intro.reading || intro.nextWord >= intro.words.length) return;
      const word = intro.words[intro.nextWord]; const wordIndex = intro.nextWord; intro.nextWord += 1; word.classList.add("is-lit"); landIntroBall(word, wordIndex > 0);
      const isTitleFanfare = intro.index === 0 && word.textContent.trim() === "BrainSail" && !intro.fanfarePlayed;
      if (isTitleFanfare) { intro.fanfarePlayed = true; playWelcomeFanfare(); }
      else playIntroNote(wordIndex);
      if (intro.nextWord >= intro.words.length) { finishIntroReadAlong(); return; }
      // Keep a hop already in flight in sync with its note; apply speed changes to the next hop.
      const interval = isTitleFanfare ? 2500 : INTRO_WORD_MS / intro.speed;
      intro.hopUntil = performance.now() + interval;
      hopIntroBall(word, intro.words[intro.nextWord], interval);
      scheduleIntroWord(interval);
    }, delay));
  }
  function startIntroReadAlong() {
    if (intro.reading || intro.complete) return;
    unlockSound(); stopMusic(.03); intro.reading = true; els.introButton.disabled = false; els.introButton.classList.add("is-dim"); els.introButton.classList.remove("is-lit", "is-begin"); document.body.dataset.introStatus = "reading"; if (intro.index >= 1) { startEpicIntroMusic(); setEpicLevel(SOUND_VOLUME.epicDuck, .25); } scheduleIntroWord(0);
  }
  function startPostIntroFlow() { clearIdeaJournal(); clearIntroTimers(); stopEpicIntroMusic(SOUND_VOLUME.epicFadeOut); openSailingTutorial("intro"); }
  function skipIntro() { unlockSound(); startPostIntroFlow(); }
  function handleIntroButton() {
    if (intro.index === 0 && !intro.reading && !intro.complete) { startIntroReadAlong(); return; }
    if (!intro.complete) { finishIntroReadAlong(true); return; }
    if (intro.index < INTRO_WINDOWS.length - 1) renderIntroWindow(intro.index + 1);
    else startPostIntroFlow();
  }

  const tutorial = { open: false, after: "replay", ready: false, steps: 0, x: 120, y: 70, lastStepAt: -Infinity, timers: [], returnState: STATES.READY };
  function clearTutorialTimers() { tutorial.timers.forEach((timer) => window.clearTimeout(timer)); tutorial.timers.length = 0; }
  function setTutorialGhost() { els.tutorialGhost.setAttribute("transform", `translate(${tutorial.x} ${tutorial.y})`); }
  function moveTutorialGhost(direction) {
    const amount = 18;
    if (direction === "left") tutorial.x -= amount; if (direction === "right") tutorial.x += amount;
    if (direction === "up") tutorial.y -= amount; if (direction === "down") tutorial.y += amount;
    tutorial.x = clamp(tutorial.x, 42, 198); tutorial.y = clamp(tutorial.y, 38, 102); setTutorialGhost();
  }
  function highlightTutorialDirection(direction, active) {
    document.querySelectorAll(`[data-tutorial-direction="${direction}"]`).forEach((control) => {
      const target = control.classList.contains("triangle") ? control.parentElement : control;
      target.classList.toggle("is-active", active);
    });
  }
  function makeTutorialInteractive() {
    tutorial.ready = true; tutorial.steps = 0; tutorial.x = 120; tutorial.y = 70; tutorial.lastStepAt = -Infinity; setTutorialGhost();
    els.tutorial.classList.add("is-ready"); els.tutorialStatus.textContent = "Your turn: press any arrow.";
    const firstInput = els.tutorial.querySelector(".tutorial-input"); if (firstInput) firstInput.focus({ preventScroll: true });
  }
  function runTutorialDemo() {
    if (reducedMotion.matches) { makeTutorialInteractive(); return; }
    const sequence = ["up", "right", "down", "left"];
    sequence.forEach((direction, index) => {
      tutorial.timers.push(window.setTimeout(() => {
        highlightTutorialDirection(direction, true); moveTutorialGhost(direction);
        tutorial.timers.push(window.setTimeout(() => highlightTutorialDirection(direction, false), 330));
      }, 320 + index * 620));
    });
    tutorial.timers.push(window.setTimeout(makeTutorialInteractive, 320 + sequence.length * 620));
  }
  function finishTutorial() {
    if (!tutorial.open) return;
    const after = tutorial.after, returnState = tutorial.returnState;
    clearTutorialTimers(); tutorial.open = false; tutorial.ready = false; els.tutorial.hidden = true; els.tutorial.classList.remove("is-ready");
    preferences.tutorialSeen = true; savePreferences();
    if (after === "intro") { startLevel(1); return; }
    showState(returnState); requestAnimationFrame(() => (returnState === STATES.SAILING ? els.seaMap : els.introButton).focus({ preventScroll: true }));
  }
  function tutorialStep(direction, now = performance.now()) {
    if (!tutorial.open || !tutorial.ready || now - tutorial.lastStepAt < MOVE_DELAY_MS) return false;
    tutorial.lastStepAt = now;
    moveTutorialGhost(direction); tutorial.steps += 1; els.tutorialStatus.textContent = `${tutorial.steps} of 3 practice steps`;
    if (tutorial.steps >= 3) { els.tutorialStatus.textContent = "Ready to sail!"; tutorial.timers.push(window.setTimeout(finishTutorial, reducedMotion.matches ? 0 : 260)); }
    return true;
  }
  function openSailingTutorial(after = "replay") {
    clearTutorialTimers(); tutorial.open = true; tutorial.after = after; tutorial.ready = false; tutorial.steps = 0; tutorial.x = 120; tutorial.y = 70; tutorial.lastStepAt = -Infinity; tutorial.returnState = game.state;
    setTutorialGhost(); els.tutorial.classList.remove("is-ready"); els.tutorialStatus.textContent = "Watch the boat follow the arrows."; els.tutorial.hidden = false;
    requestAnimationFrame(() => els.skipTutorial.focus({ preventScroll: true })); runTutorialDemo();
  }

  function updateFrame(now) {
    if (!frameRate.startedAt) frameRate.startedAt = now;
    frameRate.frames += 1;
    if (now - frameRate.startedAt >= 2000) { document.body.dataset.frameRate = (frameRate.frames / ((now - frameRate.startedAt) / 1000)).toFixed(1); frameRate.startedAt = now; frameRate.frames = 0; }
    if (!game.lastFrameTime) game.lastFrameTime = now; const elapsed = Math.min((now - game.lastFrameTime) / 1000, 0.1); game.lastFrameTime = now;
    if (game.state === STATES.SAILING && !tutorial.open) {
      game.visualTime += elapsed; game.storms.forEach((s) => { if (s.active && game.stormsStarted) s.phase += s.path.speed * elapsed; }); if (game.stormsStarted) updateStormPathChanges(); positionStorms(); applyPendingMoves(); if (game.stormsStarted) updateLightning(); updateFish(); updateRainDistance(); checkSailingEvents(now);
    } else if ([STATES.BRAINSTORM, STATES.LUCKY].includes(game.state) && game.remainingSeconds > 0 && !game.answering) {
      game.remainingSeconds = Math.max(0, game.remainingSeconds - elapsed); const shownSecond = Math.ceil(game.remainingSeconds); els.clock.textContent = formatClock(game.remainingSeconds);
      if (shownSecond > 0 && shownSecond !== game.lastTickSecond) playSound("tick", { urgent: shownSecond <= 10 }); game.lastTickSecond = shownSecond;
      if (game.remainingSeconds <= 0) finishClock();
    }
    requestAnimationFrame(updateFrame);
  }

  byId("tester-shortcuts").hidden = urlParams.get("tester") !== "1";
  els.yesButton.textContent = MESSAGES.yes; els.noButton.textContent = MESSAGES.no;
  document.addEventListener("pointerdown", unlockSound, { once: true });
  document.addEventListener("keydown", unlockSound, { once: true });
  els.introButton.addEventListener("click", handleIntroButton); els.skipIntro.addEventListener("click", skipIntro);
  document.querySelectorAll(".skip-level").forEach((button) => button.addEventListener("click", () => { clearIntroTimers(); startLevel(Number(button.dataset.level)); }));
  document.querySelectorAll(".volume-slider").forEach((slider) => slider.addEventListener("input", () => setVolume(slider.value)));
  document.querySelectorAll(".mute-button").forEach((button) => button.addEventListener("click", toggleMute));
  document.querySelectorAll(".how-to-sail-link").forEach((button) => button.addEventListener("click", () => openSailingTutorial("replay")));
  document.querySelectorAll(".tutorial-input").forEach((button) => button.addEventListener("click", () => tutorialStep(button.dataset.direction)));
  els.skipTutorial.addEventListener("click", finishTutorial);
  els.brainstormExampleButton.addEventListener("click", () => openBrainstormExample({ focus: true })); els.brainstormExampleClose.addEventListener("click", () => closeBrainstormExample(true));
  byId("hear-menu-theme").addEventListener("click", () => { if (audio.enabled) startMusic("menu"); });
  byId("hear-sailing-theme").addEventListener("click", () => { if (audio.enabled) startMusic("sailing"); });
  document.addEventListener("keydown", (event) => {
    const directions = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
    if (event.key === "Escape" && !els.brainstormExamplePanel.hidden) { event.preventDefault(); closeBrainstormExample(true); return; }
    if (tutorial.open) {
      if (directions[event.key] && tutorial.ready) {
        event.preventDefault();
        if (!event.repeat) tutorialStep(directions[event.key]);
      }
      return;
    }
    if (game.state === STATES.CELEBRATION && directions[event.key]) { event.preventDefault(); if (!event.repeat) queueCelebrationMove(directions[event.key]); return; }
    if (game.state === STATES.READY && ["1", "2", "3"].includes(event.key)) { startLevel(Number(event.key)); return; }
    /* Tester-only keys: Alt+Shift+B opens a hit; Alt+Shift+G reaches the goal. */
    if (game.state === STATES.SAILING && event.altKey && event.shiftKey && event.code === "KeyB") { event.preventDefault(); const active = game.storms.find((storm) => storm.active); if (active) openBrainstorm(active.id); return; }
    if (game.state === STATES.SAILING && event.altKey && event.shiftKey && event.code === "KeyG") { event.preventDefault(); Object.assign(game.boat, MAP.goal); setBoatPosition(); checkSailingEvents(performance.now()); return; }
    if (game.state === STATES.SAILING && event.altKey && event.shiftKey && event.code === "KeyL") { event.preventDefault(); game.nextLightningAt = game.visualTime; updateLightning(); return; }
    if (game.state === STATES.SAILING && event.altKey && event.shiftKey && event.code === "KeyF") { event.preventDefault(); if (game.fish) { game.fish.element.remove(); game.fish = null; } launchFish(); return; }
    if ([STATES.BRAINSTORM, STATES.LUCKY].includes(game.state) && event.altKey && event.shiftKey && event.code === "KeyT") { event.preventDefault(); game.remainingSeconds = 10.05; game.lastTickSecond = 11; els.clock.textContent = formatClock(game.remainingSeconds); return; }
    if (!directions[event.key] || game.state !== STATES.SAILING) return;
    event.preventDefault();
    if (!event.repeat) queueMove(directions[event.key]);
  });
  document.querySelectorAll(".steering .direction-button").forEach((button) => button.addEventListener("click", () => queueMove(button.dataset.direction)));
  document.querySelectorAll(".celebration-steering .direction-button").forEach((button) => button.addEventListener("click", () => queueCelebrationMove(button.dataset.direction)));
  els.ideaBox.addEventListener("input", () => { els.characterCount.textContent = `${els.ideaBox.value.length} / 500`; updateFinishButton(); });
  els.finishIdeaButton.addEventListener("click", finishIdeaEarly); els.yesButton.addEventListener("click", calmCurrentStorm); els.noButton.addEventListener("click", sinkBoat); els.tryAgainButton.addEventListener("click", () => startLevel(game.level)); els.nextLevelButton.addEventListener("click", () => startLevel(game.level + 1)); els.startLevel3Button.addEventListener("click", () => startLevel(3)); els.playAgainButton.addEventListener("click", openCelebrationScene); els.celebrationPlayAgain.addEventListener("click", () => leaveCelebration(playAgain)); els.celebrationBack.addEventListener("click", (event) => { event.preventDefault(); const destination = els.celebrationBack.href; stopMusic(SOUND_VOLUME.celebrationFadeOut); document.body.dataset.musicFadeOut = String(SOUND_VOLUME.celebrationFadeOut); window.setTimeout(() => { window.location.href = destination; }, SOUND_VOLUME.celebrationFadeOut * 1000); }); els.pauseButton.addEventListener("click", pauseGame); els.restartButton.addEventListener("click", () => startLevel(game.level)); els.pausedRestartButton.addEventListener("click", () => startLevel(game.level)); els.resumeButton.addEventListener("click", resumeGame);
  document.addEventListener("visibilitychange", () => { if (document.hidden) { pauseGame(); pauseAllSound(); } else if ([STATES.READY, STATES.CELEBRATION].includes(game.state)) resumeAllSound(); });
  window.addEventListener("blur", () => { window.setTimeout(() => { if (!document.hasFocus()) { pauseGame(); pauseAllSound(); } }, 80); });
  window.addEventListener("focus", () => { if ([STATES.READY, STATES.CELEBRATION].includes(game.state)) resumeAllSound(); });

  window.__brainsailTest = Object.freeze({
    getState: () => ({ state: game.state, level: game.level, challengeType: game.challengeType, stormCount: game.storms.length, activeStorms: game.storms.filter((s) => s.active).length, stormsStarted: game.stormsStarted, boat: { ...game.boat }, celebrationBoat: { ...celebration.boat }, calmed: game.calmed, stormHits: game.stormHits, seconds: Math.ceil(game.remainingSeconds), selectedWord: game.selectedWord, answering: game.answering, tutorialOpen: tutorial.open, introWindow: intro.index, introStatus: document.body.dataset.introStatus, brainstormExampleOpen: !els.brainstormExamplePanel.hidden }),
    startLevel, openBrainstorm: (id = 0) => openBrainstorm(id), reachGoal: (withHit = true) => { game.stormHits = withHit ? 1 : 0; Object.assign(game.boat, MAP.goal); setBoatPosition(); checkSailingEvents(performance.now()); }, expireClock: () => { if ([STATES.BRAINSTORM, STATES.LUCKY].includes(game.state)) finishClock(); }, setIdea: (text) => { els.ideaBox.value = text; els.ideaBox.dispatchEvent(new Event("input", { bubbles: true })); }, stormData: STORM_DATA,
    forceLightning: () => { game.nextLightningAt = game.visualTime; }, forceFish: (color) => { if (game.fish) { game.fish.element.remove(); game.fish = null; } launchFish(color); },
    getPolishState: () => ({ visualTime: game.visualTime, lightning: game.storms.filter((s) => s.element.classList.contains("is-striking")).length, fishColor: game.fish && game.fish.color, soundEnabled: audio.enabled, audioState: audio.ctx ? audio.ctx.state : "not-created", volume: preferences.volume, muted: preferences.muted, masterGain: audio.master ? audio.master.gain.value : null, limiter: audio.limiter ? { threshold: audio.limiter.threshold.value, ratio: audio.limiter.ratio.value } : null, effectsGain: audio.effectsGain ? audio.effectsGain.gain.value : null, timerGain: audio.timerGain ? audio.timerGain.gain.value : null, soundEvents: { ...audio.eventCounts } }),
    getStormPositions: () => game.storms.map((storm) => ({ id: storm.id, x: storm.x, y: storm.y, phase: storm.phase, rotation: storm.rotation, nextChangeAt: storm.nextChangeAt, active: storm.active })),
    getPathChangeState: () => ({ tuning: STORM_PATH_CHANGES[game.level] || null, warnings: game.pathWarnings.map((entry) => ({ ...entry })), changes: game.pathChanges.map((entry) => ({ ...entry })), safeZone: { ...START_SAFE_ZONE }, boatHitDiameter: BOAT_HIT_DIAMETER, moveDelayMs: MOVE_DELAY_MS, step: MAP.step }),
    queueMove, tutorialStep,
    getPreferences: () => ({ ...preferences }), openTutorial: () => openSailingTutorial("replay"), completeTutorial: finishTutorial, openBrainstormExample, closeBrainstormExample, openCelebrationScene, queueCelebrationMove,
    getMusicState: () => ({ theme: audio.music && audio.music.theme, schedulerRunning: Boolean(audio.music && audio.music.timer), voices: audio.voices.size, level: document.body.dataset.musicLevel, form: audio.music ? MUSIC[audio.music.theme].form : null, loopCount: audio.music ? audio.music.loopCount : Number(document.body.dataset.musicLoopCount || 0), menuLoopSeconds: musicLoopSeconds("menu"), sailingLoopSeconds: musicLoopSeconds("sailing"), celebrationLoopSeconds: musicLoopSeconds("celebration") }),
    getEpicState: () => ({ active: Boolean(audio.epic), bpm: SOUND_VOLUME.epicBpm, bars: SOUND_VOLUME.epicBars, loopSeconds: SOUND_VOLUME.epicBars * 4 * 60 / SOUND_VOLUME.epicBpm, loopCount: audio.epic ? audio.epic.loopCount : Number(document.body.dataset.epicLoopCount || 0), level: document.body.dataset.epicLevel, scheduler: document.body.dataset.epicScheduler, theme: document.body.dataset.epicTheme, suspended: document.body.dataset.epicSuspended, masterGain: document.body.dataset.masterGain })
  });
  byId("print-journal").addEventListener("click", printIdeaJournal);
  byId("copy-journal").addEventListener("click", copyIdeaJournal);
  byId("journal-tips").append(
    journalElement("li", MESSAGES.startTwo),
    journalElement("li", byId("concept-idea-tip").textContent)
  );
  for (const quote of [CREATIVE_QUOTES[0], CREATIVE_QUOTES[2]]) {
    const figure = document.createElement("figure");
    figure.append(journalElement("blockquote", `“${quote.text}”`), journalElement("figcaption", quote.author));
    byId("journal-quotes").append(figure);
  }
  updateSoundControls(); renderIntroWindow(0); showState(STATES.READY); requestAnimationFrame(updateFrame);
}());
