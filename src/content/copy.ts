export const ASSETS = {
  heroWelcome: '/assets/hero-welcome.webp',
  calibrationStyle: '/assets/calibration-style.webp',
  track1Python: '/assets/track1-python.webp',
  track2Systems: '/assets/track2-systems.webp',
  track3Control: '/assets/track3-control.webp',
  track4Memory: '/assets/track4-memory.webp',
  lessonVariables: '/assets/lesson-variables.webp',
  lessonBranching: '/assets/lesson-branching.webp',
  lessonLoops: '/assets/lesson-loops.webp',
  lessonSingleSource: '/assets/lesson-single-source.webp',
  lessonAsyncEvents: '/assets/lesson-async-events.webp',
  lessonStateMachine: '/assets/lesson-state-machine.webp',
  lessonSensorNoise: '/assets/lesson-sensor-noise.webp',
  lessonStackHeap: '/assets/lesson-stack-heap.webp',
  lessonBigOSpeed: '/assets/lesson-bigo-speed.webp',
  uiAiLab: '/assets/ui-ai-lab.webp',
  uiLessonComplete: '/assets/ui-lesson-complete.webp',
  charStudentLaptop: '/assets/char-student-laptop.webp',
  charStudentStudying: '/assets/char-student-studying.webp',
  charPairWhiteboard: '/assets/char-pair-whiteboard.webp',
  animalCatLaptop: '/assets/animal-cat-laptop.webp',
  animalOwlCode: '/assets/animal-owl-code.webp',
  animalFoxDebugger: '/assets/animal-fox-debugger.webp',
  objLaptopCode: '/assets/obj-laptop-code.webp',
  objCodeBoard: '/assets/obj-code-board.webp',
} as const;

export const COPY = {
  brand: {
    name: 'Cođe',
    tagline: 'See how code actually thinks.',
  },
  onboarding: {
    welcome: {
      headline: "Let's tune your starting point.",
      subtext:
        'Three quick steps so we never bore you with basics or drop you in the deep end. Takes under a minute.',
      cta: 'Start calibration',
    },
    step1: {
      question: 'How comfortable are you with writing code right now?',
      stops: [
        {
          id: 'brand_new' as const,
          label: 'Brand new',
          desc: 'I have never written a line of code.',
        },
        {
          id: 'dabbled' as const,
          label: 'Dabbled',
          desc: 'I have seen Python or Scratch before, mostly following tutorials.',
        },
        {
          id: 'getting_there' as const,
          label: 'Getting there',
          desc: 'I know variables and loops, and I can solve small exercises.',
        },
        {
          id: 'builder' as const,
          label: 'Builder',
          desc: 'I write my own scripts or small projects from scratch.',
        },
      ],
    },
    step2: {
      prompt:
        'No pressure, just trust your gut. Look at these three lines of Python and guess what prints at the end.',
      snippet: 'score = 10\nscore = score + 5\nprint(score)',
      choices: ['10', '15', '105', '5'],
      correctIndex: 1,
      helper: 'Not sure? Tap Skip this and we will start from square one.',
    },
    step3: {
      question: 'When you hit a brand new concept, how do you like to tackle it?',
      options: [
        {
          id: 'puzzle_first' as const,
          title: 'Jump straight in.',
          desc: 'Give me an interactive puzzle first and let me figure out the pattern.',
        },
        {
          id: 'big_picture' as const,
          title: 'Show the big picture.',
          desc: 'Explain how it works under the hood before I try it myself.',
        },
        {
          id: 'break_it' as const,
          title: 'Learn by breaking.',
          desc: 'Hand me buggy code so I can poke at it and fix what is wrong.',
        },
      ],
    },
  },
  buttons: {
    check: 'Check',
    run: 'Run',
    stepThrough: 'Step through',
    reset: 'Reset',
    continue: 'Continue',
    skip: 'Skip',
    finishLesson: 'Finish lesson',
  },
  feedback: {
    correct: [
      'Spot on. You traced that cleanly.',
      'Exact match. Your mental model is clicking.',
      'Nailed it. Ready for the next layer?',
      'Clean logic. That is exactly what the machine does.',
    ],
    incorrect: [
      'Not quite. Watch how the value changes on line 2.',
      'Close, but the computer reads this a bit more literally. Try stepping through it.',
      'That tripped the logic. Take another look at the order of operations.',
    ],
  },
  adaptive: {
    scaffold: {
      title: "Let's zoom in on one piece.",
      body: 'This step packs two ideas together. I broke it into a smaller check so you can isolate what is happening first.',
      cta: 'Try the smaller step',
    },
    levelUp: {
      title: 'You are flying through these.',
      body: 'You have nailed the last few cards without hesitation. Want to skip the warmups and jump straight to the tougher edge cases?',
      primaryCta: 'Bump up the difficulty',
      secondaryCta: 'Stay at this pace',
    },
  },
} as const;
