/**
 * RailwayPrep PRO — Reasoning Mastery Notes
 * Chapter 8: Distance & Direction (दिशा और दूरी)
 * Complete Bilingual Smart Board Notes covering ALL 9 PDF Types:
 * 1. Final Moving / Facing Direction (NESW Cancel L/R & Modulo-4)
 * 2. Initial / Starting Direction (Cancel & Invert / Assumption)
 * 3. Angle-Based Rotation (Net CW vs ACW)
 * 4. Shortest / Air Distance (Pythagoras, Triplets & Relative "from X")
 * 5. Direction Change / Aliasing & Clock Hand Rotation
 * 6. Yoga Headstand / Upside-Down (Face Opposite / L ↔ R Swap)
 * 7. Shadow Based (Morning/Evening L/R & Front/Back + Face-to-Face)
 * 8. Train & Smoke (Running, Still Air, Head-Wind Speed, Stopped & Electric)
 * 9. Coded Direction (Forward vs Reverse Subject-Object Order)
 */

export const CH8_DISTANCE_DIRECTION_DATA = {
  id: 'reasoning-ch8-direction-distance',
  chapterNumber: 8,
  trackId: 'track_spatial_puzzle',
  labKey: 'direction_3d',
  pyqHits: 1575,
  hero: {
    imageUrl: '/reasoning-notes/track-spatial-puzzle.webp',
    caption: {
      en: 'Ch 8 Spatial Engine: 8-Ray Compass, NESW L/R Cancel, Pythagoras Triplets, Clock Aliasing, Yoga Headstand, Sun Shadow & Train Smoke.',
      hi: 'अध्याय 8 स्मार्ट बोर्ड: 8-दिशा कम्पास, NESW L/R कटिंग, पाइथागोरस त्रिक, घड़ी, शीर्षासन, परछाई व रेल-धुआँ नियम।',
    },
  },
  title: {
    en: 'Ch 8: Distance & Direction (All 9 Types & Exceptions)',
    hi: 'अध्याय 8: दिशा और दूरी (सभी 9 प्रकार व अपवाद नियम)',
  },
  subtitle: {
    en: 'Smart Board Complete Class • 9 Pattern Modules, 3D Compass & Shadow Lab + 26 Curated Dual-Method Questions',
    hi: 'संपूर्ण स्मार्ट बोर्ड नोट्स • 9 कॉन्सेप्ट मॉड्यूल, 3D कम्पास-परछाई लैब व 26 चयनित प्रश्न (Basic + Smart ट्रिक)',
  },

  weightageBars: [
    {
      label: { en: 'Pythagoras Distance, Triplets & Relative Direction ("from X")', hi: 'न्यूनतम दूरी (पाइथागोरस त्रिक) व सापेक्ष दिशा ("X से")' },
      pct: 36,
      targetSectionId: 'mod-4-pythagoras-relative',
      targetPyqTypeId: 'type-4-pythagoras-relative',
    },
    {
      label: { en: 'Final Direction (L/R Cancel), Initial Reverse & Angle Rotation', hi: 'अंतिम दिशा (L/R कटिंग), प्रारंभिक दिशा व कोण घूर्णन' },
      pct: 30,
      targetSectionId: 'mod-1-final-direction',
      targetPyqTypeId: 'type-1-final-direction',
    },
    {
      label: { en: 'Sun Shadow (Morning/Evening), Yoga Headstand & Train Smoke', hi: 'परछाई (सुबह/शाम), योगा शीर्षासन व रेलगाड़ी-धुआँ' },
      pct: 20,
      targetSectionId: 'mod-7-shadow-based',
      targetPyqTypeId: 'type-7-shadow-based',
    },
    {
      label: { en: 'Direction Aliasing, Clock Hands & Coded Forward/Reverse', hi: 'दिशा परिवर्तन, घड़ी सुई व कूटबद्ध दिशा (Forward/Reverse)' },
      pct: 14,
      targetSectionId: 'mod-9-coded-direction',
      targetPyqTypeId: 'type-9-coded-direction',
    },
  ],

  quickRevision60Sec: [
    {
      title: { en: 'NESW Cancel, Reverse Start & Modulo-4', hi: 'अंतिम व प्रारंभिक दिशा (L/R कटिंग + Modulo-4)' },
      targetSectionId: 'mod-1-final-direction',
      points: {
        en: '• Default Turn (no angle stated) = ALWAYS `90°` (`R = 90° CW`, `L = 90° ACW`).\n• Final Dir: Ignore distances, cancel `1R + 1L = 0`. `4R/4L = Same`, `2R/2L = Opposite`, `3R = 1L`, `3L = 1R`.\n• Large turns: Take `Net Turns mod 4` (`0 → Same`).\n• Initial Dir (Reverse): Cancel `R/L` pairs, then INVERT remainder (`R ↔ L`) and apply to Final Dir!',
        hi: '• बिना कोण के Default मोड़ = हमेशा `90°` (`R = 90° CW`, `L = 90° ACW`)।\n• अंतिम दिशा: दूरी छोड़ें, `1R` से `1L` काटें। `4R/4L = वही`, `2R/2L = विपरीत`, `3R = 1L`, `3L = 1R`।\n• बड़ी संख्या: शेष मोड़ों को `4` से भाग दें (केवल शेषफल `0,1,2,3` लें)।\n• प्रारंभिक दिशा: शेष मोड़ को **उल्टा** (`R ↔ L`) करके अंतिम दिशा पर लगाएँ!',
      },
    },
    {
      title: { en: 'Angles & Pythagoras Air Distance', hi: 'कोण घूर्णन व पाइथागोरस हवाई दूरी' },
      targetSectionId: 'mod-4-pythagoras-relative',
      points: {
        en: '• Angle Net = `|ΣCW − ΣACW|` in larger sum direction (`45°` = 1 sector step on 8-ray compass).\n• Shortest / Air Distance: `h = √(p² + b²) = √((N − S)² + (E − W)²)`. \n• Key Triplets: `(3,4,5)`, `(6,8,10)`, `(5,12,13)`, `(8,15,17)`, `(7,24,25)`, `(2,2,√8)+(1,√8,3)`, `(5,5,5√2)`.\n• `"from X"` = Put `+` compass center at `X` and look toward target!',
        hi: '• कुल कोण = `|ΣCW − ΣACW|` (बड़े योग की दिशा में; हर `45°` = 1 स्टेप)।\n• न्यूनतम/हवाई दूरी: `h = √(p² + b²) = √((N − S)² + (E − W)²)`।\n• मुख्य त्रिक: `(3,4,5)`, `(6,8,10)`, `(5,12,13)`, `(8,15,17)`, `(7,24,25)`, `(2,2,√8)+(1,√8,3)`।\n• `"X के सापेक्ष / X से"` = हमेशा `X` पर कम्पास (`+`) रखकर लक्ष्य देखें!',
      },
    },
    {
      title: { en: 'Aliasing, Clock & Yoga Headstand', hi: 'दिशा परिवर्तन, घड़ी व योगा शीर्षासन' },
      targetSectionId: 'mod-5-aliasing-clock',
      points: {
        en: '• Aliasing: Find exact shift `Actual → New` (`CW`/`ACW`) and apply same shift to target.\n• Clock Base: `12=N, 3=E, 6=S, 9=W`; `1:30=NE, 4:30=SE, 7:30=SW, 10:30=NW`.\n• Yoga Headstand (Head Down, Legs Up): Reverse Face (`180° Opposite`), then apply normal `L (90° ACW)` / `R (90° CW)` — or keep Face & swap `L ↔ R`!',
        hi: '• दिशा परिवर्तन: `वास्तविक → नई` दिशा का कोण (`CW`/`ACW`) निकालकर प्रश्न पर लगाएँ।\n• घड़ी आधार: `12=N, 3=E, 6=S, 9=W`; `1:30=NE, 4:30=SE, 7:30=SW, 10:30=NW`।\n• शीर्षासन (सिर नीचे, पैर ऊपर): मुख को **विपरीत (`180°`)** करें और सामान्य बायाँ/दायाँ निकालें (या सीधे `L ↔ R` पलटें)!',
      },
    },
    {
      title: { en: 'Shadow, Train Smoke & Coded Trap', hi: 'परछाई, रेल-धुआँ व कोडेड दिशा ट्रिक' },
      targetSectionId: 'mod-7-shadow-based',
      points: {
        en: '• Shadow Formula: `Ref Person → Sun (Morning=E / Evening=W) → Hand (L/R) = Ref Face`. Watch face-to-face swap!\n• Front/Back Shadow: Morning shadow `West`, Evening `East` (Always opposite Sun).\n• Train Smoke: Running = `Opposite(Train) + Wind` | Head-wind = `S/N` (speed dependent) | Stopped = `Wind` | Electric = NO smoke!\n• Coded: Verify Forward (`P@Q → P rel Q`) vs Reverse (`P#Q → Q rel P`)!',
        hi: '• परछाई सूत्र: `जिसके L/R परछाई → सूर्य (सुबह E / शाम W) → हाथ (L/R) = उसका मुख`। आमने-सामने होने पर दूसरे व्यक्ति का मुख विपरीत लें!\n• आगे/पीछे परछाई: हमेशा सूर्य के ठीक विपरीत (सुबह पश्चिम, शाम पूर्व)।\n• ट्रेन धुआँ: चलती ट्रेन = `ट्रेन विपरीत + हवा`; हेड-विंड = `S/N` (गति पर निर्भर); रुकी ट्रेन = `केवल हवा`; इलेक्ट्रिक = कोई धुआँ नहीं!\n• कोडेड: `Forward` बनाम `Reverse` क्रम ज़रूर जाँचें!',
      },
    },
  ],

  flowchart: {
    title: { en: 'Exam-Hall Direction & Distance Decision Flowchart', hi: 'एग्ज़ाम-हॉल दिशा और दूरी डिसीजन फ़्लोचार्ट' },
    subtitle: { en: 'Identify the exact pattern out of 9 types → tap any card to jump to rules & examples', hi: '9 प्रकारों में से प्रश्न का पैटर्न पहचानें → सीधे उस नियम पर जाने के लिए टैप करें' },
    rootLabel: { en: 'STEP 1: Read the Final Question Line First (What is asked?)', hi: 'STEP 1: सबसे पहले प्रश्न की अंतिम लाइन पढ़ें (क्या पूछा गया है?)' },
    nodes: [
      {
        id: 'f1',
        step: 'TYPE 1 & 2',
        trigger: { en: 'Only Final OR Starting Direction asked (no distance needed)', hi: 'केवल अंतिम या प्रारंभिक दिशा पूछी हो (दूरी नहीं)' },
        action: { en: 'Cancel `R` & `L` pairs (`Net mod 4`). For Starting Dir, INVERT remaining turn (`R ↔ L`) on Final Dir.', hi: '`R` व `L` जोड़े काटें (`Net mod 4`)। प्रारंभिक दिशा के लिए शेष मोड़ को **उल्टा (`R ↔ L`)** करें।' },
        formulaChip: { en: '1R+1L=0 | 3R=1L | 4R=Same', hi: '1R+1L=0 | 3R=1L | 4R=वही' },
        targetSectionId: 'mod-1-final-direction',
        targetPyqTypeId: 'type-1-final-direction',
        tone: 'saffron',
      },
      {
        id: 'f2',
        step: 'TYPE 3',
        trigger: { en: 'Explicit angles given (`45°`, `90°`, `135°`, `180°` CW / ACW)', hi: 'प्रश्न में कोण दिए हों (`45°`, `90°`, `135°` CW / ACW)' },
        action: { en: 'Sum all `CW` and all `ACW`; rotate Initial Dir by `|ΣCW − ΣACW|` toward larger sum.', hi: 'सभी `CW` व `ACW` जोड़ें; बड़े योग की दिशा में `|ΣCW − ΣACW|` घुमाएँ।' },
        formulaChip: { en: '45° = 1 sector step (8-compass)', hi: '45° = 1 कम्पास स्टेप' },
        targetSectionId: 'mod-3-angle-rotation',
        targetPyqTypeId: 'type-3-angle-rotation',
        tone: 'sky',
      },
      {
        id: 'f3',
        step: 'TYPE 4',
        trigger: { en: 'Shortest / Air distance OR "from X" relative direction asked', hi: 'न्यूनतम / हवाई दूरी या "X से / के सापेक्ष" दिशा पूछी हो' },
        action: { en: 'Net `N−S` and `E−W` components → apply Pythagoras Triplet; place `+` at reference `X`.', hi: '`N−S` व `E−W` घटाकर समकोण त्रिक लगाएँ; `"X से"` पर कम्पास केंद्र रखें।' },
        formulaChip: { en: 'h = √(p² + b²) | 3-4-5, 8-15-17', hi: 'h = √(p² + b²) | त्रिक' },
        targetSectionId: 'mod-4-pythagoras-relative',
        targetPyqTypeId: 'type-4-pythagoras-relative',
        tone: 'emerald',
      },
      {
        id: 'f4',
        step: 'TYPE 5 & 6',
        trigger: { en: 'Aliasing ("SE becomes N"), Clock hands OR Yoga Headstand', hi: 'दिशा परिवर्तन, घड़ी सुई या योगा शीर्षासन (सिर नीचे)' },
        action: { en: 'Aliasing/Clock: match `Real → Given` rotation. Yoga: flip Face `180°` then normal `L/R`.', hi: 'घड़ी/परिवर्तन: वास्तविक से नया कोण देखें। शीर्षासन: मुख विपरीत (`180°`) कर सामान्य `L/R` लें।' },
        formulaChip: { en: 'Headstand: Opposite Face + L/R', hi: 'शीर्षासन: विपरीत मुख + L/R' },
        targetSectionId: 'mod-5-aliasing-clock',
        targetPyqTypeId: 'type-5-aliasing-clock',
        tone: 'violet',
      },
      {
        id: 'f5',
        step: 'TYPE 7',
        trigger: { en: 'Morning / Evening Shadow (Left/Right OR Front/Back)', hi: 'सुबह / शाम की परछाई (बाएँ/दाएँ या आगे/पीछे)' },
        action: { en: '`Ref Person → Sun (E/W) → Hand (L/R) = Ref Face`; Front/Back uses Sun-opposite directly.', hi: '`संदर्भ व्यक्ति → सूर्य (E/W) → हाथ = मुख`; आगे/पीछे में सूर्य के ठीक विपरीत दिशा लें।' },
        formulaChip: { en: 'Morning=E (Shadow W) | Eve=W', hi: 'सुबह=E (छाया W) | शाम=W' },
        targetSectionId: 'mod-7-shadow-based',
        targetPyqTypeId: 'type-7-shadow-based',
        tone: 'saffron',
      },
      {
        id: 'f6',
        step: 'TYPE 8 & 9',
        trigger: { en: 'Train & Smoke OR Coded symbols (`P @ Q`, `P # Q`, `P % Q`)', hi: 'रेलगाड़ी-धुआँ या कोडेड प्रतीक (`@`, `#`, `%`)' },
        action: { en: 'Train: check Moving vs Stopped & Head-wind. Coded: check Forward vs Reverse letter order!', hi: 'ट्रेन: चलती vs रुकी व हेड-विंड जाँचें। कोडेड: `Forward` बनाम `Reverse` क्रम पहले परखें!' },
        formulaChip: { en: 'Smoke = Opp(Train) + Wind', hi: 'धुआँ = ट्रेन विपरीत + हवा' },
        targetSectionId: 'mod-8-train-smoke',
        targetPyqTypeId: 'type-8-train-smoke',
        tone: 'emerald',
      },
    ],
  },

  decisionMatrix: {
    title: { en: '5-Second Exam Decision Matrix', hi: '5-सेकंड एग्ज़ाम डिसीजन मैट्रिक्स' },
    rows: [
      {
        trigger: { en: 'Question lists turns (`R/L`) with distances, but ONLY final direction is asked', hi: 'दूरी के साथ कई `R/L` मोड़ दिए हों, पर अंत में केवल दिशा पूछी हो' },
        firstCheck: { en: 'Skip drawing! Cancel `R` & `L` pairs and apply `Net mod 4` to initial direction', hi: 'चित्र न बनाएँ! `R` से `L` काटें और शेष `mod 4` प्रारंभिक दिशा पर लगाएँ' },
        avoid: { en: 'Wasting 40 seconds sketching every `100m`/`50m` line segment', hi: 'हर `100m`/`50m` की लाइन खींचकर समय बर्बाद करना' },
      },
      {
        trigger: { en: 'Initial direction is missing (`?`) and final moving direction is given', hi: 'प्रारंभिक दिशा गायब हो (`?`) और अंतिम दिशा दी गई हो' },
        firstCheck: { en: 'Cancel `R/L`, then INVERT the remaining turn (`R ↔ L`, `3R → 1R`) on Final Dir', hi: '`R/L` काटकर बचे मोड़ को उलटें (`R ↔ L`) और अंतिम दिशा पर लगाएँ' },
        avoid: { en: 'Applying the un-inverted net turn directly to the final direction', hi: 'बिना उल्टा किए सीधा मोड़ अंतिम दिशा पर लगा देना' },
      },
      {
        trigger: { en: '45° diagonal turn followed by 90° turn (or multi-point `15m`/`17m` path)', hi: '45° मोड़ के बाद 90° मोड़ आए या 15m/17m तिरछी चाल हो' },
        firstCheck: { en: 'Check nested right triangle (`45°+45°=90°`) and triplets (`2,2,√8` / `8,15,17`)', hi: 'भीतर बन रहे समकोण (`45°+45°=90°`) व त्रिक (`8,15,17`, `2,2,√8`) खोजें' },
        avoid: { en: 'Assuming all paths stay strictly horizontal/vertical', hi: 'तिरछे मोड़ को भी सीधा 90° मान लेना' },
      },
      {
        trigger: { en: 'Shadow falls to Left/Right of Person X, and Person Y’s face is asked', hi: 'परछाई X के बाएँ/दाएँ बने और आमने-सामने खड़े Y का मुख पूछा हो' },
        firstCheck: { en: 'Find `X`’s face via `Sun → Hand`, then take OPPOSITE for `Y`', hi: 'पहले `Sun → Hand` से `X` का मुख निकालें, फिर `Y` के लिए विपरीत करें' },
        avoid: { en: 'Marking `X`’s face direction as `Y`’s answer without flipping', hi: 'बिना पलटे `X` का मुख ही `Y` का उत्तर टिक कर देना' },
      },
      {
        trigger: { en: 'Coded statement like `M % N # T ; T @ R`', hi: 'कोडेड चेन जैसे `M % N # T ; T @ R`' },
        firstCheck: { en: 'Label each symbol `[Fwd]` (`1st rel 2nd`) or `[Rev]` (`2nd rel 1st`) BEFORE plotting', hi: 'चित्र बनाने से पहले हर प्रतीक पर `[Fwd]` या `[Rev]` लिख लें' },
        avoid: { en: 'Reading reverse symbols (`Q is North of P`) as forward (`P is North of Q`)', hi: 'रिवर्स परिभाषा (`Q, P के उत्तर में`) को फॉरवर्ड पढ़ लेना' },
      },
    ],
  },

  trapAlerts: [
    {
      title: { en: 'Default Turn Angle Trap (`90°` Rule)', hi: 'बिना कोण वाले मोड़ का नियम (`90°` डिफ़ॉल्ट)' },
      detail: { en: 'Whenever no specific turn angle is stated in a question (e.g., `"turns right"`), ALWAYS turn ==`90°`== by default — never `45°`!', hi: 'यदि प्रश्न में कोई विशेष कोण (Particular Angle) न दिया हो, तो By Default हमेशा ==`90°`== मुड़ना है!' },
    },
    {
      title: { en: '"From X" Origin Trap (`X से / X के सापेक्ष`)', hi: 'संदर्भ बिंदु `"X से"` चुनने का जाल' },
      detail: { en: 'In `"Which direction is P from U?"`, place your compass (`+`) at ==`U`== (after `"from"` / `"से"`), NOT at `P`! Reversing the reference flips the answer `180°`.', hi: '`"U के सापेक्ष P किस दिशा में है?"` में कम्पास (`+`) हमेशा ==`U`== पर रखें! `P` पर रखने से उत्तर ठीक उल्टा हो जाता है।' },
    },
    {
      title: { en: 'Shadow Face-to-Face & Front/Back Trap', hi: 'परछाई: आमने-सामने व आगे/पीछे का जाल' },
      detail: { en: 'In Morning/Evening L/R shadow, `Sun → Hand` gives the face of the **person whose Left/Right is mentioned**. If asked for the **other** friend facing them, flip `180°`! For **Front/Back** shadow, just place shadow opposite the Sun (`Morning=W`, `Evening=E`).', hi: '`Sun → Hand` सूत्र हमेशा **उस व्यक्ति** का मुख देता है जिसके बाएँ/दाएँ परछाई बनी है। दूसरे दोस्त का मुख पूछने पर `180°` पलटें! आगे/पीछे वाले केस में परछाई सदैव सूर्य के विपरीत होती है।' },
    },
    {
      title: { en: 'Train Head-Wind (`S/N`), Stopped & Electric Trap', hi: 'ट्रेन धुआँ: हेड-विंड (`S/N`), रुकी व इलेक्ट्रिक ट्रेन' },
      detail: { en: '1) **Head-wind** (Train `N` & Wind `N`) → `South or North` (`S/N`), depends on **which speed is greater**! 2) **Stopped train** → Ignore train face; smoke follows Wind. 3) **Electric train** → Produces **NO smoke**!', hi: '1) ट्रेन व हवा एक ही दिशा (`N + N`) में हों तो धुआँ **`S या N`** होगा — यह **अधिक गति** पर निर्भर करता है! 2) **रुकी ट्रेन** में चेहरा किसी भी तरफ हो, धुआँ **हवा की दिशा** में जाएगा। 3) **इलेक्ट्रिक ट्रेन** धुआँ नहीं छोड़ती!' },
    },
    {
      title: { en: 'Coded Direction Forward vs Reverse Trap', hi: 'कोडेड दिशा में Forward बनाम Reverse क्रम' },
      detail: { en: '`P @ Q` (`P` is East of `Q`) is **Forward**, whereas `P # Q` (`Q` is North of `P`) is **Reverse**! Mixing forward/reverse in one expression is the #1 error in Railway coded questions.', hi: '`P @ Q` (`P, Q के पूर्व में`) Forward है, पर `P # Q` (`Q, P के उत्तर में`) Reverse! दोनों को एक मानने से पूरा नक्शा गलत हो जाता है।' },
    },
  ],

  sections: [
    {
      id: 'mod-1-final-direction',
      number: '8.1',
      shortLabel: '8.1 Compass & Type 1',
      pyqTypeId: 'type-1-final-direction',
      title: {
        en: 'Module 1: 8-Direction Compass Foundations & Type 1 (Final Direction)',
        hi: 'मॉड्यूल 1: 8-दिशा कम्पास आधार व टाइप-1 (अंतिम दिशा ज्ञात करना)',
      },
      summaryTag: {
        en: 'Master 8-direction geometry, CW/ACW 90° default turns, L/R cancellation & Modulo-4 shortcut.',
        hi: '8-दिशा कम्पास, CW/ACW 90° डिफ़ॉल्ट नियम, L/R कटिंग व Modulo-4 ट्रिक।',
      },
      boardCards: [
        {
          id: 'c8-1-compass',
          title: { en: '1. Eight-Direction Compass Geometry & Default 90° Rule', hi: '1. आठ-दिशा कम्पास संरचना व डिफ़ॉल्ट 90° नियम' },
          formula: 'Adjacent Cardinal (N–E, E–S, S–W, W–N) = 90°  |  Cardinal ↔ Diagonal (N–NE) = 45°  |  Default Turn = 90°',
          points: [
            { en: '**4 Cardinal Axes**: Top = **North (उत्तर)**, Bottom = **South (दक्षिण)**, Right = **East (पूर्व)**, Left = **West (पश्चिम)**.', hi: '**4 मुख्य दिशाएँ**: ऊपर = **उत्तर (N)**, नीचे = **दक्षिण (S)**, दाएँ = **पूर्व (E)**, बाएँ = **पश्चिम (W)**।' },
            { en: '**4 Ordinal Diagonals** (placed halfway at `45°`): Top-Right = **NE (उत्तर-पूर्व)**, Bottom-Right = **SE (दक्षिण-पूर्व)**, Bottom-Left = **SW (दक्षिण-पश्चिम)**, Top-Left = **NW (उत्तर-पश्चिम)**.', hi: '**4 उप-दिशाएँ** (`45°` पर): **NE (उत्तर-पूर्व)**, **SE (दक्षिण-पूर्व)**, **SW (दक्षिण-पश्चिम)**, **NW (उत्तर-पश्चिम)**।' },
            { en: '**Turn Mechanics**: **Right (`R` / दायाँ)** = `90° CW` (दक्षिणावर्त: `N → E → S → W → N`). **Left (`L` / बायाँ)** = `90° ACW` (वामावर्त: `N → W → S → E → N`).', hi: '**मोड़ नियम**: **दायाँ (`R`)** = `90° CW` (`N → E → S → W`) तथा **बायाँ (`L`)** = `90° ACW` (`N → W → S → E`)।' },
            { en: '**Single-Turn Check**: `N → R = E`, `E → R = S`, `S → L = E`, `W → L = S`; Diagonals: `NE → R = SE`, `SE → R = SW`, `NW → L = SW`, `SW → L = SE`.', hi: '**एकल मोड़ संदर्भ**: `N → R = E`, `S → L = E`, `NE → R = SE`, `SE → R = SW`, `NW → L = SW`, `SW → L = SE`।' },
          ],
          trap: {
            en: 'Default Angle Exception: *अगर प्रश्न में कोई विशेष कोण (Particular Angle) नहीं दिया हो, तो By Default हमेशा ==90°== मुड़ना है।*',
            hi: 'महत्वपूर्ण अपवाद: *अगर प्रश्न में कोई विशेष कोण नहीं दिया गया हो, तो By Default ==90°== ही मुड़ना है (कभी 45° न मानें)।*',
          },
        },
        {
          id: 'c8-1-type1',
          title: { en: '2. Type-1: NESW Cancel `L/R` & Modulo-4 Rule (Current Moving/Facing Dir)', hi: '2. टाइप-1: अंतिम चलने/मुख की दिशा (`L/R` कटिंग व Modulo-4 नियम)' },
          formula: '1R + 1L = 0°  |  2R or 2L = Opposite (180°)  |  4R or 4L = Same (360°)  |  3L = 1R  |  3R = 1L',
          points: [
            { en: 'Write the **Initial Direction** at the top and list all `R` and `L` turns vertically (**ignore walking distances** when only final direction is asked).', hi: '**प्रारंभिक दिशा** लिखें और सभी `R` व `L` मोड़ सूचीबद्ध करें (जब केवल दिशा पूछी हो तो **दूरी छोड़ दें**)।' },
            { en: 'Cancel each `R` with one `L` (`1R + 1L = 0°`) using diagonal strikethroughs.', hi: 'प्रत्येक `R` को एक `L` से काटें (`1R + 1L = 0°`)।' },
            { en: 'Apply the **Reduction Table** to leftover turns: `2L/2R = Opposite`, `4L/4R = Same`, `3L = 1R`, `3R = 1L`.', hi: 'बचे मोड़ों पर **कटौती नियम** लगाएँ: `2L/2R = विपरीत`, `4L/4R = वही`, `3L = 1R`, `3R = 1L`।' },
            { en: '**Large Turn Counts (Modulo-4)**: Divide net leftover turns by `4`; only the **remainder (`0, 1, 2, 3`)** rotates the compass (`remainder = 0 → Same`).', hi: '**बड़ी संख्या (Modulo-4)**: कुल बचे मोड़ को `4` से भाग दें; केवल **शेषफल (`0, 1, 2, 3`)** घुमाएँ (`शेष 0 → वही दिशा`)।' },
          ],
          example: {
            title: { en: 'NE + 225 Right Turns + 200 Left Turns → Final Direction?', hi: 'NE से शुरू + 225 दाएँ और 200 बाएँ मोड़ → अंतिम दिशा?' },
            basic: {
              en: 'Cancel 200 `R–L` pairs → 25 Right turns remain.\nEvery 4 Right turns = 360° back to `NE`; 6 full circles (24 turns) + 1 final `90° CW` turn from `NE` = **South-East (`SE`)**.',
              hi: '200 `R–L` जोड़े कट गए → 25 दाएँ मोड़ बचे।\nहर 4 दाएँ मोड़ पर वापस `NE` आता है; 6 पूर्ण चक्कर (24 मोड़) के बाद बचा 1 `90° CW` मोड़ `NE` से **दक्षिण-पूर्व (`SE`)** देता है।',
            },
            smart: {
              en: 'Net = `225R − 200L = 25R`.\nDivide by 4: `25 mod 4 = 1R`.\n`NE` + `1R (90° CW)` = **SE** (3-second solve!).',
              hi: 'कुल शेष = `225R − 200L = 25R`।\n4 से भाग दें: `25 ÷ 4 → शेषफल 1R`।\n`NE` + `1R (90° CW)` = **SE**!',
            },
          },
        },
      ],
    },

    {
      id: 'mod-2-initial-direction',
      number: '8.2',
      shortLabel: '8.2 Initial Dir',
      pyqTypeId: 'type-2-initial-direction',
      title: {
        en: 'Module 2: Type 2 — Finding Starting / Initial Direction (Reverse Rule)',
        hi: 'मॉड्यूल 2: टाइप-2 — प्रारंभिक दिशा ज्ञात करना (उल्टा नियम)',
      },
      summaryTag: {
        en: 'Given all L/R turns and Final Direction, find Initial Direction via Cancel & Invert or Assumption.',
        hi: 'सभी मोड़ व अंतिम दिशा देकर प्रारंभिक दिशा पूछने पर Cancel & Invert या कल्पना विधि।',
      },
      boardCards: [
        {
          id: 'c8-2-reverse',
          title: { en: '1. Shortcut (Cancel & Invert) vs Basic (Assumption + Alignment)', hi: '1. शॉर्टकट (Cancel & Invert) बनाम बेसिक (कल्पना + घुमाव)' },
          formula: 'Step 1: Cancel R/L  →  Step 2: INVERT net turn (R ↔ L, 3R → 3L = 1R)  →  Step 3: Apply to Final Dir',
          points: [
            { en: '**Basic (Assumption + Alignment)**: *अगर प्रारंभिक दिशा ज्ञात न हो, तो अपनी तरफ से किसी भी दिशा (जैसे North) में चला दीजिए।* Compare the resulting final arrow with the actual final direction and rotate your assumed start by that same angle.', hi: '**बेसिक विधि (कल्पना)**: *यदि शुरुआती दिशा पता न हो, तो अपनी तरफ से किसी भी दिशा (जैसे उत्तर) में चलाएँ।* फिर प्राप्त अंतिम दिशा को प्रश्न की असली अंतिम दिशा से मिलाकर उतना ही घुमा दें।' },
            { en: '**Shortcut (Cancel & Invert)**: List all turns (`? → R, R, L → Final`) and cancel `R/L` pairs just like Type 1.', hi: '**शॉर्टकट विधि**: सभी मोड़ लिखें और `R/L` जोड़े काटें।' },
            { en: '**Invert Rule**: Reverse the remaining net turns (`1R → 1L`; `1L → 1R`; `3R → 3L = 1R`; `3L → 3R = 1L`; `2R/2L` stays **Opposite**).', hi: '**उल्टा नियम**: बचे हुए मोड़ को पलटें (`1R → 1L`, `1L → 1R`, `3R → 3L = 1R`, `2R/2L` हमेशा **विपरीत** रहता है)।' },
            { en: 'Apply the **inverted turn** directly to the **Final Direction** to recover the **Starting Direction**.', hi: 'पलटे हुए मोड़ को **अंतिम दिशा** पर लगाकर सीधे **प्रारंभिक दिशा** प्राप्त करें।' },
          ],
          example: {
            title: { en: 'Turns: R, R, L → Finally Moving North. Find Starting Direction?', hi: 'मोड़: R, R, L → अंत में उत्तर की ओर। प्रारंभिक दिशा बताएँ?' },
            basic: {
              en: 'Assume Start = `North` → `R(East) → R(South) → L(East)`.\nResulting East is `90° CW` ahead of actual Final (`North`), so rotate assumed `North` by `90° ACW` = **West**.',
              hi: 'माना शुरुआत = `उत्तर` → `R(पूर्व) → R(दक्षिण) → L(पूर्व)`।\nप्राप्त दिशा `पूर्व` असली `उत्तर` से `90° CW` आगे है, अतः मानी गई दिशा `उत्तर` को `90° ACW` घुमाने पर = **पश्चिम (West)**।',
            },
            smart: {
              en: 'Turns = `R, R, L` → cancel `R` & `L` → Net = `1R`.\nInvert `1R → 1L`.\nApply to Final: `North` + `1L` = **West**!',
              hi: 'मोड़ = `R, R, L` → कटने पर शेष = `1R`।\nउल्टा करें: `1R → 1L`।\nअंतिम दिशा `उत्तर` + `1L` = **पश्चिम (West)**!',
            },
          },
        },
      ],
    },

    {
      id: 'mod-3-angle-rotation',
      number: '8.3',
      shortLabel: '8.3 Angles',
      pyqTypeId: 'type-3-angle-rotation',
      title: {
        en: 'Module 3: Type 3 — Angle-Based Rotation (CW / ACW Net Angle)',
        hi: 'मॉड्यूल 3: टाइप-3 — कोण पर आधारित घूर्णन (CW बनाम ACW)',
      },
      summaryTag: {
        en: 'Sum Clockwise vs Anti-Clockwise degrees separately, take difference, rotate by 45° sector steps.',
        hi: 'सभी CW व ACW कोण अलग-अलग जोड़ें, अंतर निकालें और 45° स्टेप्स से घुमाएँ।',
      },
      boardCards: [
        {
          id: 'c8-3-angle',
          title: { en: '1. Net Angle Formula & 45° Sector Compass Rule', hi: '1. कुल कोण सूत्र व 45° सेक्टर कम्पास नियम' },
          formula: 'Net Angle = |Σθ_CW − Σθ_ACW|  (in direction of LARGER sum; every 45° = 1 step on 8-ray compass)',
          points: [
            { en: 'Step 1: Add all **Clockwise (`CW` / दक्षिणावर्त)** turns (`Σθ_CW`).', hi: 'चरण 1: सभी **दक्षिणावर्त (`CW`)** कोणों को जोड़ें (`Σθ_CW`)।' },
            { en: 'Step 2: Add all **Anti-Clockwise (`ACW` / वामावर्त)** turns (`Σθ_ACW`).', hi: 'चरण 2: सभी **वामावर्त (`ACW`)** कोणों को जोड़ें (`Σθ_ACW`)।' },
            { en: 'Step 3: Take `|Σθ_CW − Σθ_ACW|` (or cancel matching `CW`/`ACW` pairs like `45° CW` with `45° ACW` directly!).', hi: 'चरण 3: अंतर `|Σθ_CW − Σθ_ACW|` निकालें (या बराबर `CW`/`ACW` जोड़े जैसे `45° CW` से `45° ACW` सीधे काटें)।' },
            { en: 'Step 4: Rotate the **Initial Direction** in the direction of the **larger sum** (`45°` = 1 ray, `90°` = 2 rays, `135°` = 3 rays, `180°` = Opposite).', hi: 'चरण 4: **बड़े योग** की दिशा में प्रारंभिक दिशा को घुमाएँ (`45°` = 1 स्टेप, `90°` = 2 स्टेप, `180°` = ठीक विपरीत)।' },
          ],
          example: {
            title: { en: 'Facing NW: 135° CW, 135° CW, 45° ACW, 45° ACW → Facing Now?', hi: 'मुख NW: 135° CW, 135° CW, 45° ACW, 45° ACW → अब मुख?' },
            basic: {
              en: '`NW` → `+135° CW` = `East` → `+135° CW` = `SW` → `−45° ACW` = `South` → `−45° ACW` = **South-East (`SE`)**.',
              hi: '`NW` → `135° CW` = `E` → `135° CW` = `SW` → `45° ACW` = `S` → `45° ACW` = **दक्षिण-पूर्व (`SE`)**।',
            },
            smart: {
              en: '`ΣCW = 135° + 135° = 270°` | `ΣACW = 45° + 45° = 90°`.\nNet = `270° − 90° = 180° CW` (Opposite!).\nOpposite of `NW` = **SE**.',
              hi: '`ΣCW = 270°` | `ΣACW = 90°`।\nशुद्ध कोण = `270° − 90° = 180° CW` (विपरीत!)।\n`NW` का विपरीत = **SE**!',
            },
          },
        },
      ],
    },

    {
      id: 'mod-4-pythagoras-relative',
      number: '8.4',
      shortLabel: '8.4 Pythagoras',
      pyqTypeId: 'type-4-pythagoras-relative',
      title: {
        en: 'Module 4: Type 4 — Shortest Distance (Pythagoras Triplets) & Relative Direction',
        hi: 'मॉड्यूल 4: टाइप-4 — न्यूनतम दूरी (पाइथागोरस त्रिक) व सापेक्ष दिशा',
      },
      summaryTag: {
        en: 'Compute air/shortest distance via triplets, handle 45° nested triangles, and anchor "from X".',
        hi: 'हवाई/न्यूनतम दूरी, त्रिक सूची, 45° नेस्टेड समकोण त्रिभुज और "X से" सापेक्ष दिशा नियम।',
      },
      boardCards: [
        {
          id: 'c8-4-pyth',
          title: { en: '1. Pythagoras Formula, Chapter Triplets & Nested 45° Triangle', hi: '1. पाइथागोरस सूत्र, त्रिक सूची व 45° नेस्टेड समकोण त्रिभुज' },
          formula: 'h = √(p² + b²) = √((N − S)² + (E − W)²)',
          points: [
            { en: '**Shortest / Air Distance (न्यूनतम / हवाई दूरी)**: Always close a right-angled triangle between Start and End (`Total Distance` = sum of all segments; `Shortest Distance` = hypotenuse `h`).', hi: '**न्यूनतम / हवाई दूरी**: हमेशा प्रारंभ और अंतिम बिंदु के बीच समकोण त्रिभुज का कर्ण `h` निकालें (कुल दूरी में सभी कदम जुड़ते हैं)।' },
            { en: '**Must-Know Chapter Triplets**: `(3, 4, 5)`, `(6, 8, 10)`, `(5, 12, 13)`, `(8, 15, 17)`, `(7, 24, 25)`, `(5, 5, 5√2)` (`45°/135°` turns), and nested **`(2, 2, √8)` paired with `(1, √8, 3)`**!', hi: '**याद रखने योग्य त्रिक**: `(3, 4, 5)`, `(6, 8, 10)`, `(5, 12, 13)`, `(8, 15, 17)`, `(7, 24, 25)`, `(5, 5, 5√2)`, तथा नेस्टेड **`(2, 2, √8)` + `(1, √8, 3)`**!' },
            { en: '**Relative Direction Rule (`"from X"` / `"X के सापेक्ष"`)**: Always place the compass center (`+`) at the **reference point named after `"from"` (`से`)** and read the arrow to the target.', hi: '**सापेक्ष दिशा (`"X के सापेक्ष / X से"`)**: हमेशा `"से"` वाले बिंदु (`X`) पर कम्पास (`+`) रखकर लक्ष्य की दिशा पढ़ें।' },
            { en: '**Nested 45° Diagonal Geometry Trap**: When a `45°` turn walk (`BC = 2`) is followed by a `90°` turn walk (`CD = 2`), `∠CBD = 45°`, so `45° + 45° = 90°` aligns the internal hypotenuse `BD = √8` strictly along East/South!', hi: '**45° नेस्टेड त्रिभुज अपवाद**: `45°` पर `2 km` चलकर पुनः `90°` मुड़कर `2 km` चलने पर `∠CBD = 45°` बनता है; अतः `45° + 45° = 90°` से कर्ण `BD = √8` ठीक पूर्व/दक्षिण दिशा में आ जाता है!' },
          ],
          example: {
            title: { en: '1 km North → 45° Right 2 km → Right (90°) 2 km. Distance & Dir from Start?', hi: '1 km उत्तर → 45° दाएँ 2 km → दाएँ 2 km। प्रारंभ से दूरी व दिशा?' },
            basic: {
              en: 'Let `A → B = 1 km` North. Turn `45° CW` (`NE`) and walk `BC = 2 km`. At `C`, default turn is `90° right` (`SE`) for `CD = 2 km`.\nIn right `△BCD`: `BD = √(2² + 2²) = √8 km` and `∠CBD = 45°`.\nAdding the initial `45°` turn from North makes `∠ABD = 180° − (45° + 45°) = 90°` (so `BD` points due East!).\nIn right `△ABD`: `AD = √(1² + (√8)²) = √9` = **3 km NE**.',
              hi: 'माना `A → B = 1 km` उत्तर। फिर `45°` दाएँ (`NE`) `BC = 2 km` और पुनः डिफ़ॉल्ट `90°` दाएँ (`SE`) `CD = 2 km`।\n`△BCD` में: `BD = √(2² + 2²) = √8 km` तथा `∠CBD = 45°`।\nअतः `BD` ठीक पूर्व दिशा में होगा (`∠ABD = 90°`)।\n`△ABD` में: `AD = √(1² + (√8)²) = √9` = **3 km उत्तर-पूर्व (`NE`)**।',
            },
            smart: {
              en: 'Spot nested triplet: `(2, 2, √8)` due East + `(1, √8, 3)` right triangle ⇒ **3 km NE**!',
              hi: 'सीधे त्रिक पहचानें: `(2, 2, √8)` (पूर्व) + `(1, √8, 3)` ⇒ **3 km NE**!',
            },
          },
        },
      ],
    },

    {
      id: 'mod-5-aliasing-clock',
      number: '8.5',
      shortLabel: '8.5 Alias & Clock',
      pyqTypeId: 'type-5-aliasing-clock',
      title: {
        en: 'Module 5: Type 5 — Direction Aliasing & Clock Hand Rotation',
        hi: 'मॉड्यूल 5: टाइप-5 — दिशा परिवर्तन (Aliasing) व घड़ी सुई नियम',
      },
      summaryTag: {
        en: 'Compute exact CW/ACW shift from Real → New Direction and apply to target or wall-clock hand.',
        hi: 'वास्तविक से बदली दिशा का कोण निकालकर लक्ष्य दिशा या घड़ी की सुई पर लगाएँ।',
      },
      boardCards: [
        {
          id: 'c8-5-alias',
          title: { en: '1. Direction Aliasing & Standard Wall-Clock Mapping', hi: '1. दिशा परिवर्तन और मानक घड़ी मानचित्र' },
          formula: 'Step 1: Real Reference → Given/New Dir (θ CW/ACW)  |  Step 2: Real Target + same θ = Answer',
          points: [
            { en: '**Direction Aliasing**: Find the exact angular shift (`CW` or `ACW`) from **Actual Direction → New/Given Direction**, then apply the **exact same angular shift** to the asked Actual Direction.', hi: '**दिशा परिवर्तन**: **वास्तविक दिशा → नई दिशा** के बीच सटीक कोण (`CW`/`ACW`) निकालें और पूछे गए वास्तविक शब्द पर **वही घूर्णन** लगाएँ।' },
            { en: '**Wall-Clock Base Map**: `12:00 = North`, `3:00 = East`, `6:00 = South`, `9:00 = West`.', hi: '**घड़ी मानक आधार**: `12 = उत्तर`, `3 = पूर्व`, `6 = दक्षिण`, `9 = पश्चिम`।' },
            { en: '**Half-Hour Intermediate Hour-Hand Map**: `1:30 = NE`, `4:30 = SE`, `7:30 = SW`, `10:30 = NW` (while minute hand at `:30` is always at `6 = South`).', hi: '**आधे घंटे वाली सुई स्थिति**: `1:30 = NE`, `4:30 = SE`, `7:30 = SW`, `10:30 = NW` (जबकि `:30` पर मिनट सुई सदैव `6 = दक्षिण` पर होती है)।' },
          ],
          example: {
            title: { en: 'At 4:30, Hour hand points SW → Minute hand points? (And 10:30→N gives 1:30→?)', hi: '4:30 पर घंटे की सुई SW में हो, तो मिनट की सुई? (तथा 10:30→N होने पर 1:30→?)' },
            basic: {
              en: 'Normally at `4:30`, Hour hand is between 4 & 5 (`SE`) and Minute hand is at 6 (`South`).\n`SE` moved to `SW` = `90° CW`. Applying `90° CW` to `South` gives **West**.',
              hi: '`4:30` पर सामान्यतः घंटे की सुई `SE` और मिनट सुई `South` पर होती है।\n`SE → SW` = `90° CW`। अतः `South + 90° CW` = **पश्चिम (West)**।',
            },
            smart: {
              en: '`Hr(SE) → 90° CW → SW` ⇒ `Min(South) → 90° CW` = **West**!\n(Variant: `10:30(NW) → 45° CW → N` ⇒ `1:30(NE) → 45° CW` = **East**.)',
              hi: '`Hr(SE) → 90° CW → SW` ⇒ `Min(South) → 90° CW` = **पश्चिम**!\n(अतिरिक्त: `10:30(NW) → 45° CW → N` ⇒ `1:30(NE) → 45° CW` = **पूर्व**।)',
            },
          },
        },
      ],
    },

    {
      id: 'mod-6-yoga-headstand',
      number: '8.6',
      shortLabel: '8.6 Yoga',
      pyqTypeId: 'type-6-yoga-headstand',
      title: {
        en: 'Module 6: Type 6 — Yoga Headstand / Upside-Down (शीर्षासन)',
        hi: 'मॉड्यूल 6: टाइप-6 — योगा शीर्षासन (सिर नीचे, पैर ऊपर)',
      },
      summaryTag: {
        en: 'Flip Face Direction 180° Opposite then apply normal L/R rule (or keep Face and swap Left ↔ Right).',
        hi: 'मुख को 180° विपरीत करके सामान्य L/R निकालें (या मुख वही रखकर बायाँ ↔ दायाँ पलटें)।',
      },
      boardCards: [
        {
          id: 'c8-6-yoga',
          title: { en: '1. Head-Down / Legs-Up 2-Second Inversion Rule', hi: '1. शीर्षासन (उल्टा खड़ा होना) 2-सेकंड नियम' },
          formula: 'Method A: Face → Opposite (180°), then Normal Left (90° ACW) / Right (90° CW)  |  Method B: Keep Face & Swap L ↔ R',
          points: [
            { en: '**Golden Rule**: *जब भी व्यक्ति का सिर नीचे और पैर ऊपर (शीर्षासन) हो, तो सिर्फ उसका **Face Direction Opposite (`180°`)** करके सामान्य खड़ी स्थिति वाला उत्तर निकालिए।*', hi: '**स्वर्णिम नियम**: *जब भी व्यक्ति का सिर नीचे और पैर ऊपर हो, तो केवल उसका **मुख विपरीत (`180°`)** करके सामान्य स्थिति वाला उत्तर निकालें।*' },
            { en: '**Step 1**: Take the **Opposite** (`180°`) of the given facing direction (`W → E`, `S → N`, `SE → NW`, `SW → NE`).', hi: '**चरण 1**: दिए गए मुख की **विपरीत (`180°`)** दिशा लें (`W → E`, `S → N`, `SE → NW`)।' },
            { en: '**Step 2**: From that opposite direction, apply normal standing hand rule: **Left Hand = `90° ACW`**, **Right Hand = `90° CW`**.', hi: '**चरण 2**: अब उस विपरीत दिशा से सामान्य नियम लगाएँ: **बायाँ हाथ = `90° ACW`**, **दायाँ हाथ = `90° CW`**।' },
            { en: '**Cross-Check**: Keeping the given face as-is and swapping `Left ↔ Right` ALWAYS gives the identical answer!', hi: '**क्रॉस-चेक**: दिया गया मुख वैसा ही रखकर `बायाँ ↔ दायाँ` आपस में बदल देने पर भी वही सटीक उत्तर मिलता है!' },
          ],
          example: {
            title: { en: 'Headstand facing SE → Which direction is Left hand? (And Face SW → Right hand?)', hi: 'शीर्षासन में मुख SE → बायाँ हाथ किस दिशा में? (और SW में मुख → दायाँ हाथ?)' },
            basic: {
              en: 'Standing normally facing `SE`, left hand points `NE`. Because the body is upside down (`180°` roll), left and right invert → Left hand points **South-West (`SW`)**.',
              hi: 'सामान्य खड़े होकर `SE` देखने पर बायाँ हाथ `NE` में होता; उल्टा होने पर हाथ विपरीत दिशा में चला जाता है = **दक्षिण-पश्चिम (`SW`)**।',
            },
            smart: {
              en: '`SE` → Opposite = `NW` → Normal Left (`90° ACW`) = **SW**!\n(Variant: `SW` → Opposite = `NE` → Normal Right (`90° CW`) = **SE**.)',
              hi: '`SE` → विपरीत = `NW` → सामान्य बायाँ (`90° ACW`) = **SW**!\n(अतिरिक्त: `SW` → विपरीत = `NE` → दायाँ = **SE**।)',
            },
          },
        },
      ],
    },

    {
      id: 'mod-7-shadow-based',
      number: '8.7',
      shortLabel: '8.7 Shadow',
      pyqTypeId: 'type-7-shadow-based',
      title: {
        en: 'Module 7: Type 7 — Sun Shadow (Morning / Evening — L/R & Front/Back)',
        hi: 'मॉड्यूल 7: टाइप-7 — परछाई आधारित (सुबह / शाम — L/R व आगे/पीछे)',
      },
      summaryTag: {
        en: 'Master the 3-step Sun → Hand formula, Front/Back exception, and Face-to-Face friend swap.',
        hi: '3-चरणीय सूर्य → हाथ सूत्र, आगे/पीछे अपवाद और आमने-सामने मित्र का मुख पलटना सीखें।',
      },
      boardCards: [
        {
          id: 'c8-7-shadow',
          title: { en: '1. Morning / Evening Shadow Matrix & Front/Back Exception', hi: '1. सुबह / शाम परछाई सूत्र व आगे-पीछे का नियम' },
          formula: 'Ref Person (whose L/R gets shadow)  →  Sun (Morning = E | Evening = W)  →  Hand (L = 90° ACW | R = 90° CW) = Ref Face',
          points: [
            { en: '**Two Shadow Orientations**: (1) **Left/Right Shadow** (people stand facing **North or South**); (2) **Front/Back Shadow** (people stand facing **East or West**).', hi: '**दो स्थितियाँ**: (1) **बाएँ/दाएँ परछाई** (व्यक्ति **उत्तर या दक्षिण** मुख किए खड़े होते हैं); (2) **आगे/पीछे परछाई** (व्यक्ति **पूर्व या पश्चिम** मुख किए खड़े होते हैं)।' },
            { en: '**Sun & Ground Shadow**: **Morning** = Sun in **East** (shadow falls **West**); **Evening** = Sun in **West** (shadow falls **East**).', hi: '**सूर्य व छाया**: **सुबह** = सूर्य **पूर्व** में (परछाई **पश्चिम** में); **शाम** = सूर्य **पश्चिम** में (परछाई **पूर्व** में)।' },
            { en: '**Front / Back Exception**: *परछाई हमेशा ठीक Sun के विपरीत दिशा में बनती है।* Morning (`Shadow = West`): behind person → Facing **East**; in front → Facing **West**. Evening (`Shadow = East`): behind → Facing **West**; in front → Facing **East**.', hi: '**आगे / पीछे अपवाद**: *परछाई सदैव सूर्य के ठीक विपरीत बनती है।* सुबह (परछाई `West`): पीछे हो तो मुख **पूर्व**, सामने हो तो मुख **पश्चिम**। शाम (परछाई `East`): पीछे हो तो मुख **पश्चिम**, सामने हो तो **पूर्व**।' },
          ],
          trap: {
            en: 'Face-to-Face Trap: `Sun → Hand` ALWAYS gives the face of the **Reference Person (X)** whose Left/Right is stated! If the question asks for the **other friend (Y)** talking face-to-face, take the **Opposite** of X!',
            hi: 'आमने-सामने जाल: `सूर्य → हाथ` हमेशा **उस व्यक्ति (X)** का मुख देता है जिसके L/R का ज़िक्र है! यदि दूसरे दोस्त (`Y`) का मुख पूछा जाए, तो **विपरीत** करें!',
          },
          example: {
            title: { en: 'Morning: Kavita’s shadow falls to Reeta’s Left (face-to-face) → Kavita faces?', hi: 'सुबह: कविता की परछाई रीता के ठीक बाएँ बनी (आमने-सामने) → कविता का मुख?' },
            basic: {
              en: 'Morning Sun is in `East`, so all shadows fall `West`.\nReeta sees shadow on her **Left** ⇒ Reeta’s Left is `West` ⇒ Reeta faces `North`.\nSince Kavita faces Reeta, Kavita faces **South**.',
              hi: 'सुबह सूर्य `पूर्व` में, अतः परछाई `पश्चिम` में होगी।\nरीता के **बाएँ** परछाई ⇒ रीता का बायाँ `पश्चिम` ⇒ रीता का मुख `उत्तर`।\nअतः कविता (आमने-सामने) का मुख = **दक्षिण (South)**।',
            },
            smart: {
              en: 'Shadow at **Reeta’s** Left:\n`Reeta → East (Morning) → Left (90° ACW) = North` (Reeta’s face).\nTherefore Kavita (opposite) = **South**!',
              hi: '**रीता** के बाएँ परछाई:\n`रीता → पूर्व (सुबह) → बायाँ (90° ACW) = उत्तर` (रीता का मुख)।\nअतः कविता = **दक्षिण (South)**!',
            },
          },
        },
      ],
    },

    {
      id: 'mod-8-train-smoke',
      number: '8.8',
      shortLabel: '8.8 Train Smoke',
      pyqTypeId: 'type-8-train-smoke',
      title: {
        en: 'Module 8: Type 8 — Train & Smoke (Running, Head-Wind, Stopped & Electric)',
        hi: 'मॉड्यूल 8: टाइप-8 — रेलगाड़ी और धुआँ (सभी 4 केस व अपवाद)',
      },
      summaryTag: {
        en: 'Combine opposite-train push + wind vector, plus Head-Wind S/N, Stationary Train & Electric Train rules.',
        hi: 'ट्रेन विपरीत + हवा वेक्टर, हेड-विंड (S/N गति निर्भर), रुकी ट्रेन व इलेक्ट्रिक ट्रेन नियम।',
      },
      boardCards: [
        {
          id: 'c8-8-smoke',
          title: { en: '1. Train & Smoke Vector Formula + All 4 Exam Exceptions', hi: '1. रेलगाड़ी-धुआँ सूत्र व सभी 4 परीक्षा अपवाद' },
          formula: 'Smoke Direction (Running Train) = Opposite to Train Motion + Air (Wind) Direction',
          points: [
            { en: '**Case 1 — Cross-Wind (Running Train)**: Smoke gets pushed opposite to train movement AND pushed by wind (e.g., Train `North` + Wind `East` = `South + East` = **South-East (`SE`)**).', hi: '**केस 1 — क्रॉस-विंड (चलती ट्रेन)**: धुआँ = ट्रेन के विपरीत + हवा दिशा (जैसे ट्रेन `उत्तर` + हवा `पूर्व` = `दक्षिण + पूर्व` = **दक्षिण-पूर्व `SE`**)।' },
            { en: '**Case 2 — Still Air (No Wind)**: `Smoke = Directly Opposite to Running Train`.', hi: '**केस 2 — शांत हवा (बिना हवा)**: `धुआँ = ट्रेन की चाल के ठीक विपरीत`।' },
            { en: '**Case 3 — Head-Wind (Air same as Train, opposite to Smoke)**: Train `North` + Wind `North` ⇒ `South + North` = **`S/N` (South or North)** — *Answer **या South या North** होगा, यह **Train vs Air की Speed** पर निर्भर करेगा कि किसकी गति अधिक है!*', hi: '**केस 3 — हेड-विंड (ट्रेन व हवा एक ही दिशा में)**: ट्रेन `उत्तर` + हवा `उत्तर` ⇒ `दक्षिण + उत्तर` = **`S या N`** — *उत्तर दोनों में से किसकी **Speed ज्यादा है** इस पर निर्भर करेगा!*' },
            { en: '**Case 4 — Stopped / Stationary Train**: *Train रुकी हुई है तो Train का Face कहीं भी हो कोई फर्क नहीं पड़ता — धुआँ हमेशा **Air (हवा)** की दिशा में जाएगा!*', hi: '**केस 4 — रुकी हुई ट्रेन**: *ट्रेन रुकी है तो ट्रेन का मुख कहीं भी हो कोई फर्क नहीं पड़ता — धुआँ सीधे **हवा (Air)** की दिशा में जाएगा!*' },
          ],
          trap: {
            en: 'Electric Train Trap: Remember in Railway CBT tricky questions — an **Electric Train** produces **NO smoke**! Only check direction vectors for steam/diesel engines.',
            hi: 'इलेक्ट्रिक ट्रेन ट्रैप: रेलवे CBT में यदि प्रश्न **इलेक्ट्रिक ट्रेन** का हो, तो वह **कोई धुआँ नहीं** छोड़ती — विकल्प में `"धुआँ नहीं निकलेगा"` देखें!',
          },
          example: {
            title: { en: 'Train stopped facing North; Wind blows East → Smoke Direction?', hi: 'एक रुकी ट्रेन का मुख उत्तर में है और हवा पूर्व की ओर चल रही है → धुआँ?' },
            basic: {
              en: 'Because the train is stationary, it exerts zero backward push on the exhaust; the smoke drifts purely with the blowing wind.',
              hi: 'ट्रेन रुकी होने के कारण चाल शून्य है; अतः इंजन का सारा धुआँ केवल हवा के बहाव की दिशा में जाएगा।',
            },
            smart: {
              en: '`Stopped Train` ⇒ Ignore Train Face (`North`); `Smoke = Wind` = **East**!',
              hi: '`रुकी ट्रेन` ⇒ मुख (`उत्तर`) छोड़ें; `धुआँ = हवा` = **पूर्व (East)**!',
            },
          },
        },
      ],
    },

    {
      id: 'mod-9-coded-direction',
      number: '8.9',
      shortLabel: '8.9 Coded Dir',
      pyqTypeId: 'type-9-coded-direction',
      title: {
        en: 'Module 9: Type 9 — Coded Direction (Forward vs Reverse Reading Trap)',
        hi: 'मॉड्यूल 9: टाइप-9 — कूटबद्ध दिशा (Forward बनाम Reverse क्रम)',
      },
      summaryTag: {
        en: 'Decode symbol chains safely by checking subject-object order first, then collapse Net N/S & E/W.',
        hi: 'प्रत्येक प्रतीक का क्रम (पहले से दूसरा या दूसरे से पहला) परखें, फिर समकोण त्रिक लगाएँ।',
      },
      boardCards: [
        {
          id: 'c8-9-coded',
          title: { en: '1. Forward vs Reverse Symbol Order & Coordinate Collapse', hi: '1. Forward बनाम Reverse प्रतीक क्रम व निर्देशांक विधि' },
          formula: 'Forward: P @ Q → P rel Q  |  Reverse: P # Q → Q rel P  (Always tag [Fwd]/[Rev] before plotting!)',
          points: [
            { en: '**Forward Symbol (`[Fwd]`)**: `P @ Q` means **`P`** is `6 km` East of **`Q`** (1st letter relative to 2nd).', hi: '**Forward प्रतीक (`[Fwd]`)**: `P @ Q` का अर्थ **`P`**, **`Q`** के `6 km` पूर्व में है (पहला अक्षर दूसरे के सापेक्ष)।' },
            { en: '**Reverse Symbol (`[Rev]`)**: `P # Q` means **`Q`** is `4 km` North of **`P`**; `P % Q` means **`Q`** is `12 km` South of **`P`** (2nd letter relative to 1st!).', hi: '**Reverse प्रतीक (`[Rev]`)**: `P # Q` का अर्थ **`Q`**, **`P`** के `4 km` उत्तर में है; `P % Q` का अर्थ **`Q`**, **`P`** के `12 km` दक्षिण में है!' },
            { en: '**Coordinate Shortcut**: Anchor the first variable at `(0, 0)`, plot `±x` (E/W) and `±y` (N/S) step-by-step, then compute net difference `(Target − Origin)` and apply triplets like `(6, 8, 10)`.', hi: '**निर्देशांक शॉर्टकट**: पहले अक्षर को `(0, 0)` मानकर हर चरण के `±x, ±y` जोड़ें, फिर `(लक्ष्य − मूल)` का अंतर निकालकर `(6, 8, 10)` जैसा त्रिक लगाएँ।' },
          ],
          example: {
            title: { en: 'M % N # T ; T @ R (Same codes: @=6E Fwd, #=4N Rev, %=12S Rev). R from M?', hi: 'M % N # T ; T @ R (@=6E Fwd, #=4N Rev, %=12S Rev)। R, M से किस दिशा व दूरी पर है?' },
            basic: {
              en: '`M % N`: `N` is `12 km S` of `M`.\n`N # T`: `T` is `4 km N` of `N` ⇒ `T` is `12 − 4 = 8 km S` of `M`.\n`T @ R` (`[Fwd]`!): `T` is `6 km E` of `R` ⇒ `R` is `6 km W` of `T`.\nRight `△MTR`: `MR = √(8² + 6²)` = **10 km SW**.',
              hi: '`M % N`: `N`, `M` से `12 km` दक्षिण में।\n`N # T`: `T`, `N` से `4 km` उत्तर ⇒ `T`, `M` से `8 km` दक्षिण में।\n`T @ R` (`[Fwd]`): `T`, `R` से `6 km` पूर्व ⇒ `R`, `T` से `6 km` पश्चिम में।\n`MR = √(8² + 6²)` = **10 km SW**।',
            },
            smart: {
              en: 'Vertical: `12S − 4N = 8S`; Horizontal: `T@R` puts `R` `6W` from `T`.\nBy `6–8–10` triplet from `M` → **10 km SW**!',
              hi: 'ऊर्ध्वाधर: `12S − 4N = 8S`; क्षैतिज: `T@R` से `R`, `6W` पर।\n`6–8–10` त्रिक से `M` के सापेक्ष → **10 km SW**!',
            },
          },
        },
      ],
    },
  ],

  typeWiseGroups: [
    {
      typeId: 'type-1-final-direction',
      typeNumber: 1,
      title: { en: 'Type 1: Finding Current Moving / Facing Direction (NESW Cancel & Mod-4)', hi: 'टाइप 1: अंतिम चलने / मुख की दिशा (`L/R` कटिंग व Modulo-4)' },
      conceptHint: { en: 'Ignore distances; cancel 1R with 1L; divide large net turns by 4 and apply remainder.', hi: 'दूरी छोड़ें; 1R से 1L काटें; बड़ी संख्या को 4 से भाग देकर शेषफल घुमाएँ।' },
      questionIds: ['q1', 'q2', 'q3'],
    },
    {
      typeId: 'type-2-initial-direction',
      typeNumber: 2,
      title: { en: 'Type 2: Finding Initial / Starting Direction (Cancel & Invert)', hi: 'टाइप 2: प्रारंभिक दिशा ज्ञात करना (उल्टा नियम)' },
      conceptHint: { en: 'Cancel R/L pairs, INVERT leftover turns (R ↔ L, 3R → 1R), then apply to Final Dir.', hi: 'R/L काटने के बाद शेष मोड़ को उल्टा (R ↔ L) करके अंतिम दिशा पर लगाएँ।' },
      questionIds: ['q4', 'q5', 'q6'],
    },
    {
      typeId: 'type-3-angle-rotation',
      typeNumber: 3,
      title: { en: 'Type 3: Angle-Based Rotation (Net CW vs ACW Degrees)', hi: 'टाइप 3: कोण पर आधारित घूर्णन (CW बनाम ACW)' },
      conceptHint: { en: 'Net Rotation = |ΣCW − ΣACW| toward larger sum (45° = 1 compass sector).', hi: 'शुद्ध घूर्णन = |ΣCW − ΣACW| बड़े योग की दिशा में (हर 45° = 1 सेक्टर)।' },
      questionIds: ['q7', 'q8', 'q9'],
    },
    {
      typeId: 'type-4-pythagoras-relative',
      typeNumber: 4,
      title: { en: 'Type 4: Shortest Distance (Pythagoras Triplets) & Relative Direction', hi: 'टाइप 4: न्यूनतम दूरी (पाइथागोरस त्रिक) व सापेक्ष दिशा' },
      conceptHint: { en: 'Use triplets (3-4-5, 8-15-17, 2-2-√8 & 1-√8-3) and put "+" at reference point after "from".', hi: 'त्रिक व नेस्टेड समकोण पहचानें और "से / के सापेक्ष" वाले बिंदु पर कम्पास केंद्र रखें।' },
      questionIds: ['q10', 'q11', 'q12'],
    },
    {
      typeId: 'type-5-aliasing-clock',
      typeNumber: 5,
      title: { en: 'Type 5: Direction Aliasing & Clock Hand Rotation', hi: 'टाइप 5: दिशा परिवर्तन (Aliasing) व घड़ी सुई' },
      conceptHint: { en: 'Find exact shift Real → Given (CW/ACW) and apply identical rotation to target/other hand.', hi: 'वास्तविक से नई दिशा का घूर्णन (CW/ACW) निकालकर लक्ष्य दिशा/सुई पर लगाएँ।' },
      questionIds: ['q13', 'q14', 'q15'],
    },
    {
      typeId: 'type-6-yoga-headstand',
      typeNumber: 6,
      title: { en: 'Type 6: Yoga Headstand / Upside-Down (शीर्षासन)', hi: 'टाइप 6: योगा शीर्षासन (सिर नीचे, पैर ऊपर)' },
      conceptHint: { en: 'Flip given Face to 180° Opposite, then apply normal Left (90° ACW) / Right (90° CW).', hi: 'दिए गए मुख को 180° विपरीत करके सामान्य बायाँ/दायाँ नियम लगाएँ।' },
      questionIds: ['q16', 'q17', 'q18'],
    },
    {
      typeId: 'type-7-shadow-based',
      typeNumber: 7,
      title: { en: 'Type 7: Sun Shadow (Morning / Evening — L/R & Front/Back)', hi: 'टाइप 7: परछाई आधारित (सुबह / शाम — L/R व आगे/पीछे)' },
      conceptHint: { en: 'Ref Person → Sun (E/W) → Hand (L/R) = Ref Face; flip 180° if opposite friend is asked.', hi: 'संदर्भ व्यक्ति → सूर्य (E/W) → हाथ = उसका मुख; दूसरे मित्र के लिए 180° पलटें।' },
      questionIds: ['q19', 'q20', 'q21'],
    },
    {
      typeId: 'type-8-train-smoke',
      typeNumber: 8,
      title: { en: 'Type 8: Train & Smoke (Cross-Wind, Head-Wind & Stationary)', hi: 'टाइप 8: रेलगाड़ी व धुआँ (क्रॉस-विंड, हेड-विंड व रुकी ट्रेन)' },
      conceptHint: { en: 'Running = Opposite(Train) + Wind | Same Dir = S/N (speed) | Stopped = Wind only.', hi: 'चलती ट्रेन = विपरीत + हवा | एक ही दिशा = S/N (गति निर्भर) | रुकी ट्रेन = हवा।' },
      questionIds: ['q22', 'q23', 'q24'],
    },
    {
      typeId: 'type-9-coded-direction',
      typeNumber: 9,
      title: { en: 'Type 9: Coded Direction (Forward vs Reverse Symbol Trap)', hi: 'टाइप 9: कूटबद्ध दिशा (Forward बनाम Reverse क्रम)' },
      conceptHint: { en: 'Tag every symbol Forward (1st rel 2nd) or Reverse (2nd rel 1st) before solving.', hi: 'हल करने से पहले प्रत्येक चिन्ह पर Forward या Reverse लिखकर अंतर जांचें।' },
      questionIds: ['q25', 'q26'],
    },
  ],

  pyqBank: [
    // TYPE 1 (3 Questions)
    {
      id: 'q1',
      examTag: 'PDF Concept • Type 1',
      level: 'level1_basic',
      question: {
        en: 'A person is going towards North. After walking 100 m he turns to his right and walks 50 m. Again he turns to his right and walks 100 m, and finally he turns to his left and walks 20 m. Now in which direction is he moving?',
        hi: 'एक व्यक्ति उत्तर की ओर जा रहा है। 100 मी. चलने के बाद वह अपने दाएँ मुड़ता है और 50 मी. चलता है। पुनः वह अपने दाएँ मुड़ता है और 100 मी. चलता है, और अंत में वह अपने बाएँ मुड़ता है और 20 मी. चलता है। अब वह किस दिशा में चल रहा है?',
      },
      options: {
        en: ['North', 'East', 'South', 'West'],
        hi: ['उत्तर', 'पूर्व', 'दक्षिण', 'पश्चिम'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 1: Final Moving Direction', hi: 'टाइप 1: अंतिम चलने की दिशा' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Step-by-Step Path Sketch', hi: 'विधि 1: क्रमिक पथ चित्रण' },
            steps: {
              en: 'Start → 100 m North → Right (50 m East) → Right (100 m South, horizontally aligned with start) → Left (20 m East).\nFinal arrow points towards **East**.',
              hi: 'प्रारंभ → 100 मी. उत्तर → दाएँ (50 मी. पूर्व) → दाएँ (100 मी. दक्षिण) → बाएँ (20 मी. पूर्व)।\nअंतिम तीर **पूर्व (East)** की ओर है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: NESW Cancel L/R Shortcut', hi: 'विधि 2: L/R कटिंग स्मार्ट ट्रिक' },
            steps: {
              en: 'Ignore distances! Initial = `North`. Turns = `R, R, L`.\nCancel one `R` with `L` → Remainder = `1R`.\n`North + 1R (90° CW)` = **East**.',
              hi: 'दूरी छोड़ें! प्रारंभ = `उत्तर`। मोड़ = `R, R, L`।\nएक `R` से `L` काटें → शेष = `1R`।\n`उत्तर + 1R (90° CW)` = **पूर्व (East)**।',
            },
          },
        ],
        takeaway: { en: 'When only final moving/facing direction is asked, walking distances are pure distraction.', hi: 'जब केवल अंतिम दिशा पूछी जाए, तो मीटर/किमी की दूरी का कोई उपयोग नहीं होता।' },
      },
    },
    {
      id: 'q2',
      examTag: 'PDF Concept • Type 1',
      level: 'level1_basic',
      question: {
        en: 'A person starts facing North and takes 300 Right turns followed by 200 Left turns. Which direction is he facing now?',
        hi: 'एक व्यक्ति उत्तर की ओर मुख करके चलना शुरू करता है और 300 बार दाएँ तथा 200 बार बाएँ मुड़ता है। अब उसका मुख किस दिशा में है?',
      },
      options: {
        en: ['North', 'East', 'South', 'West'],
        hi: ['उत्तर', 'पूर्व', 'दक्षिण', 'पश्चिम'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Type 1: Large Turn Count (Modulo-4)', hi: 'टाइप 1: बड़ी मोड़ संख्या (Modulo-4)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Full-Circle Cycle Logic', hi: 'विधि 1: पूर्ण वृत्त चक्र विधि' },
            steps: {
              en: 'Every 4 identical turns complete one full 360° rotation back to North.\n300 CW turns (`75 × 4`) return to North, and 200 ACW turns (`50 × 4`) also return to **North**.',
              hi: 'प्रत्येक 4 समान मोड़ 360° चक्कर पूरा कर वापस उत्तर पर लाते हैं।\n300 दाएँ मोड़ (`75 × 4`) और 200 बाएँ मोड़ (`50 × 4`) दोनों वापस **उत्तर (North)** पर लाते हैं।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Net Subtraction + Modulo-4', hi: 'विधि 2: शुद्ध घटाव + शेषफल 4 नियम' },
            steps: {
              en: 'Net turns = `300R − 200L = 100R`.\nDivide by 4: `100 ÷ 4 → Remainder = 0`.\nRemainder `0` = **Same Direction = North**.',
              hi: 'शुद्ध मोड़ = `300R − 200L = 100R`।\n4 से भाग दें: `100 ÷ 4 → शेषफल = 0`।\nशेष 0 = **वही दिशा = उत्तर (North)**।',
            },
          },
        ],
        takeaway: { en: 'Any multiple of 4 turns (`4, 8, 100, 300...`) leaves the facing direction completely unchanged.', hi: '4 के किसी भी गुणज जितने मोड़ लेने पर दिशा सदैव वही रहती है।' },
      },
    },
    {
      id: 'q3',
      examTag: 'PDF Concept • Type 1',
      level: 'level2_mod',
      question: {
        en: 'A person starts moving towards North-East (NE) and takes 225 Right turns and 200 Left turns. In which direction is he facing now?',
        hi: 'एक व्यक्ति उत्तर-पूर्व (NE) दिशा में चलना प्रारंभ करता है और 225 बार दाएँ तथा 200 बार बाएँ मुड़ता है। अब उसका मुख किस दिशा में है?',
      },
      options: {
        en: ['North-West (NW)', 'North-East (NE)', 'South-East (SE)', 'South-West (SW)'],
        hi: ['उत्तर-पश्चिम (NW)', 'उत्तर-पूर्व (NE)', 'दक्षिण-पूर्व (SE)', 'दक्षिण-पश्चिम (SW)'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 1: Ordinal Modulo-4 Rotation', hi: 'टाइप 1: उप-दिशा Modulo-4 घूर्णन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Pair Cancellation + 360° Cycles', hi: 'विधि 1: जोड़ा कटिंग + पूर्ण चक्कर' },
            steps: {
              en: 'Cancel 200 `R–L` pairs → 25 Right turns remain.\n24 Right turns equal 6 complete 360° loops back to `NE`; the 25th turn rotates `90° CW` from `NE` to **South-East (`SE`)**.',
              hi: '200 `R–L` जोड़े कटने के बाद 25 दाएँ मोड़ बचे।\n24 मोड़ में 6 पूरे चक्कर समाप्त हुए; 25वाँ मोड़ `NE` से `90° CW` घूमकर **दक्षिण-पूर्व (`SE`)** पर पहुँचाता है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Net Remainder Shortcut', hi: 'विधि 2: शुद्ध शेषफल शॉर्टकट' },
            steps: {
              en: 'Net = `225R − 200L = 25R`.\n`25 ÷ 4 → Remainder = 1R`.\n`NE` + `1R (90° CW)` = **South-East (`SE`)**.',
              hi: 'शुद्ध = `225R − 200L = 25R`।\n`25 ÷ 4 → शेषफल = 1R`।\n`NE` + `1R (90° CW)` = **दक्षिण-पूर्व (`SE`)**।',
            },
          },
        ],
        trap: { en: 'Do NOT turn `45°` for `1R`! Default Right turn from `NE` is `90° CW`, jumping straight across East to `SE`.', hi: '`NE` से `1R` मुड़ने पर `E` (45°) नहीं बल्कि `90° CW` घूमकर सीधा `SE` आता है!' },
      },
    },

    // TYPE 2 (3 Questions)
    {
      id: 'q4',
      examTag: 'PDF Concept • Type 2',
      level: 'level1_basic',
      question: {
        en: 'A person turns to his Right after walking 100 m straight and walks 50 m. Again he turns to his Right and walks 100 m, and finally he turns to his Left and walks 20 m. If now he is moving towards North, then in which direction did he start to walk?',
        hi: 'एक व्यक्ति 100 मी. सीधा चलने के बाद अपने दाएँ मुड़ता है और 50 मी. चलता है। पुनः वह दाएँ मुड़ता है और 100 मी. चलता है, और अंत में बाएँ मुड़कर 20 मी. चलता है। यदि अब वह उत्तर की ओर चल रहा है, तो उसने किस दिशा में चलना प्रारंभ किया था?',
      },
      options: {
        en: ['East', 'South', 'North', 'West'],
        hi: ['पूर्व', 'दक्षिण', 'उत्तर', 'पश्चिम'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Type 2: Initial Direction (Reverse)', hi: 'टाइप 2: प्रारंभिक दिशा (उल्टा नियम)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Assumption + Alignment', hi: 'विधि 1: काल्पनिक दिशा + घुमाव मिलान' },
            steps: {
              en: 'Assume Start = `North`: 100 m up → R 50 m (`East`) → R 100 m (`South`) → L 20 m (`East`).\nAssumed final `East` must rotate `90° ACW` to match actual final `North`.\nRotating assumed Start (`North`) by `90° ACW` = **West**.',
              hi: 'माना प्रारंभ = `उत्तर`: 100 मी. ऊपर → दाएँ 50 मी. (`पूर्व`) → दाएँ 100 मी. (`दक्षिण`) → बाएँ 20 मी. (`पूर्व`)।\nप्राप्त `पूर्व` से वास्तविक `उत्तर` `90° ACW` पर है; अतः `उत्तर` को `90° ACW` घुमाने पर = **पश्चिम (West)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Cancel & Invert Trick', hi: 'विधि 2: कटिंग + उल्टा ट्रिक' },
            steps: {
              en: 'Turns = `R, R, L` → Cancel `R` & `L` → Net = `1R`.\nInvert `1R → 1L`.\nApply to Final Direction: `North + 1L` = **West**.',
              hi: 'मोड़ = `R, R, L` → `R` से `L` कटा → शेष = `1R`।\nउल्टा करें: `1R → 1L`।\nअंतिम दिशा `उत्तर + 1L` = **पश्चिम (West)**।',
            },
          },
        ],
        takeaway: { en: 'Verify backwards in 1 sec: `West → R(N) → R(E) → L(N)` ends North!', hi: '1-सेकंड जाँच: `पश्चिम → R(उत्तर) → R(पूर्व) → L(उत्तर)` सही मिलान!' },
      },
    },
    {
      id: 'q5',
      examTag: 'PDF Concept • Type 2',
      level: 'level2_mod',
      question: {
        en: 'After taking turns in order R, L, R, L, L, a person ends up moving towards North-East (NE). In which direction did he start?',
        hi: 'क्रमशः R, L, R, L, L मुड़ने के बाद एक व्यक्ति अंत में उत्तर-पूर्व (NE) दिशा में जा रहा है। उसने किस दिशा से चलना शुरू किया था?',
      },
      options: {
        en: ['North-West (NW)', 'South-East (SE)', 'South-West (SW)', 'North-East (NE)'],
        hi: ['उत्तर-पश्चिम (NW)', 'दक्षिण-पूर्व (SE)', 'दक्षिण-पश्चिम (SW)', 'उत्तर-पूर्व (NE)'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 2: Initial Diagonal Direction', hi: 'टाइप 2: प्रारंभिक उप-दिशा' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Step-Backwards Undo', hi: 'विधि 1: पीछे की ओर मोड़ खोलना' },
            steps: {
              en: '`R` and `L` cancel twice, leaving a single final `L` (`90° ACW`) turn that landed on `NE`.\nUndoing a `90° ACW` turn requires rotating `90° CW` from `NE`, giving **South-East (`SE`)**.',
              hi: 'दो `R–L` जोड़े कटने के बाद केवल अंतिम `L` (`90° ACW`) बचा जिससे व्यक्ति `NE` पहुँचा।\nइसे उलटने पर `NE` से `90° CW` घूमकर **दक्षिण-पूर्व (`SE`)** मिलता है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Cancel & Invert Shortcut', hi: 'विधि 2: कटिंग + उल्टा शॉर्टकट' },
            steps: {
              en: 'Net of `(R, L, R, L, L)` = `1L`.\nInvert `1L → 1R`.\n`NE + 1R (90° CW)` = **South-East (`SE`)**.',
              hi: '`(R, L, R, L, L)` का शुद्ध शेष = `1L`।\nउल्टा करें: `1L → 1R`।\n`NE + 1R (90° CW)` = **दक्षिण-पूर्व (`SE`)**।',
            },
          },
        ],
        takeaway: { en: 'Whenever you forget whether to invert, test your chosen option forward through the net turn!', hi: 'संदेह होने पर चुने गए विकल्प पर शुद्ध मोड़ आगे लगाकर तुरंत उत्तर जांच लें।' },
      },
    },
    {
      id: 'q6',
      examTag: 'PDF Concept • Type 2',
      level: 'level2_mod',
      question: {
        en: 'After taking turns L, R, R, R, R, a person ends up facing North. Which direction did he start from?',
        hi: 'क्रमशः L, R, R, R, R मुड़ने के बाद एक व्यक्ति उत्तर दिशा की ओर देख रहा है। उसने किस दिशा से शुरुआत की थी?',
      },
      options: {
        en: ['West', 'South', 'East', 'North'],
        hi: ['पश्चिम', 'दक्षिण', 'पूर्व', 'उत्तर'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 2: 3R Reduction + Inversion', hi: 'टाइप 2: 3R कटौती + उल्टा नियम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Reverse 270° Rotation', hi: 'विधि 1: 270° विपरीत घूर्णन' },
            steps: {
              en: 'Canceling `L` with one `R` leaves `3R` (`270° CW`).\nReversing `270° CW` from North gives `270° ACW` (`= 90° CW`) from North = **East**.',
              hi: '`L` से एक `R` कटने पर `3R` (`270° CW`) बचा।\nउत्तर से `270° CW` वापस लौटने पर `270° ACW` (`= 90° CW`) यानी **पूर्व (East)** आता है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Invert & Reduce (`3R → 3L = 1R`)', hi: 'विधि 2: उल्टा + संक्षिप्त (`3R → 3L = 1R`)' },
            steps: {
              en: 'Net = `3R`.\nInvert `3R → 3L`.\nUsing Reduction Rule (`3L = 1R`): `North + 1R` = **East**.',
              hi: 'शेष = `3R`।\nउल्टा करने पर: `3R → 3L`।\nनियम (`3L = 1R`) से: `उत्तर + 1R` = **पूर्व (East)**।',
            },
          },
        ],
        trap: { en: 'Don’t stop at `3R → 1L` and forget to invert, or invert `3R → 1L` twice! Invert first (`3R → 3L`), then reduce (`3L = 1R`).', hi: 'पहले उल्टा (`3R → 3L`) करें फिर संक्षिप्त (`3L = 1R`) करें — दो बार उल्टा करने से बचें!' },
      },
    },

    // TYPE 3 (3 Questions)
    {
      id: 'q7',
      examTag: 'PDF Concept • Type 3',
      level: 'level1_basic',
      question: {
        en: 'A person is facing North. First he turns 45° in the Clockwise direction, then he turns 90° Anti-clockwise direction and finally he turns 135° CW. Now in which direction is he facing?',
        hi: 'एक व्यक्ति का मुख उत्तर की ओर है। पहले वह 45° दक्षिणावर्त (CW) मुड़ता है, फिर 90° वामावर्त (ACW) मुड़ता है और अंत में 135° दक्षिणावर्त (CW) मुड़ता है। अब उसका मुख किस दिशा में है?',
      },
      options: {
        en: ['North-East', 'East', 'South-East', 'West'],
        hi: ['उत्तर-पूर्व', 'पूर्व', 'दक्षिण-पूर्व', 'पश्चिम'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 3: Angle CW / ACW Net Rotation', hi: 'टाइप 3: CW / ACW कोण घूर्णन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Step-by-Step Ray Tracing', hi: 'विधि 1: क्रमिक कम्पास घूर्णन' },
            steps: {
              en: '① North → `45° CW` → ② `NE` → `90° ACW` → ③ `NW` → `135° CW` → **East**.',
              hi: '① उत्तर → `45° CW` → ② `NE` → `90° ACW` → ③ `NW` → `135° CW` → **पूर्व (East)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Net Angle Shortcut', hi: 'विधि 2: शुद्ध कोण शॉर्टकट' },
            steps: {
              en: '`ΣCW = 45° + 135° = 180°` | `ΣACW = 90°`.\nNet = `180° − 90° = 90° CW`.\n`North + 90° CW` = **East**.',
              hi: '`ΣCW = 45° + 135° = 180°` | `ΣACW = 90°`।\nअंतर = `180° − 90° = 90° CW`।\n`उत्तर + 90° CW` = **पूर्व (East)**।',
            },
          },
        ],
        takeaway: { en: 'Each `45°` step shifts 1 ray on the 8-direction compass; `90°` shifts 2 rays.', hi: '8-दिशा कम्पास में हर `45°` पर 1 किरण और `90°` पर 2 किरणें खिसकती हैं।' },
      },
    },
    {
      id: 'q8',
      examTag: 'PDF Concept • Type 3',
      level: 'level2_mod',
      question: {
        en: 'Facing North-West (NW), a person turns 135° CW, 135° CW, 45° ACW, and 45° ACW. Which direction is he facing now?',
        hi: 'उत्तर-पश्चिम (NW) की ओर मुख किए हुए एक व्यक्ति 135° CW, 135° CW, 45° ACW, और 45° ACW मुड़ता है। अब वह किस दिशा में देख रहा है?',
      },
      options: {
        en: ['South-East (SE)', 'South-West (SW)', 'North-East (NE)', 'South'],
        hi: ['दक्षिण-पूर्व (SE)', 'दक्षिण-पश्चिम (SW)', 'उत्तर-पूर्व (NE)', 'दक्षिण'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Type 3: 180° Opposite Angle Result', hi: 'टाइप 3: 180° विपरीत कोण परिणाम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Sequential Compass Arcs', hi: 'विधि 1: क्रमिक कोण चाप' },
            steps: {
              en: '`NW` → `135° CW` = `East` → `135° CW` = `SW` → `45° ACW` = `South` → `45° ACW` = **South-East (`SE`)**.',
              hi: '`NW` → `135° CW` = `पूर्व` → `135° CW` = `SW` → `45° ACW` = `दक्षिण` → `45° ACW` = **दक्षिण-पूर्व (`SE`)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Net CW − ACW Difference', hi: 'विधि 2: शुद्ध CW − ACW अंतर' },
            steps: {
              en: '`ΣCW = 270°`, `ΣACW = 90°`.\nNet = `180° CW` = **Opposite Direction**.\nOpposite of `NW` = **South-East (`SE`)**.',
              hi: '`ΣCW = 270°`, `ΣACW = 90°`।\nशुद्ध अंतर = `180° CW` = **ठीक विपरीत दिशा**।\n`NW` का विपरीत = **दक्षिण-पूर्व (`SE`)**।',
            },
          },
        ],
        takeaway: { en: 'Whenever net angle equals `180°` (either CW or ACW), immediately pick the opposite direction.', hi: 'जब भी शुद्ध कोण `180°` आए (CW या ACW), उत्तर सीधे विपरीत दिशा होती है।' },
      },
    },
    {
      id: 'q9',
      examTag: 'PDF Concept • Type 3',
      level: 'level1_basic',
      question: {
        en: 'Facing North, a person turns 45° CW, 90° CW, 45° ACW, 90° ACW, and 45° CW. Which direction is he facing now?',
        hi: 'उत्तर की ओर मुख किए हुए एक व्यक्ति क्रमशः 45° CW, 90° CW, 45° ACW, 90° ACW, और 45° CW मुड़ता है। अब उसका मुख किस दिशा में है?',
      },
      options: {
        en: ['North-West (NW)', 'East', 'South-East (SE)', 'North-East (NE)'],
        hi: ['उत्तर-पश्चिम (NW)', 'पूर्व', 'दक्षिण-पूर्व (SE)', 'उत्तर-पूर्व (NE)'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Type 3: Direct Angle Pair Cancellation', hi: 'टाइप 3: प्रत्यक्ष कोण जोड़ा कटिंग' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Total CW vs Total ACW', hi: 'विधि 1: कुल CW बनाम कुल ACW' },
            steps: {
              en: '`ΣCW = 45° + 90° + 45° = 180°` | `ΣACW = 45° + 90° = 135°`.\nNet = `180° − 135° = 45° CW` from `North` = **North-East (`NE`)**.',
              hi: '`ΣCW = 45° + 90° + 45° = 180°` | `ΣACW = 45° + 90° = 135°`।\nशुद्ध = `180° − 135° = 45° CW` (`उत्तर` से) = **उत्तर-पूर्व (`NE`)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Strike Matching Pairs Directly', hi: 'विधि 2: समान कोण सीधे काटें' },
            steps: {
              en: 'Cancel `45° CW` with `45° ACW`, and `90° CW` with `90° ACW`.\nOnly `45° CW` remains → `North + 45° CW` = **NE**.',
              hi: '`45° CW` से `45° ACW` और `90° CW` से `90° ACW` सीधे काटें।\nकेवल `45° CW` बचा → `उत्तर + 45° CW` = **NE**।',
            },
          },
        ],
        takeaway: { en: 'Cancel identical CW and ACW angles mentally before even adding!', hi: 'जोड़ने से पहले ही बराबर CW व ACW कोणों को मन में काट दें!' },
      },
    },

    // TYPE 4 (3 Questions)
    {
      id: 'q10',
      examTag: 'PDF Concept • Type 4',
      level: 'level1_basic',
      question: {
        en: 'A person walks 1 km towards East, then he turns to South and walks 5 km; again he turns towards East and walks 2 km, and finally he turns towards North and walks 9 km. Now how far and in which direction is he from the starting point?',
        hi: 'एक आदमी 1 km पूर्व की ओर चलता है तब वह दक्षिण की ओर मुड़ता है और 5 km चलता है; पुनः वह पूर्व की ओर मुड़ता है और 2 km चलता है और अंत में वह उत्तर की ओर मुड़ता है और 9 km चलता है। अब वह प्रारंभिक बिंदु से कितना और किस दिशा में है?',
      },
      options: {
        en: ['5 km South-East', '7 km North-East', '5 km North-East', '4 km North-East'],
        hi: ['5 किमी दक्षिण-पूर्व', '7 किमी उत्तर-पूर्व', '5 किमी उत्तर-पूर्व', '4 किमी उत्तर-पूर्व'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 4: Standard Pythagoras Triplet (3-4-5)', hi: 'टाइप 4: मानक पाइथागोरस त्रिक (3-4-5)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Right Triangle Completion', hi: 'विधि 1: समकोण त्रिभुज निर्माण' },
            steps: {
              en: 'Horizontal East = `1 + 2 = 3 km`.\nVertical net = `9 km (North) − 5 km (South) = 4 km (North)`.\nHypotenuse `h = √(3² + 4²) = √25 = 5 km`, direction from Start = **North-East (`NE`)**.',
              hi: 'कुल पूर्व दूरी = `1 + 2 = 3 km`।\nशुद्ध उत्तर दूरी = `9 km (उत्तर) − 5 km (दक्षिण) = 4 km (उत्तर)`।\nकर्ण `h = √(3² + 4²) = √25 = 5 km`, प्रारंभ से दिशा = **उत्तर-पूर्व (`NE`)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: NESW Cancel + `3-4-5` Triplet', hi: 'विधि 2: NESW कटिंग + `3-4-5` त्रिक' },
            steps: {
              en: '`E = 1 + 2 = 3E`; `N − S = 9 − 5 = 4N`.\nBy `(3, 4, 5)` triplet ⇒ **5 km North-East (`NE`)**.',
              hi: '`E = 1 + 2 = 3E`; `N − S = 9 − 5 = 4N`।\n`(3, 4, 5)` त्रिक से ⇒ **5 km उत्तर-पूर्व (`NE`)**।',
            },
          },
        ],
        takeaway: { en: 'Always check whether the question asks **Shortest (air) distance** (`5 km`) or **Total distance walked** (`1+5+2+9 = 17 km`).', hi: 'ध्यान रखें कि प्रश्न **न्यूनतम दूरी (`5 km`)** पूछ रहा है या **कुल तय दूरी (`17 km`)**।' },
      },
    },
    {
      id: 'q11',
      examTag: 'PDF Concept • Type 4',
      level: 'level3_hard',
      question: {
        en: 'A person walks 1 km towards North, then he turns to his right at an angle of 45° and walks 2 km, and finally he turns to his right and walks 2 km. Now how far and in which direction is he from the starting point?',
        hi: 'एक व्यक्ति 1 km उत्तर की ओर चलता है, तब वह 45° दाईं ओर मुड़कर 2 km चलता है और अंत में वह दाईं ओर मुड़कर 2 km चलता है। अब वह प्रारंभिक बिंदु से कितना और किस दिशा में है?',
      },
      options: {
        en: ['5 km North-East', '3 km North-East', '3 km South-East', '√5 km North-East'],
        hi: ['5 किमी उत्तर-पूर्व', '3 किमी उत्तर-पूर्व', '3 किमी दक्षिण-पूर्व', '√5 किमी उत्तर-पूर्व'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 4: Nested Double Right-Triangle Exception', hi: 'टाइप 4: नेस्टेड दोहरा समकोण अपवाद' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Nested Geometry Proof', hi: 'विधि 1: नेस्टेड ज्यामिति हल' },
            steps: {
              en: 'Let `A → B = 1 km` North. Turn `45° CW` (`NE`) and walk `BC = 2 km`. At `C`, default turn is `90° right` (`SE`) for `CD = 2 km`.\nIn right `△BCD`: `BD = √(2² + 2²) = √8 km` and `∠CBD = 45°`.\nAdding the initial `45°` turn from North makes `∠ABD = 180° − (45° + 45°) = 90°` (so `BD` points due East!).\nIn right `△ABD`: `AD = √(1² + (√8)²) = √9` = **3 km**, direction **NE**.',
              hi: 'माना `A → B = 1 km` उत्तर। फिर `45°` दाएँ (`NE`) `BC = 2 km` और पुनः डिफ़ॉल्ट `90°` दाएँ (`SE`) `CD = 2 km`।\n`△BCD` में: `BD = √(2² + 2²) = √8 km` तथा `∠CBD = 45°`।\nअतः `BD` ठीक पूर्व दिशा में होगा (`∠ABD = 90°`)।\n`△ABD` में: `AD = √(1² + (√8)²) = √9` = **3 km**, दिशा **उत्तर-पूर्व (`NE`)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Two-Step Triplet Recognition', hi: 'विधि 2: दोहरा त्रिक शॉर्टकट' },
            steps: {
              en: 'Recognize `(2, 2, √8)` due East (since `45° + 45° = 90°`), then apply `(1, √8, 3)` ⇒ **3 km North-East (`NE`)**.',
              hi: 'पहले `(2, 2, √8)` (पूर्व दिशा में) और फिर `(1, √8, 3)` समकोण त्रिक लगाएँ ⇒ **3 km उत्तर-पूर्व (`NE`)**।',
            },
          },
        ],
        trap: { en: 'Notice the final turn specifies NO angle — apply the **Default `90°` Turn Rule** (`NE + 90° CW = SE`), NOT `45°`!', hi: 'अंतिम मोड़ में कोई कोण नहीं दिया गया है — इसलिए **डिफ़ॉल्ट `90°` मोड़ नियम** (`NE + 90° CW = SE`) ही लगेगा!' },
      },
    },
    {
      id: 'q12',
      examTag: 'PDF Concept • Type 4',
      level: 'level3_hard',
      question: {
        en: 'Amit started from point P, moves 10 m East to reach Q, turns right and moves 7 m to R, turns left and moves 15 m to S. From S he turns South-West and moves straight 17 m to reach T (due South of R), then moves 10 m West to U. Find: (1) shortest distance between Q and T, and (2) direction of point P with respect to U.',
        hi: 'अमित बिंदु P से पूर्व में 10 मी. चलकर Q पर पहुँचता है, फिर दाएँ 7 मी. चलकर R पर, फिर बाएँ 15 मी. चलकर S पर पहुँचता है। बिंदु S से वह दक्षिण-पश्चिम में 17 मी. सीधा चलकर T (R के ठीक दक्षिण में) पहुँचता है और अंत में पश्चिम में 10 मी. चलकर U पर रुकता है। बताएँ: (1) Q और T के बीच न्यूनतम दूरी, तथा (2) बिंदु U के सापेक्ष बिंदु P किस दिशा में है?',
      },
      options: {
        en: ['15 m; North', '15 m; South', '8 m; North', '17 m; North-West'],
        hi: ['15 मी.; उत्तर', '15 मी.; दक्षिण', '8 मी.; उत्तर', '17 मी.; उत्तर-पश्चिम'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Type 4: 8-15-17 Triplet & Relative Direction', hi: 'टाइप 4: 8-15-17 त्रिक व सापेक्ष दिशा' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Coordinate Chain & Right Triangle', hi: 'विधि 1: बिंदु-दर-बिंदु समकोण विश्लेषण' },
            steps: {
              en: '1. In right `△SRT`: `RS = 15 m` East and hypotenuse `ST = 17 m` (`T` due South of `R`). So `RT = √(17² − 15²) = √(289 − 225) = 8 m`. Hence `QT = QR + RT = 7 + 8` = **15 m**.\n2. `PQ = 10 m` East and `TU = 10 m` West cancel horizontally, placing `U` directly South of `P`. Looking **from U** towards `P` points **North**.',
              hi: '1. समकोण `△SRT` में: `RS = 15 मी.` और कर्ण `ST = 17 मी.`, अतः `RT = √(17² − 15²) = 8 मी.`। इसलिए `QT = 7 + 8` = **15 मी.**।\n2. `PQ = 10 मी. पूर्व` और `TU = 10 मी. पश्चिम` बराबर होकर कटते हैं, जिससे `U`, `P` के ठीक दक्षिण में है। अतः `U` से `P` की दिशा **उत्तर (North)** है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: `(8, 15, 17)` Triplet + Horizontal Cancel', hi: 'विधि 2: `(8, 15, 17)` त्रिक + क्षैतिज कटिंग' },
            steps: {
              en: 'Spot `(8, 15, 17)` triplet directly ⇒ `RT = 8 ⇒ QT = 7 + 8` = **15 m**.\nCancel `10E − 10W = 0` ⇒ `P` sits straight above `U` ⇒ **North**.',
              hi: 'सीधे `(8, 15, 17)` त्रिक से `RT = 8 ⇒ QT = 7 + 8` = **15 मी.**।\n`10E − 10W = 0` ⇒ `U` के ठीक ऊपर `P` ⇒ **उत्तर (North)**।',
            },
          },
        ],
        trap: { en: 'Always put the compass center at **U** ("with respect to U" / "U के सापेक्ष"), NOT at P!', hi: '"U के सापेक्ष P" पूछने पर कम्पास केंद्र **U** पर रखना है (P पर रखने पर उल्टा उत्तर दक्षिण आ जाएगा)!' },
      },
    },

    // TYPE 5 (3 Questions)
    {
      id: 'q13',
      examTag: 'PDF Concept • Type 5',
      level: 'level1_basic',
      question: {
        en: 'If "South-East" becomes "North", "North-East" becomes "West", "North" becomes "South-West" and so on, then what will "West" become?',
        hi: 'यदि "दक्षिण-पूर्व" उत्तर बन जाए, "उत्तर-पूर्व" पश्चिम बन जाए, "उत्तर" दक्षिण-पश्चिम बन जाए और आगे यही क्रम जारी रहे, तो "पश्चिम" क्या बन जाएगा?',
      },
      options: {
        en: ['North-East (NE)', 'South', 'North-West (NW)', 'South-East (SE)'],
        hi: ['उत्तर-पूर्व (NE)', 'दक्षिण', 'उत्तर-पश्चिम (NW)', 'दक्षिण-पूर्व (SE)'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Type 5: Direction Aliasing Rotation', hi: 'टाइप 5: दिशा परिवर्तन घूर्णन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Step-by-Step 45° Ray Counting', hi: 'विधि 1: 45° किरण गिनती विधि' },
            steps: {
              en: 'On the 8-direction compass, `SE` to `North` moves `3` sectors Anti-Clockwise (`E → NE → N` = `135° ACW`).\nMoving `West` by `3` sectors Anti-Clockwise (`SW → S → SE`) lands on **South-East (`SE`)**.',
              hi: 'कम्पास पर `SE` से `उत्तर` जाने के लिए `3` कदम (`135°`) वामावर्त (`ACW`) चलना होता है (`E → NE → N`)।\n`पश्चिम` से `3` कदम वामावर्त (`SW → S → SE`) जाने पर **दक्षिण-पूर्व (`SE`)** आता है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Exact Angle Mapping', hi: 'विधि 2: सटीक कोण मैपिंग' },
            steps: {
              en: '`SE → 135° ACW → North`.\nApply identical shift: `West → 135° ACW` = **South-East (`SE`)**.',
              hi: '`SE → 135° ACW → उत्तर`।\nवही घूर्णन लगाएँ: `पश्चिम → 135° ACW` = **दक्षिण-पूर्व (`SE`)**।',
            },
          },
        ],
        takeaway: { en: 'Wait! Confirm a second pair (`NE → 135° ACW = West`) to ensure consistent rotation direction (`135° ACW`, not `225° CW`).', hi: 'दूसरी शर्त (`NE → 135° ACW = W`) से भी घूर्णन दिशा की पुष्टि 1 सेकंड में हो जाती है।' },
      },
    },
    {
      id: 'q14',
      examTag: 'PDF Concept • Type 5',
      level: 'level1_basic',
      question: {
        en: 'It is 3 o’clock. If at this time the minute hand points towards North-East (NE), then in which direction will the hour hand be?',
        hi: 'एक घड़ी में 3 बजे हैं। यदि इस समय मिनट की सुई उत्तर-पूर्व (NE) की ओर हो, तब घंटे की सुई किस दिशा में होगी?',
      },
      options: {
        en: ['North-West (NW)', 'South-East (SE)', 'South-West (SW)', 'East'],
        hi: ['उत्तर-पश्चिम (NW)', 'दक्षिण-पूर्व (SE)', 'दक्षिण-पश्चिम (SW)', 'पूर्व'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 5: Standard Hour Clock Rotation', hi: 'टाइप 5: पूर्ण घंटे घड़ी सुई घूर्णन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Wall-Clock Base Positions', hi: 'विधि 1: मानक घड़ी स्थिति तुलना' },
            steps: {
              en: 'At `3:00`, normal Minute hand is at `12` (`North`) and normal Hour hand is at `3` (`East`).\nSince `North` became `NE`, the entire clock rotated `45° CW`.\nRotating `East` by `45° CW` gives **South-East (`SE`)**.',
              hi: '`3:00` बजे सामान्यतः मिनट सुई `12` (`उत्तर`) और घंटे सुई `3` (`पूर्व`) पर होती है।\n`उत्तर → NE` अर्थात घड़ी `45° CW` घूमी है। अतः `पूर्व + 45° CW` = **दक्षिण-पूर्व (`SE`)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 90° Hand Gap Shortcut', hi: 'विधि 2: 90° सुई अंतराल शॉर्टकट' },
            steps: {
              en: 'At `3:00`, Hour hand is always `90° CW` ahead of Minute hand.\n`NE + 90° CW` = **South-East (`SE`)**!',
              hi: '`3:00` बजे घंटे की सुई हमेशा मिनट की सुई से `90° CW` आगे रहती है।\n`NE + 90° CW` = **दक्षिण-पूर्व (`SE`)**!',
            },
          },
        ],
        takeaway: { en: 'At `3:00`, Hour is `90° CW` from Minute; at `9:00`, Hour is `90° ACW` from Minute!', hi: '`3:00` पर घंटे की सुई मिनट से `90° CW` आगे और `9:00` पर `90° ACW` पीछे होती है!' },
      },
    },
    {
      id: 'q15',
      examTag: 'PDF Concept • Type 5',
      level: 'level2_mod',
      question: {
        en: 'At 4:30, if the hour hand points towards South-West (SW), in which direction will the minute hand point?',
        hi: '4:30 बजे, यदि घंटे की सुई दक्षिण-पश्चिम (SW) की ओर इंगित करती है, तो मिनट की सुई किस दिशा में होगी?',
      },
      options: {
        en: ['West', 'East', 'North', 'North-West'],
        hi: ['पश्चिम', 'पूर्व', 'उत्तर', 'उत्तर-पश्चिम'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Type 5: Half-Hour Clock Intermediate Hand', hi: 'टाइप 5: आधा-घंटा सुई घूर्णन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Half-Hour Compass Mapping', hi: 'विधि 1: 4:30 वास्तविक दिशा मानचित्र' },
            steps: {
              en: 'At `4:30`, the Hour hand sits halfway between `4` and `5` (normally `SE`) while the Minute hand points straight to `6` (normally `South`).\n`SE` rotated to `SW` is `90° CW`.\nRotating `South` by `90° CW` gives **West**.',
              hi: '`4:30` बजे घंटे की सुई `4` और `5` के बीच (`SE`) होती है और मिनट सुई `6` (`दक्षिण`) पर होती है।\n`SE → SW` = `90° CW`। अतः `दक्षिण + 90° CW` = **पश्चिम (West)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Relative 45° Angle Gap', hi: 'विधि 2: 45° सापेक्ष कोण अंतर' },
            steps: {
              en: 'At `4:30`, Minute hand (`6 = S`) is always `45° CW` ahead of Hour hand (`SE`).\n`SW + 45° CW` = **West**!',
              hi: '`4:30` बजे मिनट सुई हमेशा घंटे सुई से `45° CW` आगे रहती है।\n`SW + 45° CW` = **पश्चिम (West)**!',
            },
          },
        ],
        trap: { en: 'At `4:30`, the hour hand is NOT at `4` — it is halfway between `4` & `5` (`SE`, i.e., `45°` from `South`)!', hi: '`4:30` बजे घंटे की सुई `4` पर नहीं बल्कि `4` और `5` के ठीक बीच (`SE`, दक्षिण से `45°`) होती है!' },
      },
    },

    // TYPE 6 (3 Questions)
    {
      id: 'q16',
      examTag: 'PDF Concept • Type 6',
      level: 'level1_basic',
      question: {
        en: 'In a morning a person was performing yoga with his head down and legs up. If at this time his face is towards West, then in which direction is his left hand?',
        hi: 'एक सुबह एक व्यक्ति योगा कर रहा था तब उसका सिर नीचे और पैर ऊपर था। यदि उसका मुख पश्चिम की ओर हो तब उसका बायाँ हाथ किस दिशा में होगा?',
      },
      options: {
        en: ['South', 'East', 'North', 'West'],
        hi: ['दक्षिण', 'पूर्व', 'उत्तर', 'पश्चिम'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 6: Yoga Headstand (Upside-Down)', hi: 'टाइप 6: योगा शीर्षासन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Standing vs Inverted Comparison', hi: 'विधि 1: सामान्य बनाम उल्टी मुद्रा' },
            steps: {
              en: 'When standing upright facing `West`, the left hand points `South`.\nBecause the body is upside down (`180°` roll), Left and Right reverse → Left hand points **North**.',
              hi: 'सामान्य खड़े होकर `पश्चिम` की ओर देखने पर बायाँ हाथ `दक्षिण` में होता है।\nसिर नीचे होने से बायाँ-दायाँ पलट जाते हैं → बायाँ हाथ **उत्तर (North)** की ओर होगा।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Opposite Face + Normal Hand Rule', hi: 'विधि 2: मुख विपरीत + सामान्य हाथ ट्रिक' },
            steps: {
              en: 'Upside-down Face = `West` → Opposite = `East`.\nNormal `East` + Left (`90° ACW`) = **North**!',
              hi: 'उल्टा मुख = `पश्चिम` → विपरीत = `पूर्व`।\nसामान्य `पूर्व` + बायाँ (`90° ACW`) = **उत्तर (North)**!',
            },
          },
        ],
        takeaway: { en: 'Morning/Evening does NOT affect Yoga hand direction unless a shadow clue is given!', hi: 'शीर्षासन प्रश्न में जब तक परछाई न पूछी जाए, सुबह/शाम का कोई फर्क नहीं पड़ता!' },
      },
    },
    {
      id: 'q17',
      examTag: 'PDF Concept • Type 6',
      level: 'level1_basic',
      question: {
        en: 'While standing upside down on his head, a person’s face is towards South. Which direction is his Right hand pointing?',
        hi: 'उल्टा (सिर नीचे) होने पर एक व्यक्ति का मुख दक्षिण (South) में है। उसका दायाँ हाथ किस दिशा में होगा?',
      },
      options: {
        en: ['West', 'East', 'North', 'South'],
        hi: ['पश्चिम', 'पूर्व', 'उत्तर', 'दक्षिण'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 6: Yoga Headstand (Right Hand)', hi: 'टाइप 6: शीर्षासन (दायाँ हाथ)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Upright Flip Check', hi: 'विधि 1: सीधी मुद्रा से मिलान' },
            steps: {
              en: 'Standing upright facing `South`, right hand points `West`.\nUpside down flips right hand to the opposite side = **East**.',
              hi: 'सीधे खड़े होकर `दक्षिण` देखने पर दायाँ हाथ `पश्चिम` में होता है; शीर्षासन में यह ठीक विपरीत = **पूर्व (East)** में होगा।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Opposite Face Rule', hi: 'विधि 2: विपरीत मुख शॉर्टकट' },
            steps: {
              en: '`South` → Opposite = `North` → Normal Right (`90° CW`) = **East**.',
              hi: '`दक्षिण` → विपरीत = `उत्तर` → सामान्य दायाँ (`90° CW`) = **पूर्व (East)**।',
            },
          },
        ],
        takeaway: { en: 'Equivalent 1-second swap: Keep face `South`, swap asked `Right → Left`: `South + Left = East`!', hi: 'मुख वही रखकर `दायाँ → बायाँ` बदलें: `दक्षिण + बायाँ = पूर्व`!' },
      },
    },
    {
      id: 'q18',
      examTag: 'PDF Concept • Type 6',
      level: 'level2_mod',
      question: {
        en: 'While performing a headstand, a person faces South-East (SE). Which direction is his Left hand?',
        hi: 'शीर्षासन करते समय यदि व्यक्ति का मुख दक्षिण-पूर्व (SE) में हो, तो उसका बायाँ हाथ किस दिशा में होगा?',
      },
      options: {
        en: ['North-East (NE)', 'North-West (NW)', 'South-East (SE)', 'South-West (SW)'],
        hi: ['उत्तर-पूर्व (NE)', 'उत्तर-पश्चिम (NW)', 'दक्षिण-पूर्व (SE)', 'दक्षिण-पश्चिम (SW)'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Type 6: Diagonal Headstand', hi: 'टाइप 6: विकर्ण दिशा में शीर्षासन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Opposite Face + 90° ACW', hi: 'विधि 1: विपरीत मुख + 90° ACW' },
            steps: {
              en: 'Reverse facing `SE` by `180°` to `NW`.\nNormal Left (`90° ACW`) from `NW` lands on **South-West (`SW`)**.',
              hi: 'मुख `SE` का विपरीत `NW` लें।\n`NW` से सामान्य बायाँ (`90° ACW`) घूमने पर **दक्षिण-पश्चिम (`SW`)** मिलता है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Swap `L ↔ R` on Given Face', hi: 'विधि 2: `L ↔ R` अदला-बदली' },
            steps: {
              en: '`SE` → Asked `Left` becomes `Right` (`90° CW`) = **South-West (`SW`)**!',
              hi: '`SE` पर `बायाँ` को `दायाँ` (`90° CW`) मानें = **दक्षिण-पश्चिम (`SW`)**!',
            },
          },
        ],
        takeaway: { en: 'Both `Opposite Face + L` and `Same Face + R` are mathematically identical (`180° − 90° = +90°`).', hi: 'चाहे मुख पलटकर वही हाथ लें या मुख वही रखकर हाथ पलटें — परिणाम सदैव समान रहता है।' },
      },
    },

    // TYPE 7 (3 Questions)
    {
      id: 'q19',
      examTag: 'PDF Concept • Type 7',
      level: 'level2_mod',
      question: {
        en: 'In a morning two friends Kavita and Reeta were talking to each other face to face. If at this time the shadow of Kavita fell exactly to the left of Reeta, then in which direction was Kavita facing?',
        hi: 'एक सुबह दो दोस्त कविता और रीता एक दूसरे के आमने-सामने बात कर रही थीं। यदि इस समय कविता की परछाई रीता के ठीक बाईं ओर हो, तो कविता का मुख किस दिशा में था?',
      },
      options: {
        en: ['South', 'North', 'East', 'West'],
        hi: ['दक्षिण', 'उत्तर', 'पूर्व', 'पश्चिम'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Type 7: Morning Shadow (Other Friend Asked)', hi: 'टाइप 7: सुबह परछाई (दूसरे मित्र का मुख)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Morning Sun Shadow Diagram', hi: 'विधि 1: सुबह सूर्य-परछाई विश्लेषण' },
            steps: {
              en: 'In the morning, Sun is in `East`, so every shadow falls `West`.\nReeta sees Kavita’s shadow on her **Left** ⇒ Reeta’s Left is `West` ⇒ Reeta faces `North`.\nSince Kavita stands face-to-face with Reeta, Kavita faces **South**.',
              hi: 'सुबह सूर्य `पूर्व` में होता है, अतः परछाई `पश्चिम` में बनती है।\nपरछाई रीता के **बाएँ** है ⇒ रीता का बायाँ `पश्चिम` ⇒ रीता का मुख `उत्तर`।\nअतः आमने-सामने खड़ी कविता का मुख = **दक्षिण (South)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 3-Step `Ref → Sun → Hand` Formula', hi: 'विधि 2: 3-चरणीय `संदर्भ → सूर्य → हाथ` सूत्र' },
            steps: {
              en: 'Shadow is on **Reeta’s** Left:\n`Reeta → East (Morning) → Left (90° ACW) = North` (Reeta’s face).\nTherefore Kavita (face-to-face) = **South**!',
              hi: 'परछाई **रीता** के बाएँ है:\n`रीता → पूर्व (सुबह) → बायाँ (90° ACW) = उत्तर` (रीता का मुख)।\nअतः कविता = **दक्षिण (South)**!',
            },
          },
        ],
        trap: { en: 'Many students mark `North` (Reeta’s face) in a rush! Always re-read whose face is asked (**Kavita**).', hi: 'जल्दबाज़ी में छात्र रीता का मुख (`उत्तर`) टिक कर देते हैं! हमेशा जांचें किसका मुख पूछा है (**कविता**)।' },
      },
    },
    {
      id: 'q20',
      examTag: 'PDF Concept • Type 7',
      level: 'level1_basic',
      question: {
        en: 'One evening Gopal was standing facing a pole. If at this time the shadow of the pole fell exactly to his right, then in which direction was Gopal facing?',
        hi: 'एक शाम गोपाल एक खंभे को देख रहा था। यदि इस समय खंभे की परछाई ठीक उसके दाईं ओर हो, तो अब गोपाल का मुख किस दिशा में होगा?',
      },
      options: {
        en: ['South', 'West', 'North', 'East'],
        hi: ['दक्षिण', 'पश्चिम', 'उत्तर', 'पूर्व'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 7: Evening Shadow (Same Person)', hi: 'टाइप 7: शाम की परछाई (समान व्यक्ति)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Evening West Sun Analysis', hi: 'विधि 1: शाम पश्चिम सूर्य विश्लेषण' },
            steps: {
              en: 'In the evening, Sun is in `West`, so shadow falls `East`.\nSince the shadow is to Gopal’s **Right**, Gopal’s Right side is `East` ⇒ Gopal faces **North**.',
              hi: 'शाम को सूर्य `पश्चिम` में होने से परछाई `पूर्व` में पड़ती है।\nयह परछाई गोपाल के **दाएँ** है ⇒ गोपाल का दायाँ `पूर्व` ⇒ गोपाल का मुख **उत्तर (North)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Direct Formula (`Sun → Hand`)', hi: 'विधि 2: सीधा सूत्र (`सूर्य → हाथ`)' },
            steps: {
              en: '`Gopal → West (Evening) → Right (90° CW)` = **North**!',
              hi: '`गोपाल → पश्चिम (शाम) → दायाँ (90° CW)` = **उत्तर (North)**!',
            },
          },
        ],
        takeaway: { en: 'A pole/tree has no face, so `Sun → Hand` gives Gopal’s face directly with zero flipping!', hi: 'खंभे या पेड़ का कोई मुख नहीं होता, इसलिए सूत्र सीधे व्यक्ति का मुख देता है।' },
      },
    },
    {
      id: 'q21',
      examTag: 'PDF Concept • Type 7',
      level: 'level2_mod',
      question: {
        en: 'One morning two friends Sumit and Mohit were talking to each other face to face. If at this time the shadow of Sumit fell exactly to his backside, then in which direction was Sumit facing?',
        hi: 'एक सुबह सुमित और मोहित एक दूसरे से आमने-सामने बात कर रहे थे। यदि इस समय सुमित की परछाई ठीक उसके पीछे हो, तब सुमित का मुख किस दिशा में होगा?',
      },
      options: {
        en: ['West', 'North', 'South', 'East'],
        hi: ['पश्चिम', 'उत्तर', 'दक्षिण', 'पूर्व'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Type 7: Front / Back Shadow Exception', hi: 'टाइप 7: आगे / पीछे परछाई अपवाद' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Sun-Opposite Alignment', hi: 'विधि 1: सूर्य के ठीक विपरीत नियम' },
            steps: {
              en: 'In the morning, Sun is in `East`, so every shadow falls directly opposite (`West`).\nSince the shadow is at Sumit’s **backside**, `West` is behind him ⇒ Sumit is facing **East**.',
              hi: 'सुबह सूर्य `पूर्व` में होने से हर परछाई ठीक विपरीत (`पश्चिम`) में बनती है।\nचूँकि परछाई सुमित के **पीछे** है, पश्चिम उसके पीछे है ⇒ सुमित का मुख **पूर्व (East)** में है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Front/Back 1-Line Rule', hi: 'विधि 2: आगे/पीछे 1-लाइन नियम' },
            steps: {
              en: '`Morning Shadow = West (at Backside)` ⇒ `Front (Face)` = **East**!',
              hi: '`सुबह की परछाई = पश्चिम (पीछे की ओर)` ⇒ `सामने (मुख)` = **पूर्व (East)**!',
            },
          },
        ],
        takeaway: { en: 'Do NOT apply the L/R `90°` turn rule when the clue says **"in front"** or **"backside"**!', hi: 'जब प्रश्न में **"आगे"** या **"पीछे"** लिखा हो, तब L/R `90°` नियम न लगाएँ — केवल `E/W` देखें!' },
      },
    },

    // TYPE 8 (3 Questions)
    {
      id: 'q22',
      examTag: 'PDF Concept • Type 8',
      level: 'level1_basic',
      question: {
        en: 'A train is running towards North and the wind (air) is blowing towards East. In which direction will the smoke of the train go?',
        hi: 'एक रेलगाड़ी उत्तर दिशा में जा रही है और हवा पूर्व दिशा में बह रही है। रेलगाड़ी का धुआँ किस दिशा में जाएगा?',
      },
      options: {
        en: ['North-East (NE)', 'South-East (SE)', 'South-West (SW)', 'North-West (NW)'],
        hi: ['उत्तर-पूर्व (NE)', 'दक्षिण-पूर्व (SE)', 'दक्षिण-पश्चिम (SW)', 'उत्तर-पश्चिम (NW)'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 8: Running Train Cross-Wind', hi: 'टाइप 8: चलती ट्रेन क्रॉस-विंड' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Combined Motion & Wind Vectors', hi: 'विधि 1: गति व हवा वेक्टर संयोजन' },
            steps: {
              en: 'A train moving `North` pushes smoke backward (`South`), while an `East` wind simultaneously pushes it East.\nThe resultant vector lies halfway between South and East = **South-East (`SE`)**.',
              hi: '`उत्तर` में चलती ट्रेन धुएँ को पीछे (`दक्षिण`) धकेलती है और `पूर्व` की हवा उसे पूर्व ले जाती है।\nपरिणामी दिशा = **दक्षिण-पूर्व (`SE`)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Vector Formula', hi: 'विधि 2: सीधा वेक्टर सूत्र' },
            steps: {
              en: '`Smoke = Opposite(North) + Wind(East)` = `South + East` = **South-East (`SE`)**.',
              hi: '`धुआँ = विपरीत(उत्तर) + हवा(पूर्व)` = `दक्षिण + पूर्व` = **दक्षिण-पूर्व (`SE`)**।',
            },
          },
        ],
        takeaway: { en: 'Always invert the **Train’s** direction first, NEVER the Wind’s direction!', hi: 'हमेशा केवल **ट्रेन की दिशा** को उल्टा करें, हवा की दिशा वही रहती है!' },
      },
    },
    {
      id: 'q23',
      examTag: 'PDF Concept • Type 8',
      level: 'level3_hard',
      question: {
        en: 'A train is running towards North and the wind (air) is also blowing towards North. In which direction will the smoke go?',
        hi: 'एक रेलगाड़ी उत्तर दिशा में चल रही है और हवा भी उत्तर दिशा में बह रही है। धुआँ किस दिशा में जाएगा?',
      },
      options: {
        en: ['South only', 'North only', 'South or North (depends on higher speed)', 'East'],
        hi: ['केवल दक्षिण', 'केवल उत्तर', 'दक्षिण या उत्तर (अधिक गति पर निर्भर)', 'पूर्व'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 8: Head-Wind / Speed-Dependent Exception', hi: 'टाइप 8: हेड-विंड / गति-निर्भर अपवाद' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Opposing Force Comparison', hi: 'विधि 1: विपरीत बल तुलना' },
            steps: {
              en: 'Train speed pushes smoke `South`, whereas wind speed pushes it `North`.\nWithout knowing whether Train speed > Wind speed or Wind speed > Train speed, the smoke could go either **South** or **North**.',
              hi: 'ट्रेन की गति धुएँ को `दक्षिण` तथा हवा की गति उसे `उत्तर` धकेलती है।\nचूँकि दोनों की गति का मान नहीं दिया है, अतः धुआँ अधिक गति के अनुसार **दक्षिण या उत्तर** जा सकता है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: `S/N` Exception Shortcut', hi: 'विधि 2: `S/N` अपवाद सूत्र' },
            steps: {
              en: '`Smoke = Opp(North) + Wind(North) = South + North` = **`S/N` (Depends on higher speed)**!',
              hi: '`धुआँ = दक्षिण + उत्तर` = **`S या N` (किसकी गति अधिक है इस पर निर्भर)**!',
            },
          },
        ],
        trap: { en: 'Do NOT blindly pick `South`! When Train and Wind share the exact same direction, opposing vectors make the answer **speed-dependent (`S/N`)**.', hi: 'सीधे `दक्षिण` टिक न करें! जब ट्रेन व हवा एक ही दिशा में हों, तो उत्तर हमेशा **गति पर निर्भर (`S/N`)** होता है।' },
      },
    },
    {
      id: 'q24',
      examTag: 'PDF Concept • Type 8',
      level: 'level2_mod',
      question: {
        en: 'A train is stopped (stationary) facing North, and the wind is blowing towards East. In which direction will the smoke go?',
        hi: 'एक रुकी हुई रेलगाड़ी का मुख उत्तर दिशा में है और हवा पूर्व दिशा में चल रही है। धुआँ किस दिशा में जाएगा?',
      },
      options: {
        en: ['East', 'South-East', 'South', 'West'],
        hi: ['पूर्व', 'दक्षिण-पूर्व', 'दक्षिण', 'पश्चिम'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Type 8: Stopped / Stationary Train Exception', hi: 'टाइप 8: रुकी ट्रेन अपवाद' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Zero Train Velocity Logic', hi: 'विधि 1: शून्य चाल तर्क' },
            steps: {
              en: 'Since the train is stationary (`speed = 0`), it produces no backward push against the air; the smoke simply drifts with the wind towards **East**.',
              hi: 'ट्रेन के रुकी होने (`चाल = 0`) के कारण पीछे की ओर कोई धक्का नहीं लगता; अतः धुआँ सीधे हवा के साथ **पूर्व (East)** में जाएगा।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Stationary 1-Second Rule', hi: 'विधि 2: रुकी ट्रेन 1-सेकंड ट्रिक' },
            steps: {
              en: '`Stopped Train` ⇒ Ignore facing direction (`North`) completely; `Smoke = Wind` = **East**!',
              hi: '`रुकी ट्रेन` ⇒ इंजन का मुख (`उत्तर`) बिल्कुल छोड़ दें; `धुआँ = हवा` = **पूर्व (East)**!',
            },
          },
        ],
        trap: { en: 'Classic trap: adding `Opposite(North) = South` to `East` gives `SE` — WRONG because the train is **NOT moving**!', hi: 'आम गलती: ट्रेन के मुख का विपरीत (`दक्षिण`) जोड़कर `SE` बना देना — ट्रेन **रुकी** है इसलिए उसका मुख बेअसर है!' },
      },
    },

    // TYPE 9 (2 Questions)
    {
      id: 'q25',
      examTag: 'PDF Concept • Type 9',
      level: 'level2_mod',
      question: {
        en: 'Given:\n• P @ Q means P is 6 km East of Q.\n• P # Q means Q is 4 km North of P.\n• P % Q means Q is 12 km South of P.\nBased on `A @ B ; B # C , C % D`, how far and in which direction is D from A?',
        hi: 'दिया गया है:\n• P @ Q का अर्थ P, Q के 6 km पूर्व में है।\n• P # Q का अर्थ Q, P के 4 km उत्तर में है।\n• P % Q का अर्थ Q, P के 12 km दक्षिण में है।\nकूट `A @ B ; B # C , C % D` के अनुसार D, A से कितना दूर और किस दिशा में है?',
      },
      options: {
        en: ['10 km North-West', '14 km South-West', '10 km South-East', '10 km South-West'],
        hi: ['10 किमी उत्तर-पश्चिम', '14 किमी दक्षिण-पश्चिम', '10 किमी दक्षिण-पूर्व', '10 किमी दक्षिण-पश्चिम'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Type 9: Coded Forward + Reverse Chain', hi: 'टाइप 9: कोडेड Forward + Reverse शृंखला' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Symbol-by-Symbol Plotting', hi: 'विधि 1: प्रतीक-दर-प्रतीक मानचित्र' },
            steps: {
              en: '• `A @ B` (`[Fwd]`): `A` is `6 km East` of `B`.\n• `B # C` (`[Rev]`): `C` is `4 km North` of `B`.\n• `C % D` (`[Rev]`): `D` is `12 km South` of `C ⇒ D` is `12 − 4 = 8 km South` of `B`.\nFrom `A`, `D` is `6 km West` (to `B`) and `8 km South` → `AD = √(6² + 8²)` = **10 km South-West (SW)**.',
              hi: '• `A @ B` (`[Fwd]`): `A`, `B` के `6 km पूर्व` में।\n• `B # C` (`[Rev]`): `C`, `B` के `4 km उत्तर` में।\n• `C % D` (`[Rev]`): `D`, `C` के `12 km दक्षिण` में ⇒ `D`, `B` के `8 km दक्षिण` में।\n`A` से `D` तक: `6 km पश्चिम` + `8 km दक्षिण` ⇒ `AD = √(6² + 8²)` = **10 km दक्षिण-पश्चिम (SW)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Net Axis + `6-8-10` Triplet', hi: 'विधि 2: शुद्ध अक्ष + `6-8-10` त्रिक' },
            steps: {
              en: 'Vertical from `B`: `4N − 12S = 8S`. Horizontal from `A`: `6W`.\nBy `(6, 8, 10)` triplet ⇒ **10 km South-West (`SW`)**.',
              hi: 'ऊर्ध्वाधर अंतर = `12S − 4N = 8S`; क्षैतिज (`A` से) = `6W`।\n`(6, 8, 10)` त्रिक ⇒ **10 km दक्षिण-पश्चिम (`SW`)**।',
            },
          },
        ],
        trap: { en: 'Notice `@` is Forward (`A rel B`) while `#` and `%` are Reverse (`C rel B`, `D rel C`)!', hi: 'ध्यान दें: `@` Forward है जबकि `#` व `%` Reverse हैं!' },
      },
    },
    {
      id: 'q26',
      examTag: 'PDF Concept • Type 9',
      level: 'level3_hard',
      question: {
        en: 'Using the same codes (`P @ Q`: P is 6 km E of Q; `P # Q`: Q is 4 km N of P; `P % Q`: Q is 12 km S of P), based on `M % N # T ; T @ R`, how far and in which direction is R from M?',
        hi: 'उसी कूट (`P @ Q`: P, Q के 6 km पूर्व; `P # Q`: Q, P के 4 km उत्तर; `P % Q`: Q, P के 12 km दक्षिण) के अनुसार `M % N # T ; T @ R` में R, M से कितना और किस दिशा में है?',
      },
      options: {
        en: ['10 km South-West', '10 km South-East', '8 km West', '10 km North-West'],
        hi: ['10 किमी दक्षिण-पश्चिम', '10 किमी दक्षिण-पूर्व', '8 किमी पश्चिम', '10 किमी उत्तर-पश्चिम'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Type 9: Mixed Forward & Reverse Coordinate Chain', hi: 'टाइप 9: मिश्रित Forward-Reverse कूट' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Anchor M at Origin (0,0)', hi: 'विधि 1: M को (0,0) मानकर हल' },
            steps: {
              en: '• `M % N` (`[Rev]`): `N` is `12 km South` of `M` → `(0, −12)`.\n• `N # T` (`[Rev]`): `T` is `4 km North` of `N` → `(0, −8)`.\n• `T @ R` (`[Fwd]`): `T` is `6 km East` of `R` ⇒ `R` is `6 km West` of `T` → `(−6, −8)`.\nFrom `M(0,0)` to `R(-6,-8)`: `MR = √(6² + 8²)` = **10 km South-West (SW)**.',
              hi: '• `M % N` (`[Rev]`): `N`, `M` से `12 km` दक्षिण → `(0, −12)`।\n• `N # T` (`[Rev]`): `T`, `N` से `4 km` उत्तर → `(0, −8)`।\n• `T @ R` (`[Fwd]`): `T`, `R` के `6 km` पूर्व में ⇒ `R`, `T` से `6 km` पश्चिम → `(−6, −8)`।\n`M` से `R`: `8 km दक्षिण`, `6 km पश्चिम` ⇒ **10 km दक्षिण-पश्चिम (`SW`)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Coordinate Collapse + `6-8-10`', hi: 'विधि 2: निर्देशांक संक्षेपण + `6-8-10`' },
            steps: {
              en: 'Net from `M` to `R`: `(12S − 4N) = 8S` and `6W` (since `T` is East of `R`) ⇒ **10 km SW**!',
              hi: '`M` से `R` तक शुद्ध विस्थापन: `8 km दक्षिण` व `6 km पश्चिम` ⇒ **10 km SW**!',
            },
          },
        ],
        trap: { en: 'In `T @ R`, `@` is Forward (`T` is East of `R`), so `R` lies **West** of `T` — NOT East!', hi: '`T @ R` में `@` Forward है (`T, R के पूर्व में`), अतः `R`, `T` के **पश्चिम** में होगा!' },
      },
    },
  ],

  tables: [
    {
      id: 't1',
      title: { en: 'Table 1: Turn Reduction & Modulo-4 Quick Sheet', hi: 'तालिका 1: L/R मोड़ कटौती व Modulo-4 नियम' },
      headers: {
        en: ['Net Turn(s)', 'Degree & Clockwise Sense', 'Equivalent Result', 'Example from North'],
        hi: ['शुद्ध मोड़', 'कोण व घड़ी की दिशा', 'समतुल्य परिणाम', 'उत्तर (N) से उदाहरण'],
      },
      rows: [
        [{ en: '`1R` / `1L`', hi: '`1R` / `1L`' }, { en: '`90° CW` / `90° ACW`', hi: '`90° CW` / `90° ACW`' }, { en: '1 Quarter Turn', hi: 'एक समकोण मोड़' }, { en: '`N + 1R = E` | `N + 1L = W`', hi: '`N + 1R = पूर्व` | `N + 1L = पश्चिम`' }],
        [{ en: '`2R` or `2L`', hi: '`2R` या `2L`' }, { en: '`180°` (Either way)', hi: '`180°` (किसी भी ओर)' }, { en: '**Opposite Direction**', hi: '**ठीक विपरीत दिशा**' }, { en: '`N + 2R/2L = South`', hi: '`N + 2R/2L = दक्षिण`' }],
        [{ en: '`3R`', hi: '`3R`' }, { en: '`270° CW`', hi: '`270° CW`' }, { en: '**Equals `1L` (`90° ACW`)**', hi: '**`1L` (`90° ACW`) के बराबर**' }, { en: '`N + 3R = N + 1L = West`', hi: '`N + 3R = N + 1L = पश्चिम`' }],
        [{ en: '`3L`', hi: '`3L`' }, { en: '`270° ACW`', hi: '`270° ACW`' }, { en: '**Equals `1R` (`90° CW`)**', hi: '**`1R` (`90° CW`) के बराबर**' }, { en: '`N + 3L = N + 1R = East`', hi: '`N + 3L = N + 1R = पूर्व`' }],
        [{ en: '`4R` or `4L` (`mod 4 = 0`)', hi: '`4R` या `4L` (`शेष = 0`)' }, { en: '`360°` Full Circle', hi: '`360°` पूर्ण चक्कर' }, { en: '**Same Direction**', hi: '**वही दिशा (कोई बदलाव नहीं)**' }, { en: '`N + 100R = North`', hi: '`N + 100R = उत्तर`' }],
      ],
    },
    {
      id: 't2',
      title: { en: 'Table 2: Essential Pythagoras Triplets & Nested Patterns', hi: 'तालिका 2: आवश्यक पाइथागोरस त्रिक व नेस्टेड पैटर्न' },
      headers: {
        en: ['Perpendicular & Base `(p, b)`', 'Hypotenuse `(h)`', 'Where Seen in Chapter', '1-Second Recognition'],
        hi: ['लम्ब व आधार `(p, b)`', 'कर्ण `(h)`', 'अध्याय में उपयोग', '1-सेकंड पहचान'],
      },
      rows: [
        [{ en: '`3, 4`', hi: '`3, 4`' }, { en: '**`5`**', hi: '**`5`**' }, { en: 'Core orthogonal path (Q4.1)', hi: 'सामान्य समकोण चाल (Q4.1)' }, { en: 'Also `6, 8 → 10` (Q9.1/9.2)', hi: 'गुणज `6, 8 → 10` भी याद रखें' }],
        [{ en: '`5, 12`', hi: '`5, 12`' }, { en: '**`13`**', hi: '**`13`**' }, { en: 'Standard CBT shortest distance', hi: 'सामान्य रेलवे न्यूनतम दूरी' }, { en: '`√(25 + 144) = 13`', hi: '`√(25 + 144) = 13`' }],
        [{ en: '`8, 15`', hi: '`8, 15`' }, { en: '**`17`**', hi: '**`17`**' }, { en: 'Diagonal SW leg (Q4.3)', hi: 'तिरछी दूरी वाला प्रश्न (Q4.3)' }, { en: '`17² − 15² = 64 ⇒ 8`', hi: '`17² − 15² = 64 ⇒ 8`' }],
        [{ en: '`7, 24`', hi: '`7, 24`' }, { en: '**`25`**', hi: '**`25`**' }, { en: 'High-frequency RRB PYQ', hi: 'RRB में सर्वाधिक पूछा गया त्रिक' }, { en: '`√(49 + 576) = 25`', hi: '`√(49 + 576) = 25`' }],
        [{ en: '`2, 2` then `1, √8`', hi: '`2, 2` फिर `1, √8`' }, { en: '**`√8` then `3`**', hi: '**`√8` फिर `3`**' }, { en: '45° turn + 90° turn (Q4.2)', hi: '45° मोड़ + 90° मोड़ (Q4.2)' }, { en: '`45° + 45° = 90°` aligns East/South', hi: '`45° + 45° = 90°` से समकोण' }],
        [{ en: '`5, 5`', hi: '`5, 5`' }, { en: '**`5√2`**', hi: '**`5√2`**' }, { en: '`45° / 135°` equal diagonal legs', hi: '`45° / 135°` समान भुजा त्रिक' }, { en: '`x, x → x√2`', hi: '`x, x → x√2`' }],
      ],
    },
    {
      id: 't3',
      title: { en: 'Table 3: Complete Morning & Evening Shadow Matrix', hi: 'तालिका 3: सुबह व शाम परछाई सम्पूर्ण मैट्रिक्स' },
      headers: {
        en: ['Time & Sun', 'Ground Shadow', 'Shadow Position w.r.t. Person', 'Person’s Facing Direction'],
        hi: ['समय व सूर्य', 'परछाई की दिशा', 'व्यक्ति के सापेक्ष परछाई', 'व्यक्ति का मुख'],
      },
      rows: [
        [{ en: 'Morning (Sun **East**)', hi: 'सुबह (सूर्य **पूर्व**)' }, { en: '**West**', hi: '**पश्चिम**' }, { en: '**Left** (`E → 90° ACW`)', hi: '**बाएँ (Left)** (`E → 90° ACW`)' }, { en: '**North (उत्तर)**', hi: '**उत्तर (North)**' }],
        [{ en: 'Morning (Sun **East**)', hi: 'सुबह (सूर्य **पूर्व**)' }, { en: '**West**', hi: '**पश्चिम**' }, { en: '**Right** (`E → 90° CW`)', hi: '**दाएँ (Right)** (`E → 90° CW`)' }, { en: '**South (दक्षिण)**', hi: '**दक्षिण (South)**' }],
        [{ en: 'Evening (Sun **West**)', hi: 'शाम (सूर्य **पश्चिम**)' }, { en: '**East**', hi: '**पूर्व**' }, { en: '**Right** (`W → 90° CW`)', hi: '**दाएँ (Right)** (`W → 90° CW`)' }, { en: '**North (उत्तर)**', hi: '**उत्तर (North)**' }],
        [{ en: 'Evening (Sun **West**)', hi: 'शाम (सूर्य **पश्चिम**)' }, { en: '**East**', hi: '**पूर्व**' }, { en: '**Left** (`W → 90° ACW`)', hi: '**बाएँ (Left)** (`W → 90° ACW`)' }, { en: '**South (दक्षिण)**', hi: '**दक्षिण (South)**' }],
        [{ en: 'Morning (`Shadow = W`)', hi: 'सुबह (`छाया = W`)' }, { en: '**West**', hi: '**पश्चिम**' }, { en: '**Backside** / **In Front**', hi: '**पीछे** / **सामने**' }, { en: 'Backside → **East** | Front → **West**', hi: 'पीछे → **पूर्व** | सामने → **पश्चिम**' }],
        [{ en: 'Evening (`Shadow = E`)', hi: 'शाम (`छाया = E`)' }, { en: '**East**', hi: '**पूर्व**' }, { en: '**Backside** / **In Front**', hi: '**पीछे** / **सामने**' }, { en: 'Backside → **West** | Front → **East**', hi: 'पीछे → **पश्चिम** | सामने → **पूर्व**' }],
      ],
    },
    {
      id: 't4',
      title: { en: 'Table 4: Special Cases (Clock, Yoga Headstand & Train Smoke)', hi: 'तालिका 4: विशेष प्रकार (घड़ी, शीर्षासन व रेल-धुआँ)' },
      headers: {
        en: ['Pattern', 'Core Rule / Formula', 'Key Exception / Trap', 'Quick Example'],
        hi: ['प्रकार', 'मुख्य सूत्र / नियम', 'मुख्य अपवाद / जाल', 'त्वरित उदाहरण'],
      },
      rows: [
        [{ en: 'Wall Clock Hands', hi: 'घड़ी की सुइयाँ' }, { en: '`12=N, 3=E, 6=S, 9=W` | `:30` → `1:30=NE, 4:30=SE`', hi: '`12=N, 3=E, 6=S, 9=W` | `:30` → `1:30=NE, 4:30=SE`' }, { en: 'At `4:30`, Hour is at `SE` (halfway 4–5)', hi: '`4:30` पर घंटे की सुई `SE` (4-5 के बीच) होती है' }, { en: '`10:30(NW)→N (+45°CW) ⇒ 1:30(NE)→E`', hi: '`10:30→N (+45°CW) ⇒ 1:30→पूर्व`' }],
        [{ en: 'Yoga Headstand', hi: 'योगा शीर्षासन' }, { en: 'Flip Face `180° Opposite`, then normal `L/R`', hi: 'मुख `180° विपरीत` कर सामान्य `L/R` लें' }, { en: 'Never use normal face without swapping `L↔R`', hi: 'बिना पलटे सीधे हाथ की दिशा न चुनें' }, { en: 'Face `W` → Opp `E` + `L` = **North**', hi: 'मुख `W` → विपरीत `E` + `L` = **उत्तर**' }],
        [{ en: 'Train Running + Wind', hi: 'चलती ट्रेन + हवा' }, { en: '`Opposite(Train) + Wind`', hi: '`ट्रेन के विपरीत + हवा`' }, { en: 'Electric train has NO smoke!', hi: 'इलेक्ट्रिक ट्रेन में धुआँ नहीं होता!' }, { en: 'Train `N` + Wind `E` = **`SE`**', hi: 'ट्रेन `N` + हवा `E` = **`SE`**' }],
        [{ en: 'Train Head-Wind / Stopped', hi: 'हेड-विंड / रुकी ट्रेन' }, { en: 'Head-wind = `S/N` | Stopped = `Wind only`', hi: 'हेड-विंड = `S/N` | रुकी = `केवल हवा`' }, { en: 'Head-wind depends on higher speed!', hi: 'हेड-विंड में उत्तर अधिक गति पर निर्भर!' }, { en: 'Stopped face `N`, Wind `E` = **`East`**', hi: 'रुकी ट्रेन (मुख `N`), हवा `E` = **`पूर्व`**' }],
      ],
    },
  ],

  flashcards: [
    {
      front: { en: 'What is the Default Turn Angle when NO angle is mentioned?', hi: 'जब प्रश्न में कोई विशेष कोण न दिया हो, तो Default मोड़ कितना होता है?' },
      back: { en: 'ALWAYS 90° (`R = 90° CW`, `L = 90° ACW`) — even from diagonal directions like NE!', hi: 'सदैव 90° (`R = 90° CW`, `L = 90° ACW`) — भले ही व्यक्ति NE जैसी उप-दिशा में जा रहा हो!' },
    },
    {
      front: { en: 'How do you solve 225R and 200L turns in 3 seconds?', hi: '225 बार दाएँ और 200 बार बाएँ मोड़ को 3 सेकंड में कैसे हल करें?' },
      back: { en: 'Subtract: `225R − 200L = 25R`, then `25 mod 4 = 1R`. Only apply 1 Right turn!', hi: 'घटाएँ: `225R − 200L = 25R`, फिर `25 ÷ 4` से शेषफल `1R` लें!' },
    },
    {
      front: { en: 'What extra step is needed in Type 2 (Finding Initial Direction)?', hi: 'प्रारंभिक दिशा (Type 2) निकालने में कौन-सा अतिरिक्त स्टेप करना होता है?' },
      back: { en: 'After canceling `R/L` pairs, INVERT the remaining net turn (`R ↔ L`, `3R → 3L = 1R`) and apply to the Final Direction!', hi: '`R/L` काटने के बाद शेष मोड़ को उल्टा (`R ↔ L`) करके अंतिम दिशा पर लागू करें!' },
    },
    {
      front: { en: 'How does the Yoga Headstand (Head Down, Legs Up) trick work?', hi: 'योगा शीर्षासन (सिर नीचे, पैर ऊपर) ट्रिक क्या है?' },
      back: { en: 'Take the `180° Opposite` of the given facing direction, then apply normal Left (`90° ACW`) or Right (`90° CW`) — or keep Face and swap `L ↔ R`!', hi: 'मुख को `180° विपरीत` करें और सामान्य `L/R` निकालें (या मुख वही रखकर `L ↔ R` पलटें)!' },
    },
    {
      front: { en: 'What is the 3-step Sun Shadow Formula?', hi: 'परछाई (Shadow) निकालने का 3-चरणीय सीधा सूत्र क्या है?' },
      back: { en: '`Reference Person (whose L/R gets shadow) → Sun (Morning=East, Evening=West) → Hand (L/R) = Reference Face`. Flip `180°` if opposite friend is asked!', hi: '`संदर्भ व्यक्ति → सूर्य (सुबह=पूर्व, शाम=पश्चिम) → हाथ (L/R) = उसका मुख`। दूसरे मित्र के लिए `180°` पलटें!' },
    },
    {
      front: { en: 'Morning/Evening Front-or-Back Shadow rule?', hi: 'सुबह/शाम आगे या पीछे परछाई का नियम क्या है?' },
      back: { en: 'Shadow is ALWAYS directly opposite the Sun (`Morning=West`, `Evening=East`). Morning shadow behind you ⇒ Facing East!', hi: 'परछाई हमेशा सूर्य के ठीक विपरीत होती है (सुबह पश्चिम, शाम पूर्व)। सुबह परछाई पीछे ⇒ मुख पूर्व!' },
    },
    {
      front: { en: 'Train Smoke: Running North + Wind North vs Stopped Train facing North + Wind East?', hi: 'ट्रेन धुआँ: उत्तर चाल + उत्तर हवा बनाम रुकी ट्रेन (मुख उत्तर) + पूर्व हवा?' },
      back: { en: 'Same direction (`N+N`) ⇒ `South or North` (depends on higher speed!). Stopped train ⇒ ignore face, `Smoke = Wind = East`!', hi: 'एक ही दिशा (`N+N`) ⇒ `दक्षिण या उत्तर` (अधिक गति पर निर्भर)! रुकी ट्रेन ⇒ केवल हवा की दिशा (**पूर्व**)!' },
    },
    {
      front: { en: 'Which nested triangles appear in `"1 km N → 45° R 2 km → R 2 km"`?', hi: '`"1 km N → 45° R 2 km → R 2 km"` में कौन-से दो समकोण त्रिभुज बनते हैं?' },
      back: { en: 'First `(2, 2, √8)` aligned due East (`45°+45°=90°`), then `(1, √8, 3)` ⇒ `3 km NE`!', hi: 'पहले `(2, 2, √8)` (पूर्व में, `45°+45°=90°`), फिर `(1, √8, 3)` ⇒ `3 km NE`!' },
    },
  ],
};
