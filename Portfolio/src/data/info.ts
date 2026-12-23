import type { ClientProject } from "../types/index";

export const experiencesData = [
  {
    title: "Incoming TIP Software Engineer @ Capital One",
    window: "Capital One",
    blurb: "joining the technology internship program",
    date: "Summer 2027",
    description:
      "I'm joining Capital One in summer 2027 as a software engineer in the Technology Internship Program (TIP). More to share once I start!",
    image: "/capital-one.svg",
    links: [{ name: "Capital One", url: "https://www.capitalone.com" }],
  },
  {
    title: "Software Engineer Intern @ JPMorgan Chase",
    window: "JPMorgan Chase",
    blurb: "modernized banking tools, built 50+ API endpoints",
    date: "May – Aug 2026",
    summary:
      "Modernized internal banking tools and built backend services for a customer onboarding platform used across trading desks.",
    description: `I spent the summer on a team that builds internal tools for Commercial and Investment Banking. My main project was moving a deprecated customizable form engine to a modern full-stack app with a React frontend and a Java and Spring Boot backend. The tool supports work tied to more than $80B in assets.

I also built more than 50 REST API endpoints for a customer onboarding tool used by over 50,000 people across trading desks. On the infrastructure side, I helped consolidate six legacy repositories into three, which cut engineering overhead by about half. I delivered all of it within the 10-week internship.

Working in a large bank taught me how to ship carefully: code reviews, testing and clear documentation matter when real money and real clients depend on the software.`,
    image: "/jpmc-team.jpg",
    gallery: [
      {
        src: "/jpmc-backdrop.jpg",
        thumb: "/jpmc-backdrop-thumb.jpg",
        alt: "Nayeli smiling in front of a JPMorgan Chase step-and-repeat backdrop",
        caption: "at jpmorgan chase",
      },
      {
        src: "/jpmc-team.jpg",
        thumb: "/jpmc-team-thumb.jpg",
        alt: "Nayeli and seven colleagues sitting on a couch in an office meeting room",
        caption: "with the team",
      },
      {
        src: "/jpmc-chicago.jpg",
        thumb: "/jpmc-chicago-thumb.jpg",
        alt: "Nayeli with a large group on a boat deck, the Chicago skyline and Navy Pier ferris wheel behind them in the fog",
        caption: "out on lake michigan in chicago",
      },
    ],
    stack: ["Java", "Spring Boot", "React", "SQL", "AWS Aurora", "Git"],
    links: [{ name: "JPMorgan Chase", url: "https://www.jpmorganchase.com" }],
  },
  {
    title: "Founder, President & CTO @ ColorStack at Brandeis",
    window: "ColorStack",
    blurb: "community for Black and Latinx students in CS",
    date: "Jan 2025 – Present",
    description:
      "I founded ColorStack at Brandeis and lead it as President and CTO. It started as Branda, and we are now rebranding it as ColorStack. ColorStack is a national community that supports Black and Latinx students in computer science, and our chapter brings that community to Brandeis.",
    image: "/colorstack.svg",
    links: [{ name: "About ColorStack", url: "https://www.colorstack.org" }],
  },
  {
    title: "Software Developer @ TAMID Group — Tutterra & The Conspectus",
    window: "TAMID",
    blurb: "software for two startups, Tutterra and The Conspectus",
    date: "Sep 2024 – May 2026",
    description:
      "As a software developer at TAMID, I worked on building technical solutions to support consulting engagements for real clients. I collaborated with cross-functional teams to translate ambiguous business problems into working software, contributing frontend components and data-driven features that improved analysis and client deliverables.",
    image: "/TAMID.jpg",
    // photos ({ src, thumb, alt, caption }) and skills show up once filled in
    clients: [
      {
        name: "Tutterra",
        role: "Software Engineer and PM",
        location: "Remote",
        description:
          "A peer-to-peer learning platform where teens tutor and learn from each other. It uses AI to help students find a good match and get support before, during and after a lesson, with bite-sized lessons and game-like rewards to keep learning fun.",
        url: "https://tutterra.com/",
        photos: [
          {
            src: "/tamid-tutterra.jpg",
            thumb: "/tamid-tutterra-thumb.jpg",
            alt: "Nayeli and four teammates presenting beside a large screen showing the Tutterra logo and the words Unlock the Joy of Learning",
            caption: "presenting tutterra",
          },
        ],
        skills: ["Frontend", "Backend", "LLMs", "Networks", "PM", "Communication"],
      },
      {
        name: "The Conspectus",
        role: "Software Engineer",
        location: "Remote",
        date: "Aug 2025 – Jan 2026",
        description:
          "An intelligence platform that helps teams understand how influential people are likely to act. It gathers news, filings and transcripts, breaks them into cited claims, and maps the relationships between people and institutions. It's built for work like financial services, strategy, journalism and prediction markets.",
        url: "https://www.theconspectus.com/",
        photos: [],
        skills: ["Frontend", "Backend", "LLMs", "Networks", "Communication"],
      },
    ] as ClientProject[],
    gallery: [
      {
        src: "/tamid-team.jpg",
        thumb: "/tamid-team-thumb.jpg",
        alt: "Nayeli and the TAMID team smiling in a mirror selfie by a staircase",
        caption: "with the tamid team",
      },
    ],
    links: [{ name: "Learn about TAMID", url: "https://tamidgroup.org" }],
  },
  {
    title: "Director of Global Consulting @ TAMID",
    window: "TAMID Global",
    blurb: "training and frameworks for TAMID chapters",
    date: "May 2025 – May 2026",
    description:
      "In my global leadership role, I helped design educational frameworks, templates, and training resources used across multiple TAMID chapters. I worked closely with consulting leaders and alumni to improve project scoping, analytical rigor, and student engagement, ensuring consistent, high-quality consulting experiences.",
    image: "/TAMID.jpg",
    links: [{ name: "TAMID Global", url: "https://tamidgroup.org" }],
  },
  {
    title: "Director of Workshops @ Girls Who Code",
    window: "Girls Who Code",
    blurb: "technical workshops for 200+ students",
    date: "Sep 2024 – May 2026",
    description:
      "As Director of Workshops, I designed and delivered technical sessions for over 200 students, covering algorithms, LeetCode problem-solving, and web development fundamentals. I created structured learning paths and starter repositories to reduce onboarding friction and help beginners build confidence in computer science.",
    image: "/gwc.jpeg",
    links: [{ name: "Girls Who Code", url: "https://girlswhocode.com" }],
  },
  {
    title: "Associate Project Director @ Amigos de las Américas",
    window: "AMIGOS",
    blurb: "ran programs across regions with a $100K+ budget",
    date: "Jan 2025 – Jul 2025",
    description:
      "I managed program operations across multiple regions, overseeing a $100K+ budget and coordinating staff and volunteers. Through structured planning, reporting, and mentorship, I ensured programs were delivered on time and created meaningful community impact.",
    image: "/amigos.jpeg",
    links: [{ name: "AMIGOS", url: "https://amigoslink.org" }],
  },
];
export const projectsData = [
  {
    title: "Speech Noise Suppression — MathWorks × Break Through Tech",
    window: "Speech Denoising",
    blurb: "deep learning that cleans up noisy speech",
    date: "Fall 2026 · team of 5",
    summary:
      "A deep learning model that removes background noise from speech, for uses like hearing aids and online meetings.",
    description: `Background noise, such as typing, doors or a copy machine, makes speech hard to understand. Our team built a GRU-based neural network that cleans it up. The model turns audio into a spectrogram, predicts which parts are speech and which are noise, and rebuilds a cleaner recording.

We trained on mixed audio from the Microsoft DNS Challenge dataset, with noise levels from very loud (−5 dB) to mild (20 dB). Our first version removed too much at low noise levels and hurt already-clean audio. Training the model directly against an Ideal Ratio Mask fixed that: speech quality (PESQ) rose from 2.08 to 2.29 and improved at every noise level. We split the data by speaker, so the model was tested on a voice it had never heard, and we fixed the random seed so the results can be reproduced exactly.

I built the audio preprocessing and model-input pipeline, designed and documented the baseline model, and led the final results, documentation and presentation. We also designed a next-stage Convolutional Recurrent Network to push quality further.`,
    image: "/speech-denoise.svg",
    galleryKind: "slides",
    gallery: [
      {
        src: "/speech-pipeline.jpg",
        thumb: "/speech-pipeline-thumb.jpg",
        alt: "Slide showing the pipeline: noisy audio, STFT, log and normalize, GRU model predicting a 0 to 1 mask, mask times noisy, inverse STFT, clean audio",
        caption: "how the pipeline works",
      },
      {
        src: "/speech-loss-to-gain.jpg",
        thumb: "/speech-loss-to-gain-thumb.jpg",
        alt: "Bar charts: GRU v1 lowered PESQ by 0.162 and STOI by 0.027; GRU v2 with the Ideal Ratio Mask raised PESQ by 0.216 and STOI by 0.002",
        caption: "changing the training target turned a loss into a gain",
      },
      {
        src: "/speech-by-snr.jpg",
        thumb: "/speech-by-snr-thumb.jpg",
        alt: "Bar charts of PESQ and STOI change by noise level from −5 to 20 dB; PESQ improves at every level, most at 10 dB (+0.38)",
        caption: "biggest gains where noise is heaviest or moderate",
      },
      {
        src: "/speech-before-after.jpg",
        thumb: "/speech-before-after-thumb.jpg",
        alt: "Spectrograms of a typing clip at 0 dB: noisy input, predicted mask, enhanced output and clean reference, with a table of PESQ and STOI scores",
        caption: "before and after, on a speaker the model never heard",
      },
    ],
    stack: [
      "Language: Python",
      "Deep learning: PyTorch (GRU, Adam, early stopping, learning-rate scheduling)",
      "Audio processing: torchaudio, librosa, SciPy, soundfile, NumPy",
      "Evaluation: PESQ, STOI (pystoi), listening tests",
      "Data: Microsoft DNS Challenge (Librivox speech plus 4 noise types)",
      "Tools: Git, GitHub, Google Colab, Jupyter",
    ],
    links: [
      {
        name: "Final presentation (PDF)",
        url: "/speech-denoise-presentation.pdf",
      },
    ],
  },
  {
    title: "Repair Triage — SHPE 2026 Hackathon",
    window: "Repair Triage",
    blurb: "likely causes and parts for a broken unit",
    date: "Oct 2026",
    description: `When a broken unit comes into a repair depot, a technician enters its catalog number, serial and failure description. Our app returns the top three likely causes, the parts to stage, the areas to inspect, and a warning if the same unit has come back for repair before.

Behind it is a three-agent pipeline on Databricks. The first agent cleans and deduplicates raw SAP repair order lines and standardizes the causes, parts and serial numbers. The second learns repair patterns by product family and ranks parts and areas by how much more often they appear than usual. The third scores the system honestly: it predicts 2026 repairs using only 2023 to 2025 patterns and compares top-1 and top-3 accuracy against a baseline. We also kept post-repair notes out of the inputs so the answers couldn't leak into the predictions.

The React and FastAPI app has six views: technician triage, a chat assistant backed by a supervisor agent, a simulator that follows one repair through all three agents, root-cause patterns, accuracy, and repeat returns. We placed second of three teams in the final round, out of 27 finalists.`,
    image: "/repair-triage.svg",
    gallery: [
      {
        src: "/shpe-stage.jpg",
        thumb: "/shpe-stage-thumb.jpg",
        alt: "Nayeli and two teammates on stage beside a large screen showing the Repair Triage Agent slide",
        caption: "presenting repair triage agent on stage",
      },
      {
        src: "/shpe-judges.jpg",
        thumb: "/shpe-judges-thumb.jpg",
        alt: "Nayeli speaking at a SHPE 2026 National Convention podium while the slide is shared with judges on a video call",
        caption: "pitching to the judges, in the room and on the call",
      },
      {
        src: "/shpe-team.jpg",
        thumb: "/shpe-team-thumb.jpg",
        alt: "Nayeli and two teammates smiling with their laptops in the convention hall",
        caption: "the team at the SHPE 2026 National Convention in Indianapolis",
      },
    ],
    stack: [
      "Databricks (Apps, Unity Catalog, SQL, Lakeview dashboards, agent serving endpoint)",
      "FastAPI",
      "React (Vite)",
      "Python",
      "SQL",
    ],
    links: [
      {
        name: "GitHub",
        url: "https://github.com/Manny-UTA/rockwell-hackathon-shpe2026",
      },
    ],
  },
  {
    title: "March Madness Predictor — Brandeis Datathon 2026",
    window: "March Madness",
    blurb: "an ensemble that predicts NCAA tournament games",
    date: "Mar 2026 · team of 2 · 2nd place, graduate students",
    summary:
      "A machine learning ensemble that predicts NCAA tournament games, scored on 17 seasons of history with a 0.188 Brier score. Won 2nd place in the Brandeis Business School among graduate students.",
    description: `Can data predict tournament chaos? Daniel and I analyzed 1,070 NCAA tournament games from 2008 to 2025 to find what separates deep runs from early exits, then projected those patterns onto the 2026 bracket.

We combined data from KenPom, BartTorvik, 538, EvanMiya, Elo ratings and conference stats, using only pre-tournament numbers so the model never saw the answers. From this we built 48 features comparing each pair of teams, including the Four Factors (shooting, turnovers, rebounding, free throws), adjusted efficiency, momentum and resume strength. The model is a four-part ensemble: LightGBM and CatBoost blended with logistic regression and a seed-based baseline to keep predictions from getting overconfident. We validated it season by season so it never trained on future games, and calibrated the probabilities so a 70% pick really wins about 70% of the time.

The most interesting finding: the strongest predictors weren't what fans expect. Late-season momentum, free throw percentage and assist rate mattered most. The final model scored a 0.188 Brier score across 17 seasons of backtesting, and picked Duke to win the 2026 title over Arizona.`,
    image: "/march-madness.svg",
    gallery: [
      {
        src: "/datathon-award.jpg",
        thumb: "/datathon-award-thumb.jpg",
        alt: "Daniel and Nayeli smiling and holding their Brandeis 2026 Datathon certificates of achievement",
        caption: "2nd place at the brandeis datathon, with daniel",
      },
    ],
    stack: [
      "Language: Python",
      "Models: LightGBM, CatBoost, scikit-learn (logistic regression, isotonic calibration)",
      "Data: Pandas, NumPy",
      "Visualization: Matplotlib, HTML",
    ],
    links: [
      {
        name: "GitHub",
        url: "https://github.com/nayena/Datathon-MarchMadnessPredictor",
      },
    ],
  },
  {
    title: "Meta Glasses Dementia Assistant",
    window: "Meta Glasses",
    blurb: "helps people with Alzheimer's recognize loved ones",
    date: "Feb 2026",
    summary:
      "An iOS app that helps people with Alzheimer's recognize their loved ones, hands-free, through Ray-Ban Meta smart glasses.",
    description: `Forgetting a familiar face is one of the hardest parts of Alzheimer's. We built Rinku, an app that recognizes a loved one and says out loud who they are, how they're related and a memory to go with them.

Families add profiles with photos, relationships and memory prompts. The app then uses AWS Rekognition to match faces in 300 to 500 milliseconds, with a 70% similarity threshold. It works through Ray-Ban Meta smart glasses, so nobody has to hold up a phone. The spoken reminders come in English and Spanish, and a routine tracker helps with the rest of the day.`,
    image: "/meta-glasses.svg",
    stack: [
      "App: Swift, SwiftUI",
      "Face recognition: AWS Rekognition",
      "Glasses: Meta Wearables SDK",
      "Backend: Supabase",
      "Speech: AVSpeechSynthesizer (English and Spanish)",
    ],
    links: [{ name: "GitHub", url: "https://github.com/nayena/RinkuAppTest" }],
  },
  {
    title: "Open Path — JPMorgan Chase Code for Good",
    window: "Open Path",
    blurb: "makes CLEP credit policies easy to search",
    date: "Nov 2024",
    description:
      "At JPMorgan Chase Code for Good, my team partnered with Modern States Education Alliance to build Open Path, a full-stack platform that centralizes CLEP credit policies across thousands of institutions. I contributed to frontend architecture, the AI-powered chatbot, and database design, enabling students to easily understand how exam scores translate into college credit.",
    image: "/cfg.jpeg",
    links: [
      // Devpost's homepage, not the project: hidden until there's a real page
      { name: "Devpost", url: "#" },
    ],
  },
  {
    title: "Branda — Campus Resource App",
    window: "Branda",
    blurb: "all-in-one student app with 10,000+ users",
    date: "Jan 2025 – Present",
    description: `Branda is an all-in-one student app that brings dining, shuttle and event information at Brandeis into one place. I'm its president and a software engineer, and I started on the UX and frontend: redesigning layouts, separating features into reusable components and improving navigation.

I led 6 iOS developers with Agile sprint planning and scaled the app to 10,000+ users. Optimizing SwiftUI rendering and refactoring the Google Maps API cut load times and memory use by 18%. Modular APIs for campus services reduced data fetching latency by 41%, and automated tests with GitHub Actions and XCTest brought production defects down by 56%.`,
    image: "/branda.jpg",
    stack: ["Swift", "SwiftUI", "Google Maps API", "GitHub Actions", "XCTest"],
    links: [
      { name: "App Store", url: "https://apps.apple.com/us/app/branda/id1437022581" },
      { name: "Instagram", url: "https://www.instagram.com/brandaapp/" },
    ],
  },
  {
    title: "Gompeidoro Timer — 2nd Place Winner, GoatHacks @ WPI",
    window: "Gompeidoro",
    blurb: "a pomodoro timer that grows a garden",
    date: "Feb 2025",
    description:
      "Gompeidoro is a gamified Pomodoro timer inspired by WPI’s mascot, designed to help students stay focused through a reward-based system. Built with HTML, CSS, and JavaScript, the app lets users grow a virtual garden as they complete work sessions, blending productivity with playful motivation.",
    image: "/gompei.jpeg",
    links: [
      {
        name: "GoatHacks 2025 gallery",
        url: "https://goathacks-2025.devpost.com/project-gallery",
      },
    ],
  },
  {
    title: "CashCourse — Best DEI Hack, WHACK",
    window: "CashCourse",
    blurb: "free money lessons with an AI assistant",
    date: "Mar 2025",
    description:
      "CashCourse is a Streamlit-based financial literacy platform that provides free, customizable learning modules for students. I integrated generative AI to power an interactive assistant that answers questions and guides users through budgeting, credit, and financial planning concepts.",
    image: "/cc.jpeg",
    links: [
      { name: "Demo video", url: "https://www.youtube.com/watch?v=GxyUzggBtgs" },
    ],
  },
];

// mochi: an original little rice-cake sprite
export const asciiList = [
  `⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⣴⣶⢿⠿⣷⡄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⣤⣤⣄⣀⠀⠀⣠⣾⣟⡥⠖⣋⣴⡿⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠸⣿⣿⠭⢭⣻⣷⣾⣿⠿⠿⠾⠿⠛⠋⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠻⠿⠷⠾⠿⣿⣿⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿⣿⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣀⣠⣤⣤⣿⣿⣤⣤⣄⣀⣀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣠⣴⣶⣿⠿⠿⠛⠛⠛⠛⠛⠛⠛⠛⠿⠿⣿⣷⣦⣄⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⣶⣿⠟⠋⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠙⠻⢿⣷⣄⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣰⣿⡿⠋⠀⠀⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠙⠿⣿⣦⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢠⣾⡿⠋⠀⢀⣴⠿⠋⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠘⢿⣷⡄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢠⣿⡟⠀⠀⣴⡟⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠻⣿⣆⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢠⣿⡟⠀⠀⠘⠋⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢻⣿⡄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣼⣿⠁⠀⠀⠀⠀⠀⠀⢀⡴⠿⣿⣦⡀⠀⠀⠀⠀⠀⠀⠀⠀⢀⡴⠿⣿⣦⡀⠀⠀⠀⠀⠀⠀⠈⣿⣷⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿⣿⠀⠀⠀⠀⠀⠀⠀⢸⣷⣴⣿⣿⡇⠀⠀⠀⠀⠀⠀⠀⠀⢸⣷⣴⣿⣿⡇⠀⠀⠀⠀⠀⠀⠀⢻⣿⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿⣿⠀⠀⠀⠀⠀⠀⠀⠈⠻⣿⣿⠟⠁⠀⠀⠀⠀⠀⠀⠀⠀⠈⠻⣿⣿⠟⠁⠀⠀⠀⠀⠀⠀⠀⣼⣿⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⣴⣿⢿⣿⡀⣸⢃⡟⣸⢃⡟⣸⠃⠀⠀⠀⠀⠀⠰⣶⠒⠒⣶⡆⠀⠀⠀⠀⠀⠀⣸⢃⡟⣸⢃⡟⣸⠃⣿⡿⣿⣦⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠻⣿⣾⣿⣷⠇⠾⠰⠇⠾⠰⠇⠀⠀⠀⠀⠀⠀⠀⠙⠓⠚⠋⠀⠀⠀⠀⠀⠀⠰⠇⠾⠰⠇⠾⠰⠏⣸⣿⣷⣿⠟⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠉⠙⣿⣧⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣴⣿⠏⠉⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠘⢿⣷⡄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣾⡿⠋⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠻⣿⣶⣄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣴⣿⠟⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠙⢿⣷⣦⣄⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣠⣴⣾⡿⠛⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠙⠻⢿⣿⣶⣦⣤⣤⣤⣀⣀⣠⣤⣤⣴⣶⣾⡿⠟⠛⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⣶⣾⣿⣿⣿⣿⣟⠛⠛⠛⠛⣻⣿⣿⣿⣿⣿⣶⣄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠰⣿⣏⠀⠀⠀⠀⣹⣿⡆⠀⠀⠰⣿⣏⠀⠀⠀⠀⣹⣿⡆⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠙⠿⣿⣷⣾⣿⠿⠋⠀⠀⠀⠀⠙⠿⣿⣷⣾⣿⠿⠋⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀`,
];

export const videos = [
  {
    id: "dUiDZJMPh-s",
    title: "black clover opening 3",
    embedUrl: "https://www.youtube.com/embed/dUiDZJMPh-s",
  },
  {
    id: "UM6B-B2rey8",
    title: "santa cruz hike",
    embedUrl: "https://www.youtube.com/embed/UM6B-B2rey8",
  }
];