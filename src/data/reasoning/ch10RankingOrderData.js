/**
 * RailwayPrep PRO — Reasoning Mastery Notes
 * Chapter 10: Ranking & Order (क्रम व्यवस्था / रैंकिंग)
 * Complete Bilingual Smart Board Notes covering ALL Ranking Types:
 * 1. Single-Person Total & Reverse-End Rank (Unified "Rank = Distance" & T + 1 Rule)
 * 2. Middle Distance, Distance vs Persons & Multi-Person Chains
 * 3. Maximum vs Minimum (Overlapping Threshold) & "Other Persons" Queue Rule
 * 4. Position Interchange Trick (Increase vs Decrease + 1-Line Formula)
 * 5. Shifting Positions (Old → New, Invalid Overlap Elimination & Same-End T+1 Convert)
 * 6. Exact Middle Person — Least & Max ("Only" vs Open-Ended & Even-Distance Parity Rule)
 * 7. Ratio (Passed/Failed, Boys/Girls), Absent/Failed & Data Sufficiency Traps
 * 8. Relative Comparison Chain (> / < Height, Weight, Marks & Order Chains)
 */

export const CH10_RANKING_ORDER_DATA = {
  id: 'reasoning-ch10-ranking-order',
  chapterNumber: 10,
  trackId: 'track_spatial_puzzle',
  labKey: 'sitting_puzzle_3d',
  pyqHits: 756,
  hero: {
    imageUrl: '/reasoning-notes/track-spatial-puzzle.webp',
    caption: {
      en: 'Ch 10 Spatial Order Engine: Unified Rank = Distance Framework, T + 1 Reverse End, Overlap Threshold, Interchange Swap & Comparison Chains.',
      hi: 'अध्याय 10 स्मार्ट बोर्ड: एकल "Rank = Distance" सूत्र, T + 1 विपरीत छोर, ओवरलैप शर्त, अदला-बदली व तुलनात्मक शृंखला।',
    },
  },
  title: {
    en: 'Ch 10: Ranking & Order (Total, Overlap, Swap, Shift & Comparison Chains)',
    hi: 'अध्याय 10: क्रम व्यवस्था व रैंकिंग (कुल, ओवरलैप, अदला-बदली, खिसकाव व तुलना)',
  },
  subtitle: {
    en: 'Smart Board Complete Class • 8 Rule Modules, Live Overlap Calculator + 23 Curated Dual-Method Questions',
    hi: 'संपूर्ण स्मार्ट बोर्ड नोट्स • 8 कॉन्सेप्ट मॉड्यूल, लाइव ओवरलैप लैब व 23 चयनित प्रश्न (Basic + Smart ट्रिक)',
  },

  weightageBars: [
    {
      label: { en: 'Single-Person Total, Reverse End (T+1) & Middle Distance Chains', hi: 'कुल व्यक्ति (L+R−1), विपरीत छोर (T+1) व मध्य दूरी शृंखला' },
      pct: 32,
      targetSectionId: 'mod-1-total-reverse',
      targetPyqTypeId: 'type-1-total-reverse',
    },
    {
      label: { en: 'Max vs Min Overlapping Threshold, "Other Persons" & Exact Middle Parity', hi: 'अधिकतम बनाम न्यूनतम ओवरलैप शर्त, "अन्य" नियम व सम-दूरी नियम' },
      pct: 28,
      targetSectionId: 'mod-3-max-min-overlap',
      targetPyqTypeId: 'type-3-max-min-overlap',
    },
    {
      label: { en: 'Position Interchange (Increase/Decrease) & Shifting Positions', hi: 'स्थान अदला-बदली (बढ़ना/घटना) व स्थान खिसकाना (Shift)' },
      pct: 24,
      targetSectionId: 'mod-4-interchange',
      targetPyqTypeId: 'type-4-interchange',
    },
    {
      label: { en: 'Ratio (Passed/Boys-Girls), DS Traps & Relative Comparison Chains', hi: 'अनुपात (उत्तीर्ण/लड़के-लड़कियाँ), डेटा पर्याप्तता व तुलनात्मक क्रम' },
      pct: 16,
      targetSectionId: 'mod-8-relative-comparison-chain',
      targetPyqTypeId: 'type-8-relative-comparison-chain',
    },
  ],

  quickRevision60Sec: [
    {
      title: { en: 'Unified "Rank = Distance" & T + 1 Rule', hi: 'एकल "Rank = Distance" व T + 1 सूत्र' },
      targetSectionId: 'mod-1-total-reverse',
      points: {
        en: '• `Rank = Distance` from an end | `Persons Between = Distance − 1` | `Distance = Between + 1`.\n• `Total = (L + R) − 1` or `(Top + Bottom) − 1`.\n• Reverse End: ALWAYS subtract from **`(Total + 1)`**, NEVER from `Total` (`R = (T + 1) − L`)!\n• Vertical Words: `Top / Ahead / Before` = `↑` (Rank 1); `After / Behind / Below` = `↓` (Last).',
        hi: '• `रैंक = छोर से दूरी` | `बीच में व्यक्ति = दूरी − 1` | `दूरी = बीच के व्यक्ति + 1`।\n• `कुल (T) = (L + R) − 1` या `(ऊपर + नीचे) − 1`।\n• विपरीत छोर रैंक: हमेशा **`(कुल + 1)`** से घटाएँ, कभी `कुल` से नहीं (`R = (T + 1) − L`)!\n• ऊर्ध्वाधर शब्द: `ऊपर / आगे / पहले` = `↑` (रैंक 1); `बाद / पीछे / नीचे` = `↓` (अंतिम)।',
      },
    },
    {
      title: { en: 'Max vs Min Overlap & "Other Persons"', hi: 'अधिकतम बनाम न्यूनतम ओवरलैप व "अन्य" नियम' },
      targetSectionId: 'mod-3-max-min-overlap',
      points: {
        en: '• **Max (Non-Overlap)**: `L + R + M` | **Min (Overlap)**: `(L + R) − M − 2`.\n• **Overlap Threshold**: Possible ONLY if `M ≤ min(L, R) − 2` (else `Min = Max`!).\n• **3-Person Queue**: `"other persons"` (अन्य व्यक्ति) FORBIDS overlapping (`40`); without `"other"`, 3rd person overlaps past 1st (`28`)!',
        hi: '• **अधिकतम (अलग-अलग)**: `L + R + M` | **न्यूनतम (ओवरलैप)**: `(L + R) − M − 2`।\n• **ओवरलैप शर्त**: तभी संभव जब `M ≤ छोटी रैंक − 2` (वरना ओवरलैप असंभव!)।\n• **3-व्यक्ति कतार**: `"अन्य व्यक्ति"` होने पर ओवरलैप वर्जित (`40`); बिना `"अन्य"` के ओवरलैप मान्य (`28`)!',
      },
    },
    {
      title: { en: 'Interchange, Shift & Parity Middle Rule', hi: 'अदला-बदली, खिसकाव व सम-दूरी (Parity) नियम' },
      targetSectionId: 'mod-4-interchange',
      points: {
        en: '• **Interchange**: Increase = Non-Overlap; Decrease = Overlap. `Total = P₁′ + P₂ − 1` works for BOTH! `P₂′ = P₂ + (P₁′ − P₁)`.\n• **Shift**: Track `Old → Shifted`; if `L + R > T`, convert both to same end via `(T + 1) − R`.\n• **Exact Middle**: `"Only X"` forces `1` mid person (`Dist = 2`). Without `"only"`, distance `|L+R−(T+1)|` MUST be **EVEN** (`Max = ∞`)!',
        hi: '• **अदला-बदली**: रैंक बढ़े = अलग; घटे = ओवरलैप। दोनों में `कुल = नया P₁ + पुराना P₂ − 1` और `P₂′ = P₂ + Δ`!\n• **खिसकाव**: `पुराना → नया` चिह्नित करें; `L + R > T` होने पर पहले `(T+1)−R` से समान छोर बदलें।\n• **ठीक मध्य**: `"केवल X"` में बीच में `1` (`दूरी = 2`)। बिना `"केवल"` के दूरी **सम (EVEN)** रखनी होती है (`अधिकतम = ∞`)!',
      },
    },
    {
      title: { en: 'Ratio, DS Traps & Comparison Chains', hi: 'अनुपात, डेटा पर्याप्तता व तुलनात्मक शृंखला' },
      targetSectionId: 'mod-7-ratio-ds-traps',
      points: {
        en: '• **Passed-Only List**: `Top + Bottom − 1` gives **Passed Total** only — add **Absent + Failed** for Class Total.\n• **Gender Split**: Ahead of rank `r` = `r − 1`. Include self in gender count before subtracting from total boys/girls!\n• **2-Subject Trap**: Ranks in `Maths` & `Science` cannot be combined ⇒ **Data Insufficient**.\n• **Comparison Chain**: Link `>` / `<` clues into 1 master chain; `"taller than only C"` locks bottom 2 seats!',
        hi: '• **उत्तीर्ण सूची**: `ऊपर + नीचे − 1` केवल **उत्तीर्ण** देता है — कुल कक्षा के लिए **अनुपस्थित + असफल** जोड़ें।\n• **लड़के/लड़कियाँ**: `r` से आगे = `r − 1` छात्र। बाद वाले गिनते समय स्वयं को भी उस वर्ग में गिनें!\n• **2 अलग विषय**: `गणित` व `विज्ञान` की रैंक नहीं जुड़ती ⇒ **डेटा अपर्याप्त**।\n• **तुलना शृंखला**: `>` / `<` जोड़कर एक क्रम बनाएँ; `"केवल C से लंबा"` नीचे के 2 स्थान लॉक करता है!',
      },
    },
  ],

  flowchart: {
    title: { en: 'Exam-Hall Ranking & Order Decision Flowchart', hi: 'एग्ज़ाम-हॉल रैंकिंग और क्रम डिसीजन फ़्लोचार्ट' },
    subtitle: { en: 'Spot the exact pattern out of 8 ranking types → tap any branch to jump', hi: '8 रैंकिंग प्रकारों में से सही पैटर्न पहचानें → सीधे उस मॉड्यूल पर जाने के लिए टैप करें' },
    rootLabel: { en: 'STEP 1: Check What Is Given & Whether Ranks Overlap (L + R vs T)', hi: 'STEP 1: देखें क्या दिया है और क्या रैंक ओवरलैप कर रही हैं (L + R बनाम T)' },
    nodes: [
      {
        id: 'f1',
        step: 'TYPE 1 & 2',
        trigger: { en: '1 person’s L+R given, Reverse End asked, or Middle Distance chain', hi: 'एक व्यक्ति की दोनों रैंक, विपरीत छोर, या मध्य दूरी शृंखला' },
        action: { en: 'Use `Total = L+R−1`, `Other = (T+1)−Given`, and `Between = |R₁−R₂|−1` (`Rank = Distance`).', hi: '`कुल = L+R−1`, `विपरीत = (T+1)−दिया`, व `बीच = |R₁−R₂|−1` (`रैंक = दूरी`) लगाएँ।' },
        formulaChip: { en: 'T = L+R−1 | R = (T+1)−L', hi: 'T = L+R−1 | R = (T+1)−L' },
        targetSectionId: 'mod-1-total-reverse',
        targetPyqTypeId: 'type-1-total-reverse',
        tone: 'saffron',
      },
      {
        id: 'f2',
        step: 'TYPE 3',
        trigger: { en: 'Two people from opposite ends + `M` between → Max / Min / "Other"', hi: 'दोनों छोर से दो व्यक्ति + बीच में `M` → अधिकतम / न्यूनतम / "अन्य"' },
        action: { en: 'Check `M ≤ min(L,R)−2`! If valid: `Min = L+R−M−2`, `Max = L+R+M`. Watch `"other persons"`.', hi: 'पहले `M ≤ छोटी रैंक − 2` जाँचें! `Min = L+R−M−2`, `Max = L+R+M`। `"अन्य"` शब्द परखें।' },
        formulaChip: { en: 'Overlap iff M ≤ min(L,R)−2', hi: 'ओवरलैप शर्त: M ≤ min(L,R)−2' },
        targetSectionId: 'mod-3-max-min-overlap',
        targetPyqTypeId: 'type-3-max-min-overlap',
        tone: 'emerald',
      },
      {
        id: 'f3',
        step: 'TYPE 4',
        trigger: { en: 'Two persons INTERCHANGE (अदला-बदली) their positions', hi: 'जब दो व्यक्ति आपस में स्थान बदलें (Interchange)' },
        action: { en: 'Increase = Separate; Decrease = Overlap. `Total = New(A)+Old(B)−1`; shift `B` by same `Δ`.', hi: 'बढ़े = अलग; घटे = ओवरलैप। दोनों में `कुल = नया(A)+पुराना(B)−1` व समान `Δ` जोड़ें!' },
        formulaChip: { en: 'Total = P₁′ + P₂ − 1 | Δ = P₁′−P₁', hi: 'T = नया P₁ + पुराना P₂ − 1' },
        targetSectionId: 'mod-4-interchange',
        targetPyqTypeId: 'type-4-interchange',
        tone: 'sky',
      },
      {
        id: 'f4',
        step: 'TYPE 5',
        trigger: { en: 'Person SHIFTS `k` places Left/Right (स्थान खिसकाना)', hi: 'कोई व्यक्ति अपने बाएँ/दाएँ `k` स्थान खिसके (Shift)' },
        action: { en: 'Track `Old → New`; if `L+R > T`, convert to same end using `(T+1)−R` first.', hi: '`पुराना → नया` लिखें; `L+R > T` हो तो पहले `(T+1)−R` से एक ही छोर पर लाएँ।' },
        formulaChip: { en: 'Left shift: L↓, R↑ | Right: L↑, R↓', hi: 'बायाँ खिसकाव: L घटे, R बढ़े' },
        targetSectionId: 'mod-5-shifting',
        targetPyqTypeId: 'type-5-shifting',
        tone: 'violet',
      },
      {
        id: 'f5',
        step: 'TYPE 6',
        trigger: { en: 'Exact Middle Person (`"Only X"` vs open-ended `"X in middle"`)', hi: 'ठीक बीच में व्यक्ति (`"केवल X"` बनाम बिना `"केवल"` वाला प्रश्न)' },
        action: { en: '`"Only"` → `Dist = 2`. Without `"Only"` → Parity Rule (`Dist` MUST be EVEN; `Max = ∞`).', hi: '`"केवल"` → `दूरी = 2`। बिना `"केवल"` → दूरी सम (EVEN) रखें (`अधिकतम = ∞`)।' },
        formulaChip: { en: '|L+R−(T+1)| = EVEN ≥ 2', hi: '|L+R−(T+1)| = सम (EVEN)' },
        targetSectionId: 'mod-6-exact-middle-parity',
        targetPyqTypeId: 'type-6-exact-middle-parity',
        tone: 'saffron',
      },
      {
        id: 'f6',
        step: 'TYPE 7 & 8',
        trigger: { en: 'Passed/Failed Ratio, Boys/Girls, 2-Subjects OR `>` / `<` Height Chain', hi: 'उत्तीर्ण/अनुपात, लड़के-लड़कियाँ, 2-विषय या ऊँचाई/अंक तुलना शृंखला' },
        action: { en: 'Add Absent+Failed; reject 2 different subject lists; link `>`/`<` inequalities.', hi: 'अनुपस्थित+असफल जोड़ें; 2 अलग विषयों पर DS अपर्याप्त मानें; `>`/`<` शृंखला जोड़ें।' },
        formulaChip: { en: 'Same List Only | Link > Chains', hi: 'एक ही सूची अनिवार्य | > शृंखला' },
        targetSectionId: 'mod-7-ratio-ds-traps',
        targetPyqTypeId: 'type-7-ratio-ds-traps',
        tone: 'emerald',
      },
    ],
  },

  decisionMatrix: {
    title: { en: '5-Second Ranking Decision Matrix', hi: '5-सेकंड रैंकिंग डिसीजन मैट्रिक्स' },
    rows: [
      {
        trigger: { en: 'Total `T` and Left rank `L` given; Right rank `R` asked', hi: 'कुल `T` व बाएँ से रैंक `L` दी हो और दाएँ से रैंक `R` पूछी हो' },
        firstCheck: { en: 'Compute `(T + 1) − L` immediately (never `T − L`)', hi: 'सीधे `(T + 1) − L` निकालें (कभी `T − L` न करें)' },
        avoid: { en: 'Subtracting `L` directly from `T` (which counts persons right, missing the person themself!)', hi: 'सीधे `T − L` घटा देना (यह उस व्यक्ति के दाएँ लोग गिनता है, उसकी रैंक नहीं!)' },
      },
      {
        trigger: { en: 'Minimum persons asked with `L`, `R`, and middle count `M`', hi: '`L`, `R` व मध्य `M` देकर न्यूनतम संख्या पूछी गई हो' },
        firstCheck: { en: 'Check `M ≤ min(L, R) − 2` BEFORE applying `L + R − M − 2`', hi: 'सूत्र `L + R − M − 2` लगाने से पहले जाँचें कि `M ≤ छोटी रैंक − 2` है या नहीं' },
        avoid: { en: 'Blindly applying `L + R − M − 2` when overlap is impossible (`Min` can NEVER be `< max(L,R)`)', hi: 'ओवरलैप असंभव होने पर भी `L + R − M − 2` लगाकर उत्तर `< max(L,R)` ले आना' },
      },
      {
        trigger: { en: '3-person queue (`P, Q, R` or `A, B, C`) asking minimum people', hi: '3 व्यक्तियों वाली कतार (`P, Q, R` / `A, B, C`) में न्यूनतम पूछा हो' },
        firstCheck: { en: 'Scan for the single word **`"other"` (`अन्य`)** between Q & R!', hi: 'कतार प्रश्न में **`"अन्य"` (`other`)** शब्द की उपस्थिति पहले जाँचें!' },
        avoid: { en: 'Overlapping Q & R when `"other persons"` is written (causes double counting violation)', hi: '`"अन्य व्यक्ति"` लिखे होने पर भी ओवरलैप कर देना' },
      },
      {
        trigger: { en: 'Exact middle person without the word `"only"` (e.g., `"Rohan is in middle"`)', hi: 'ठीक बीच में व्यक्ति बिना `"केवल"` शब्द के दिया हो' },
        firstCheck: { en: 'Test `T = max(L, R)` for EVEN distance `|L+R−(T+1)|`; if odd, use `max(L, R) + 1`. For Max, mark `CBD`!', hi: '`T = max(L,R)` पर दूरी सम (EVEN) जाँचें; विषम हो तो `+1` बढ़ाएँ। अधिकतम में `निर्धारित नहीं`!' },
        avoid: { en: 'Assuming only `1` person sits between them when `"only"` is missing', hi: '`"केवल"` न होने पर भी बीच में केवल `1` व्यक्ति मान लेना' },
      },
      {
        trigger: { en: 'Same person’s ranks given in two different subjects (`Maths` & `Science`)', hi: 'एक ही छात्र की रैंक दो अलग-अलग विषयों (`गणित` व `विज्ञान`) में दी हो' },
        firstCheck: { en: 'Check if total class strength is identical & whether list covers same ranking — if not, pick **Data Insufficient**!', hi: 'दो अलग विषय/परीक्षा सूची होने पर सीधे **डेटा अपर्याप्त (Data Insufficient)** चुनें!' },
        avoid: { en: 'Adding `23 + 27 − 1 = 49` across two unrelated rank lists', hi: 'दो अलग-अलग विषयों की रैंक में `23 + 27 − 1` लगा देना' },
      },
    ],
  },

  trapAlerts: [
    {
      title: { en: 'The `(Total + 1)` Subtraction Trap', hi: '`(Total + 1)` से घटाने का अनिवार्य नियम' },
      detail: { en: '*अगर Position Left से पता हो और Right से Position निकालना हो, तो Total से `−` नहीं करते बल्कि ==`(Total + 1)`== से `−` करते हैं।* (`T − L` only tells how many stand *after* the person, NOT their rank!)', hi: '*यदि बाएँ से स्थान पता हो और दाएँ से निकालना हो, तो कभी `Total` से न घटाएँ — हमेशा ==`(Total + 1)`== से घटाएँ।* (`T − L` केवल बाद वाले व्यक्ति देता है!)' },
    },
    {
      title: { en: '`"Other Persons"` vs Without `"Other"` Queue Trap', hi: '`"अन्य व्यक्ति"` (Other) बनाम सामान्य कतार का जाल' },
      detail: { en: 'In identical numbers (`5` b/w `P–Q`, `8` b/w `Q–R`, `3` ahead, `21` behind): WITH ==`"other persons"`==, overlap is forbidden (Min = **40**); WITHOUT `"other"`, `C` overlaps `A` (Min = **28**)!', hi: 'बिल्कुल एक जैसे आंकड़ों में भी: यदि ==`"अन्य व्यक्ति"`== लिखा है तो ओवरलैप नहीं होगा (न्यूनतम = **40**); बिना `"अन्य"` के ओवरलैप होगा (न्यूनतम = **28**)।' },
    },
    {
      title: { en: '`"Only X in Middle"` vs Open-Ended Middle (Parity Trap)', hi: '`"केवल X बीच में"` बनाम बिना `"केवल"` (सम-दूरी Parity जाल)' },
      detail: { en: '`"Only Rohan"` forces `1` middle person (`Dist = 2`). Without `"only"`, ANY odd middle count (`1, 3, 5...`) works ⇒ **Maximum = Cannot be determined**, and **Minimum** requires EVEN distance `|L + R − (T + 1)|` (`≥ 2`) with `T ≥ max(L, R)`!', hi: '`"केवल रोहन"` में ठीक `1` मध्य व्यक्ति (`दूरी = 2`) होता है। बिना `"केवल"` के बीच की दूरी **सम (EVEN)** रखनी होती है (`अधिकतम = ∞`, और न्यूनतम में `T ≥ max(L, R)` + सम दूरी देखें)!' },
    },
    {
      title: { en: 'Two Different Subjects / Passed-Only List Trap', hi: 'दो अलग विषय व "केवल उत्तीर्ण" सूची का जाल' },
      detail: { en: 'Ranks among **passed students** give Passed count only (never forget Absent + Failed!). And ranks across **two different subjects** (Maths top vs Science bottom) ALWAYS yield **Data is Insufficient**!', hi: '**उत्तीर्ण छात्रों** की रैंक से केवल पास छात्र निकलते हैं (अनुपस्थित व फेल जोड़ना न भूलें)। और दो अलग विषयों (`गणित` बनाम `विज्ञान`) में कुल संख्या **निर्धारित नहीं (Data Insufficient)** होती है!' },
    },
  ],

  sections: [
    {
      id: 'mod-1-total-reverse',
      number: '10.1',
      shortLabel: '10.1 Total & T+1',
      pyqTypeId: 'type-1-total-reverse',
      title: {
        en: 'Module 1: Unified "Rank = Distance" Framework & Type 1 (Total & Reverse End)',
        hi: 'मॉड्यूल 1: एकल "Rank = Distance" सूत्र व टाइप-1 (कुल व्यक्ति व विपरीत छोर)',
      },
      summaryTag: {
        en: 'Core row/column formulas, (T + 1) subtraction rule, and Rank ↔ Distance conversion.',
        hi: 'क्षैतिज/ऊर्ध्वाधर सूत्र, (T + 1) घटाव नियम और रैंक ↔ दूरी रूपांतरण।',
      },
      boardCards: [
        {
          id: 'c10-1-unified',
          title: { en: '1. Unified "Rank = Distance" Framework & Directional Vocabulary', hi: '1. एकल "Rank = Distance" सिद्धांत व दिशात्मक शब्दावली' },
          formula: 'Rank = Distance from End  |  Persons Between = Distance − 1  |  Total Persons = Total Row Distance − 1',
          points: [
            { en: '**Golden Equivalence**: Treat any person’s rank from an end as their **Distance** from that end (`L end` to `R end`, or `Top` to `Bottom`).', hi: '**मुख्य नियम**: किसी भी छोर से रैंक को उस छोर से **दूरी (Distance)** मानें (`बायाँ छोर ↔ दायाँ छोर` या `ऊपर ↔ नीचे`)।' },
            { en: '**Conversion Laws**: `Persons (between two points) = Distance − 1`; conversely, `Distance (between two points) = Persons between + 1`.', hi: '**रूपांतरण सूत्र**: `दो बिंदुओं के बीच व्यक्ति = दूरी − 1`; और `दो बिंदुओं के बीच दूरी = बीच के व्यक्ति + 1`।' },
            { en: '**Total Persons**: `Total Persons in Row = Total Distance (L end to R end) − 1` (works seamlessly across multi-segment chains!).', hi: '**कुल व्यक्ति**: `पंक्ति में कुल व्यक्ति = कुल दूरी (बायाँ छोर से दायाँ छोर) − 1`।' },
            { en: '**Vertical Vocabulary**: **ऊपर / आगे / पहले (`Top / Ahead / Before`)** = `↑` (towards Rank 1); **बाद में / पीछे / नीचे (`After / Behind / Below`)** = `↓` (towards Last Rank).', hi: '**ऊर्ध्वाधर शब्द-मानचित्र**: **ऊपर / आगे / पहले (`Top / Ahead / Before`)** = `↑` (रैंक 1 की ओर); **बाद में / पीछे / नीचे (`After / Behind / Below`)** = `↓` (अंतिम रैंक की ओर)।' },
          ],
        },
        {
          id: 'c10-1-type1',
          title: { en: '2. Type-1: Single-Person Total (`L + R − 1`) & Reverse-End (`T + 1`)', hi: '2. टाइप-1: कुल व्यक्ति (`L + R − 1`) व विपरीत छोर (`T + 1` नियम)' },
          formula: 'Total = (L + R) − 1 = (Top + Bottom) − 1   |   L = (T + 1) − R   |   Other End = (T + 1) − Given End',
          points: [
            { en: '**Why Subtract 1?**: The same person is counted **twice** — once from the Left/Top end and once from the Right/Bottom end — so subtract `1`.', hi: '**1 क्यों घटाते हैं?**: एक ही व्यक्ति को दोनों छोर (बाएँ/ऊपर और दाएँ/नीचे) से **दो बार** गिन लिया जाता है, इसलिए `1` घटाते हैं।' },
            { en: '**Reverse-End Formula**: `L = (T + 1) − R`, `R = (T + 1) − L`, `Top = (T + 1) − Bottom`, `Bottom = (T + 1) − Top`.', hi: '**विपरीत छोर सूत्र**: `L = (T + 1) − R`, `R = (T + 1) − L`, `Top = (T + 1) − Bottom`, `Bottom = (T + 1) − Top`।' },
          ],
          trap: {
            en: 'Critical `(T + 1)` Warning: *अगर Position Left से पता हो और Right से निकालना हो, तो Total से `−` नहीं करते बल्कि ==`(Total + 1)`== से `−` करते हैं!*',
            hi: 'अति-महत्वपूर्ण चेतावनी: *यदि एक छोर से स्थान पता हो और दूसरे छोर से स्थान निकालना हो, तो कभी `Total` से न घटाएँ — सदैव ==`(Total + 1)`== से घटाएँ!*',
          },
          example: {
            title: { en: 'Class of 60 students, Rupali is 10th from Top → Rank from Bottom?', hi: '60 विद्यार्थियों की कक्षा में रूपाली ऊपर से 10वीं है → नीचे से स्थान?' },
            basic: {
              en: 'Students below Rupali = `60 − 10 = 50`.\nTherefore Rupali’s rank from Bottom = `50 + 1` = **51st**.',
              hi: 'रूपाली के नीचे विद्यार्थी = `60 − 10 = 50`।\nअतः नीचे से रूपाली का स्थान = `50 + 1` = **51वां**।',
            },
            smart: {
              en: '`Bottom = (T + 1) − Top = (60 + 1) − 10 = 61 − 10` = **51st** (1-line solve!).',
              hi: '`नीचे से स्थान = (T + 1) − ऊपर = 61 − 10` = **51वां**!',
            },
          },
        },
      ],
    },

    {
      id: 'mod-2-middle-distance-chain',
      number: '10.2',
      shortLabel: '10.2 Middle & Chain',
      pyqTypeId: 'type-2-middle-distance-chain',
      title: {
        en: 'Module 2: Type 2 — Middle Distance, Same-End Gap & Multi-Person Chains',
        hi: 'मॉड्यूल 2: टाइप-2 — मध्य दूरी, समान-छोर अंतर व बहु-व्यक्ति शृंखला',
      },
      summaryTag: {
        en: 'Compute middle counts from same end (|R1 − R2| − 1), exact midpoint C, and multi-person chains.',
        hi: 'एक ही छोर से बीच के व्यक्ति (|R₁−R₂|−1), ठीक मध्य बिंदु C व बहु-व्यक्ति शृंखला हल।',
      },
      boardCards: [
        {
          id: 'c10-2-mid',
          title: { en: '1. Same-End Middle Formula, Relative Placement & Exact Midpoint', hi: '1. समान-छोर मध्य सूत्र, सापेक्ष स्थान व ठीक मध्य नियम' },
          formula: 'Same-End Between = |R₁ − R₂| − 1   |   Exact Middle C: Distance(A, C) = Distance(C, B)',
          points: [
            { en: '**Same-End Middle Persons**: When both ranks `R₁, R₂` are from the **same end** (both Left or both Right), `Persons between = |R₁ − R₂| − 1`.', hi: '**समान-छोर मध्य व्यक्ति**: जब दोनों रैंक **एक ही छोर** (दोनों बाएँ या दोनों दाएँ) से हों, तब `बीच के व्यक्ति = |R₁ − R₂| − 1`।' },
            { en: '**Relative Placement (`k`-th Left/Right)**: `"X is k-th to the right of Y"` ⇒ `Distance(Y → X) = k` (`k − 1` persons between); `"X is k-th to the left of Y"` ⇒ `Distance(X → Y) = k`.', hi: '**सापेक्ष स्थान**: `"X, Y के दाएँ से k-वां"` ⇒ `दूरी(Y → X) = k` (बीच में `k−1` व्यक्ति); `"बाएँ से k-वां"` ⇒ `दूरी(X → Y) = k`।' },
            { en: '**Exact Middle (`C` exactly between `A` & `B`)**: `Distance(A, C) = Distance(C, B)` (equal persons on both sides of `C`).', hi: '**ठीक बीच (`C`, `A` व `B` के ठीक मध्य)**: `दूरी(A, C) = दूरी(C, B)` (`C` के दोनों ओर बराबर व्यक्ति होंगे)।' },
            { en: '**Chain Conflict Check**: Before summing segment distances (`15 + 4 + 5 + 16`), verify relative order (`Ravi — Deepak — Amit`) satisfies every left/right clue!', hi: '**दिशा संगति जाँच**: सभी दूरियाँ जोड़ने से पहले सुनिश्चित करें कि क्रम (`रवि — दीपक — अमित`) हर बाएँ/दाएँ शर्त को संतुष्ट करता है!' },
          ],
          example: {
            title: { en: 'A 10th Top, B 15th Bottom, C 18th Top (exactly between A & B) → Total?', hi: 'A ऊपर से 10वां, B नीचे से 15वां, C ऊपर से 18वां (A व B के ठीक बीच) → कुल?' },
            basic: {
              en: 'From `A (10th)` to `C (18th)`, distance = `18 − 10 = 8` (`7` persons between `A` & `C`).\nSince `C` is in the exact middle, `7` persons sit between `C` & `B` (distance = `8`), so `B` is `18 + 8 = 26th` from Top.\n`Total = 26 + 15 − 1` = **40**.',
              hi: '`A (10)` से `C (18)` की दूरी = `18 − 10 = 8` (बीच में `7` व्यक्ति)।\n`C` ठीक बीच में होने से `C` व `B` की दूरी भी `8` होगी ⇒ `B` ऊपर से `18 + 8 = 26वां`।\n`कुल = 26 + 15 − 1` = **40**।',
            },
            smart: {
              en: 'Distance Line: `10 (Top→A) + 8 (A→C) + 8 (C→B) + 15 (B→Bot) = 41`.\n`Total Persons = Total Dist − 1 = 41 − 1` = **40**!',
              hi: 'कुल दूरी लाइन: `10 + 8 + 8 + 15 = 41`।\n`कुल व्यक्ति = 41 − 1` = **40**!',
            },
          },
        },
      ],
    },

    {
      id: 'mod-3-max-min-overlap',
      number: '10.3',
      shortLabel: '10.3 Max/Min',
      pyqTypeId: 'type-3-max-min-overlap',
      title: {
        en: 'Module 3: Type 3 — Max vs Min (Overlap Threshold) & "Other Persons" Rule',
        hi: 'मॉड्यूल 3: टाइप-3 — अधिकतम बनाम न्यूनतम ओवरलैप शर्त व "अन्य व्यक्ति" नियम',
      },
      summaryTag: {
        en: 'Apply Max vs Min formulas, test the overlap feasibility condition, and distinguish "other persons".',
        hi: 'अधिकतम व न्यूनतम सूत्र, ओवरलैप संभव होने की सीमा-शर्त और 3-व्यक्ति कतार में "अन्य" का अंतर।',
      },
      boardCards: [
        {
          id: 'c10-3-maxmin',
          title: { en: '1. Maximum vs Minimum Formulas & Overlap Threshold Check', hi: '1. अधिकतम बनाम न्यूनतम सूत्र व ओवरलैप सीमा-शर्त' },
          formula: 'Max (Non-Overlap) = L + R + M   |   Min (Overlap) = (L + R) − M − 2   [Valid ONLY if M ≤ min(L, R) − 2]',
          points: [
            { en: '**Maximum (Non-Overlapping / Separate)**: Neither person crosses the other — `Max Total = L + R + M` (equivalently `(L + (M + 1) + R) − 1`).', hi: '**अधिकतम (अलग-अलग / बिना क्रॉस)**: दोनों व्यक्ति अलग हिस्से में बैठते हैं — `Max = L + R + M`।' },
            { en: '**Minimum (Overlapping / Crossed)**: Left-rank person sits right of Right-rank person — `Min Total = (L + R) − M − 2` (equivalently `(L + [R − (M + 1)]) − 1`).', hi: '**न्यूनतम (ओवरलैपिंग / क्रॉस)**: दोनों एक-दूसरे को पार कर बैठते हैं — `Min = (L + R) − M − 2`।' },
            { en: '**Overlap Feasibility Threshold (CRITICAL!)**: Overlapping is mathematically possible **ONLY when `M ≤ min(L, R) − 2`** (equivalently `Min Total ≥ max(L, R)`). If `M > min(L, R) − 2`, overlap is **impossible** (both Max and Min equal `L + R + M`)!', hi: '**ओवरलैप सीमा-शर्त (अति-महत्वपूर्ण!)**: ओवरलैप **केवल तभी संभव** है जब `M ≤ छोटी रैंक − 2` हो (अर्थात `न्यूनतम कुल ≥ बड़ी रैंक`)! अन्यथा ओवरलैप **असंभव** है।' },
            { en: '**Forced Overlap Trigger**: If the problem explicitly states that `"R-person sits to the left of L-person"`, overlapping is **forced**!', hi: '**बाध्य ओवरलैप**: यदि प्रश्न कहे कि `R वाला व्यक्ति L वाले व्यक्ति के बाएँ बैठा है`, तो ओवरलैप अनिवार्य है!' },
          ],
        },
        {
          id: 'c10-3-other',
          title: { en: '2. 3-Person Queue: `"Other Persons"` vs Without `"Other"` Exception', hi: '2. 3-व्यक्ति कतार: `"अन्य व्यक्ति"` (Other) बनाम सामान्य नियम' },
          formula: 'WITH "other persons" → Non-Overlapping (Separate)   |   WITHOUT "other" → Overlap Allowed (Smaller Min!)',
          points: [
            { en: '**WITH `"other persons"` (`अन्य व्यक्ति`)**: When `"8 other persons between Q and R"` is written, previously counted persons (`P` and the `5` between `P–Q`) **cannot** be reused inside those `8` — `P, Q, R` MUST stand separately!', hi: '**`"अन्य व्यक्ति"` (`other`) सहित**: `"Q और R के बीच 8 अन्य व्यक्ति"` लिखने का अर्थ है कि `P` और `P–Q` वाले 5 लोग इन 8 में गिने नहीं जा सकते — सभी अलग-अलग बैठेंगे!' },
            { en: '**WITHOUT `"other"`**: When `"other"` is omitted (`"8 persons between B and C"`), `C` can overlap past `A` so `A` and the `5` (`A–B`) persons sit **inside** the `8` (`B–C`) gap, yielding a much smaller minimum!', hi: '**बिना `"अन्य"` के**: केवल `"B और C के बीच 8 व्यक्ति"` लिखा हो, तो `C`, `A` को पार कर आगे बैठ सकता है जिससे `A` व बीच के 5 लोग उन 8 में शामिल हो जाएँगे — और छोटा न्यूनतम उत्तर मिलेगा!' },
          ],
          example: {
            title: { en: '5 b/w P–Q, 8 (other vs normal) b/w Q–R, 3 ahead of R, 21 behind P → Min?', hi: 'P–Q के बीच 5, Q–R के बीच 8 (अन्य बनाम सामान्य), R से आगे 3, P के पीछे 21 → न्यूनतम?' },
            basic: {
              en: '• **With `"other"`**: Non-overlapping `Back — P — Q — R — Front`:\n`21 + 1(P) + 5 + 1(Q) + 8 + 1(R) + 3` = **40**.\n• **Without `"other"`**: Overlap `Front — C — A — B — Back` (`Dist B–C = 9`, `A–B = 6` ⇒ `C–A = 3`):\n`3 + 1(C) + 2 + 1(A) + 21` = **28**.',
              hi: '• **`"अन्य"` सहित**: बिना ओवरलैप `21 + 1(P) + 5 + 1(Q) + 8 + 1(R) + 3` = **40**।\n• **बिना `"अन्य"` के**: ओवरलैप `Front — C — A — B — Back` (`B–C = 9`, `A–B = 6` ⇒ `C–A = 3`):\n`3 + 1(C) + 2 + 1(A) + 21` = **28**।',
            },
            smart: {
              en: 'Distance trick:\n• **With `"other"`**: `(22 + 6 + 9 + 4) − 1 = 41 − 1` = **40**.\n• **Without `"other"`**: `[4 + (9 − 6) + 22] − 1 = 29 − 1` = **28**!',
              hi: 'दूरी शॉर्टकट:\n• **`"अन्य"` सहित**: `(22 + 6 + 9 + 4) − 1` = **40**।\n• **बिना `"अन्य"` के**: `[4 + (9 − 6) + 22] − 1` = **28**!',
            },
          },
        },
      ],
    },

    {
      id: 'mod-4-interchange',
      number: '10.4',
      shortLabel: '10.4 Swap',
      pyqTypeId: 'type-4-interchange',
      title: {
        en: 'Module 4: Type 4 — Position Interchange Trick (Increase vs Decrease)',
        hi: 'मॉड्यूल 4: टाइप-4 — स्थान अदला-बदली ट्रिक (रैंक बढ़ना बनाम घटना)',
      },
      summaryTag: {
        en: 'Identify Non-Overlapping (Increase) vs Overlapping (Decrease), and solve Total, New Rank & Middle in 1 line.',
        hi: 'रैंक बढ़ना (अलग) बनाम घटना (ओवरलैप) पहचानें और कुल, नई रैंक व मध्य व्यक्ति 1 लाइन में निकालें।',
      },
      boardCards: [
        {
          id: 'c10-4-swap',
          title: { en: '1. Increase vs Decrease Diagram Rule & 3 Master Formulas', hi: '1. रैंक बढ़ना बनाम घटना नियम व 3 मुख्य सूत्र' },
          formula: 'Total = (P₁′ + P₂) − 1   |   P₂′ = P₂ + (P₁′ − P₁)   |   Persons Between = |P₁′ − P₁| − 1',
          points: [
            { en: '**Diagram Rule (Increase vs Decrease)**:\n• *जब Position **Increase (बढ़ेगी)** हो तो दोनों व्यक्ति **अलग-अलग (Non-Overlapping)** बैठेंगे।*\n• *जब Position **Decrease (कम)** हो तब दोनों व्यक्ति **Overlap** करेंगे।*', hi: '**चित्र नियम (बढ़ना बनाम घटना)**:\n• *जब स्थान **बढ़े (Increase)** तो दोनों व्यक्ति **अलग-अलग (Non-Overlapping)** बैठते हैं।*\n• *जब स्थान **घटे (Decrease)** तो दोनों व्यक्ति **ओवरलैप (Overlap)** करते हैं।*' },
            { en: '**Universal Total Formula**: `Total = (New Rank of Person 1 + Old Rank of Person 2) − 1` (`P₁′ + P₂ − 1`). Works identically for **BOTH** Increase and Decrease cases because Person 1 now occupies Person 2’s exact seat!', hi: '**सार्वभौमिक कुल सूत्र**: `कुल = (व्यक्ति 1 की नई रैंक + व्यक्ति 2 की पुरानी रैंक) − 1` — यह दोनों (बढ़ने व घटने) केस में काम करता है!' },
            { en: '**Other Person’s New Rank**: Both swapped persons experience the **same signed shift** `Δ = P₁′ − P₁`: `P₂′ = P₂ + Δ` (increase by same `+Δ` or decrease by same `−Δ`)!', hi: '**दूसरे व्यक्ति की नई रैंक**: दोनों में समान परिवर्तन `Δ = P₁′ − P₁` होता है, अतः `दूसरा नया = पुराना P₂ + Δ`!' },
            { en: '**Middle Persons**: `Persons Between = |P₁′ − P₁| − 1` (since distance shifted equals gap between seats).', hi: '**बीच में व्यक्ति**: `मध्य व्यक्ति = |नया P₁ − पुराना P₁| − 1`!' },
          ],
          example: {
            title: { en: 'Indu 7th L, Jaya 9th R → Swap → Indu becomes 17th L. Total & Jaya’s new rank?', hi: 'इन्दु 7वीं L, जया 9वीं R → अदला-बदली → इन्दु 17वीं L। कुल व जया का नया स्थान?' },
            basic: {
              en: 'Indu’s rank increases (`7 → 17`), so they sit separately (`Δ = 17 − 7 = +10`, meaning `9` persons between them).\nIndu sits on Jaya’s seat (`17th` L and `9th` R) ⇒ `Total = 17 + 9 − 1` = **25**.\nJaya shifts `+10` to `9 + 10` = **19th** from Right.',
              hi: 'इन्दु की रैंक बढ़ी (`7 → 17`), अतः दोनों अलग बैठे हैं (`Δ = +10`)।\nअब जया की सीट दोनों ओर से पता है (`17वीं L` व `9वीं R`) ⇒ `कुल = 17 + 9 − 1` = **25**।\nजया भी `+10` बढ़कर `9 + 10` = **दाएँ से 19वीं** होगी।',
            },
            smart: {
              en: '`Total = (New Indu + Old Jaya) − 1 = (17 + 9) − 1` = **25**!\n`Jaya′ = 9 + (17 − 7)` = **19th R** | `Middle = |17 − 7| − 1` = **9**.',
              hi: '`कुल = (इन्दु नया + जया पुराना) − 1 = 17 + 9 − 1` = **25**!\n`जया नया = 9 + 10` = **19वां** | `मध्य = 10 − 1` = **9**।',
            },
          },
        },
      ],
    },

    {
      id: 'mod-5-shifting',
      number: '10.5',
      shortLabel: '10.5 Shifting',
      pyqTypeId: 'type-5-shifting',
      title: {
        en: 'Module 5: Type 5 — Shifting Positions (Old → New & Overlap Same-End Convert)',
        hi: 'मॉड्यूल 5: टाइप-5 — स्थान खिसकाना (`Old → Shifted` व ओवरलैप रूपांतरण)',
      },
      summaryTag: {
        en: 'Track old vs shifted marks, eliminate invalid overlap directions, and convert overlapping L/R via (T+1).',
        hi: 'पुराना व खिसका हुआ स्थान चिह्नित करें, असंभव केस काटें और ओवरलैप में (T+1)−R लगाएँ।',
      },
      boardCards: [
        {
          id: 'c10-5-shift',
          title: { en: '1. Shift Tracking Rules & Overlapping Same-End Conversion', hi: '1. खिसकाव नियम व ओवरलैप में समान-छोर रूपांतरण' },
          formula: 'Shift Left k: L_new = L_old − k   |   Shift Right k: L_new = L_old + k   |   If L + R > T: Convert via (T + 1) − R',
          points: [
            { en: '**Mark Old & New Separately**: Always label original (`K, T, P`) and shifted (`K′, T′, P′`) marks clearly on your line diagram!', hi: '**पुराना व नया अलग लिखें**: रेखा पर हमेशा मूल (`K, T, P`) और खिसके हुए (`K′, T′, P′`) बिंदु अलग-अलग दर्शाएँ।' },
            { en: '**Direction Effect**: Shifting **towards Left** decreases Left-end rank and increases Right-end rank; shifting **towards Right** does the opposite.', hi: '**खिसकने का प्रभाव**: **बाएँ खिसकने** पर बायाँ रैंक घटता है (और दायाँ बढ़ता है); **दाएँ खिसकने** पर ठीक उल्टा होता है।' },
            { en: '**Invalid Overlap Elimination**: When `"Prakash moves 3 places towards Gagan (5th L) and reaches 10th L"`, Prakash MUST have started **right of Gagan** (`13th L`), because moving towards Gagan from `< 5` could never reach `10`!', hi: '**असंभव केस हटाना**: यदि गगन `5वां L` है और प्रकाश `3` स्थान गगन की तरफ खिसककर `10वां L` हो जाए, तो प्रकाश गगन के दाएँ (`13वें`) से बाएँ खिसका है!' },
            { en: '**Overlap Same-End Convert (`L + R > T`)**: E.g., `Total = 16`, Mohit `10th L`, Sumit `10th R`. Since `10 + 10 = 20 > 16`, they **overlap**! Convert Sumit to Left end first: `Sumit(L) = (16 + 1) − 10 = 7th L` ⇒ Mohit is `3` right of Sumit, and Deepak (`4` right of Mohit) is `3 + 4 = 7th` right of Sumit!', hi: '**ओवरलैप रूपांतरण (`L + R > T`)**: जैसे कुल `16`, मोहित `10वां L`, सुमित `10वां R`। यहाँ `10 + 10 > 16` अर्थात **ओवरलैप**! पहले सुमित को बाएँ बदलें: `17 − 10 = 7वां L` ⇒ मोहित सुमित से `3` दाएँ, और दीपक (मोहित से `4` दाएँ) सुमित से `3 + 4 = 7वां` दाएँ होगा!' },
          ],
          example: {
            title: { en: 'Row of 40 girls: Komal moves 4 Left → 10th L. Rina is 3rd right of Komal’s old seat → Rina from R?', hi: '40 लड़कियाँ: कोमल 4 बाएँ खिसककर 10वीं L हुई। रीना, कोमल के मूल स्थान से 3 दाएँ → दाएँ से रीना?' },
            basic: {
              en: 'Komal’s shifted `K′ = 10th L` ⇒ original `K = 10 + 4 = 14th L`.\nRina is 3rd right of `K` ⇒ `Rina(L) = 14 + 3 = 17th L`.\nGirls right of Rina = `40 − 17 = 23` ⇒ `Rina(R) = 23 + 1` = **24th**.',
              hi: 'कोमल का नया स्थान `10वां L` ⇒ मूल स्थान `10 + 4 = 14वां L`।\nरीना मूल से `3` दाएँ ⇒ `रीना(L) = 14 + 3 = 17वां L`।\nरीना के दाएँ लड़कियाँ = `40 − 17 = 23` ⇒ दाएँ से स्थान = **24वां**।',
            },
            smart: {
              en: '`Rina(L) = 10 + 4 + 3 = 17`.\nBy `(T + 1)` rule: `Rina(R) = (40 + 1) − 17 = 41 − 17` = **24th**!',
              hi: '`रीना(L) = 10 + 4 + 3 = 17`।\n`(T + 1)` नियम: `41 − 17` = **24वां**!',
            },
          },
        },
      ],
    },

    {
      id: 'mod-6-exact-middle-parity',
      number: '10.6',
      shortLabel: '10.6 Parity',
      pyqTypeId: 'type-6-exact-middle-parity',
      title: {
        en: 'Module 6: Type 6 — Exact Middle Person ("Only" vs Open-Ended & Parity Rule)',
        hi: 'मॉड्यूल 6: टाइप-6 — ठीक बीच में व्यक्ति ("केवल" बनाम सामान्य व सम-दूरी नियम)',
      },
      summaryTag: {
        en: 'Distinguish "only X" (fixed 1 middle person) from open-ended middle (EVEN distance parity rule & Max = ∞).',
        hi: '"केवल X" (निश्चित 1 बीच में) तथा बिना "केवल" वाले प्रश्नों में सम-दूरी (Parity) नियम व अधिकतम = ∞ समझें।',
      },
      boardCards: [
        {
          id: 'c10-6-only',
          title: { en: '1. Case A (`"Only X"` Between) vs Case B (Without `"Only"` — Parity Rule)', hi: '1. केस A (`"केवल X"`) बनाम केस B (बिना `"केवल"` — सम-दूरी नियम)' },
          formula: '"Only X" → M = 1 (Dist = 2): Min = L+R−3, Max = L+R+1   |   No "Only" → |L+R−(T+1)| = EVEN ≥ 2, Max = ∞',
          points: [
            { en: '**Case A — `"Only X is in the exact middle"` (`केवल X बीच में है`)**: Forces **exactly `1` person** between A & B (`Distance = 2`).\n• `Min Total = (L + R) − 1 − 2 = L + R − 3` (valid if `≥ max(L, R)`).\n• `Max Total = L + R + 1`.', hi: '**केस A — `"केवल X दोनों के ठीक बीच में है"`**: दोनों के बीच **निश्चित `1` व्यक्ति** (`दूरी = 2`) होगा।\n• `न्यूनतम = L + R − 3` (यदि `≥ max(L, R)`)।\n• `अधिकतम = L + R + 1`।' },
            { en: '**Case B — `"X is in the exact middle"` (WITHOUT `"only"` / `केवल` नहीं)**: **Parity Rule**: *दोनों व्यक्तियों के बीच की दूरी **सम (EVEN)** रखनी होगी तभी कोई व्यक्ति ठीक बीच में बैठ सकता है* (क्योंकि `1, 3, 5...` विषम व्यक्तियों के लिए दूरी `2, 4, 6...` सम होती है)!', hi: '**केस B — `"X दोनों के ठीक बीच में है"` (`केवल` शब्द न हो)**: **सम-दूरी नियम (Parity Rule)**: *दोनों के बीच की दूरी हमेशा **सम (EVEN)** लेनी होगी (तभी बीच में `1, 3, 5...` विषम लोग बैठकर एक ठीक मध्य व्यक्ति बना पाएँगे)*!' },
            { en: '**How to Find Least (Min) in Case B**: Test `T = max(L, R)`.\n• If distance `|L + R − (T + 1)|` is **EVEN** (`≥ 2`), then **`T_min = max(L, R)`** (e.g., `L=23, R=19`: `T=23` gives `|42 − 24| = 18` EVEN ⇒ **`23`**).\n• If **ODD**, step up by `1`: **`T_min = max(L, R) + 1`** (e.g., `L=8, R=9`: `T=9` gives `|17 − 10| = 7` ODD, so **`T_min = 10`** giving `6` EVEN)!', hi: '**बिना `"केवल"` में न्यूनतम (`Min`) निकालने की ट्रिक**: पहले `T = max(L, R)` रखकर `|L + R − (T + 1)|` जाँचें।\n• यदि यह **सम (EVEN)** हो ⇒ **`T_min = max(L, R)`** (जैसे `L=23, R=19` पर `T=23` से दूरी `18` सम ⇒ **`23`**)।\n• यदि **विषम (ODD)** हो ⇒ `1` जोड़ें: **`T_min = max(L, R) + 1`** (जैसे `L=8, R=9` पर `T=9` में दूरी `7` विषम, अतः **`T_min = 10`** जहाँ दूरी `6` सम)!' },
            { en: '**Maximum in Case B (No `"Only"`)**: Since `1, 3, 5, ..., ∞` odd middle persons all keep `X` at the midpoint, Maximum = **Cannot be determined (`∞`)**!', hi: '**बिना `"केवल"` में अधिकतम (`Max`)**: बीच में `1, 3, 5...` अनंत विषम संख्याएँ रख सकते हैं ⇒ **निर्धारित नहीं किया जा सकता (`∞`)**!' },
          ],
          example: {
            title: { en: 'Nikhil 8th L, Deepak 9th R, Rohan in exact middle (NO "only") → Least Persons?', hi: 'निखिल 8वां L, दीपक 9वां R, रोहन ठीक बीच में (बिना "केवल") → न्यूनतम व्यक्ति?' },
            basic: {
              en: 'At `T = 9`: Deepak is `1st L`, Nikhil is `8th L` ⇒ distance = `7` (odd, `6` persons between — NO exact middle seat!).\nStep to `T = 10`: Deepak is `2nd L`, Nikhil is `8th L` ⇒ distance = `6` (even, `5` persons between, Rohan sits at `5th`!).\nThus `Total = 2 + 9 − 1` = **10**.',
              hi: '`T = 9` पर दीपक `1st L` और निखिल `8th L` होगा ⇒ दूरी `7` विषम (`6` व्यक्ति, कोई ठीक बीच की सीट नहीं!)।\n`T = 10` लेने पर दीपक `2nd L` और निखिल `8th L` ⇒ दूरी `6` सम (`5` बीच में, रोहन `5वें` पर)!\nअतः `कुल = 2 + 9 − 1` = **10**।',
            },
            smart: {
              en: 'Max even distance `< 8` is `6` ⇒ `Deepak(L) = 8 − 6 = 2`.\n`Total = (2 + 9) − 1` = **10**! (Quick Parity check: `max(8,9)=9` gave odd `7`, so `9 + 1 = 10`!)',
              hi: '`8` से छोटी सबसे बड़ी सम दूरी `6` ⇒ दीपक `8 − 6 = 2nd L`।\n`कुल = 2 + 9 − 1` = **10**! (त्वरित जाँच: `max(8,9)=9` विषम था, अतः `9 + 1 = 10`)!',
            },
          },
        },
      ],
    },

    {
      id: 'mod-7-ratio-ds-traps',
      number: '10.7',
      shortLabel: '10.7 Ratio & DS',
      pyqTypeId: 'type-7-ratio-ds-traps',
      title: {
        en: 'Module 7: Type 7 — Ratio (Passed/Failed, Boys/Girls), Absent & DS Traps',
        hi: 'मॉड्यूल 7: टाइप-7 — अनुपात (उत्तीर्ण/लड़के-लड़कियाँ), अनुपस्थित व डेटा पर्याप्तता जाल',
      },
      summaryTag: {
        en: 'Separate Passed-list from Class Total, split Gender ahead/behind counts, and catch 2-subject DS traps.',
        hi: 'उत्तीर्ण सूची में अनुपस्थित-असफल जोड़ें, लिंग अनुपात में स्वयं को गिनें और 2-विषय जाल पकड़ें।',
      },
      boardCards: [
        {
          id: 'c10-7-ratio',
          title: { en: '1. Passed/Failed Ratio, Gender Ahead/Behind & Data Sufficiency Trap', hi: '1. उत्तीर्ण/असफल अनुपात, लिंग विभाजन व डेटा पर्याप्तता जाल' },
          formula: 'Class Total = Passed + Absent + Failed   |   Ahead of Rank r = r − 1   |   Two Different Lists = Data Insufficient',
          points: [
            { en: '**Passed-Only List + Absent/Failed**: Applying `(Top + Bottom) − 1` to passed students gives **Passed Total** only! Always add **Absent** and **Failed** students (or scale via `Passed : Failed` ratio, e.g., if `Passed = 60` & `Passed:Failed = 4:1`, `Total = (60/4) × 5 = 75`).', hi: '**केवल उत्तीर्ण सूची**: `(ऊपर + नीचे) − 1` केवल **उत्तीर्ण संख्या** देता है — कुल कक्षा के लिए **अनुपस्थित + असफल** जोड़ें (या अनुपात जैसे `Passed=60, 4:1` में `कुल = (60/4)×5 = 75`)।' },
            { en: '**Gender Split (`Boys : Girls`)**: If rank from Top = `r`, total students **ahead** = `r − 1`. Subtract given Boys ahead to get Girls ahead — and remember to **count the subject student themself** in their gender when computing how many of that gender remain **behind**!', hi: '**लड़के-लड़कियाँ विभाजन**: ऊपर से रैंक `r` पर **आगे** कुल छात्र = `r − 1`। बाद में बचे लड़के/लड़कियाँ निकालते समय **उस व्यक्ति को भी उसकी श्रेणी में जोड़कर** कुल से घटाएँ!' },
            { en: '**Two Different Subjects Trap**: If two ranks of the same student are given across **two different subjects/exams** (e.g., `23rd` from top in **Maths** vs `27th` from bottom in **Science**), total students **CANNOT** be determined (**Data is insufficient**)!', hi: '**दो अलग विषय जाल**: यदि एक ही छात्र की रैंक **दो अलग विषयों** (जैसे **गणित** में ऊपर से व **विज्ञान** में नीचे से) दी हो, तो कुल संख्या ज्ञात नहीं हो सकती (**डेटा अपर्याप्त**)! ' },
          ],
          example: {
            title: { en: '60 students (Girls = 2×Boys); Mohit 15th Top, 5 boys ahead → Boys after & Girls ahead?', hi: '60 छात्र (लड़कियाँ = 2×लड़के); मोहित ऊपर से 15वां, 5 लड़के आगे → पीछे लड़के व आगे लड़कियाँ?' },
            basic: {
              en: 'Ratio `Girls : Boys = 2 : 1` ⇒ `Girls = 40`, `Boys = 20`.\nMohit is `15th` from Top ⇒ `14` students ahead of him (`5` boys ⇒ **Girls ahead** = `14 − 5` = **9**).\nBoys up to Mohit (including Mohit!) = `5 + 1 = 6` ⇒ **Boys after** = `20 − 6` = **14**.',
              hi: '`लड़कियाँ : लड़के = 2 : 1` ⇒ `लड़कियाँ = 40`, `लड़के = 20`।\nमोहित `15वां` ⇒ आगे `14` छात्र (`5` लड़के ⇒ **आगे लड़कियाँ** = `14 − 5` = **9**)।\nमोहित तक कुल लड़के (मोहित सहित!) = `5 + 1 = 6` ⇒ **पीछे लड़के** = `20 − 6` = **14**।',
            },
            smart: {
              en: '`G=40, B=20`; `Ahead = 14` ⇒ `G_ahead = 14 − 5` = **9**; `B_after = 20 − (5 + 1)` = **14**!',
              hi: '`G=40, B=20`; `आगे = 14` ⇒ `आगे लड़कियाँ = 9`; `पीछे लड़के = 20 − (5 + 1)` = **14**!',
            },
          },
        },
      ],
    },

    {
      id: 'mod-8-relative-comparison-chain',
      number: '10.8',
      shortLabel: '10.8 Compare Chain',
      pyqTypeId: 'type-8-relative-comparison-chain',
      title: {
        en: 'Module 8: Type 8 — Relative Comparison Chains (Height, Weight, Marks & Order)',
        hi: 'मॉड्यूल 8: टाइप-8 — तुलनात्मक क्रम शृंखला (ऊँचाई, भार, अंक व योग्यता क्रम)',
      },
      summaryTag: {
        en: 'Convert comparative sentences into > / < chains, lock "only" anchors, and merge partial orders.',
        hi: 'तुलनात्मक वाक्यों को > / < शृंखला में बदलें, "केवल" बिंदु लॉक करें और क्रम जोड़ें।',
      },
      boardCards: [
        {
          id: 'c10-8-chain',
          title: { en: '1. Inequality Chaining (`>` / `<`), Slot Anchoring & `"Only"` Clues', hi: '1. असमानता शृंखला (`>` / `<`), स्थान लॉकिंग व `"केवल"` नियम' },
          formula: 'Taller / Heavier / Higher Marks → Left (>)   |   "A is taller than ONLY C" → Locks Bottom 2 Slots (A > C)',
          points: [
            { en: '**Single-Direction Arrow Discipline**: ALWAYS write comparisons in ONE consistent direction (`Tallest > ... > Shortest`, Left-to-Right) — NEVER mix `>` and `<` in the same chain!', hi: '**एक-दिशा तीर नियम**: सभी तुलनाओं को एक ही दिशा में लिखें (`सबसे लंबा > ... > सबसे छोटा`) — कभी एक ही लाइन में `>` और `<` न मिलाएँ!' },
            { en: '**Fixed-Slot Anchors (`"Only"`)**: `"A is taller than only C"` (`A केवल C से लंबा है`) immediately fixes `A` at **2nd from bottom** and `C` at the **very bottom** (`_ > _ > _ > A > C`). Similarly, `"B is shorter than only E"` locks `E > B` at the top two slots!', hi: '**निश्चित स्थान लॉक (`"केवल"`)**: `"A केवल C से लंबा है"` का अर्थ है `A` नीचे से **दूसरे** और `C` **सबसे अंतिम** स्थान पर पक्का है (`_ > _ > _ > A > C`)!' },
            { en: '**`"Who"` vs `"But / And"`**: `"D is taller than B, who is taller than A"` ⇒ `B` is taller than `A`; `"D is taller than B but shorter than E"` ⇒ `E > D > B` (`D` applies to `but/and`)!', hi: '**`"जो"` बनाम `"लेकिन/और"`**: `"D, B से लंबा है जो A से लंबा है"` में `जो` = `B`; पर `"D, B से लंबा लेकिन E से छोटा है"` में `लेकिन` = `D` (`E > D > B`)!' },
          ],
          example: {
            title: { en: '5 friends: A taller than only C; D taller than B but shorter than E → 2nd tallest?', hi: '5 मित्र: A केवल C से लंबा है; D, B से लंबा पर E से छोटा है → दूसरा सबसे लंबा?' },
            basic: {
              en: 'From `"A taller than only C"` → 5 slots become `Slot1 > Slot2 > Slot3 > A > C`.\nFrom `"D taller than B, shorter than E"` → `E > D > B` fits uniquely into the top 3 slots: `E > D > B > A > C`.\nSecond tallest = **D**.',
              hi: '`"A केवल C से लंबा"` से अंतिम 2 स्थान लॉक हुए: `_ > _ > _ > A > C`।\n`"D, B से लंबा पर E से छोटा"` से `E > D > B` ऊपरी 3 स्थानों में बैठता है: `E > D > B > A > C`।\nदूसरा सबसे लंबा = **D**।',
            },
            smart: {
              en: 'Lock bottom `A > C` + top `E > D > B` ⇒ `E > D > B > A > C` ⇒ 2nd tallest = **D** (5 seconds!).',
              hi: 'नीचे `A > C` व ऊपर `E > D > B` लॉक करें ⇒ `E > D > B > A > C` ⇒ दूसरा सबसे लंबा = **D**!',
            },
          },
        },
      ],
    },
  ],

  typeWiseGroups: [
    {
      typeId: 'type-1-total-reverse',
      typeNumber: 1,
      title: { en: 'Type 1: Single-Person Total & Reverse-End Rank (`L + R − 1` & `T + 1`)', hi: 'टाइप 1: कुल व्यक्ति (`L + R − 1`) व विपरीत छोर रैंक (`T + 1`)' },
      conceptHint: { en: 'Use T = L + R − 1 for Total; always subtract from (Total + 1) to find the opposite end.', hi: 'कुल के लिए L + R − 1 लगाएँ; विपरीत छोर निकालने के लिए हमेशा (Total + 1) से घटाएँ।' },
      questionIds: ['q1', 'q2', 'q3'],
    },
    {
      typeId: 'type-2-middle-distance-chain',
      typeNumber: 2,
      title: { en: 'Type 2: Middle Distance, Same-End Gap & Multi-Person Chains', hi: 'टाइप 2: मध्य दूरी, समान छोर अंतर व बहु-व्यक्ति शृंखला' },
      conceptHint: { en: 'Rank = Distance | Persons Between = Distance − 1 | Exact Middle gives equal distances on both sides.', hi: 'रैंक = दूरी | बीच में व्यक्ति = दूरी − 1 | ठीक बीच में दोनों ओर की दूरी समान होती है।' },
      questionIds: ['q4', 'q5', 'q6'],
    },
    {
      typeId: 'type-3-max-min-overlap',
      typeNumber: 3,
      title: { en: 'Type 3: Max vs Min Overlapping Threshold & "Other Persons" Queue Rule', hi: 'टाइप 3: अधिकतम बनाम न्यूनतम ओवरलैप व "अन्य व्यक्ति" कतार नियम' },
      conceptHint: { en: 'Overlap (L+R−M−2) requires M ≤ min(L,R)−2; "other persons" forbids overlap in 3-person queues.', hi: 'ओवरलैप (L+R−M−2) हेतु M ≤ छोटी रैंक − 2 अनिवार्य; "अन्य व्यक्ति" में ओवरलैप वर्जित है।' },
      questionIds: ['q7', 'q8', 'q9'],
    },
    {
      typeId: 'type-4-interchange',
      typeNumber: 4,
      title: { en: 'Type 4: Position Interchange Trick (Increase vs Decrease)', hi: 'टाइप 4: स्थान अदला-बदली ट्रिक (बढ़ना बनाम घटना)' },
      conceptHint: { en: 'Increase = Separate, Decrease = Overlap; Total = New(1st) + Old(2nd) − 1 works for BOTH!', hi: 'रैंक बढ़े = अलग, घटे = ओवरलैप; दोनों में कुल = नया(1) + पुराना(2) − 1 लगता है!' },
      questionIds: ['q10', 'q11', 'q12'],
    },
    {
      typeId: 'type-5-shifting',
      typeNumber: 5,
      title: { en: 'Type 5: Shifting Positions & Total + 1 End Conversion', hi: 'टाइप 5: स्थान खिसकाना (Shift) व Total + 1 रूपांतरण' },
      conceptHint: { en: 'Track Old → Shifted on the line; eliminate impossible starting side when shifting toward a friend.', hi: 'रेखा पर पुराना → खिसका स्थान लिखें; किसी मित्र की ओर खिसकते समय असंभव दिशा काट दें।' },
      questionIds: ['q13', 'q14', 'q15'],
    },
    {
      typeId: 'type-6-exact-middle-parity',
      typeNumber: 6,
      title: { en: 'Type 6: Exact Middle Person — "Only" vs Open-Ended & Parity Rule', hi: 'टाइप 6: ठीक मध्य व्यक्ति ("केवल" बनाम खुला व सम-दूरी Parity नियम)' },
      conceptHint: { en: '"Only X" fixes M = 1 (Dist = 2). Without "only", distance must be EVEN (≥ 2) & Max = ∞.', hi: '"केवल X" में M = 1 (दूरी = 2)। बिना "केवल" के बीच की दूरी सम (EVEN) व अधिकतम = ∞।' },
      questionIds: ['q16', 'q17', 'q18'],
    },
    {
      typeId: 'type-7-ratio-ds-traps',
      typeNumber: 7,
      title: { en: 'Type 7: Passed/Boys-Girls Ratio, Absent/Failed & Data Sufficiency Traps', hi: 'टाइप 7: अनुपात (उत्तीर्ण/लड़के-लड़कियाँ), अनुपस्थित व डेटा पर्याप्तता जाल' },
      conceptHint: { en: 'Add Absent+Failed to Passed; count self in gender; 2 different subject lists = Data Insufficient.', hi: 'उत्तीर्ण में अनुपस्थित+फेल जोड़ें; लिंग में स्वयं गिनें; 2 अलग विषय = डेटा अपर्याप्त।' },
      questionIds: ['q19', 'q20', 'q21'],
    },
    {
      typeId: 'type-8-relative-comparison-chain',
      typeNumber: 8,
      title: { en: 'Type 8: Relative Comparison Chain (Height, Marks & Rank Order)', hi: 'टाइप 8: तुलनात्मक शृंखला (ऊँचाई, अंक व योग्यता क्रम)' },
      conceptHint: { en: 'Chain every clue in a single `>` order; "taller than only X" locks the last two positions.', hi: 'सभी संकेतों को एक ही `>` क्रम में जोड़ें; "केवल X से लंबा" अंतिम 2 स्थान लॉक करता है।' },
      questionIds: ['q22', 'q23'],
    },
  ],

  pyqBank: [
    // TYPE 1 (3 Questions)
    {
      id: 'q1',
      examTag: 'PDF Concept • Type 1',
      level: 'level1_basic',
      question: {
        en: 'In a row, Mohit is 15th from the left end and 15th from the right end. Find the total number of persons in the row.',
        hi: 'एक पंक्ति में, मोहित बाएँ छोर से 15वें और दाएँ छोर से 15वें स्थान पर है। पंक्ति में कुल व्यक्तियों की संख्या ज्ञात कीजिए।',
      },
      options: {
        en: ['30', '29', '28', '31'],
        hi: ['30', '29', '28', '31'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 1: Total Persons from Both Ends', hi: 'टाइप 1: दोनों छोरों से कुल व्यक्ति' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Left + Self + Right Count', hi: 'विधि 1: बाएँ + स्वयं + दाएँ गिनती' },
            steps: {
              en: '`14` persons sit to the left of Mohit and `14` persons sit to the right of Mohit.\nTotal = `14 + 1 (Mohit) + 14` = **29**.',
              hi: 'मोहित के बाएँ `14` व्यक्ति और दाएँ `14` व्यक्ति बैठे हैं।\nकुल = `14 + 1 (मोहित) + 14` = **29**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: `(L + R) − 1` Formula', hi: 'विधि 2: `(L + R) − 1` सूत्र' },
            steps: {
              en: '`Total = (15 + 15) − 1 = 30 − 1` = **29**.',
              hi: '`कुल = (15 + 15) − 1 = 30 − 1` = **29**।',
            },
          },
        ],
        takeaway: { en: 'Always subtract `1` because Mohit is counted from both Left and Right.', hi: 'मोहित को दोनों छोर से दो बार गिनने के कारण हमेशा `1` घटाया जाता है।' },
      },
    },
    {
      id: 'q2',
      examTag: 'PDF Concept • Type 1',
      level: 'level1_basic',
      question: {
        en: 'In a row of 50 persons, Ram is 18th from the left end. What is Ram’s position from the right end?',
        hi: '50 व्यक्तियों की एक पंक्ति में, राम बाएँ छोर से 18वें स्थान पर है। दाएँ छोर से राम का स्थान क्या है?',
      },
      options: {
        en: ['32nd', '34th', '33rd', '31st'],
        hi: ['32वां', '34वां', '33वां', '31वां'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 1: Reverse End (Horizontal Row)', hi: 'टाइप 1: विपरीत छोर रैंक (पंक्ति)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Remaining Persons + 1', hi: 'विधि 1: दाएँ व्यक्ति + 1' },
            steps: {
              en: 'Persons to the right of Ram = `50 − 18 = 32`.\nSo Ram’s rank from the right end = `32 + 1` = **33rd**.',
              hi: 'राम के दाएँ बैठे व्यक्ति = `50 − 18 = 32`।\nअतः दाएँ छोर से राम का स्थान = `32 + 1` = **33वां**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: `(T + 1) − L` Rule', hi: 'विधि 2: `(T + 1) − L` सूत्र' },
            steps: {
              en: '`R = (T + 1) − L = (50 + 1) − 18 = 51 − 18` = **33rd**!',
              hi: '`R = (50 + 1) − 18 = 51 − 18` = **33वां**!',
            },
          },
        ],
        trap: { en: '`50 − 18 = 32` is option A — the classic trap when forgetting `(T + 1)`!', hi: 'सीधे `50 − 18 = 32` विकल्प A सबसे बड़ा जाल है — सदैव `(T + 1)` से घटाएँ!' },
      },
    },
    {
      id: 'q3',
      examTag: 'PDF Concept • Type 1',
      level: 'level1_basic',
      question: {
        en: 'In a class of 60 students, Rupali is 10th from the top. What is Rupali’s position from the bottom?',
        hi: '60 विद्यार्थियों की एक कक्षा में, रूपाली ऊपर से 10वें स्थान पर है। नीचे से रूपाली का स्थान क्या है?',
      },
      options: {
        en: ['51st', '50th', '49th', '52nd'],
        hi: ['51वां', '50वां', '49वां', '52वां'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Type 1: Reverse End (Vertical Column)', hi: 'टाइप 1: विपरीत छोर (ऊर्ध्वाधर स्तंभ)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Students Below + 1', hi: 'विधि 1: नीचे छात्र + 1' },
            steps: {
              en: 'Students below Rupali = `60 − 10 = 50`.\nRank from bottom = `50 + 1` = **51st**.',
              hi: 'रूपाली के नीचे विद्यार्थी = `60 − 10 = 50`।\nनीचे से स्थान = `50 + 1` = **51वां**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: `(T + 1) − Top` Rule', hi: 'विधि 2: `(T + 1) − Top` ट्रिक' },
            steps: {
              en: '`Bottom = (60 + 1) − 10 = 61 − 10` = **51st**.',
              hi: '`नीचे = (60 + 1) − 10 = 61 − 10` = **51वां**।',
            },
          },
        ],
        takeaway: { en: 'Vertical `(Top, Bottom)` works identically to horizontal `(Left, Right)`.', hi: 'ऊर्ध्वाधर `(ऊपर, नीचे)` बिल्कुल क्षैतिज `(बायाँ, दायाँ)` की तरह हल होता है।' },
      },
    },

    // TYPE 2 (3 Questions)
    {
      id: 'q4',
      examTag: 'PDF Concept • Type 2',
      level: 'level3_hard',
      question: {
        en: 'In a row, Ravi is 15th from the left end. Amit is 16th from the right end. Deepak is 4th to the right of Ravi, and Deepak is 5th to the left of Amit. Find respectively: (i) Ravi’s rank from Right, (ii) Amit’s rank from Left, (iii) Persons between Amit & Ravi, and (iv) Total persons in the row.',
        hi: 'एक पंक्ति में, रवि बाईं ओर से 15वां है। अमित दाएँ से 16वां है। दीपक रवि के दाएँ से चौथा है और दीपक अमित के बाएँ से पांचवा है। क्रमशः ज्ञात करें: (i) रवि की दाएँ छोर से रैंक, (ii) अमित की बाएँ छोर से रैंक, (iii) अमित और रवि के बीच व्यक्ति, (iv) पंक्ति में कुल व्यक्ति।',
      },
      options: {
        en: ['25th, 24th, 9, 40', '24th, 25th, 8, 39', '25th, 24th, 8, 39', '26th, 24th, 7, 39'],
        hi: ['25वां, 24वां, 9, 40', '24वां, 25वां, 8, 39', '25वां, 24वां, 8, 39', '26वां, 24वां, 7, 39'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 2: Multi-Part Distance Chain', hi: 'टाइप 2: बहु-भागीय दूरी शृंखला' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Segment Counting (`L — Ravi — Deepak — Amit — R`)', hi: 'विधि 1: खंड गिनती विधि' },
            steps: {
              en: 'Order MUST be `Ravi — Deepak — Amit` (putting Amit left of Ravi would violate "Deepak is left of Amit").\nBetween Ravi & Deepak = `4 − 1 = 3`; between Deepak & Amit = `5 − 1 = 4`.\n• (i) Ravi from R = `16 + 4 + 1(D) + 3 + 1(R)` = **25th**.\n• (ii) Amit from L = `15 + 3 + 1(D) + 4 + 1(A)` = **24th**.\n• (iii) Between Amit & Ravi = `3 + 1(Deepak) + 4` = **8**.\n• (iv) Total = `15 + 3 + 1 + 4 + 16` = **39**.',
              hi: 'सही क्रम `रवि — दीपक — अमित` ही होगा।\nरवि-दीपक के बीच = `3`; दीपक-अमित के बीच = `4`।\n• (i) दाएँ से रवि = `16 + 4 + 1 + 3 + 1` = **25वां**।\n• (ii) बाएँ से अमित = `15 + 3 + 1 + 4 + 1` = **24वां**।\n• (iii) अमित-रवि के बीच = `3 + 1(दीपक) + 4` = **8**।\n• (iv) कुल = `15 + 3 + 1 + 4 + 16` = **39**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Unified Distance Method', hi: 'विधि 2: एकल दूरी सूत्र विधि' },
            steps: {
              en: 'Segment Distances: `15 (L→R)`, `4 (R→D)`, `5 (D→A)`, `16 (A→R end)`.\nTotal Distance = `15 + 4 + 5 + 16 = 40`.\n• Ravi(R) = `16 + 5 + 4` = **25th** | Amit(L) = `15 + 4 + 5` = **24th**.\n• Between A & R = `Dist(4 + 5) − 1` = **8**.\n• Total Persons = `40 − 1` = **39**!',
              hi: 'दूरी खंड: `15, 4, 5, 16` ⇒ कुल दूरी = `40`।\n• रवि(R) = `16 + 5 + 4` = **25** | अमित(L) = `15 + 4 + 5` = **24**।\n• बीच में = `(4 + 5) − 1` = **8** | कुल व्यक्ति = `40 − 1` = **39**!',
            },
          },
        ],
        takeaway: { en: 'Distance Method eliminates all `+1/−1` confusion when summing multi-person gaps!', hi: 'दूरी विधि से बीच के कई व्यक्तियों के `+1 / −1` की सारी उलझन समाप्त हो जाती है!' },
      },
    },
    {
      id: 'q5',
      examTag: 'PDF Concept • Type 2',
      level: 'level1_basic',
      question: {
        en: 'In a row, Kamal is 18th from the left end. If Rohan is 7th from the left end, then how many persons are there between them?',
        hi: 'एक पंक्ति में, कमल बाएँ छोर से 18वां है। यदि रोहन बाएँ से 7वां है तब उनके बीच में कुल कितने व्यक्ति हैं?',
      },
      options: {
        en: ['11', '9', '12', '10'],
        hi: ['11', '9', '12', '10'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Type 2: Same-End Middle Count', hi: 'टाइप 2: समान छोर से मध्य व्यक्ति' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Direct Position Listing', hi: 'विधि 1: क्रमिक स्थान गिनती' },
            steps: {
              en: 'Positions `8th, 9th, 10th, ..., 17th` lie strictly between Rohan (`7th`) and Kamal (`18th`), giving **10** persons.',
              hi: 'रोहन (`7वें`) व कमल (`18वें`) के बीच स्थान `8` से `17` तक कुल **10** व्यक्ति हैं।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: `|R₁ − R₂| − 1` Shortcut', hi: 'विधि 2: `|R₁ − R₂| − 1` ट्रिक' },
            steps: {
              en: 'Distance = `18 − 7 = 11`.\nPersons between = `11 − 1` = **10**.',
              hi: 'दूरी = `18 − 7 = 11`।\nबीच में व्यक्ति = `11 − 1` = **10**।',
            },
          },
        ],
        trap: { en: '`18 − 7 = 11` gives Distance, NOT Persons Between! Always subtract `1`.', hi: '`18 − 7 = 11` केवल दूरी है — बीच के व्यक्ति निकालने के लिए `1` घटाना अनिवार्य है!' },
      },
    },
    {
      id: 'q6',
      examTag: 'PDF Concept • Type 2',
      level: 'level2_mod',
      question: {
        en: 'A is 10th from the top, B is 15th from the bottom, and C is 18th from the top. If C is exactly between A and B, then how many persons are there in total?',
        hi: 'A ऊपर से 10वां है। B नीचे से 15वां है। C ऊपर से 18वां है। यदि C दोनों के ठीक बीच में है तब वहाँ कुल कितने व्यक्ति हैं?',
      },
      options: {
        en: ['40', '41', '39', '42'],
        hi: ['40', '41', '39', '42'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Type 2: Exact Middle `C` Between `A` & `B`', hi: 'टाइप 2: ठीक बीच में `C` का नियम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Symmetric Gap Tracing', hi: 'विधि 1: सममित अंतर विधि' },
            steps: {
              en: 'From A (`10th` Top) to C (`18th` Top), there are `7` persons (`11th–17th`).\nSince C is exactly in the middle, `7` persons also sit between C and B ⇒ B is `18 + 8 = 26th` from Top.\n`Total = 26 + 15 − 1` = **40**.',
              hi: 'A (`10`) व C (`18`) के बीच `7` व्यक्ति हैं।\nC ठीक बीच में होने से C व B के बीच भी `7` व्यक्ति होंगे ⇒ B ऊपर से `18 + 8 = 26वां`।\n`कुल = 26 + 15 − 1` = **40**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Equal Distance Line Shortcut', hi: 'विधि 2: समान दूरी शॉर्टकट' },
            steps: {
              en: '`Dist(A, C) = 18 − 10 = 8` ⇒ `Dist(C, B) = 8`.\n`Total Distance = 10 + 8 + 8 + 15 = 41`.\n`Total Persons = 41 − 1` = **40**!',
              hi: '`दूरी(A, C) = 18 − 10 = 8` ⇒ `दूरी(C, B) = 8`।\n`कुल दूरी = 10 + 8 + 8 + 15 = 41` ⇒ `कुल व्यक्ति = 41 − 1` = **40**!',
            },
          },
        ],
        takeaway: { en: 'In Exact Middle problems, duplicate the distance `Dist(A, C)` onto `Dist(C, B)` before subtracting `1` at the very end.', hi: 'ठीक मध्य प्रश्नों में `Dist(A,C)` को दो बार जोड़कर सबसे अंत में `1` घटाएँ।' },
      },
    },

    // TYPE 3 (3 Questions)
    {
      id: 'q7',
      examTag: 'PDF Concept • Type 3',
      level: 'level2_mod',
      question: {
        en: 'In a row, Nikhil is 11th from the right end and Rohan is 12th from the left end. If there are 5 persons between them, then what could be the minimum number of persons in the row?',
        hi: 'एक पंक्ति में, निखिल दाएँ छोर से 11वां है और रोहन बाएँ छोर से 12वां है। यदि उनके बीच में 5 व्यक्ति हैं, तब पंक्ति में कम से कम कितने व्यक्ति होंगे?',
      },
      options: {
        en: ['28', '16', '17', '18'],
        hi: ['28', '16', '17', '18'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 3: Minimum Overlapping Total', hi: 'टाइप 3: न्यूनतम ओवरलैपिंग कुल' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Overlapping Position Check', hi: 'विधि 1: ओवरलैप स्थिति गणना' },
            steps: {
              en: 'For minimum, Nikhil sits to the left of Rohan (`Distance = 5 + 1 = 6`).\nFrom Rohan (`12th` L), Nikhil is `12 − 6 = 6th` from Left, and `11th` from Right.\n`Total = (6 + 11) − 1` = **16** (Maximum non-overlapping would be `12 + 5 + 11 = 28`).',
              hi: 'न्यूनतम के लिए निखिल, रोहन के बाएँ बैठेगा (`दूरी = 5 + 1 = 6`)।\nरोहन (`12वां L`) से निखिल `12 − 6 = 6वां L` तथा `11वां R` है।\n`कुल = 6 + 11 − 1` = **16** (अधिकतम = `28`)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Overlap Formula + Threshold Test', hi: 'विधि 2: शर्त जाँच + सूत्र ट्रिक' },
            steps: {
              en: 'Check threshold: `min(12, 11) − 2 = 9 ≥ 5` (Overlap VALID!).\n`Min Total = (L + R) − M − 2 = (12 + 11) − 5 − 2 = 23 − 7` = **16**.',
              hi: 'शर्त जाँच: `min(12, 11) − 2 = 9 ≥ 5` (ओवरलैप मान्य!)।\n`न्यूनतम = (12 + 11) − 5 − 2 = 23 − 7` = **16**।',
            },
          },
        ],
        takeaway: { en: 'Always verify `M ≤ min(L, R) − 2` AND `Min ≥ max(L, R)` (`16 ≥ 12` ✓)!', hi: 'हमेशा जाँचें कि `M ≤ छोटी रैंक − 2` व `Min ≥ बड़ी रैंक` (`16 ≥ 12` ✓) हो!' },
      },
    },
    {
      id: 'q8',
      examTag: 'PDF Concept • Type 3',
      level: 'level3_hard',
      question: {
        en: 'Three persons P, Q and R are standing in a queue. There are five persons between P and Q and eight other persons between Q and R. If there are three persons ahead of R and 21 persons behind P, what could be the minimum number of persons in the queue?',
        hi: 'तीन व्यक्ति P, Q और R एक कतार में खड़े हैं। P और Q के बीच पाँच व्यक्ति हैं और Q और R के बीच आठ अन्य व्यक्ति हैं। यदि R के आगे तीन व्यक्ति हैं और P के पीछे 21 व्यक्ति हैं, तो कतार में न्यूनतम व्यक्तियों की संख्या क्या हो सकती है?',
      },
      options: {
        en: ['40', '43', '47', '48'],
        hi: ['40', '43', '47', '48'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Type 3: 3-Person Queue WITH "Other Persons"', hi: 'टाइप 3: "अन्य व्यक्ति" (Non-Overlapping) कतार' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: "Other Persons" Non-Overlap Rule', hi: 'विधि 1: "अन्य व्यक्ति" अलग-बैठक नियम' },
            steps: {
              en: 'Because **other persons** is specified between Q and R, P and the `5` persons between P and Q CANNOT be overlapped/recounted inside those `8` other persons.\nOrder MUST be separate (`Back — P — Q — R — Front`):\n`Total = 21 (behind P) + 1(P) + 5 + 1(Q) + 8 + 1(R) + 3 (ahead of R)` = **40**.',
              hi: 'Q और R के बीच **"अन्य व्यक्ति"** लिखे होने के कारण `P` व `P–Q` के 5 व्यक्ति उन `8` में शामिल नहीं हो सकते; अतः सभी अलग-अलग बैठेंगे:\n`कुल = 21 + 1(P) + 5 + 1(Q) + 8 + 1(R) + 3` = **40**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Sum of Distances − 1', hi: 'विधि 2: कुल दूरी − 1 शॉर्टकट' },
            steps: {
              en: '`Total Distance = (21 + 1) + (5 + 1) + (8 + 1) + (3 + 1) = 22 + 6 + 9 + 4 = 41`.\n`Persons = 41 − 1` = **40**.',
              hi: '`कुल दूरी = 22 + 6 + 9 + 4 = 41`।\n`कुल व्यक्ति = 41 − 1` = **40**।',
            },
          },
        ],
        trap: { en: 'Notice why `"other"` locks out the `28` option — `P` and `Q` cannot overlap!', hi: 'यहाँ `"अन्य"` शब्द के कारण ओवरलैप नहीं हो सकता — `40` ही न्यूनतम होगा!' },
      },
    },
    {
      id: 'q9',
      examTag: 'PDF Concept • Type 3',
      level: 'level3_hard',
      question: {
        en: 'Three persons A, B and C are standing in a queue. There are five persons between A and B and eight persons between B and C. If there be three persons ahead of C and 21 persons behind A, what could be the minimum number of persons in the queue?',
        hi: 'तीन व्यक्ति A, B और C एक कतार में खड़े हैं। A और B के बीच पाँच व्यक्ति हैं और B और C के बीच आठ व्यक्ति हैं। यदि C के आगे तीन व्यक्ति हैं और A के पीछे 21 व्यक्ति हैं, तो कतार में व्यक्तियों की न्यूनतम संख्या क्या हो सकती है?',
      },
      options: {
        en: ['41', '40', '28', '27'],
        hi: ['41', '40', '28', '27'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 3: 3-Person Queue WITHOUT "Other" (Overlap)', hi: 'टाइप 3: बिना "अन्य" के कतार (ओवरलैप मान्य)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Overlap `C` Ahead of `A`', hi: 'विधि 1: C को A के आगे ओवरलैप करना' },
            steps: {
              en: 'Since **`"other"` is absent**, `C` can stand ahead of `A` in order `Front — C — A — B — Back` so `A` and the `5` (`A–B`) persons count inside the `8` persons between `B` and `C`!\n`Dist(B–C) = 9`, `Dist(A–B) = 6` ⇒ `Dist(C–A) = 9 − 6 = 3` (`2` persons between C & A).\nQueue = `3 (ahead C) + 1(C) + 2 + 1(A) + 21 (behind A)` = **28**.',
              hi: 'चूँकि **"अन्य"** शब्द नहीं है, `C`, `A` के आगे आ सकता है (`Front — C — A — B — Back`) ताकि `A` व 5 (`A–B`) लोग `B–C` के 8 में गिने जाएँ।\n`दूरी(B–C)=9`, `दूरी(A–B)=6` ⇒ `दूरी(C–A) = 9−6 = 3` (बीच में `2`)।\nकुल = `3 + 1(C) + 2 + 1(A) + 21` = **28**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Overlap Distance Formula', hi: 'विधि 2: ओवरलैप दूरी शॉर्टकट' },
            steps: {
              en: '`Total Dist = 4 (Front→C) + (9 − 6) (C→A) + 22 (A→Back) = 4 + 3 + 22 = 29`.\n`Min Persons = 29 − 1` = **28**!',
              hi: '`कुल दूरी = 4 + (9 − 6) + 22 = 29` ⇒ `न्यूनतम व्यक्ति = 29 − 1` = **28**!',
            },
          },
        ],
        takeaway: { en: 'Compare Q8 (**40**, with `"other"`) vs Q9 (**28**, without `"other"`) — one single word changes the answer by 12!', hi: 'Q8 (**40**, `"अन्य"` सहित) व Q9 (**28**, बिना `"अन्य"`) की तुलना हमेशा याद रखें!' },
      },
    },

    // TYPE 4 (3 Questions)
    {
      id: 'q10',
      examTag: 'PDF Concept • Type 4',
      level: 'level1_basic',
      question: {
        en: 'In a row, Indu is 7th from the left end and Jaya is 9th from the right end. When they interchange their positions, Indu becomes 17th from the left end. How many persons are there in the row?',
        hi: 'एक पंक्ति में, इन्दु बाएँ छोर से 7वीं है और जया दाएँ छोर से 9वीं है। जब वे अपनी स्थिति आपस में बदलती हैं तो इन्दु बाएँ छोर से 17वीं बन जाती है, तब पंक्ति में कितने व्यक्ति हैं?',
      },
      options: {
        en: ['24', '26', '25', '23'],
        hi: ['24', '26', '25', '23'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 4: Interchange Total Persons', hi: 'टाइप 4: अदला-बदली में कुल व्यक्ति' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Increase = Non-Overlapping Seat Swap', hi: 'विधि 1: रैंक बढ़ने पर सीट मिलान' },
            steps: {
              en: 'Indu’s rank increases (`7 → 17`), so they do not overlap (`Jaya` sits to Indu’s right).\nMoving to Jaya’s seat places Indu `17th` from Left, while that exact seat was `9th` from Right.\n`Total = (17 + 9) − 1 = 26 − 1` = **25**.',
              hi: 'इन्दु की रैंक बढ़ी (`7 → 17`), अतः दोनों अलग हैं। जया की सीट पर पहुँचने से वही सीट बाएँ से `17वीं` और दाएँ से `9वीं` है।\n`कुल = (17 + 9) − 1` = **25**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 1-Line Interchange Formula', hi: 'विधि 2: 1-लाइन अदला-बदली सूत्र' },
            steps: {
              en: '`Total = (New of Indu + Old of Jaya) − 1 = (17 + 9) − 1` = **25**!',
              hi: '`कुल = (इन्दु नया + जया पुराना) − 1 = (17 + 9) − 1` = **25**!',
            },
          },
        ],
        takeaway: { en: 'Always pair **New** position of one person with **Old** position of the other person!', hi: 'हमेशा एक व्यक्ति की **नई** रैंक के साथ दूसरे व्यक्ति की **पुरानी** रैंक जोड़कर `1` घटाएँ!' },
      },
    },
    {
      id: 'q11',
      examTag: 'PDF Concept • Type 4',
      level: 'level2_mod',
      question: {
        en: 'In a row of children, Dipti is 10th from the left end and Kamal is 8th from the right end. When they interchange their positions, Kamal becomes 15th from the right end. What is the new position of Dipti from the left end?',
        hi: 'बच्चों की एक पंक्ति में, दीप्ति बाएँ छोर से 10वीं है और कमल दाएँ छोर से 8वां है। जब वे आपस में स्थिति बदलते हैं तो कमल दाएँ छोर से 15वां बन जाता है, तब दीप्ति बाएँ छोर से कौन-से स्थान पर है?',
      },
      options: {
        en: ['16th', '17th', '18th', '15th'],
        hi: ['16वां', '17वां', '18वां', '15वां'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 4: Other Person’s New Position', hi: 'टाइप 4: दूसरे व्यक्ति की नई रैंक' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Gap Calculation via Total', hi: 'विधि 1: कुल निकालकर या दूरी गिनकर' },
            steps: {
              en: 'Kamal shifts from `8th` to `15th` from Right ⇒ distance between Dipti & Kamal = `15 − 8 = 7` (`6` children between them).\nMoving Dipti to Kamal’s seat shifts Dipti rightward by `7`: `10 + 7` = **17th** from Left.',
              hi: 'कमल `8वें` से `15वें` पर गया ⇒ दोनों के बीच दूरी `15 − 8 = 7` है (`6` बच्चे बीच में)।\nदीप्ति भी `7` स्थान दाएँ खिसककर `10 + 7` = **बाएँ से 17वीं** होगी।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Equal `Δ` Shift Shortcut', hi: 'विधि 2: समान `Δ` परिवर्तन ट्रिक' },
            steps: {
              en: 'Kamal’s change `Δ = 15 − 8 = +7`.\nApply identical `Δ` to Dipti: `10 + 7` = **17th**!',
              hi: 'कमल में बदलाव `Δ = 15 − 8 = +7`।\nदीप्ति में वही `+7` जोड़ें: `10 + 7` = **17वां**!',
            },
          },
        ],
        takeaway: { en: 'In ANY swap, if Person A’s rank changes by `+7` (or `−7`), Person B’s rank from their end also changes by `+7` (or `−7`)!', hi: 'अदला-बदली में एक की रैंक में जितना बदलाव (`+Δ` या `−Δ`) होता है, दूसरे में भी ठीक उतना ही बदलाव होता है!' },
      },
    },
    {
      id: 'q12',
      examTag: 'RRB Pattern • Type 4',
      level: 'level3_hard',
      question: {
        en: 'In a row, Aman is 18th from the left end and Bhanu is 16th from the right end. When they interchange their positions, Aman becomes 11th from the left end. Find (i) Total persons in the row and (ii) Bhanu’s new position from the right end.',
        hi: 'एक पंक्ति में, अमन बाएँ छोर से 18वां है और भानु दाएँ छोर से 16वां है। जब वे आपस में स्थान बदलते हैं, तो अमन बाएँ छोर से 11वां हो जाता है। ज्ञात करें: (i) कुल व्यक्ति, और (ii) दाएँ छोर से भानु का नया स्थान।',
      },
      options: {
        en: ['26; 9th from right', '26; 23rd from right', '33; 9th from right', '25; 8th from right'],
        hi: ['26; दाएँ से 9वां', '26; दाएँ से 23वां', '33; दाएँ से 9वां', '25; दाएँ से 8वां'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Type 4: Decrease (Overlap) Interchange Case', hi: 'टाइप 4: रैंक घटना (ओवरलैप) अदला-बदली' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Overlap Seat Verification', hi: 'विधि 1: ओवरलैप सीट सत्यापन' },
            steps: {
              en: 'Aman’s rank **decreases** (`18 → 11`), proving they **overlap** (`Bhanu` started left of Aman).\nAman moves onto Bhanu’s seat (`11th` L & `16th` R) ⇒ `Total = 11 + 16 − 1` = **26**.\nBhanu moves to Aman’s seat (`18th` L) ⇒ `Bhanu(R) = (26 + 1) − 18 = 27 − 18` = **9th from right**.',
              hi: 'अमन की रैंक **घटी** (`18 → 11`), अर्थात दोनों **ओवरलैप** थे।\nभानु की सीट पर अमन (`11वीं L` व `16वीं R`) ⇒ `कुल = 11 + 16 − 1` = **26**।\nअमन की सीट (`18वीं L`) पर भानु ⇒ `भानु(R) = 27 − 18` = **दाएँ से 9वां**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Universal Swap + Signed `Δ`', hi: 'विधि 2: सार्वभौमिक सूत्र + चिह्नित `Δ`' },
            steps: {
              en: '`Total = New(Aman) + Old(Bhanu) − 1 = 11 + 16 − 1` = **26**.\nShift `Δ = 11 − 18 = −7` ⇒ `Bhanu′ = 16 − 7` = **9th from right**!',
              hi: '`कुल = 11 + 16 − 1` = **26**।\nपरिवर्तन `Δ = 11 − 18 = −7` ⇒ `भानु नया = 16 − 7` = **दाएँ से 9वां**!',
            },
          },
        ],
        trap: { en: 'Because Aman decreased by `7`, Bhanu ALSO **decreases** by `7` (`16 − 7 = 9`, NOT `16 + 7 = 23`)!', hi: 'अमन `7` घटा है तो भानु भी `7` **घटेगा** (`16 − 7 = 9`, न कि `16 + 7 = 23`)!' },
      },
    },

    // TYPE 5 (3 Questions)
    {
      id: 'q13',
      examTag: 'PDF Concept • Type 5',
      level: 'level1_basic',
      question: {
        en: 'In a row, Teena is 15th from the left end and Rajni is 16th from the right end. Rajni is to the right of Teena. When Teena is shifted by 5 places towards her left, there are 8 girls between them. How many persons are there in the row?',
        hi: 'एक पंक्ति में, टीना बाएँ छोर से 15वीं है और रजनी दाएँ छोर से 16वीं है। रजनी, टीना के दाएँ है। जब टीना अपने स्थान से 5 स्थान बाएँ खिसकती है तब उनके बीच में 8 लड़कियाँ हैं। तब पंक्ति में कितने व्यक्ति हैं?',
      },
      options: {
        en: ['35', '33', '34', '32'],
        hi: ['35', '33', '34', '32'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 5: Shift + Middle Persons', hi: 'टाइप 5: खिसकाव + मध्य व्यक्ति' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Track Shifted Position `T′`', hi: 'विधि 1: खिसके स्थान `T′` की गणना' },
            steps: {
              en: 'Teena (`15th` L) shifts `5` places Left ⇒ `T′ = 15 − 5 = 10th` from Left.\nBetween `T′` (`10th` L) and Rajni (`16th` R) sit `8` girls.\n`Total = 10 + 8 + 16` = **34**.',
              hi: 'टीना (`15वीं L`) `5` बाएँ खिसकती है ⇒ `T′ = 15 − 5 = 10वीं L`।\n`T′` (`10`) व रजनी (`16`) के बीच `8` लड़कियाँ हैं ⇒ `कुल = 10 + 8 + 16` = **34**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Distance Line Shortcut', hi: 'विधि 2: दूरी लाइन शॉर्टकट' },
            steps: {
              en: '`Total Distance = 10 + (8 + 1) + 16 = 35`.\n`Persons = 35 − 1` = **34**!',
              hi: '`कुल दूरी = 10 + (8 + 1) + 16 = 35` ⇒ `व्यक्ति = 35 − 1` = **34**!',
            },
          },
        ],
        takeaway: { en: 'Notice `8` is the count between `T′` and Rajni (AFTER shifting), NOT before shifting!', hi: 'ध्यान दें: `8` लड़कियाँ खिसकने के **बाद** (`T′` व रजनी के बीच) हैं, पहले नहीं!' },
      },
    },
    {
      id: 'q14',
      examTag: 'PDF Concept • Type 5',
      level: 'level2_mod',
      question: {
        en: 'In a row of 40 girls, when Komal moves 4 places to her left, her position becomes 10 from the left. What will be the position of Rina from the right if she is third to the right of Komal’s original place?',
        hi: '40 लड़कियों की एक पंक्ति में, जब कोमल अपने बाएँ 4 स्थान खिसकती है तब बाएँ से उसका स्थान 10 बन जाता है। रीना का दाएँ से स्थान क्या होगा यदि वह कोमल के मूल स्थान से दाएँ तीसरी है?',
      },
      options: {
        en: ['21st', '22nd', '24th', '26th'],
        hi: ['21वां', '22वां', '24वां', '26वां'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 5: Reverse Shift + `(T + 1)` Conversion', hi: 'टाइप 5: उल्टा खिसकाव + `(T + 1)` रूपांतरण' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Recover Original Place + Count Right', hi: 'विधि 1: मूल स्थान निकालकर दायाँ गिनें' },
            steps: {
              en: 'Komal’s new left rank `K′ = 10` (after moving `4` Left) ⇒ original `K = 10 + 4 = 14th` from Left.\nRina is `3rd` right of `K` ⇒ `Rina(L) = 14 + 3 = 17th` from Left.\nGirls to Rina’s right = `40 − 17 = 23` ⇒ Rina from Right = `23 + 1` = **24th**.',
              hi: 'कोमल का नया स्थान `10` (`4` बाएँ आने के बाद) ⇒ मूल स्थान `10 + 4 = 14वां L`।\nरीना मूल से `3` दाएँ ⇒ `रीना(L) = 14 + 3 = 17वां L`।\nरीना के दाएँ लड़कियाँ = `40 − 17 = 23` ⇒ दाएँ से स्थान = **24वां**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: `(T + 1) − R(L)` 1-Line Formula', hi: 'विधि 2: `(T + 1) − R(L)` ट्रिक' },
            steps: {
              en: '`Rina(L) = 10 + 4 + 3 = 17`.\n`Rina(R) = (40 + 1) − 17 = 41 − 17` = **24th**!',
              hi: '`रीना(L) = 10 + 4 + 3 = 17`।\n`रीना(R) = 41 − 17` = **24वां**!',
            },
          },
        ],
        trap: { en: 'Rina is relative to Komal’s **original** place (`14th`), NOT her shifted place (`10th`)!', hi: 'रीना, कोमल के **मूल स्थान (`14वें`)** से दाएँ तीसरी है, न कि खिसके हुए (`10वें`) स्थान से!' },
      },
    },
    {
      id: 'q15',
      examTag: 'PDF Concept • Type 5',
      level: 'level2_mod',
      question: {
        en: 'In a row of children, Gagan is 5th from the left and Prakash is 12th from the right. When Prakash moves 3 places towards Gagan, he comes 10th from the left. How many children are there in the row?',
        hi: 'बच्चों की एक पंक्ति में गगन बाएँ से 5वां है और प्रकाश दाएँ से 12वां है। जब प्रकाश गगन की तरफ 3 स्थान खिसकता है तो वह बाएँ से 10वें स्थान पर आ जाता है, तो पंक्ति में कुल कितने बच्चे हैं?',
      },
      options: {
        en: ['25', '23', '22', '24'],
        hi: ['25', '23', '22', '24'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Type 5: Shift Towards Another Person', hi: 'टाइप 5: दूसरे व्यक्ति की ओर खिसकना' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Eliminate Invalid Overlap Side', hi: 'विधि 1: असंभव ओवरलैप पक्ष निरस्त करना' },
            steps: {
              en: 'If Prakash had started left of Gagan (`< 5`), moving `3` places right towards Gagan could NEVER reach `10th` from left (`> 5`).\nThus Prakash sat to the **right** of Gagan and shifted `3` places **left** to `10th` ⇒ original Prakash was `10 + 3 = 13th` from Left (and `12th` from Right).\n`Total = 13 + 12 − 1` = **24**.',
              hi: 'यदि प्रकाश गगन (`5वें`) के बाएँ होता, तो `3` स्थान गगन की तरफ दाएँ खिसककर `10वें` पर नहीं आ सकता था।\nअतः प्रकाश गगन के दाएँ था और `3` बाएँ खिसककर `10वां L` बना ⇒ मूल स्थान = `10 + 3 = 13वां L` (और `12वां R`)।\n`कुल = 13 + 12 − 1` = **24**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Total Distance − 1', hi: 'विधि 2: कुल दूरी − 1 ट्रिक' },
            steps: {
              en: '`Total Distance = 10 + 3 + 12 = 25`.\n`Children = 25 − 1` = **24**!',
              hi: '`कुल दूरी = 10 + 3 + 12 = 25` ⇒ `कुल बच्चे = 25 − 1` = **24**!',
            },
          },
        ],
        takeaway: { en: 'Gagan’s `5th` rank is only given to tell you Prakash shifted Left (`10 + 3 = 13`) instead of Right!', hi: 'गगन की रैंक `5वीं` केवल खिसकने की दिशा (बाएँ या दाएँ) तय करने के लिए दी गई है!' },
      },
    },

    // TYPE 6 (3 Questions)
    {
      id: 'q16',
      examTag: 'PDF Concept • Type 6',
      level: 'level2_mod',
      question: {
        en: 'Nikhil is 8th from the left in a row and Deepak is 9th from the right. If only Rohan is sitting exactly in the middle of both, then what is the least number of persons in the row?',
        hi: 'एक पंक्ति में निखिल बाएँ से आठवाँ है और दीपक दाएँ से 9वां है। यदि केवल रोहन दोनों के ठीक बीच में बैठा है तब पंक्ति में कम से कम व्यक्तियों की संख्या कितनी हो सकती है?',
      },
      options: {
        en: ['14', '12', '16', '10'],
        hi: ['14', '12', '16', '10'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Type 6: "Only" in Exact Middle (Least)', hi: 'टाइप 6: "केवल" शब्द के साथ न्यूनतम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Overlap with Fixed `1` Middle Person', hi: 'विधि 1: 1 मध्य व्यक्ति के साथ ओवरलैप' },
            steps: {
              en: 'Because **only** Rohan sits between Nikhil and Deepak, `M = 1` (`Distance = 2`).\nOverlapping puts Deepak `2` places left of Nikhil (`8th` L) ⇒ `Deepak(L) = 8 − 2 = 6th` (and `9th` R).\n`Total = 6 + 9 − 1` = **14**.',
              hi: '**केवल** रोहन बीच में होने से मध्य व्यक्ति `M = 1` (`दूरी = 2`) निश्चित है।\nओवरलैप में दीपक (`8 − 2 = 6वां L`) व `9वां R` होगा ⇒ `कुल = 6 + 9 − 1` = **14**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: `Min = (L + R) − M − 2`', hi: 'विधि 2: `Min = (L + R) − M − 2`' },
            steps: {
              en: 'With `"only"`, `M = 1`.\n`Min = (8 + 9) − 1 − 2 = 17 − 3` = **14**!',
              hi: '`"केवल"` होने पर `M = 1`।\n`Min = (8 + 9) − 1 − 2` = **14**!',
            },
          },
        ],
        takeaway: { en: 'Compare with Q17 right below — removing just the word `"only"` drops the answer from `14` to `10`!', hi: 'अगले प्रश्न Q17 से तुलना करें — केवल `"केवल"` शब्द हटने से उत्तर `14` से बदलकर `10` हो जाता है!' },
      },
    },
    {
      id: 'q17',
      examTag: 'PDF Concept • Type 6',
      level: 'level3_hard',
      question: {
        en: 'Nikhil is 8th from the left in a row and Deepak is 9th from the right. If Rohan is sitting exactly in the middle of both, then what is the least number of persons in the row?',
        hi: 'एक पंक्ति में निखिल बाएँ से 8वां है और दीपक दाएँ से 9वां है। यदि रोहन दोनों के ठीक बीच में बैठा है तब पंक्ति में कम से कम व्यक्तियों की संख्या कितनी हो सकती है?',
      },
      options: {
        en: ['14', '10', '15', '12'],
        hi: ['14', '10', '15', '12'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 6: Open-Ended Middle (Even-Distance Parity Rule)', hi: 'टाइप 6: बिना "केवल" न्यूनतम (सम-दूरी नियम)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Maximize Even-Distance Overlap', hi: 'विधि 1: अधिकतम सम-दूरी ओवरलैप' },
            steps: {
              en: 'Without `"only"`, any **odd** count of middle persons (`1, 3, 5...`, meaning an **EVEN** distance `2, 4, 6...`) keeps Rohan at the exact midpoint!\nAt `T = 9`: Deepak is `1st L`, Nikhil is `8th L` ⇒ distance = `7` (odd, `6` between — fails!).\nAt `T = 10`: Deepak is `2nd L`, Nikhil is `8th L` ⇒ distance = `6` (even, `5` between, Rohan at `5th`!).\n`Total = 2 + 9 − 1` = **10**.',
              hi: 'बिना `"केवल"` के बीच में कोई भी **विषम** संख्या (`1, 3, 5...`) अर्थात् **सम (EVEN) दूरी** (`2, 4, 6...`) चल सकती है।\n`T = 9` पर दूरी `7` विषम है (`6` व्यक्ति — ठीक बीच असंभव!)।\n`T = 10` पर दीपक `2nd L`, निखिल `8th L` ⇒ दूरी `6` सम (`5` व्यक्ति, रोहन `5वें` पर) ⇒ उत्तर = **10**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Parity Shortcut (`max(L, R)` Test)', hi: 'विधि 2: `max(L, R)` सम-दूरी शॉर्टकट' },
            steps: {
              en: 'Test `T = max(8, 9) = 9` → `|8 + 9 − 10| = 7` (ODD).\nStep up by `1`: `T = 9 + 1` = **10** (distance `6` is EVEN)!',
              hi: '`T = max(8, 9) = 9` पर `|17 − 10| = 7` (विषम)।\n`+1` बढ़ाएँ: `T = 9 + 1` = **10** (दूरी `6` सम है)!',
            },
          },
        ],
        trap: { en: 'Option `14` is for `"only Rohan"`. Here `"only"` is missing, so **10** is the true least possible total!', hi: 'विकल्प `14` तब होता जब `"केवल रोहन"` लिखा होता! यहाँ उत्तर **10** होगा।' },
      },
    },
    {
      id: 'q18',
      examTag: 'PDF Concept • Type 6',
      level: 'level2_mod',
      question: {
        en: 'Nikhil is 23rd from the left in a row and Deepak is 19th from the right. If Rohan is sitting exactly in the middle of both, then what is the maximum number of persons in the row?',
        hi: 'एक पंक्ति में निखिल बाएँ से 23वां है और दीपक दाएँ से 19वां है। यदि रोहन दोनों के ठीक बीच में बैठा है तो पंक्ति में ज्यादा से ज्यादा व्यक्तियों की संख्या कितनी हो सकती है?',
      },
      options: {
        en: ['10', '14', '43', 'Cannot be determined'],
        hi: ['10', '14', '43', 'निर्धारित नहीं किया जा सकता'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Type 6: Open-Ended Middle (Maximum)', hi: 'टाइप 6: बिना "केवल" अधिकतम व्यक्ति' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Unbounded Odd Middle Counts', hi: 'विधि 1: अनंत विषम मध्य संख्याएँ' },
            steps: {
              en: 'Because `"only"` is omitted, we can place `1, 3, 5, 7, ..., ∞` persons between Nikhil and Deepak while keeping Rohan at the exact center.\nTherefore no finite upper bound exists → **Cannot be determined**.',
              hi: '`"केवल"` शब्द न होने के कारण निखिल और दीपक के बीच `1, 3, 5, 7, ..., ∞` कितने भी विषम व्यक्ति बैठाकर रोहन को ठीक बीच में रखा जा सकता है।\nअतः अधिकतम संख्या अनंत होगी → **निर्धारित नहीं किया जा सकता**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: `"Only"` Missing Check', hi: 'विधि 2: `"केवल"` अनुपस्थिति जाँच' },
            steps: {
              en: 'No `"only"` + Maximum asked ⇒ `∞` ⇒ **Cannot be determined**!\n*(Note: If `"only Rohan"` were written, Max = `23 + 19 + 1 = 43`.)*',
              hi: 'बिना `"केवल"` + अधिकतम पूछा हो ⇒ `∞` ⇒ **निर्धारित नहीं किया जा सकता**!\n*(नोट: यदि `"केवल रोहन"` होता तो Max = `23 + 19 + 1 = 43` होता।)*',
            },
          },
        ],
        trap: { en: '`43` (`23 + 19 + 1`) is the biggest trap — valid ONLY if `"only Rohan"` was stated!', hi: '`43` (`23 + 19 + 1`) तभी सही होता जब `"केवल रोहन"` लिखा होता!' },
      },
    },

    // TYPE 7 (3 Questions)
    {
      id: 'q19',
      examTag: 'PDF Concept • Type 7',
      level: 'level1_basic',
      question: {
        en: 'Among the passed students, Ajay is ranked 16th from the top and 29th from the bottom. 6 students were absent in the examination and 5 students failed. What is the total number of students in the class?',
        hi: 'उत्तीर्ण हुए विद्यार्थियों में, अजय का ऊपर से स्थान 16वां है और नीचे से 29वां है। 6 विद्यार्थी परीक्षा में अनुपस्थित थे और 5 विद्यार्थी असफल हुए। कक्षा में कुल विद्यार्थियों की संख्या बताइए?',
      },
      options: {
        en: ['40', '44', '50', '55'],
        hi: ['40', '44', '50', '55'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Type 7: Passed + Absent + Failed Total', hi: 'टाइप 7: उत्तीर्ण + अनुपस्थित + असफल कुल' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Passed List First, Then Add Rest', hi: 'विधि 1: पहले उत्तीर्ण फिर शेष जोड़ें' },
            steps: {
              en: 'Passed students = `(16 + 29) − 1 = 45 − 1 = 44`.\nAdding absent and failed students: `Total = 44 + 6 + 5` = **55**.',
              hi: 'उत्तीर्ण विद्यार्थी = `(16 + 29) − 1 = 44`।\nअनुपस्थित और असफल जोड़ने पर: `कुल = 44 + 6 + 5` = **55**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Single-Expression Total', hi: 'विधि 2: 1-लाइन योग सूत्र' },
            steps: {
              en: '`(16 + 29 − 1) + 6 + 5 = 44 + 11` = **55**!\n*(Ratio check: If `Passed = 60` & `Passed:Failed = 4:1`, `Total = (60/4)×5 = 75`.)*',
              hi: '`(16 + 29 − 1) + 6 + 5 = 44 + 11` = **55**!\n*(अनुपात नियम: यदि उत्तीर्ण `60` व `उत्तीर्ण:असफल = 4:1`, तो `कुल = (60/4)×5 = 75`।)*',
            },
          },
        ],
        trap: { en: 'Stopping at `44` (Option B) forgets that Ajay’s rank was ONLY among **passed students**!', hi: '`44` पर मत रुकें — यह केवल उत्तीर्ण छात्र हैं, पूरे वर्ग के लिए `6 + 5` जोड़ना ज़रूरी है!' },
      },
    },
    {
      id: 'q20',
      examTag: 'PDF Concept • Type 7',
      level: 'level2_mod',
      question: {
        en: 'In a class of 60, where girls are twice that of boys, Mohit is 15th from the top. If there are 5 boys ahead of him, then how many boys are after him and how many girls are ahead of him?',
        hi: '60 विद्यार्थियों की कक्षा में लड़कियों की संख्या लड़कों की तुलना में दुगुनी है। मोहित ऊपर से 15वां है। यदि 5 लड़के उसके आगे हैं तब कितने लड़के उसके पीछे हैं और कितनी लड़कियाँ उससे आगे हैं?',
      },
      options: {
        en: [
          '14 boys after; 9 girls ahead',
          '15 boys after; 9 girls ahead',
          '14 boys after; 10 girls ahead',
          '13 boys after; 9 girls ahead',
        ],
        hi: [
          '14 लड़के बाद में; 9 लड़कियाँ आगे',
          '15 लड़के बाद में; 9 लड़कियाँ आगे',
          '14 लड़के बाद में; 10 लड़कियाँ आगे',
          '13 लड़के बाद में; 9 लड़कियाँ आगे',
        ],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Type 7: Gender Ratio Ahead & Behind', hi: 'टाइप 7: लिंग अनुपात आगे व पीछे गिनती' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Ratio Split + Inclusive Self Count', hi: 'विधि 1: अनुपात विभाजन + स्वयं की गिनती' },
            steps: {
              en: 'Ratio `Girls : Boys = 2 : 1` in `60` ⇒ `Girls = 40`, `Boys = 20`.\nMohit is `15th` from top ⇒ `14` students ahead of him. Since `5` are boys, **girls ahead** = `14 − 5` = **9**.\nIncluding Mohit himself, boys up to position `15` = `5 + 1 = 6` ⇒ **boys after Mohit** = `20 − 6` = **14**.',
              hi: '`60` में `लड़कियाँ : लड़के = 2 : 1` ⇒ `लड़कियाँ = 40`, `लड़के = 20`।\nमोहित `15वां` ⇒ उससे आगे `14` छात्र (`5` लड़के ⇒ **आगे लड़कियाँ** = `14 − 5` = **9**)।\nमोहित सहित ऊपर से `15` तक लड़के = `5 + 1 = 6` ⇒ **पीछे लड़के** = `20 − 6` = **14**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Direct Formula Pair', hi: 'विधि 2: सीधा जोड़ी सूत्र' },
            steps: {
              en: '`G = 40, B = 20`; `Ahead = 14`.\n`G_ahead = 14 − 5` = **9** | `B_after = 20 − (5 + 1)` = **14**.',
              hi: '`G = 40, B = 20`; `आगे = 14`।\n`आगे लड़कियाँ = 9` | `पीछे लड़के = 20 − (5 + 1)` = **14**।',
            },
          },
        ],
        trap: { en: 'Forgetting to count Mohit himself (`5 + 1 = 6`) gives `20 − 5 = 15 boys after` — WRONG!', hi: 'मोहित स्वयं को गिनना (`5 + 1 = 6`) भूलने पर गलत उत्तर `15 लड़के` आता है!' },
      },
    },
    {
      id: 'q21',
      examTag: 'PDF Concept • Type 7',
      level: 'level2_mod',
      question: {
        en: 'In a class, Rohan is ranked 23rd from the top in Maths while 27th from the bottom in Science. Find the total number of students in the class.',
        hi: 'एक कक्षा में रोहन को गणित में ऊपर से 23वां स्थान प्राप्त है जबकि विज्ञान में नीचे से 27वां स्थान प्राप्त हुआ। कक्षा में कुल विद्यार्थियों की संख्या ज्ञात कीजिए?',
      },
      options: {
        en: ['50', '40', '48', 'The data is insufficient'],
        hi: ['50', '40', '48', 'डेटा अपर्याप्त है'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Type 7: Two Different Lists DS Trap', hi: 'टाइप 7: दो अलग विषयों का डेटा पर्याप्तता जाल' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Same-List Requirement Check', hi: 'विधि 1: एक ही सूची अनिवार्यता जाँच' },
            steps: {
              en: 'The formula `(Top + Bottom) − 1` requires both ranks to come from the **exact same** ordered list.\nRanks from two independent subject lists (`Maths` vs `Science`) cannot be combined to determine class size.',
              hi: 'सूत्र `(ऊपर + नीचे) − 1` तभी लगता है जब दोनों रैंक **एक ही क्रम-सूची** की हों।\n`गणित` व `विज्ञान` की दो अलग-अलग सूचियों से कक्षा की कुल संख्या नहीं निकाली जा सकती।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 1-Second DS Trap Detector', hi: 'विधि 2: 1-सेकंड डेटा अपर्याप्त पहचान' },
            steps: {
              en: 'Two different lists/subjects (`Maths` & `Science`) ⇒ **The data is insufficient**!',
              hi: 'दो भिन्न विषय (`गणित` व `विज्ञान`) ⇒ सीधे **डेटा अपर्याप्त है** चुनें!',
            },
          },
        ],
        trap: { en: 'Do NOT calculate `23 + 27 − 1 = 49` (or `50`)! Always verify both ranks belong to the same list.', hi: '`23 + 27 − 1 = 49` बिल्कुल न लगाएँ — पहले जाँचें कि दोनों रैंक एक ही विषय की हैं या नहीं!' },
      },
    },

    // TYPE 8 (2 Questions)
    {
      id: 'q22',
      examTag: 'RRB Pattern • Type 8',
      level: 'level2_mod',
      question: {
        en: 'Among five friends A, B, C, D and E of different heights, A is taller than only C. D is taller than B but shorter than E. Who is the second tallest among them?',
        hi: 'अलग-अलग लंबाई वाले पांच मित्रों A, B, C, D और E में से A केवल C से लंबा है। D, B से लंबा है लेकिन E से छोटा है। उनमें से दूसरा सबसे लंबा कौन है?',
      },
      options: {
        en: ['E', 'D', 'B', 'A'],
        hi: ['E', 'D', 'B', 'A'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 8: Height Comparison Chain + "Only" Anchor', hi: 'टाइप 8: ऊँचाई तुलना शृंखला व "केवल" लॉक' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: 5-Slot Descending Grid', hi: 'विधि 1: 5-स्थान अवरोही क्रम तालिका' },
            steps: {
              en: '`"A is taller than only C"` means only `C` is shorter than `A`, locking slots `4` and `5` (`_ > _ > _ > A > C`).\n`"D is taller than B but shorter than E"` gives `E > D > B`, filling the top `3` slots uniquely: `E > D > B > A > C`.\nSecond tallest = **D**.',
              hi: '`"A केवल C से लंबा है"` का अर्थ `A` चौथे व `C` पांचवें स्थान पर है (`_ > _ > _ > A > C`)।\n`"D, B से लंबा लेकिन E से छोटा"` से `E > D > B` ऊपरी तीन स्थानों में आता है: `E > D > B > A > C`।\nदूसरा सबसे लंबा = **D**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Anchor + Merge Shortcut', hi: 'विधि 2: लॉक व विलय ट्रिक' },
            steps: {
              en: 'Bottom lock `A > C` + Top chain `E > D > B` ⇒ `E > D > B > A > C` ⇒ 2nd tallest = **D**.',
              hi: 'नीचे `A > C` + ऊपर `E > D > B` ⇒ `E > D > B > A > C` ⇒ दूसरा सबसे लंबा = **D**।',
            },
          },
        ],
        takeaway: { en: '`"Taller than ONLY X"` ALWAYS locks the bottom two slots (`Second-last > Last`).', hi: '`"केवल X से लंबा"` हमेशा नीचे के दोनों स्थानों को पक्का कर देता है!' },
      },
    },
    {
      id: 'q23',
      examTag: 'RRB Pattern • Type 8',
      level: 'level1_basic',
      question: {
        en: 'In an exam, Rahul scored more than Priya but less than Karan. Neha scored more than Karan. Sonia scored less than Priya but more than Amit. If 6 students appeared, who scored the third highest marks?',
        hi: 'एक परीक्षा में, राहुल ने प्रिया से अधिक लेकिन करण से कम अंक प्राप्त किए। नेहा ने करण से अधिक अंक प्राप्त किए। सोनिया ने प्रिया से कम लेकिन अमित से अधिक अंक प्राप्त किए। यदि कुल 6 छात्र थे, तो तीसरे सबसे अधिक अंक किसने प्राप्त किए?',
      },
      options: {
        en: ['Karan', 'Priya', 'Rahul', 'Sonia'],
        hi: ['करण', 'प्रिया', 'राहुल', 'सोनिया'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 8: Multi-Clue Marks Order Chain', hi: 'टाइप 8: बहु-संकेत अंक क्रम शृंखला' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Step-by-Step Inequality Merging', hi: 'विधि 1: क्रमिक शृंखला संयोजन' },
            steps: {
              en: '1. `Karan > Rahul > Priya`.\n2. `Neha > Karan` ⇒ `Neha > Karan > Rahul > Priya`.\n3. `Priya > Sonia > Amit`.\nCombined chain (`6` students): `Neha (1) > Karan (2) > Rahul (3) > Priya (4) > Sonia (5) > Amit (6)`.\nThird highest = **Rahul**.',
              hi: '1. `करण > राहुल > प्रिया`।\n2. `नेहा > करण` ⇒ `नेहा > करण > राहुल > प्रिया`।\n3. `प्रिया > सोनिया > अमित`।\nसंपूर्ण शृंखला: `नेहा (1) > करण (2) > राहुल (3) > प्रिया (4) > सोनिया (5) > अमित (6)`।\nतीसरे सर्वाधिक अंक = **राहुल**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Single-Direction `>` Chain', hi: 'विधि 2: एकल `>` शृंखला निर्माण' },
            steps: {
              en: 'Write strictly left-to-right (`>`): `Neha > Karan > Rahul > Priya > Sonia > Amit` ⇒ Rank 3 = **Rahul**.',
              hi: 'सीधे एक दिशा (`>`) में लिखें: `नेहा > करण > राहुल > प्रिया > सोनिया > अमित` ⇒ 3rd = **राहुल**।',
            },
          },
        ],
        takeaway: { en: 'Keeping all clues strictly in descending `>` order prevents flipping `3rd highest` with `3rd lowest`!', hi: 'सभी संकेतों को सदैव अवरोही `>` क्रम में रखने से ऊपर व नीचे से गिनती की गलती नहीं होती!' },
      },
    },
  ],

  tables: [
    {
      id: 't1',
      title: { en: 'Table 1: Master Ranking & Unified Distance Formulas', hi: 'तालिका 1: मुख्य रैंकिंग व एकल दूरी सूत्र तालिका' },
      headers: {
        en: ['Problem Type', 'Formula', 'Condition / Key Rule', 'Quick Example'],
        hi: ['प्रश्न प्रकार', 'मुख्य सूत्र', 'शर्त / विशेष नियम', 'त्वरित उदाहरण'],
      },
      rows: [
        [{ en: 'Total (1 Person)', hi: 'कुल व्यक्ति (1 व्यक्ति)' }, { en: '`T = (L + R) − 1`', hi: '`T = (L + R) − 1`' }, { en: 'Same person from both ends', hi: 'दोनों छोर से एक ही व्यक्ति' }, { en: '`15th L, 15th R → 29`' , hi: '`15 L, 15 R → 29`' }],
        [{ en: 'Reverse End Rank', hi: 'विपरीत छोर रैंक' }, { en: '`Other = (T + 1) − Given`', hi: '`विपरीत = (T + 1) − दिया`' }, { en: 'NEVER subtract from `T` alone!', hi: 'कभी केवल `T` से न घटाएँ!' }, { en: '`T=60, Top=10 → 61−10 = 51st`', hi: '`T=60, ऊपर=10 → 51वां`' }],
        [{ en: 'Same-End Middle', hi: 'समान-छोर मध्य' }, { en: '`Between = |R₁ − R₂| − 1`', hi: '`बीच = |R₁ − R₂| − 1`' }, { en: 'Both ranks from SAME end', hi: 'दोनों रैंक एक ही छोर से हों' }, { en: '`18th L & 7th L → 11−1 = 10`', hi: '`18 L व 7 L → 10`' }],
        [{ en: 'Max (Non-Overlap)', hi: 'अधिकतम (बिना क्रॉस)' }, { en: '`Max = L + R + M`', hi: '`Max = L + R + M`' }, { en: 'Always valid; separate ends', hi: 'हमेशा मान्य; अलग-अलग भाग' }, { en: '`12 + 11 + 5 = 28`', hi: '`12 + 11 + 5 = 28`' }],
        [{ en: 'Min (Overlap)', hi: 'न्यूनतम (ओवरलैप)' }, { en: '`Min = (L + R) − M − 2`', hi: '`Min = (L + R) − M − 2`' }, { en: 'Valid ONLY if `M ≤ min(L, R) − 2`', hi: 'तभी जब `M ≤ छोटी रैंक − 2`' }, { en: '`12 + 11 − 5 − 2 = 16`', hi: '`12 + 11 − 5 − 2 = 16`' }],
        [{ en: 'Interchange Total & New', hi: 'अदला-बदली सूत्र' }, { en: '`T = P₁′ + P₂ − 1` | `P₂′ = P₂ + Δ`', hi: '`T = नया P₁ + पुराना P₂ − 1`' }, { en: 'Works for BOTH Increase & Decrease', hi: 'बढ़ने व घटने दोनों में समान सूत्र' }, { en: '`7→17 (Δ=+10), 9 → 25; 19th`', hi: '`7→17, 9 → 25; 19वां`' }],
      ],
    },
    {
      id: 't2',
      title: { en: 'Table 2: Critical Traps & Exception Comparison Sheet', hi: 'तालिका 2: मुख्य अपवाद व परीक्षा जाल तुलना तालिका' },
      headers: {
        en: ['Trap Pair', 'Condition A (Rule & Result)', 'Condition B (Rule & Result)', 'Exam-Hall Check'],
        hi: ['जाल जोड़ी', 'स्थिति A (नियम व उत्तर)', 'स्थिति B (नियम व उत्तर)', 'परीक्षा जाँच'],
      },
      rows: [
        [{ en: '3-Person Queue', hi: '3-व्यक्ति कतार' }, { en: '**WITH `"other"`**: Non-overlapping (`40`)', hi: '**`"अन्य"` सहित**: बिना ओवरलैप (`40`)' }, { en: '**WITHOUT `"other"`**: Overlapping (`28`)', hi: '**बिना `"अन्य"`**: ओवरलैप मान्य (`28`)' }, { en: 'Spot the word **`"other"` (`अन्य`)**!', hi: 'कतार में **`"अन्य"`** शब्द खोजें!' }],
        [{ en: 'Exact Middle (Min)', hi: 'ठीक मध्य (न्यूनतम)' }, { en: '**`"Only X"`**: `M=1` (`Dist=2`) ⇒ `L+R−3` (`14`)', hi: '**`"केवल X"`**: `M=1` (`दूरी=2`) ⇒ `14`' }, { en: '**No `"only"`**: EVEN dist parity ⇒ `10` (`L=8,R=9`)', hi: '**बिना `"केवल"`**: सम-दूरी नियम ⇒ `10`' }, { en: 'Test `T = max(L,R)` vs `+1`!', hi: '`max(L,R)` पर सम-दूरी जाँचें!' }],
        [{ en: 'Exact Middle (Max)', hi: 'ठीक मध्य (अधिकतम)' }, { en: '**`"Only X"`**: Finite = `L + R + 1` (`43`)', hi: '**`"केवल X"`**: निश्चित = `L + R + 1` (`43`)' }, { en: '**No `"only"`**: Infinite ⇒ **Cannot determine**', hi: '**बिना `"केवल"`**: अनंत ⇒ **निर्धारित नहीं**' }, { en: 'Check if `"only"` restricts `M`!', hi: 'जाँचें `"केवल"` लिखा है या नहीं!' }],
        [{ en: 'Interchange Mode', hi: 'अदला-बदली मोड' }, { en: 'Rank **Increases**: Separate (Non-overlap)', hi: 'रैंक **बढ़े**: अलग-अलग बैठक' }, { en: 'Rank **Decreases**: Overlap (`L + R > T`)', hi: 'रैंक **घटे**: ओवरलैप बैठक' }, { en: 'Both use `Total = P₁′ + P₂ − 1`!', hi: 'दोनों में `T = P₁′ + P₂ − 1`!' }],
        [{ en: 'Subject / List Scope', hi: 'सूची व विषय सीमा' }, { en: '**Passed-only**: Add Absent + Failed', hi: '**केवल उत्तीर्ण**: अनुपस्थित + फेल जोड़ें' }, { en: '**2 Subjects** (`Maths` & `Science`): **DS Fails**', hi: '**2 अलग विषय**: **डेटा अपर्याप्त**' }, { en: 'Confirm both ranks use SAME list!', hi: 'दोनों रैंक एक ही सूची की हों!' }],
      ],
    },
    {
      id: 't3',
      title: { en: 'Table 3: Unified "Rank = Distance" & Vocabulary Map', hi: 'तालिका 3: रैंक-दूरी रूपांतरण व शब्दावली मानचित्र' },
      headers: {
        en: ['Keyword / Phrase', 'Geometric Meaning', 'Distance Value', 'Example'],
        hi: ['शब्द / वाक्यांश', 'ज्यामितीय अर्थ', 'दूरी / अंतर', 'उदाहरण'],
      },
      rows: [
        [{ en: '`nth` from Left / Top', hi: 'बाएँ / ऊपर से `n`वां' }, { en: 'Distance from `L end` / `Top`', hi: 'छोर से सीधे `n` इकाई दूर' }, { en: '`n` (`n − 1` persons before)', hi: '`n` (आगे `n−1` लोग)' }, { en: '`15th Top` = `14` ahead', hi: '`15वां ऊपर` = `14` आगे' }],
        [{ en: '`k` persons between A & B', hi: 'A व B के बीच `k` व्यक्ति' }, { en: 'Segment gap excluding A & B', hi: 'A व B के बीच के व्यक्ति' }, { en: '`Distance = k + 1`', hi: '`दूरी = k + 1`' }, { en: '`5` between ⇒ `Dist = 6`', hi: '`5` बीच में ⇒ `दूरी = 6`' }],
        [{ en: '`X` is `kth` right/left of `Y`', hi: '`X`, `Y` से `k`वें दाएँ/बाएँ' }, { en: 'Direct directional step from `Y`', hi: '`Y` से सीधे `k` कदम' }, { en: '`Distance = k` (`k − 1` between)', hi: '`दूरी = k` (`k−1` बीच)' }, { en: '`4th right` ⇒ `Dist = 4` (`3` mid)', hi: '`4वां दाएँ` ⇒ `दूरी = 4`' }],
        [{ en: 'ऊपर / आगे / पहले (`Top/Ahead`)', hi: 'ऊपर / आगे / पहले' }, { en: 'Towards Rank 1 (`↑`)', hi: 'रैंक 1 की ओर (`↑`)' }, { en: 'Higher/Better rank side', hi: 'उच्च/बेहतर रैंक की दिशा' }, { en: '`5 boys ahead` = above in list', hi: '`5 लड़के आगे` = ऊपर की ओर' }],
        [{ en: 'बाद / पीछे / नीचे (`After/Below`)', hi: 'बाद में / पीछे / नीचे' }, { en: 'Towards Last Rank (`↓`)', hi: 'अंतिम रैंक की ओर (`↓`)' }, { en: 'Lower rank / tail side', hi: 'निचली/अंतिम रैंक की ओर' }, { en: '`21 behind P` = tail end', hi: '`P के पीछे 21` = निचला छोर' }],
      ],
    },
  ],

  flashcards: [
    {
      front: { en: 'Why subtract from `(Total + 1)` instead of `Total` when finding the opposite-end rank?', hi: 'विपरीत छोर से रैंक निकालने के लिए `Total` के बजाय `(Total + 1)` से क्यों घटाते हैं?' },
      back: { en: '`Total − L` only counts how many people sit *to the right* of the person; adding `+1` gives the person’s own rank (`R = T + 1 − L`)!', hi: '`Total − L` केवल उस व्यक्ति के *बाद* बैठे लोग बताता है; उस व्यक्ति की स्वयं की रैंक के लिए `+1` जोड़ते हैं (`R = T + 1 − L`)!' },
    },
    {
      front: { en: 'When is Minimum Overlapping `(L + R) − M − 2` mathematically IMPOSSIBLE?', hi: 'न्यूनतम ओवरलैप सूत्र `(L + R) − M − 2` कब गणितीय रूप से असंभव होता है?' },
      back: { en: 'Whenever `M > min(L, R) − 2` (or `Min Total < max(L, R)`). In that case, NO overlap is possible and `Min = Max = L + R + M`!', hi: 'जब `M > छोटी रैंक − 2` (अर्थात `न्यूनतम < बड़ी रैंक`) हो! तब ओवरलैप असंभव होता है और `Min = Max = L + R + M`!' },
    },
    {
      front: { en: 'How does `"other persons"` (`अन्य व्यक्ति`) change a 3-person queue minimum?', hi: '3-व्यक्ति कतार के न्यूनतम उत्तर को `"अन्य व्यक्ति"` शब्द कैसे बदल देता है?' },
      back: { en: 'WITH `"other"` → P, Q, R must sit separately (e.g., `40`). WITHOUT `"other"` → 3rd person overlaps past 1st (`28`)!', hi: '`"अन्य"` सहित → तीनों अलग बैठेंगे (`40`)। बिना `"अन्य"` के → तीसरा व्यक्ति पहले को पार कर सकता है (`28`)!' },
    },
    {
      front: { en: 'In Position Interchange, how do you spot Overlap vs Non-Overlap in 1 second?', hi: 'स्थान अदला-बदली में ओवरलैप बनाम बिना ओवरलैप 1 सेकंड में कैसे पहचानें?' },
      back: { en: 'Rank **Increases** (`7 → 17`) = Separate (Non-Overlap); Rank **Decreases** (`18 → 11`) = Overlap! Both use `Total = P₁′ + P₂ − 1`.', hi: 'रैंक **बढ़े** = अलग-अलग; रैंक **घटे** = ओवरलैप! दोनों में `कुल = नया P₁ + पुराना P₂ − 1` लगता है।' },
    },
    {
      front: { en: 'What is the Even-Distance Parity Rule for Exact Middle without `"only"`?', hi: 'बिना `"केवल"` के ठीक मध्य व्यक्ति में सम-दूरी (Parity) नियम क्या है?' },
      back: { en: 'Distance `|L + R − (T + 1)|` MUST be **EVEN** (`2, 4, 6...`) with `T ≥ max(L, R)` so an odd count (`1, 3, 5...`) sits between them; Maximum = `∞`!', hi: 'दोनों के बीच दूरी `|L+R−(T+1)|` सदैव **सम (EVEN)** होनी चाहिए और `T ≥ max(L, R)`; अधिकतम = `∞` (`निर्धारित नहीं`)!' },
    },
    {
      front: { en: 'What happens if Mohit is 10th L, Sumit is 10th R, and Total = 16?', hi: 'यदि मोहित `10वां L`, सुमित `10वां R` और कुल `16` हों तो क्या करें?' },
      back: { en: '`10 + 10 > 16` means they **overlap**! Convert Sumit to Left end using `(16 + 1) − 10 = 7th L` before measuring relative right/left offsets.', hi: '`10 + 10 > 16` अर्थात **ओवरलैप**! पहले `(16 + 1) − 10 = 7वां L` से सुमित को बाएँ बदलें, फिर दायाँ-बायाँ गिनें!' },
    },
    {
      front: { en: 'Why does `"23rd top in Maths & 27th bottom in Science"` fail to give Total?', hi: '`"गणित में ऊपर से 23वां व विज्ञान में नीचे से 27वां"` से कुल छात्र क्यों नहीं निकल सकते?' },
      back: { en: 'Because `(Top + Bottom) − 1` requires both ranks on the **same** ordered list. Two separate subject lists ⇒ **Data Insufficient**!', hi: 'क्योंकि `(ऊपर + नीचे) − 1` केवल एक ही सूची पर लागू होता है। दो अलग विषय ⇒ **डेटा अपर्याप्त**!' },
    },
    {
      front: { en: 'What does `"A is taller than only C"` lock in a 5-person height chain?', hi: '5 मित्रों में `"A केवल C से लंबा है"` कौन-से स्थान पक्के कर देता है?' },
      back: { en: 'It locks the bottom 2 slots unconditionally: `A = 4th` (second-shortest) and `C = 5th` (shortest): `_ > _ > _ > A > C`!', hi: 'यह नीचे के 2 स्थान पक्के कर देता है: `A = चौथा` व `C = सबसे छोटा (पांचवां)`: `_ > _ > _ > A > C`!' },
    },
  ],
};
