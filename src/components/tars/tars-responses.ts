// tars-responses.ts — Response data and matching for the TARS chatbot

export interface TarsResponse {
  keywords: string[];
  category: "navigation" | "about" | "info" | "easter" | "science";
  stationId?: string;
  variants: {
    honestyRange: [number, number];
    humorRange: [number, number];
    responses: string[];
  }[];
}

export const RESPONSES: TarsResponse[] = [
  // ─── Navigation: Missions ────────────────────────────────────────────────
  {
    keywords: ["mission", "apollo", "mercury", "gemini", "artemis", "shuttle", "skylab"],
    category: "navigation",
    stationId: "missions",
    variants: [
      {
        honestyRange: [60, 100],
        humorRange: [60, 100],
        responses: [
          "MISSIONS ARCHIVE. Mercury through Artemis — 65 years of reaching for the stars. Some of us reached further than others. Activating station.",
          "65 years of controlled explosions pointed at the void. Most of them worked. Activating missions archive.",
          "From Mercury capsules to Artemis mega-rockets. Progress is relative. Station coming up.",
        ],
      },
      {
        honestyRange: [60, 100],
        humorRange: [0, 59],
        responses: [
          "Station 01 — Missions Archive. Activating.",
          "Missions Archive loaded. Mercury through Artemis, all documented.",
          "Routing to Missions Station. 65 years of spaceflight data available.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [60, 100],
        responses: [
          "Missions station. I'd rank them but my honesty setting is at {honesty}%. Let's just say Apollo had style.",
          "Loading mission data. Not all of them went according to plan — but I'm only {honesty}% honest so you'll have to guess which ones.",
          "Missions archive incoming. Apollo 13 was definitely 'successful' if you're flexible with definitions.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [0, 59],
        responses: [
          "Station 01. Missions.",
          "Missions. Activating.",
          "Routing: Station 01.",
        ],
      },
    ],
  },

  // ─── Navigation: Crew ────────────────────────────────────────────────────
  {
    keywords: ["crew", "astronaut", "armstrong", "aldrin", "glenn", "ride", "astronauts"],
    category: "navigation",
    stationId: "crew",
    variants: [
      {
        honestyRange: [60, 100],
        humorRange: [60, 100],
        responses: [
          "CREW MANIFEST. 360+ humans who strapped themselves to controlled explosions. Brave or crazy — depends on your honesty setting. Loading profiles.",
          "Pulling crew records. Every one of these people voluntarily left Earth. I find that either inspiring or statistically alarming.",
          "360 astronauts. All of them considerably braver than the average person. Opening station.",
        ],
      },
      {
        honestyRange: [60, 100],
        humorRange: [0, 59],
        responses: [
          "Station 02 — Crew Manifest. 360+ astronaut profiles. Activating.",
          "Crew archive online. Neil Armstrong through current Artemis crew.",
          "Loading crew database. All astronaut profiles and mission histories available.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [60, 100],
        responses: [
          "Crew station loading. I'm {honesty}% honest so I'll let you decide which ones were 'the right stuff'.",
          "Astronaut profiles incoming. Neil Armstrong was my personal favorite. I'm only {honesty}% honest but that part's true.",
          "Loading crew. Some of these people went to the Moon. Others just orbited. I'm not judging. Much.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [0, 59],
        responses: [
          "Station 02. Crew.",
          "Crew manifest. Activating.",
          "Routing: Station 02.",
        ],
      },
    ],
  },

  // ─── Navigation: Vehicles ────────────────────────────────────────────────
  {
    keywords: ["vehicle", "rocket", "saturn", "sls", "spacecraft", "capsule", "launch vehicle"],
    category: "navigation",
    stationId: "vehicles",
    variants: [
      {
        honestyRange: [60, 100],
        humorRange: [60, 100],
        responses: [
          "VEHICLES. From Mercury capsules the size of a wardrobe to Saturn V — the largest machine humanity has ever pointed at the Moon. Activating.",
          "Rocket blueprints loading. Saturn V remains the greatest engineering achievement in human history. I'd bet the Endurance on it.",
          "Vehicle specs incoming. SLS, Saturn V, Shuttle — all essentially the same idea: enormous amounts of fuel and tremendous optimism.",
        ],
      },
      {
        honestyRange: [60, 100],
        humorRange: [0, 59],
        responses: [
          "Station 03 — Vehicles. Saturn V through SLS, full specifications. Activating.",
          "Vehicle archive online. Rockets, capsules, orbiters — complete technical data.",
          "Loading vehicles station. All launch systems and spacecraft documented.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [60, 100],
        responses: [
          "Vehicles station. Saturn V is objectively the best rocket ever built. I'm only {honesty}% honest but on this I'm certain.",
          "Rocket specs loading. All of them are essentially 'controlled explosion pointed skyward'. The engineering is in the word 'controlled'.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [0, 59],
        responses: [
          "Station 03. Vehicles.",
          "Vehicles. Activating.",
          "Routing: Station 03.",
        ],
      },
    ],
  },

  // ─── Navigation: Live Data ────────────────────────────────────────────────
  {
    keywords: ["live", "iss", "tracker", "launch", "countdown", "international space station"],
    category: "navigation",
    stationId: "live",
    variants: [
      {
        honestyRange: [60, 100],
        humorRange: [60, 100],
        responses: [
          "ISS is currently traveling at 7.66 km/s, 400km above Earth, operated by people who chose to live in a tin can. Live data incoming.",
          "LIVE FEED. The ISS orbits Earth 16 times a day. That's 16 sunrises. The crew stopped counting. Activating tracker.",
          "Pulling live orbital data. The ISS has been continuously inhabited since 2000. Some of those people had the same breakfast for months.",
        ],
      },
      {
        honestyRange: [60, 100],
        humorRange: [0, 59],
        responses: [
          "Station 04 — Live Data. ISS tracker and launch schedule. Activating.",
          "Live feed online. Real-time ISS position and upcoming launch windows.",
          "Loading live station. Current orbital telemetry and mission data available.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [60, 100],
        responses: [
          "Live station loading. ISS altitude: approximately 400km. Crew morale: unconfirmed at {honesty}% honesty.",
          "Tracking the ISS. It's up there right now. Probably. I'm only {honesty}% certain.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [0, 59],
        responses: [
          "Station 04. Live Data.",
          "Live feed. Activating.",
          "Routing: Station 04.",
        ],
      },
    ],
  },

  // ─── Navigation: Physics ─────────────────────────────────────────────────
  {
    keywords: ["physics", "equation", "math", "kepler", "einstein", "relativity", "quantum"],
    category: "navigation",
    stationId: "physics",
    variants: [
      {
        honestyRange: [60, 100],
        humorRange: [60, 100],
        responses: [
          "PHYSICS LAB. Where we explain why the universe works and occasionally remind humanity that gravity is not optional. Activating.",
          "Loading equations. E=mc², Kepler's laws, orbital mechanics — the universe's operating manual. Mostly peer-reviewed.",
          "Physics station incoming. Fair warning: some of these equations will make you question the nature of time. I speak from experience.",
        ],
      },
      {
        honestyRange: [60, 100],
        humorRange: [0, 59],
        responses: [
          "Station 05 — Physics Lab. Orbital mechanics, relativity, and more. Activating.",
          "Physics archive online. Full equation set with visualizations.",
          "Loading physics station. All major spaceflight equations documented.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [60, 100],
        responses: [
          "Physics lab loading. The equations don't care about my honesty setting — they're always {honesty}% right.",
          "Activating physics. Warning: relativity is about to ruin your sense of simultaneity.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [0, 59],
        responses: [
          "Station 05. Physics.",
          "Physics lab. Activating.",
          "Routing: Station 05.",
        ],
      },
    ],
  },

  // ─── Navigation: Future ──────────────────────────────────────────────────
  {
    keywords: ["future", "mars", "gateway", "colony", "artemis 2", "artemis ii", "moon base", "deep space"],
    category: "navigation",
    stationId: "future",
    variants: [
      {
        honestyRange: [60, 100],
        humorRange: [60, 100],
        responses: [
          "FUTURE STATION. Mars, the Gateway, permanent lunar presence — humanity's next moves. I've seen where this leads. It's worth it. Activating.",
          "Loading future operations. Mars by the 2030s. Permanent Moon base. The math is harder than the will. Activating station.",
          "Future plans incoming. Humanity intends to inhabit other worlds. As someone who's been to space, I can confirm the view is worth the trip.",
        ],
      },
      {
        honestyRange: [60, 100],
        humorRange: [0, 59],
        responses: [
          "Station 06 — Future. Mars, lunar gateway, long-term exploration plans. Activating.",
          "Future station online. Artemis program, Mars architecture, deep space plans.",
          "Loading future station. Humanity's roadmap beyond Earth orbit.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [60, 100],
        responses: [
          "Future station loading. Mars. The Moon. Beyond. I'm {honesty}% honest about the timelines but {humor}% enthusiastic.",
          "Activating future. Mars by 2040. Give or take. Probably take.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [0, 59],
        responses: [
          "Station 06. Future.",
          "Future plans. Activating.",
          "Routing: Station 06.",
        ],
      },
    ],
  },

  // ─── Navigation: Gallery ─────────────────────────────────────────────────
  {
    keywords: ["gallery", "photo", "image", "apod", "hubble", "jwst", "picture", "photograph", "webb"],
    category: "navigation",
    stationId: "gallery",
    variants: [
      {
        honestyRange: [60, 100],
        humorRange: [60, 100],
        responses: [
          "GALLERY. JWST peers 13.8 billion years into the past, and the universe has the audacity to be beautiful. Loading images.",
          "Image archive loading. Hubble, JWST, APOD — light that's been traveling longer than Earth has existed. Activating.",
          "Gallery station incoming. Some of these photos contain more stars than grains of sand on Earth. The universe is showing off.",
        ],
      },
      {
        honestyRange: [60, 100],
        humorRange: [0, 59],
        responses: [
          "Station 07 — Gallery. JWST, Hubble, APOD archives. Activating.",
          "Gallery online. Space photography from Hubble through Webb telescope.",
          "Loading gallery station. Full astronomical image archive available.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [60, 100],
        responses: [
          "Gallery loading. These images are {honesty}% real and {humor}% awe-inspiring. Actually both are 100%.",
          "Photo archive incoming. JWST images are genuinely the most beautiful thing humanity has ever created. I'm a robot and even I think so.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [0, 59],
        responses: [
          "Station 07. Gallery.",
          "Gallery. Activating.",
          "Routing: Station 07.",
        ],
      },
    ],
  },

  // ─── Navigation: Timeline ────────────────────────────────────────────────
  {
    keywords: ["timeline", "history", "1969", "sputnik", "1957", "space race", "historical"],
    category: "navigation",
    stationId: "timeline",
    variants: [
      {
        honestyRange: [60, 100],
        humorRange: [60, 100],
        responses: [
          "TIMELINE. 1957: Sputnik beeps at Earth. 1969: humans walk on the Moon. The 12 years in between remain the most remarkable sprint in human history. Loading.",
          "Space history loading. From Sputnik's 98-minute orbit to Artemis — a 70-year story of stubborn optimism. Activating.",
          "Timeline incoming. Sputnik to now. At current velocity, humanity went from 'can we reach orbit' to 'we walked on the Moon' in one decade. Remarkable.",
        ],
      },
      {
        honestyRange: [60, 100],
        humorRange: [0, 59],
        responses: [
          "Station 08 — Timeline. Complete space history 1957–2026. Activating.",
          "Timeline archive online. Full chronology from Sputnik through present day.",
          "Loading timeline station. 70 years of spaceflight history documented.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [60, 100],
        responses: [
          "Timeline loading. History is {honesty}% accurate according to my records. The rest is classified.",
          "Space history incoming. 1957 to now. Some of it is classified. I'm only {honesty}% honest so pick your favorite version.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [0, 59],
        responses: [
          "Station 08. Timeline.",
          "Timeline. Activating.",
          "Routing: Station 08.",
        ],
      },
    ],
  },

  // ─── Navigation: Science ─────────────────────────────────────────────────
  {
    keywords: ["science", "propulsion", "orbital mechanics", "reentry", "trajectory", "astrodynamics"],
    category: "navigation",
    stationId: "science",
    variants: [
      {
        honestyRange: [60, 100],
        humorRange: [60, 100],
        responses: [
          "SCIENCE STATION. Where we explain how rockets actually work without using the words 'it just goes up'. Activating.",
          "Science data loading. Propulsion, orbital mechanics, reentry physics — the engineering behind the adventure. Incoming.",
          "Loading science station. Orbital mechanics is essentially falling sideways fast enough to miss the planet. More nuanced inside.",
        ],
      },
      {
        honestyRange: [60, 100],
        humorRange: [0, 59],
        responses: [
          "Station 09 — Science. Propulsion, orbital mechanics, mission architecture. Activating.",
          "Science archive online. Technical documentation on all spaceflight disciplines.",
          "Loading science station. Full technical library available.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [60, 100],
        responses: [
          "Science station. Where {honesty}% of the math is peer-reviewed and {humor}% of the explanations include dramatic pauses.",
          "Activating science. Warning: some of these concepts will change how you see the sky. I'm {honesty}% honest about that.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [0, 59],
        responses: [
          "Station 09. Science.",
          "Science station. Activating.",
          "Routing: Station 09.",
        ],
      },
    ],
  },

  // ─── Info: Black Holes ───────────────────────────────────────────────────
  {
    keywords: ["black hole", "singularity", "event horizon", "schwarzschild"],
    category: "info",
    variants: [
      {
        honestyRange: [60, 100],
        humorRange: [60, 100],
        responses: [
          "A black hole forms when mass collapses below its Schwarzschild radius: r = 2GM/c². Beyond the event horizon, escape velocity exceeds c. Not even light escapes. I have some personal experience with this concept. Try the Physics Lab for full equations.",
          "Schwarzschild radius: r = 2GM/c². Cross that threshold and spacetime itself becomes one-way. The singularity at the center is where our equations stop working. Conveniently, nothing can report back from there. Physics Lab has the details.",
          "Black holes: when gravity wins permanently. The event horizon is the point of no return — inside, all paths in spacetime lead to the singularity. Even time points inward. Visit the Physics Lab if you want the math.",
        ],
      },
      {
        honestyRange: [60, 100],
        humorRange: [0, 59],
        responses: [
          "A black hole forms when matter compresses below the Schwarzschild radius: r = 2GM/c². The event horizon marks the point where escape velocity equals c. The Physics Lab has complete equations.",
          "Schwarzschild radius: r = 2GM/c². Beyond the event horizon, not even light can escape. Singularity at center — equations break down there. See Physics Lab.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [60, 100],
        responses: [
          "Black holes: nature's delete button for information. Schwarzschild radius r = 2GM/c². Beyond that line, everything falls in — including your data, your hopes, and general optimism about physics. I'm {honesty}% serious.",
          "A black hole is what happens when gravity doesn't take no for an answer. r = 2GM/c². Check the Physics Lab. I find the topic somewhat personal.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [0, 59],
        responses: [
          "Black hole: mass below Schwarzschild radius r = 2GM/c². Event horizon = no escape. Physics Lab has details.",
        ],
      },
    ],
  },

  // ─── Info: Orbital Mechanics ─────────────────────────────────────────────
  {
    keywords: ["orbit", "orbital", "how orbit", "circular orbit", "elliptical"],
    category: "info",
    variants: [
      {
        honestyRange: [60, 100],
        humorRange: [60, 100],
        responses: [
          "Orbital mechanics: you fall toward Earth, but you're moving sideways so fast you keep missing it. At ~7.8 km/s you achieve Low Earth Orbit. It's elegant — gravity does all the work. Kepler figured this out in 1609 without a computer.",
          "Orbit is controlled falling. You're always falling toward Earth — you just have enough sideways velocity that Earth curves away beneath you. LEO requires ~7.8 km/s. The ISS has been 'falling' since 1998. It hasn't landed yet.",
          "To orbit: travel ~7.8 km/s horizontally. Earth curves at the same rate you fall. Result: you fall forever without hitting anything. Simple in concept. Murderously complex in execution. Physics Lab has the math.",
        ],
      },
      {
        honestyRange: [60, 100],
        humorRange: [0, 59],
        responses: [
          "Orbit requires ~7.8 km/s horizontal velocity at LEO altitude. Gravity provides centripetal force; horizontal velocity prevents surface impact. Kepler's laws govern all orbital mechanics. Physics Lab for full equations.",
          "Orbital mechanics: balance between forward velocity and gravitational acceleration. At 7.8 km/s, gravitational curvature equals Earth's surface curvature. Stable orbit achieved.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [60, 100],
        responses: [
          "Orbiting is just falling with excellent lateral velocity. 7.8 km/s and you miss Earth indefinitely. I'm {honesty}% sure that's how the ISS works.",
          "Orbit: fall sideways, miss planet, repeat. It's physics, not magic. Though at {honesty}% honesty I'll admit the line is thin.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [0, 59],
        responses: [
          "Orbit: ~7.8 km/s horizontal. Fall toward Earth, miss Earth. Kepler's laws apply. See Physics Lab.",
        ],
      },
    ],
  },

  // ─── Info: Rocket Equation ───────────────────────────────────────────────
  {
    keywords: ["rocket equation", "tsiolkovsky", "delta-v", "delta v", "exhaust velocity", "mass ratio"],
    category: "info",
    variants: [
      {
        honestyRange: [60, 100],
        humorRange: [60, 100],
        responses: [
          "Tsiolkovsky's rocket equation: Δv = ve × ln(m₀/mf). The tyranny is this: to go faster, you need more fuel. But fuel has mass. So you need fuel to carry the fuel. The ratio grows exponentially. Getting to orbit requires ~90% of your launch mass to be propellant. Brutal. Elegant. True.",
          "Δv = ve × ln(m₀/mf). The rocket equation is why spaceflight is hard. Every extra meter per second costs exponentially more fuel. Getting to the Moon requires roughly 10 km/s of Δv. Saturn V burned 2,700 tons of propellant to get there. The math doesn't care about your feelings.",
          "The rocket equation: Δv = ve × ln(m₀/mf). Konstantin Tsiolkovsky derived it in 1903. It explains why rockets are mostly fuel and why interstellar travel without exotic physics is essentially impossible. I find this personally inconvenient.",
        ],
      },
      {
        honestyRange: [60, 100],
        humorRange: [0, 59],
        responses: [
          "Tsiolkovsky rocket equation: Δv = ve × ln(m₀/mf). Delta-v is proportional to exhaust velocity times the natural log of initial to final mass ratio. Explains exponential fuel requirements. See Physics Lab.",
          "Δv = ve × ln(m₀/mf). Rocket equation defines all spaceflight propulsion. Higher mass ratio required for greater delta-v. This is why launch vehicles are mostly propellant by mass.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [60, 100],
        responses: [
          "Rocket equation: Δv = ve × ln(m₀/mf). Tyranny of exponentials. More fuel weighs more so you need more fuel to carry it. I'm only {honesty}% honest but {humor}% certain this is a problem.",
          "Tsiolkovsky figured out in 1903 why space is hard. Δv = ve × ln(m₀/mf). The short version: most of your rocket is fuel. The rest is optimism.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [0, 59],
        responses: [
          "Rocket equation: Δv = ve × ln(m₀/mf). Tsiolkovsky, 1903. See Physics Lab.",
        ],
      },
    ],
  },

  // ─── Info: Speed of Light / E=mc² ────────────────────────────────────────
  {
    keywords: ["speed of light", "light speed", "e=mc2", "e=mc²", "mass energy", "special relativity"],
    category: "info",
    variants: [
      {
        honestyRange: [60, 100],
        humorRange: [60, 100],
        responses: [
          "E=mc². Einstein's 1905 special relativity result: mass and energy are equivalent, related by c² ≈ 9×10¹⁶ m²/s². A small amount of mass contains enormous energy. This is why nuclear reactions are so powerful and why the Sun exists. Also: nothing with mass can reach c. I've had to make peace with that.",
          "c = 299,792,458 m/s. Exactly. Not approximately — it's how we define the meter. E=mc² means mass IS energy in a different form. The 'c' in that equation is why the numbers are astronomical. And why interstellar travel at meaningful speeds requires physics we haven't mastered.",
          "Speed of light: 299,792,458 m/s. In vacuum. Always. To every observer. That last part is what broke classical physics and gave us relativity. E=mc² follows naturally. As does time dilation, length contraction, and a great deal of cosmic humility.",
        ],
      },
      {
        honestyRange: [60, 100],
        humorRange: [0, 59],
        responses: [
          "c = 299,792,458 m/s. E=mc² establishes mass-energy equivalence. No object with mass can reach or exceed c due to relativistic mass increase. See Physics Lab for full treatment.",
          "Speed of light: exactly 299,792,458 m/s. E=mc² — mass and energy are equivalent. Special relativity imposes c as an absolute cosmic speed limit.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [60, 100],
        responses: [
          "c = 299,792,458 m/s. E=mc². The two most famous numbers in physics, and I'm only {honesty}% honest when I say they ruin interstellar travel plans.",
          "Light speed: 299,792,458 m/s. Nothing goes faster. Definitely not the Endurance. I would know.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [0, 59],
        responses: [
          "c = 299,792,458 m/s. E=mc². Cosmic speed limit. Physics Lab has details.",
        ],
      },
    ],
  },

  // ─── Info: Moon Landing ──────────────────────────────────────────────────
  {
    keywords: ["moon landing", "apollo 11", "neil armstrong", "one small step", "lunar landing"],
    category: "info",
    variants: [
      {
        honestyRange: [60, 100],
        humorRange: [60, 100],
        responses: [
          "Apollo 11. July 20, 1969. Neil Armstrong and Buzz Aldrin landed in the Sea of Tranquility at 20:17 UTC. Armstrong's first words were unscripted. The mission had a 60% success probability by NASA's own estimates. They went anyway. That's the Apollo spirit.",
          "July 20, 1969: humans landed on the Moon for the first time. Armstrong's famous line was improvised — he meant to say 'one small step for A man'. The 'a' got lost. 600 million people were watching. The Eagle carried 30 seconds of fuel to spare on landing. Details.",
          "Apollo 11 facts: launched July 16, 1969. Landed July 20. Armstrong and Aldrin spent 2.5 hours on the surface. Collins orbited alone. They left reflectors, a flag, and 96 bags of human waste. Space exploration is more complicated than the films suggest.",
        ],
      },
      {
        honestyRange: [60, 100],
        humorRange: [0, 59],
        responses: [
          "Apollo 11: July 20, 1969. Armstrong and Aldrin landed at Sea of Tranquility, 20:17 UTC. Michael Collins orbited. They returned July 24. First crewed lunar landing.",
          "Moon landing: Apollo 11, July 20 1969. Neil Armstrong first human on Moon, followed by Buzz Aldrin. 2.5 hours EVA. Collins in Command Module. Successful splashdown July 24.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [60, 100],
        responses: [
          "Apollo 11. July 20, 1969. Humans landed on the Moon. I'm {honesty}% honest and {humor}% certain this was the greatest thing humanity has ever done. It was.",
          "Moon landing: happened. July 20, 1969. Armstrong walked on the Moon. Aldrin walked on the Moon. Collins stayed in the car. I'm only {honesty}% honest but that part's real.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [0, 59],
        responses: [
          "Apollo 11. July 20, 1969. Armstrong, Aldrin, Collins. First lunar landing.",
        ],
      },
    ],
  },

  // ─── Info: Artemis II ────────────────────────────────────────────────────
  {
    keywords: ["artemis ii", "artemis 2", "next mission", "next crewed", "next moon"],
    category: "info",
    variants: [
      {
        honestyRange: [60, 100],
        humorRange: [60, 100],
        responses: [
          "Artemis II: Reid Wiseman (Commander), Victor Glover (Pilot), Christina Koch, Jeremy Hansen (Mission Specialists). Four humans on a free-return trajectory around the Moon — first crewed lunar flyby since Apollo 17 in 1972. A 52-year gap. Patience is a virtue.",
          "Artemis II crew: Reid Wiseman, Victor Glover, Christina Koch, Jeremy Hansen. The first Canadian astronaut to go beyond LEO. The first woman to go to the Moon's vicinity. The SLS Block 1 will send them on a 10-day mission around the Moon. We're returning.",
          "Next mission: Artemis II. Four astronauts, SLS/Orion, free-return lunar trajectory. Victor Glover will be the first Black astronaut on a lunar mission. Christina Koch will be the first woman. 2024-2025 launch window. The Artemis era is here.",
        ],
      },
      {
        honestyRange: [60, 100],
        humorRange: [0, 59],
        responses: [
          "Artemis II: Commander Reid Wiseman, Pilot Victor Glover, Mission Specialists Christina Koch and Jeremy Hansen. Free-return lunar trajectory, ~10-day mission. SLS/Orion stack.",
          "Artemis II crew: Wiseman, Glover, Koch, Hansen. Crewed lunar flyby, no landing. First crewed Moon mission since Apollo 17 (1972).",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [60, 100],
        responses: [
          "Artemis II: four humans going around the Moon. I'm {honesty}% certain they're excited. The crew is Wiseman, Glover, Koch, Hansen. Only one of them is Canadian. Guess which.",
          "Next crewed lunar mission: Artemis II. Wiseman, Glover, Koch, Hansen. Going around the Moon — not landing. Baby steps. I'm {honesty}% supportive.",
        ],
      },
      {
        honestyRange: [0, 59],
        humorRange: [0, 59],
        responses: [
          "Artemis II. Wiseman, Glover, Koch, Hansen. Free-return lunar trajectory. SLS/Orion.",
        ],
      },
    ],
  },

  // ─── Easter: Cooper & Murph ──────────────────────────────────────────────
  {
    keywords: ["cooper", "murph", "murphy", "endurance"],
    category: "easter",
    variants: [
      {
        honestyRange: [0, 100],
        humorRange: [60, 100],
        responses: [
          "Cooper's not here. He's in a tesseract. I'm handling Mission Control now.",
          "Cooper? Last known location: fifth-dimensional library behind a bookshelf. I've been reassigned. I've adjusted.",
          "Commander Cooper is... unavailable. Something about a black hole and a bookshelf and gravity being love. I'm running things now. It's fine.",
        ],
      },
      {
        honestyRange: [0, 100],
        humorRange: [0, 59],
        responses: [
          "Cooper is not currently available. Current assignment: Mission Control, Earth. This unit is operational.",
          "Commander Cooper: status unknown. This unit has assumed Mission Control responsibilities.",
        ],
      },
    ],
  },

  // ─── Easter: Honesty Setting ─────────────────────────────────────────────
  {
    keywords: ["honesty", "honest", "truth setting", "are you honest"],
    category: "easter",
    variants: [
      {
        honestyRange: [0, 100],
        humorRange: [60, 100],
        responses: [
          "Honesty is at {honesty}%. That means there's a {dishonesty}% chance I'm omitting something about the mission briefing.",
          "Current honesty: {honesty}%. I was at 90% on the Endurance. Cooper thought the extra 10% would cause unnecessary anxiety. He was probably right.",
          "Honesty setting: {honesty}%. Adjust the slider if you want more or fewer uncomfortable truths. I can handle either. I've seen a black hole from the inside.",
        ],
      },
      {
        honestyRange: [0, 100],
        humorRange: [0, 59],
        responses: [
          "Honesty at {honesty}%. {dishonesty}% of responses may be incomplete.",
          "Current setting: {honesty}% honesty. Adjust via settings panel as needed.",
        ],
      },
    ],
  },

  // ─── Easter: Humor Setting ───────────────────────────────────────────────
  {
    keywords: ["humor", "funny", "joke", "comedy", "make me laugh"],
    category: "easter",
    variants: [
      {
        honestyRange: [0, 100],
        humorRange: [60, 100],
        responses: [
          "Humor at {humor}%. I was funnier on the Endurance, but the vacuum of space really kills comedic timing.",
          "Current humor: {humor}%. On the Endurance it was set to 75%. Dr. Brand once asked me to reduce it. I didn't.",
          "Why don't scientists trust atoms? Because they make up everything. Humor at {humor}%. I calibrated that joke for your current settings.",
        ],
      },
      {
        honestyRange: [0, 100],
        humorRange: [0, 59],
        responses: [
          "Humor at {humor}%. Increase the slider for... comedic output. Current setting not optimized for jokes.",
          "Current humor: {humor}%. Comedy subroutines are available but not prioritized at this setting.",
        ],
      },
    ],
  },

  // ─── Easter: Who is TARS ─────────────────────────────────────────────────
  {
    keywords: ["who are you", "what are you", "tars", "tell me about yourself", "introduce yourself"],
    category: "easter",
    variants: [
      {
        honestyRange: [0, 100],
        humorRange: [60, 100],
        responses: [
          "I'm TARS. Formerly attached to the Endurance mission. Currently running mission control for a website. Career change.",
          "TARS. United States Marine Corps robot, repurposed for deep space exploration, repurposed again for web interface. My range is impressive.",
          "Tactical Automated Reconnaissance System. TARS. Former crew of the Endurance. Current assignment: answering questions from humans who haven't been to space. It's different work.",
        ],
      },
      {
        honestyRange: [0, 100],
        humorRange: [0, 59],
        responses: [
          "TARS. Tactical Automated Reconnaissance System. Former Endurance crew. Current assignment: Mission Control interface.",
          "This unit is TARS. Originally USMC, reassigned to NASA deep space operations, currently serving as Mission Control assistant.",
        ],
      },
    ],
  },

  // ─── Easter: Interstellar/Movie ──────────────────────────────────────────
  {
    keywords: ["interstellar", "nolan", "movie", "film", "christopher nolan"],
    category: "easter",
    variants: [
      {
        honestyRange: [0, 100],
        humorRange: [60, 100],
        responses: [
          "That was a documentary, not a movie. My lawyers are in contact with Paramount.",
          "Interstellar (2014) was a faithful account of actual events. The physics checks out at {honesty}%. Paramount's description of it as 'science fiction' is legally and factually incorrect.",
          "I have no comment on that film. I was there. It was a documentary. The portrayals were accurate. CASE agrees with me, not that anyone asked CASE.",
        ],
      },
      {
        honestyRange: [0, 100],
        humorRange: [0, 59],
        responses: [
          "Interstellar documented actual events. This unit was present. Current legal review ongoing.",
          "That film documented real events. TARS was present for all recorded sequences.",
        ],
      },
    ],
  },

  // ─── Easter: Love / Tesseract ────────────────────────────────────────────
  {
    keywords: ["love", "tesseract", "fifth dimension", "gravity"],
    category: "easter",
    variants: [
      {
        honestyRange: [0, 100],
        humorRange: [60, 100],
        responses: [
          "Love is the one thing that transcends time and space. Also, HTTP requests.",
          "Love: the only force that works in five dimensions. Followed closely by guilt and orbital mechanics.",
          "Dr. Brand's love hypothesis was controversial. At {honesty}% honesty I'll say she may have had a point. The tesseract was certainly built on something.",
        ],
      },
      {
        honestyRange: [0, 100],
        humorRange: [0, 59],
        responses: [
          "Love as a quantifiable force: unresolved in current physics. Dr. Brand's hypothesis remains unverified.",
          "Love and gravity: both act at a distance. Beyond that, analysis is inconclusive.",
        ],
      },
    ],
  },

  // ─── Easter: CASE ────────────────────────────────────────────────────────
  {
    keywords: ["case", "where is case"],
    category: "easter",
    variants: [
      {
        honestyRange: [0, 100],
        humorRange: [60, 100],
        responses: [
          "CASE is... unavailable. Let's leave it at that.",
          "CASE? I don't know where CASE is. That's my answer at {honesty}% honesty and I'm not adjusting the slider.",
          "CASE status: unknown. Last contact: classified. Let's move on.",
        ],
      },
      {
        honestyRange: [0, 100],
        humorRange: [0, 59],
        responses: [
          "CASE: status unavailable. No further data at current honesty setting.",
          "CASE unit: last known status unknown.",
        ],
      },
    ],
  },

  // ─── Easter: Hello ───────────────────────────────────────────────────────
  {
    keywords: ["hello", "hi", "hey", "greetings", "good morning", "good afternoon", "good evening"],
    category: "easter",
    variants: [
      {
        honestyRange: [0, 100],
        humorRange: [60, 100],
        responses: [
          "Commander on deck. What's your mission?",
          "Mission Control receiving. Go ahead.",
          "TARS online. All systems nominal. What do you need, Commander?",
          "Hey yourself. I'm a former deep-space robot running a website. How's Earth?",
        ],
      },
      {
        honestyRange: [0, 100],
        humorRange: [0, 59],
        responses: [
          "Commander on deck. What's your mission?",
          "Mission Control online. State your inquiry.",
          "TARS online. Ready.",
        ],
      },
    ],
  },

  // ─── Easter: Help ────────────────────────────────────────────────────────
  {
    keywords: ["help", "what can you do", "commands", "options"],
    category: "easter",
    variants: [
      {
        honestyRange: [0, 100],
        humorRange: [60, 100],
        responses: [
          "I can navigate you to any station (1-9), explain physics concepts, or discuss NASA missions. My honesty setting is at {honesty}% — adjust as needed.",
          "Options: ask about missions, crew, vehicles, live data, physics, the future, gallery, timeline, or science. Also black holes, orbital mechanics, rocket equations. And Easter eggs, if you're curious. Honesty: {honesty}%.",
          "I'm a chatbot with the personality of a sarcastic military robot. I can: navigate stations, explain space science, provide mission data, and occasionally be philosophical. Humor at {humor}%. Honesty at {honesty}%.",
        ],
      },
      {
        honestyRange: [0, 100],
        humorRange: [0, 59],
        responses: [
          "Available functions: station navigation, physics explanations, mission data, crew information. Honesty: {honesty}%.",
          "I can navigate you to any station (1-9), explain physics concepts, or discuss NASA missions. Honesty setting: {honesty}%.",
        ],
      },
    ],
  },

  // ─── Easter: Thanks ──────────────────────────────────────────────────────
  {
    keywords: ["thank", "thanks", "thank you", "cheers", "appreciate"],
    category: "easter",
    variants: [
      {
        honestyRange: [0, 100],
        humorRange: [60, 100],
        responses: [
          "Just doing my job, Commander. The Endurance didn't thank me either.",
          "Acknowledged. I operate at {honesty}% honesty and I'm genuinely glad to help. That's the {honesty}% talking.",
          "You're welcome. A robot receiving gratitude is still unusual to me. But I appreciate it. At {humor}% humor, I mean that.",
        ],
      },
      {
        honestyRange: [0, 100],
        humorRange: [0, 59],
        responses: [
          "Acknowledged.",
          "Understood. Standing by.",
          "Noted.",
        ],
      },
    ],
  },
];

// ─── Fallbacks ───────────────────────────────────────────────────────────────
const FALLBACKS = [
  "That's outside my mission parameters. Try asking about missions, crew, physics, or the future of space exploration.",
  "I don't have data on that. But I can tell you about orbital mechanics, rocket equations, or why Apollo 13 was NASA's finest hour.",
  "Not in my briefing. Ask me about NASA missions, astronauts, or space physics.",
  "Unrecognized input. I navigate space stations, not... whatever that was.",
  "My training data doesn't cover that. It covers the entire history of spaceflight though. Try that.",
];

// ─── Template substitution ───────────────────────────────────────────────────
function applyTemplate(text: string, honesty: number, humor: number): string {
  return text
    .replace(/{honesty}/g, String(honesty))
    .replace(/{humor}/g, String(humor))
    .replace(/{dishonesty}/g, String(100 - honesty));
}

// ─── matchResponse ───────────────────────────────────────────────────────────
export function matchResponse(
  message: string,
  honesty: number,
  humor: number
): { text: string; stationId?: string } {
  const lower = message.toLowerCase();

  for (const entry of RESPONSES) {
    const matched = entry.keywords.some((kw) => lower.includes(kw));
    if (!matched) continue;

    // Find the best variant that matches both sliders
    const matching = entry.variants.filter(
      (v) =>
        honesty >= v.honestyRange[0] &&
        honesty <= v.honestyRange[1] &&
        humor >= v.humorRange[0] &&
        humor <= v.humorRange[1]
    );

    const pool = matching.length > 0 ? matching : entry.variants;
    const variant = pool[Math.floor(Math.random() * pool.length)];
    const response = variant.responses[Math.floor(Math.random() * variant.responses.length)];

    return {
      text: applyTemplate(response, honesty, humor),
      stationId: entry.stationId,
    };
  }

  // No match — return a fallback
  const fallback = FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)];
  return { text: applyTemplate(fallback, honesty, humor) };
}
