/**
 * Notes v2 sample chapter, written from scratch.
 * NCERT Class 10 Science, Chapter 11: Electricity.
 * Covers every NCERT section, activity, example, box and exercise idea
 * in exam-oriented smart-note form. Hindi (Devanagari) + English.
 */
export const SAMPLE_CHAPTER = {
  id: 'v2-c10-phy-ch11-electricity',
  subject: { en: 'Science · Class 10 · Physics', hi: 'विज्ञान · कक्षा 10 · भौतिकी' },
  chapterNumber: 11,
  title: { en: 'Electricity', hi: 'विद्युत' },
  intro: {
    en: 'One chapter, six topic cards. Charge and current, potential difference, Ohm\u2019s law, resistance, series and parallel circuits, heating effect, electric power and the domestic circuit — every NCERT activity, example and box fact included.',
    hi: 'एक अध्याय, छह टॉपिक कार्ड। आवेश व धारा, विभवांतर, ओम का नियम, प्रतिरोध, श्रेणी व पार्श्वक्रम परिपथ, तापन प्रभाव, विद्युत शक्ति और घरेलू परिपथ — हर NCERT क्रियाकलाप, उदाहरण और बॉक्स तथ्य सहित।',
  },
  topics: [
    {
      id: 't1-charge-current',
      title: { en: 'Electric Charge and Current', hi: 'विद्युत आवेश और धारा' },
      minutes: 6,
      blocks: [
        {
          type: 'concept',
          title: { en: 'The core idea', hi: 'मुख्य विचार' },
          points: [
            { en: 'Electric current is the rate of flow of electric charge through a conductor.', hi: 'विद्युत धारा किसी चालक में विद्युत आवेश के प्रवाह की दर है।' },
            { en: 'Charge on one electron: **e = 1.6 × 10⁻¹⁹ C**. Charge is always a whole-number multiple of e.', hi: 'एक इलेक्ट्रॉन पर आवेश: **e = 1.6 × 10⁻¹⁹ C**। आवेश हमेशा e का पूर्णांक गुणज होता है।' },
            { en: 'Conventional current flows from positive to negative terminal, opposite to electron flow.', hi: 'परंपरागत धारा धन टर्मिनल से ऋण टर्मिनल की ओर बहती है, इलेक्ट्रॉन प्रवाह के विपरीत।' },
            { en: 'Ammeter measures current and is always connected **in series**; its resistance is very low.', hi: 'एमीटर धारा मापता है और हमेशा **श्रेणीक्रम** में जुड़ता है; इसका प्रतिरोध बहुत कम होता है।' },
          ],
        },
        {
          type: 'formula',
          title: { en: 'Formula box', hi: 'सूत्र बॉक्स' },
          lines: [
            'I = Q / t        (ampere = coulomb / second)',
            'Q = n × e        (n = number of electrons)',
            '1 mA = 10⁻³ A   ·   1 µA = 10⁻⁶ A',
          ],
        },
        {
          type: 'example',
          title: { en: 'NCERT Example 11.1', hi: 'NCERT उदाहरण 11.1' },
          body: {
            en: 'A current of 0.5 A flows for 10 minutes. Charge Q = I × t = 0.5 × 600 = **300 C**. Number of electrons n = Q/e = 300 / (1.6 × 10⁻¹⁹) ≈ **1.87 × 10²¹ electrons**.',
            hi: '0.5 A धारा 10 मिनट बहती है। आवेश Q = I × t = 0.5 × 600 = **300 C**। इलेक्ट्रॉनों की संख्या n = Q/e ≈ **1.87 × 10²¹ इलेक्ट्रॉन**।',
          },
        },
        {
          type: 'activity',
          title: { en: 'Activity 11.1 — Torch circuit', hi: 'क्रियाकलाप 11.1 — टॉर्च परिपथ' },
          body: {
            en: 'A cell, key, ammeter and bulb are joined in a closed loop. The bulb glows and the ammeter shows current only when the key is closed. **Conclusion:** current flows only in a closed circuit; an open circuit carries no current.',
            hi: 'सेल, कुंजी, एमीटर और बल्ब बंद लूप में जोड़े जाते हैं। कुंजी बंद करने पर ही बल्ब जलता है और एमीटर धारा दिखाता है। **निष्कर्ष:** धारा केवल बंद परिपथ में बहती है; खुले परिपथ में धारा नहीं होती।',
          },
        },
        {
          type: 'didYouKnow',
          body: {
            en: 'André-Marie Ampère, after whom the ampere is named, founded the science of electrodynamics. The SI unit of charge, the coulomb, honours Charles-Augustin de Coulomb.',
            hi: 'ऐम्पियर इकाई का नाम आंद्रे-मैरी ऐम्पियर पर है, जिन्होंने विद्युत-गतिकी की नींव रखी। आवेश की SI इकाई कूलॉम चार्ल्स-ऑगस्टिन डी कूलॉम के नाम पर है।',
          },
        },
        {
          type: 'diagram',
          kind: 'simple-circuit',
          caption: { en: 'Closed circuit: cell, key, ammeter in series, bulb.', hi: 'बंद परिपथ: सेल, कुंजी, श्रेणीक्रम में एमीटर, बल्ब।' },
        },
        {
          type: 'trap',
          body: {
            en: 'Time must be in **seconds**. 10 minutes = 600 s, not 10. This is the most common mark-losing slip in Q = I × t questions.',
            hi: 'समय हमेशा **सेकंड** में रखें। 10 मिनट = 600 s, केवल 10 नहीं। Q = I × t वाले प्रश्नों में यही सबसे आम गलती है।',
          },
        },
        {
          type: 'practice',
          q: { en: 'A charge of 120 C flows in 2 minutes. The current is:', hi: '120 C आवेश 2 मिनट में बहता है। धारा होगी:' },
          options: ['60 A', '1 A', '2 A', '0.5 A'],
          answer: 1,
          explain: { en: 'I = Q/t = 120/120 = 1 A.', hi: 'I = Q/t = 120/120 = 1 A।' },
        },
      ],
    },
    {
      id: 't2-potential-ohm',
      title: { en: 'Potential Difference and Ohm\u2019s Law', hi: 'विभवांतर और ओम का नियम' },
      minutes: 7,
      blocks: [
        {
          type: 'concept',
          title: { en: 'The core idea', hi: 'मुख्य विचार' },
          points: [
            { en: 'Potential difference V is the work done to move unit charge between two points: **V = W / Q**, unit volt (J/C).', hi: 'विभवांतर V इकाई आवेश को दो बिंदुओं के बीच ले जाने में किया गया कार्य है: **V = W / Q**, इकाई वोल्ट (J/C)।' },
            { en: 'Voltmeter measures potential difference and is connected **in parallel**; its resistance is very high.', hi: 'वोल्टमीटर विभवांतर मापता है और **पार्श्वक्रम** में जुड़ता है; इसका प्रतिरोध बहुत अधिक होता है।' },
            { en: '**Ohm\u2019s law:** at constant temperature, current through a conductor is directly proportional to the potential difference across it.', hi: '**ओम का नियम:** नियत ताप पर किसी चालक में धारा उसके सिरों के विभवांतर के अनुक्रमानुपाती होती है।' },
            { en: 'The V–I graph of an ohmic conductor is a straight line through the origin; slope = resistance.', hi: 'ओमीय चालक का V–I ग्राफ़ मूल बिंदु से जाने वाली सरल रेखा होता है; ढाल = प्रतिरोध।' },
          ],
        },
        {
          type: 'formula',
          title: { en: 'Formula box', hi: 'सूत्र बॉक्स' },
          lines: ['V = W / Q', 'V = I × R   →   I = V / R   →   R = V / I', '1 V = 1 J / 1 C   ·   1 Ω = 1 V / 1 A'],
        },
        {
          type: 'activity',
          title: { en: 'Activity 11.2 — Verifying Ohm\u2019s law', hi: 'क्रियाकलाप 11.2 — ओम के नियम का सत्यापन' },
          body: {
            en: 'Cells are added one by one (1.5 V, 3 V, 4.5 V, 6 V) across a nichrome wire. V/I stays nearly constant. **Conclusion:** V ∝ I for a metallic conductor at constant temperature.',
            hi: 'नाइक्रोम तार पर सेल एक-एक करके बढ़ाए जाते हैं (1.5 V, 3 V, 4.5 V, 6 V)। V/I लगभग नियत रहता है। **निष्कर्ष:** नियत ताप पर धात्विक चालक के लिए V ∝ I।',
          },
        },
        {
          type: 'diagram',
          kind: 'vi-graph',
          caption: { en: 'V–I graph: straight line, slope gives resistance.', hi: 'V–I ग्राफ़: सरल रेखा, ढाल से प्रतिरोध मिलता है।' },
        },
        {
          type: 'table',
          title: { en: 'Ammeter vs Voltmeter', hi: 'एमीटर बनाम वोल्टमीटर' },
          headers: [
            { en: 'Point', hi: 'बिंदु' },
            { en: 'Ammeter', hi: 'एमीटर' },
            { en: 'Voltmeter', hi: 'वोल्टमीटर' },
          ],
          rows: [
            [{ en: 'Measures', hi: 'मापता है' }, { en: 'Current (A)', hi: 'धारा (A)' }, { en: 'Potential difference (V)', hi: 'विभवांतर (V)' }],
            [{ en: 'Connection', hi: 'जुड़ाव' }, { en: 'In series', hi: 'श्रेणीक्रम में' }, { en: 'In parallel', hi: 'पार्श्वक्रम में' }],
            [{ en: 'Resistance', hi: 'प्रतिरोध' }, { en: 'Very low', hi: 'बहुत कम' }, { en: 'Very high', hi: 'बहुत अधिक' }],
          ],
        },
        {
          type: 'box',
          title: { en: 'Box content — Georg Simon Ohm', hi: 'बॉक्स सामग्री — जॉर्ज साइमन ओम' },
          body: {
            en: 'Ohm published his law in 1827. The unit of resistance, the ohm (Ω), is named after him. Materials that obey Ohm\u2019s law are called ohmic; a filament bulb and a diode are non-ohmic because their resistance changes with temperature or direction.',
            hi: 'ओम ने अपना नियम 1827 में प्रकाशित किया। प्रतिरोध की इकाई ओम (Ω) उन्हीं के नाम पर है। जो पदार्थ ओम का नियम मानते हैं वे ओमीय कहलाते हैं; फिलामेंट बल्ब और डायोड अन-ओमीय हैं क्योंकि इनका प्रतिरोध ताप या दिशा के साथ बदलता है।',
          },
        },
        {
          type: 'practice',
          q: { en: 'A 12 V battery drives 3 A through a resistor. Its resistance is:', hi: '12 V बैटरी किसी प्रतिरोधक में 3 A धारा भेजती है। प्रतिरोध होगा:' },
          options: ['36 Ω', '4 Ω', '0.25 Ω', '15 Ω'],
          answer: 1,
          explain: { en: 'R = V/I = 12/3 = 4 Ω.', hi: 'R = V/I = 12/3 = 4 Ω।' },
        },
      ],
    },
    {
      id: 't3-resistance-factors',
      title: { en: 'Resistance and Resistivity', hi: 'प्रतिरोध और प्रतिरोधकता' },
      minutes: 7,
      blocks: [
        {
          type: 'concept',
          title: { en: 'The core idea', hi: 'मुख्य विचार' },
          points: [
            { en: 'Resistance opposes current flow; it arises from collisions of electrons with atoms of the conductor.', hi: 'प्रतिरोध धारा प्रवाह का विरोध करता है; यह इलेक्ट्रॉनों की चालक के परमाणुओं से टक्कर से उत्पन्न होता है।' },
            { en: 'R increases with **length**, decreases with **area of cross-section**, and depends on the **material** and temperature.', hi: 'R **लंबाई** के साथ बढ़ता है, **अनुप्रस्थ-काट क्षेत्रफल** के साथ घटता है, और **पदार्थ** व ताप पर निर्भर करता है।' },
            { en: 'Resistivity ρ is a property of the material only. Metals: low ρ. Insulators: very high ρ. Alloys like nichrome: higher ρ than pure metals and do not oxidise easily — used in heaters.', hi: 'प्रतिरोधकता ρ केवल पदार्थ का गुण है। धातुएँ: कम ρ। विद्युतरोधी: बहुत अधिक ρ। नाइक्रोम जैसी मिश्रधातुएँ: शुद्ध धातुओं से अधिक ρ और आसानी से ऑक्सीकृत नहीं होतीं — हीटरों में प्रयुक्त।' },
          ],
        },
        {
          type: 'formula',
          title: { en: 'Formula box', hi: 'सूत्र बॉक्स' },
          lines: ['R = ρ × l / A', 'Length doubled → R doubled', 'Area doubled (thicker wire) → R halved', 'Wire stretched to double length → R becomes 4 times'],
        },
        {
          type: 'activity',
          title: { en: 'Activities 11.3–11.5 — What changes resistance?', hi: 'क्रियाकलाप 11.3–11.5 — प्रतिरोध किससे बदलता है?' },
          body: {
            en: '11.3: longer nichrome wire → smaller current. 11.4: thicker wire → larger current. 11.5: copper wire passes far more current than nichrome of the same size. **Conclusion:** R ∝ length, R ∝ 1/area, and R depends on material.',
            hi: '11.3: लंबा नाइक्रोम तार → कम धारा। 11.4: मोटा तार → अधिक धारा। 11.5: समान आकार के नाइक्रोम की तुलना में ताँबे का तार कहीं अधिक धारा देता है। **निष्कर्ष:** R ∝ लंबाई, R ∝ 1/क्षेत्रफल, और R पदार्थ पर निर्भर करता है।',
          },
        },
        {
          type: 'table',
          title: { en: 'Resistivity at 20 °C (NCERT Table 11.2, key values)', hi: '20 °C पर प्रतिरोधकता (NCERT तालिका 11.2, मुख्य मान)' },
          headers: [
            { en: 'Material', hi: 'पदार्थ' },
            { en: 'Resistivity (Ω·m)', hi: 'प्रतिरोधकता (Ω·m)' },
            { en: 'Use', hi: 'उपयोग' },
          ],
          rows: [
            [{ en: 'Silver', hi: 'चाँदी' }, '1.60 × 10⁻⁸', { en: 'Best conductor', hi: 'सर्वोत्तम चालक' }],
            [{ en: 'Copper', hi: 'ताँबा' }, '1.62 × 10⁻⁸', { en: 'Wiring', hi: 'वायरिंग' }],
            [{ en: 'Aluminium', hi: 'ऐलुमिनियम' }, '2.63 × 10⁻⁸', { en: 'Transmission lines', hi: 'पारेषण लाइन' }],
            [{ en: 'Iron', hi: 'लोहा' }, '1.0 × 10⁻⁷', { en: '—', hi: '—' }],
            [{ en: 'Nichrome', hi: 'नाइक्रोम' }, '1.10 × 10⁻⁶', { en: 'Heater element', hi: 'हीटर तत्व' }],
            [{ en: 'Glass / Rubber', hi: 'काँच / रबर' }, '10¹⁰ – 10¹⁶', { en: 'Insulators', hi: 'विद्युतरोधी' }],
          ],
        },
        {
          type: 'didYouKnow',
          body: {
            en: 'Tungsten is used for bulb filaments because its melting point is about 3380 °C — it glows white-hot without melting. Copper and aluminium are used for wiring because of low resistivity.',
            hi: 'बल्ब फिलामेंट में टंगस्टन प्रयुक्त होता है क्योंकि इसका गलनांक लगभग 3380 °C है — यह बिना पिघले सफेद-गर्म चमकता है। कम प्रतिरोधकता के कारण वायरिंग में ताँबा और ऐलुमिनियम प्रयुक्त होते हैं।',
          },
        },
        {
          type: 'trap',
          body: {
            en: 'Resistivity does **not** change when you cut or stretch the wire — only resistance changes. Cutting a wire into two equal halves gives each half R/2.',
            hi: 'तार काटने या खींचने से प्रतिरोधकता **नहीं** बदलती — केवल प्रतिरोध बदलता है। तार को दो बराबर भागों में काटने पर प्रत्येक का प्रतिरोध R/2 होता है।',
          },
        },
        {
          type: 'practice',
          q: { en: 'A wire of resistance 8 Ω is stretched to double its length. New resistance:', hi: '8 Ω प्रतिरोध वाले तार को दोगुनी लंबाई तक खींचा जाता है। नया प्रतिरोध:' },
          options: ['16 Ω', '4 Ω', '32 Ω', '8 Ω'],
          answer: 2,
          explain: { en: 'Length ×2 and area ÷2, so R becomes 4 times: 32 Ω.', hi: 'लंबाई ×2 और क्षेत्रफल ÷2, अतः R चार गुना: 32 Ω।' },
        },
      ],
    },
    {
      id: 't4-series-parallel',
      title: { en: 'Series and Parallel Circuits', hi: 'श्रेणी और पार्श्वक्रम परिपथ' },
      minutes: 8,
      blocks: [
        {
          type: 'concept',
          title: { en: 'The core idea', hi: 'मुख्य विचार' },
          points: [
            { en: '**Series:** same current through every resistor; voltages add up. One break stops everything.', hi: '**श्रेणीक्रम:** हर प्रतिरोधक में समान धारा; वोल्टता जुड़ती है। एक टूटन से सब रुक जाता है।' },
            { en: '**Parallel:** same voltage across every branch; currents add up. Each appliance works independently — this is why home wiring is parallel.', hi: '**पार्श्वक्रम:** हर शाखा पर समान वोल्टता; धाराएँ जुड़ती हैं। हर उपकरण स्वतंत्र चलता है — इसीलिए घरेलू वायरिंग पार्श्वक्रम में होती है।' },
            { en: 'Series equivalent is always larger than the largest resistor; parallel equivalent is always smaller than the smallest.', hi: 'श्रेणी तुल्य प्रतिरोध सबसे बड़े प्रतिरोधक से भी बड़ा होता है; पार्श्व तुल्य सबसे छोटे से भी छोटा।' },
          ],
        },
        {
          type: 'formula',
          title: { en: 'Formula box', hi: 'सूत्र बॉक्स' },
          lines: [
            'Series:   R = R₁ + R₂ + R₃',
            'Parallel: 1/R = 1/R₁ + 1/R₂ + 1/R₃',
            'Two resistors in parallel: R = (R₁ × R₂) / (R₁ + R₂)',
            'n equal resistors R: series = nR · parallel = R/n',
          ],
        },
        {
          type: 'diagram',
          kind: 'series-parallel',
          caption: { en: 'Series: one path. Parallel: separate branches, same voltage.', hi: 'श्रेणी: एक ही मार्ग। पार्श्व: अलग शाखाएँ, समान वोल्टता।' },
        },
        {
          type: 'flowchart',
          title: { en: 'How to solve any circuit question', hi: 'कोई भी परिपथ प्रश्न कैसे हल करें' },
          steps: [
            { en: 'Mark series and parallel groups', hi: 'श्रेणी व पार्श्व समूह पहचानें' },
            { en: 'Combine parallel first, then series', hi: 'पहले पार्श्व जोड़ें, फिर श्रेणी' },
            { en: 'Find total current I = V / R(total)', hi: 'कुल धारा I = V / R(कुल) निकालें' },
            { en: 'Go back: series → same I, parallel → same V', hi: 'वापस जाएँ: श्रेणी → समान I, पार्श्व → समान V' },
          ],
        },
        {
          type: 'example',
          title: { en: 'NCERT Example 11.7 (idea)', hi: 'NCERT उदाहरण 11.7 (विचार)' },
          body: {
            en: 'Three resistors 5 Ω, 10 Ω, 30 Ω in parallel across 12 V: 1/R = 1/5 + 1/10 + 1/30 = 10/30, so R = **3 Ω** and total current = 12/3 = **4 A**. Branch currents: 2.4 A, 1.2 A, 0.4 A — they add to 4 A.',
            hi: '5 Ω, 10 Ω, 30 Ω पार्श्वक्रम में 12 V पर: 1/R = 1/5 + 1/10 + 1/30 = 10/30, अतः R = **3 Ω** और कुल धारा = 12/3 = **4 A**। शाखा धाराएँ: 2.4 A, 1.2 A, 0.4 A — योग 4 A।',
          },
        },
        {
          type: 'activity',
          title: { en: 'Activities 11.6–11.7 — Series vs parallel current', hi: 'क्रियाकलाप 11.6–11.7 — श्रेणी बनाम पार्श्व धारा' },
          body: {
            en: '11.6: ammeter reads the same current anywhere in a series loop. 11.7: in parallel, total current equals the sum of branch currents. **Conclusion:** series divides voltage, parallel divides current.',
            hi: '11.6: श्रेणी लूप में कहीं भी एमीटर समान धारा दिखाता है। 11.7: पार्श्वक्रम में कुल धारा शाखा धाराओं के योग के बराबर होती है। **निष्कर्ष:** श्रेणी वोल्टता बाँटती है, पार्श्व धारा बाँटता है।',
          },
        },
        {
          type: 'practice',
          q: { en: 'Resistors 6 Ω and 3 Ω in parallel. Equivalent resistance:', hi: '6 Ω और 3 Ω पार्श्वक्रम में हैं। तुल्य प्रतिरोध:' },
          options: ['9 Ω', '2 Ω', '4.5 Ω', '18 Ω'],
          answer: 1,
          explain: { en: 'R = (6×3)/(6+3) = 18/9 = 2 Ω.', hi: 'R = (6×3)/(6+3) = 18/9 = 2 Ω।' },
        },
      ],
    },
    {
      id: 't5-heating-power',
      title: { en: 'Heating Effect, Power and Energy', hi: 'तापन प्रभाव, शक्ति और ऊर्जा' },
      minutes: 8,
      blocks: [
        {
          type: 'concept',
          title: { en: 'The core idea', hi: 'मुख्य विचार' },
          points: [
            { en: '**Joule\u2019s law of heating:** heat produced H = I²Rt. Heat grows with the square of current — doubling current gives four times the heat.', hi: '**जूल का तापन नियम:** उत्पन्न ऊष्मा H = I²Rt। ऊष्मा धारा के वर्ग के साथ बढ़ती है — धारा दोगुनी तो ऊष्मा चार गुनी।' },
            { en: 'Used in heaters, geysers, irons, toasters and fuses. Nichrome element: high resistivity, high melting point.', hi: 'हीटर, गीज़र, इस्त्री, टोस्टर और फ्यूज में प्रयुक्त। नाइक्रोम तत्व: उच्च प्रतिरोधकता, उच्च गलनांक।' },
            { en: '**Electric power** P = V × I, unit watt. Commercial unit of energy: **1 kWh = 3.6 × 10⁶ J** (one unit on your electricity bill).', hi: '**विद्युत शक्ति** P = V × I, इकाई वाट। ऊर्जा की व्यावसायिक इकाई: **1 kWh = 3.6 × 10⁶ J** (बिजली बिल की एक यूनिट)।' },
          ],
        },
        {
          type: 'formula',
          title: { en: 'Formula box — pick by what is constant', hi: 'सूत्र बॉक्स — नियत राशि देखकर चुनें' },
          lines: [
            'H = I² × R × t   (Joule heating)',
            'P = V × I = I²R = V² / R',
            'Same current (series): P ∝ R  → bigger R, more heat',
            'Same voltage (parallel): P ∝ 1/R → smaller R, more heat',
            'Energy (kWh) = Power (kW) × Time (h)',
          ],
        },
        {
          type: 'example',
          title: { en: 'NCERT Example 11.10 (idea)', hi: 'NCERT उदाहरण 11.10 (विचार)' },
          body: {
            en: 'A 100 W bulb and a 60 W bulb, both rated 220 V: R = V²/P gives 484 Ω and about 807 Ω. In parallel at 220 V each draws its rated power, so the **100 W bulb glows brighter**. In series the 60 W bulb (higher R) would glow brighter.',
            hi: '100 W और 60 W बल्ब, दोनों 220 V रेटिंग: R = V²/P से 484 Ω और लगभग 807 Ω। पार्श्वक्रम में 220 V पर प्रत्येक अपनी रेटेड शक्ति लेता है, अतः **100 W बल्ब अधिक चमकता है**। श्रेणीक्रम में 60 W बल्ब (अधिक R) अधिक चमकेगा।',
          },
        },
        {
          type: 'table',
          title: { en: 'Appliance power ratings (typical)', hi: 'उपकरण शक्ति रेटिंग (सामान्य)' },
          headers: [
            { en: 'Appliance', hi: 'उपकरण' },
            { en: 'Power', hi: 'शक्ति' },
            { en: '1 hour use', hi: '1 घंटा उपयोग' },
          ],
          rows: [
            [{ en: 'LED bulb', hi: 'LED बल्ब' }, '9 W', '0.009 unit'],
            [{ en: 'Ceiling fan', hi: 'छत का पंखा' }, '75 W', '0.075 unit'],
            [{ en: 'Refrigerator', hi: 'रेफ्रिजरेटर' }, '150 W', '0.15 unit'],
            [{ en: 'Electric iron', hi: 'विद्युत इस्त्री' }, '1000 W', '1 unit'],
            [{ en: 'Room heater / geyser', hi: 'रूम हीटर / गीज़र' }, '2000 W', '2 units'],
          ],
        },
        {
          type: 'didYouKnow',
          body: {
            en: 'James Prescott Joule showed that electrical energy converts fully into heat in a resistor. A fuse wire is made of a low-melting-point alloy so it melts and breaks the circuit before the wiring overheats.',
            hi: 'जेम्स प्रेस्कॉट जूल ने दिखाया कि प्रतिरोधक में विद्युत ऊर्जा पूर्णतः ऊष्मा में बदलती है। फ्यूज तार कम गलनांक वाली मिश्रधातु का होता है ताकि वायरिंग गर्म होने से पहले वह पिघलकर परिपथ तोड़ दे।',
          },
        },
        {
          type: 'trap',
          body: {
            en: 'Rating is at the rated voltage only. A 100 W, 220 V bulb on 110 V gives P = V²/R = one-fourth, i.e. **25 W**, not 50 W.',
            hi: 'रेटिंग केवल रेटेड वोल्टता पर होती है। 100 W, 220 V बल्ब 110 V पर P = V²/R = एक-चौथाई, अर्थात **25 W** देगा, 50 W नहीं।',
          },
        },
        {
          type: 'practice',
          q: { en: 'A 2000 W heater runs 3 hours daily. Units used in 30 days:', hi: '2000 W हीटर रोज़ 3 घंटे चलता है। 30 दिन में यूनिट:' },
          options: ['60 units', '180 units', '6 units', '90 units'],
          answer: 1,
          explain: { en: '2 kW × 3 h × 30 = 180 kWh = 180 units.', hi: '2 kW × 3 h × 30 = 180 kWh = 180 यूनिट।' },
        },
      ],
    },
    {
      id: 't6-domestic-circuit',
      title: { en: 'Domestic Electric Circuit and Safety', hi: 'घरेलू विद्युत परिपथ और सुरक्षा' },
      minutes: 5,
      blocks: [
        {
          type: 'concept',
          title: { en: 'The core idea', hi: 'मुख्य विचार' },
          points: [
            { en: 'Home supply in India: **220 V AC, 50 Hz**. Three wires: **live** (red/brown, 220 V), **neutral** (black/blue, 0 V) and **earth** (green, safety).', hi: 'भारत में घरेलू आपूर्ति: **220 V AC, 50 Hz**। तीन तार: **विद्युत्मय/लाइव** (लाल/भूरा, 220 V), **उदासीन/न्यूट्रल** (काला/नीला, 0 V) और **भूसंपर्क/अर्थ** (हरा, सुरक्षा)।' },
            { en: 'Appliances are connected in **parallel**, each with its own switch on the live wire.', hi: 'उपकरण **पार्श्वक्रम** में जुड़ते हैं, प्रत्येक का स्विच लाइव तार पर होता है।' },
            { en: '**Overloading:** too many appliances draw excess current. **Short circuit:** live and neutral touch, resistance near zero, huge current. Fuse or MCB breaks the circuit in both cases.', hi: '**अतिभारण:** अत्यधिक उपकरण अधिक धारा लेते हैं। **लघुपथन (शॉर्ट सर्किट):** लाइव व न्यूट्रल छू जाते हैं, प्रतिरोध लगभग शून्य, भारी धारा। दोनों में फ्यूज या MCB परिपथ तोड़ देता है।' },
            { en: 'Earthing connects the metal body of appliances to earth, so leakage current flows safely to ground instead of through the user.', hi: 'भूसंपर्कन उपकरण के धातु आवरण को पृथ्वी से जोड़ता है, ताकि रिसाव धारा उपयोगकर्ता के बजाय सुरक्षित रूप से ज़मीन में जाए।' },
          ],
        },
        {
          type: 'flowchart',
          title: { en: 'How a fuse protects your home', hi: 'फ्यूज घर की रक्षा कैसे करता है' },
          steps: [
            { en: 'Fault or overload raises current', hi: 'खराबी या अतिभारण से धारा बढ़ती है' },
            { en: 'Fuse wire heats: H = I²Rt', hi: 'फ्यूज तार गर्म होता है: H = I²Rt' },
            { en: 'Low-melting alloy melts', hi: 'कम गलनांक मिश्रधातु पिघलती है' },
            { en: 'Circuit breaks, wiring saved', hi: 'परिपथ टूटता है, वायरिंग बचती है' },
          ],
        },
        {
          type: 'table',
          title: { en: 'Wire colour code (NCERT)', hi: 'तार रंग कोड (NCERT)' },
          headers: [
            { en: 'Wire', hi: 'तार' },
            { en: 'Colour', hi: 'रंग' },
            { en: 'Role', hi: 'कार्य' },
          ],
          rows: [
            [{ en: 'Live', hi: 'लाइव' }, { en: 'Red / brown', hi: 'लाल / भूरा' }, { en: 'Brings 220 V', hi: '220 V लाता है' }],
            [{ en: 'Neutral', hi: 'न्यूट्रल' }, { en: 'Black / blue', hi: 'काला / नीला' }, { en: 'Return path, 0 V', hi: 'वापसी मार्ग, 0 V' }],
            [{ en: 'Earth', hi: 'अर्थ' }, { en: 'Green', hi: 'हरा' }, { en: 'Safety ground', hi: 'सुरक्षा भूसंपर्क' }],
          ],
        },
        {
          type: 'box',
          title: { en: 'Box content — fuse ratings', hi: 'बॉक्स सामग्री — फ्यूज रेटिंग' },
          body: {
            en: 'Lighting circuits use about 5 A fuse; power circuits (geyser, AC) about 15 A. A fuse is always placed in the **live** wire, never in neutral or earth — otherwise the appliance stays live even after the fuse blows.',
            hi: 'प्रकाश परिपथ में लगभग 5 A फ्यूज; शक्ति परिपथ (गीज़र, AC) में लगभग 15 A। फ्यूज हमेशा **लाइव** तार में लगता है, न्यूट्रल या अर्थ में कभी नहीं — अन्यथा फ्यूज उड़ने पर भी उपकरण लाइव रहेगा।',
          },
        },
        {
          type: 'practice',
          q: { en: 'The earth wire is connected to:', hi: 'अर्थ तार किससे जुड़ा होता है?' },
          options: [
            { en: 'Live terminal', hi: 'लाइव टर्मिनल' },
            { en: 'Metal body of the appliance', hi: 'उपकरण का धातु आवरण' },
            { en: 'Neutral wire', hi: 'न्यूट्रल तार' },
            { en: 'Switch', hi: 'स्विच' },
          ],
          answer: 1,
          explain: { en: 'Earthing connects the metal body to ground for safety.', hi: 'भूसंपर्कन सुरक्षा के लिए धातु आवरण को ज़मीन से जोड़ता है।' },
        },
      ],
    },
  ],
  revision60: [
    'I = Q/t · V = W/Q · V = IR',
    'R = ρl/A · series R adds · parallel 1/R adds',
    'H = I²Rt · P = VI = I²R = V²/R',
    '1 kWh = 3.6 × 10⁶ J = 1 unit',
    'Ammeter: series, low R · Voltmeter: parallel, high R',
    'Home: 220 V, parallel wiring, fuse in live wire, earthing for safety',
  ],
};
