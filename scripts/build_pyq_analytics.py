#!/usr/bin/env python3
"""
Builds deterministic official PYQ analytics & Top Repeated PYQ datasets from all verified shift JSONs:
  1. src/data/pyqWeightageStatsData.js  (lightweight chapter weightage + trend matrix for runtime & SEO)
  2. src/data/repeatedPyqsBankData.js    (curated genuine cross-shift/cross-exam repeated bilingual PYQs)
"""
import os, re, json, glob
from collections import defaultdict, Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT, "src", "data")

DATASET_GROUPS = [
    ("ntpc-grad-2026", "RRB NTPC Graduate (CEN 06/2025)", "Held Mar 2026 • 24 Shifts", "ntpcgrad/rrbNtpcGrad2025_shift*.json", 100),
    ("ntpc-grad-2025", "RRB NTPC Graduate (CEN 05/2024)", "Held Jun 2025 • 47 Shifts", "ntpcgrad/rrbNtpcGrad2024_shift*.json", 100),
    ("ntpc-ug-2024",   "RRB NTPC UG (CEN 06/2024)",       "Held Aug 2025 • 57 Shifts", "ntpcug/rrbNtpcUg2025_shift*.json", 100),
    ("groupd-2025",    "RRB Group D Level-1 (CEN 09/2025)","2025 Cycle • 48 Shifts",   "groupd/rrbGroupD2025_shift*.json", 100),
    ("tech3-2024",     "RRB Technician Gr-III (CEN 02/2024)","Dec 2024 • 23 Shifts",   "tech3/rrbTech3_2024_shift*.json", 100),
    ("alp-2026",       "RRB ALP 2026 CBT-1",              "2026 Cycle • 9 Shifts",     "alpShift*Bilingual.json", 75),
    ("alp-2025",       "RRB ALP 2025 CBT-1 + CBT-2 Pt-A", "2025 Cycle • 12 Shifts",    "alp2025Shift*Bilingual.json|alp2025Cbt2Shift*Bilingual.json", 79),
]

def norm_subj(sec):
    s = (sec or "").strip()
    if s in ("General Intelligence & Reasoning", "Logical & Analytical Reasoning"):
        return "Reasoning & Intelligence"
    if s in ("General Awareness", "General Awareness & Current Affairs"):
        return "General Awareness & GK"
    return s or "General"

RULES = {
    "Mathematics": [
        ("Ratio, Proportion & Mixture", r"mean proportional|third proportional|fourth proportional|\bratio\b|\bproportion\b|\b[A-Za-z]\s*:\s*[A-Za-z]\b|\d+\s*:\s*\d+\b|\bmixture\b|\balligation\b|\bpartnership\b|invested.*business|present age|\bages\b|father.*son|years ago|years hence|अनुपात|समानुपात|माध्यानुपाती|मिश्रण|साझेदारी|वर्तमान आयु"),
        ("Trigonometry & Heights", r"(?:\bsin|\bcos|\btan|\bcot|\bsec|\bcosec|\bcsc)(?:\s*[²³23θ°A-Za-z\(\\])|\\sin\b|\\cos\b|\\tan\b|\\cot\b|\\sec\b|\\cosec\b|trigonometr|angle of elevation|angle of depression|त्रिकोणमिति|उन्नयन कोण|अवनमन कोण"),
        ("Statistics & Data Interpretation", r"\bmedian\b|\bmode\b|arithmetic mean\b|\bmean of\b|\bmean marks\b|mean weight|mean height|mean score|mean age|standard deviation|variance|frequency distribution|histogram|pie chart|bar graph|line graph|cumulative frequency|ogive|class interval|table shows|distribution of|माध्यिका|बहुलक|समांतर माध्य|बारंबारता|मानक विचलन|प्रसरण|पाई चार्ट"),
        ("Simple & Compound Interest", r"simple interest|compound interest|\bs\.?i\.?\b|\bc\.?i\.?\b|compounded annually|compounded half-yearly|compounded quarterly|rate of interest|interest.*per annum|\bp\.a\.?\b.*(?:interest|invest|sum|principal|amount)|simple rate|installment|साधारण ब्याज|चक्रवृद्धि ब्याज|ब्याज दर|चक्रवृद्धि|मूलधन"),
        ("Profit, Loss & Discount", r"profit|loss|discount|cost price|selling price|marked price|list price|\bcp\b|\bsp\b|\bmp\b|gain\s*%|gain percent|dishonest|false weight|markup|successive discount|लाभ|हानि|बट्टा|छूट|क्रय मूल्य|विक्रय मूल्य|अंकित मूल्य"),
        ("Geometry", r"\btriangle\b|congruen|similar triangles|\bsss\b|\bsas\b|\basa\b|\brhs\b|pythagoras|hypotenuse|altitude|median of triangle|centroid|incentre|orthocentre|circumcentre|\bcircle\b|\bchord\b|\btangent\b|\bsecant\b|quadrilateral|cyclic|supplementary angle|complementary angle|transversal|parallel lines|exterior angle|interior angle|angle bisector|bisector of|regular polygon|diagonals of|△\s*[A-Z]{2,3}|∠|त्रिभुज|सर्वांगसम|समरूप|वृत्त|जीवा|स्पर्श रेखा|चतुर्भुज|कोण|बहुभुज"),
        ("Mensuration 2D & 3D", r"\bperimeter\b|\bcircumference\b|\barea\b|\bvolume\b|surface area|\btsa\b|\bcsa\b|\blsa\b|curved surface|total surface|lateral surface|\bcube\b|\bcuboid\b|\bcylinder\b|\bcone\b|\bsphere\b|\bhemisphere\b|\bfrustum\b|\bprism\b|\bpyramid\b|\bsquare\b.*(?:side|tile)|\brectangle\b|\brhombus\b|\btrapezium\b|\bparallelogram\b|\bsector\b|\barc length\b|slant height|\bradius\b|\bdiameter\b|recast|melted.*(?:sphere|cone|cube|cylinder)|floor of dimensions|क्षेत्रफल|परिमाप|परिधि|आयतन|पृष्ठीय क्षेत्रफल|बेलन|शंकु|गोला|अर्धगोला|घन|घनाभ|समचतुर्भुज|समलंब"),
        ("Time, Work & Pipes", r"time.*work|piece of work|complete.*work|work in \d+\s*days|days to complete|alone can do|together.*complete|work.*efficiency|\bpipe\b|\bpipes\b|\bcistern\b|\btank\b.*(?:fill|empty)|leak.*tank|inlet|outlet|men.*days|women.*days|boys.*days|wages.*work|कार्य.*समय|काम.*दिनों में|दिनों में पूरा|कार्यक्षमता|पाइप|टंकी|निकासी|मजदूरी"),
        ("Time, Speed, Distance & Trains", r"\bspeed\b|\bvelocity\b|\bdistance\b|\btrain\b|\btrains\b|\bplatform\b|\bboat\b|\bstream\b|\bupstream\b|\bdownstream\b|\btsd\b|km\/h|m\/s|relative speed|circular track|earlier.*late.*minute|average speed|रेलगाड़ी|चाल|दूरी|प्लेटफार्म|नाव|धारा|अनुप्रवाह|ऊर्ध्वप्रवाह"),
        ("Algebra & Equations", r"\balgebra\b|\bpolynomial\b|\bquadratic\b|\bdiscriminant\b|\broots of\b|linear equation|unique solution|no solution|infinitely many|coincident lines|factor(?:s|ize)? of.*x|\b[a-z]\s*\+\s*1\/(?:\(?\d*[a-z]\)?)|[a-z]\s*-\s*1\/(?:\(?\d*[a-z]\)?)|[a-z][²2]\s*[+\-]\s*1\/|a\s*\+\s*b\s*\+\s*c\s*=\s*0|\b[a-z][²³23]\s*[+\-]\s*[a-z][²³23]|\([a-z0-9]+pq|xz\s*=\s*y|product of two (?:positive|consecutive)?\s*numbers|बीजगणित|बहुपद|द्विघात समीकरण|मूल|समीकरण|रैखिक समीकरण"),
        ("Average & Weighted Mean", r"\baverage\b|औसत"),
        ("Percentage", r"percent|%|\bpercentage\b|प्रतिशत|election|voter|population|depreciat|income.*spent|expenditure.*savings|marks.*scored.*passed|failed by|जनसंख्या|चुनाव|मतदाता|मूल्यह्रास"),
        ("Number System, HCF/LCM & Simplification", r"\bhcf\b|\blcm\b|\bgcd\b|greatest common|least common|divisible|divisibility|\bremainder\b|unit[’']?s? digit|units['’]? place|\bsimplif|\bbodmas\b|vinculum|\bfraction\b|\brecurring\b|\u0304|overline|repeating decimal|terminating decimal|\bsquare root\b|\bcube root\b|\bsurd|\bindices\b|\bexponent\b|laws of indices|rationali|irrational|\bprime\b|co-?prime|composite number|twin prime|face value|place value|trailing zero|number of factors|prime factors|divisors of|consecutive (?:even|odd|natural|whole|positive|integer|multiple)?\s*numbers?|two-digit number|interchang.*digits|natural number|whole number|sum of squares of|√|∛|∜|evaluate\b|value of|संख्या पद्धति|ल\.स\.|म\.स\.|लघुत्तम|महत्तम|सरलीकरण|मान ज्ञात|शेषफल|इकाई अंक|अभाज्य|सह-अभाज्य|विभाज्य|वर्गमूल|घनमूल|दशमलव|भिन्न|क्रमागत.*संख्या|प्राकृत संख्या|अंकों का योग|गुणनखंड"),
    ],
    "General Science": [
        ("Physics: Light, Optics & Spectrum", r"\blight\b|mirror|lens|refract|reflect|focal|concave|convex|prism|spectrum|dispersion|\beye\b|myopia|hypermetropia|snell|wavefront|\bray\b|प्रकाश|दर्पण|लेंस|अपवर्तन"),
        ("Physics: Electricity & Magnetism", r"\bohm\b|resistan|current|ampere|\bvolt\b|voltage|circuit|series|parallel|\bwatt\b|electric|magnet|solenoid|fleming|faraday|galvanometer|rheostat|filament|superconduct|विद्युत|प्रतिरोध|धारा|चुंबक"),
        ("Physics: Mechanics, Motion & Energy", r"newton|\bforce\b|\bmotion\b|velocity|accelerat|momentum|inertia|\bwork\b|\benergy\b|\bpower\b|kinetic|potential|gravitat|pressure|buoyancy|archimedes|oscillat|बल|गति|कार्य|ऊर्जा|गुरुत्वाकर्षण"),
        ("Physics: Sound, Heat & Units", r"\bsound\b|ultrasound|frequency|decibel|\bwave\b|acoustic|\bheat\b|temperature|celsius|kelvin|latent|\bunit\b|instrument|dimensional|\bsi\s|ध्वनि|ऊष्मा|तापमान|मात्रक"),
        ("Chemistry: Atoms & Periodic Table", r"\batom\b|molecule|electron|proton|neutron|isotope|isobar|periodic|mendeleev|moseley|valency|atomic number|noble gas|halogen|neptunium|plutonium|परमाणु|आवर्त सारणी|तत्व"),
        ("Chemistry: Reactions, Acids, Bases & Salts", r"\bacid\b|\bbase\b|alkali|\bph\b|\bsalt\b|litmus|neutrali|reaction|displacement|decomposition|redox|oxida|reduc|colloid|solution|equilibrium|baking soda|swarts|freon|अम्ल|क्षार|अभिक्रिया|विलयन"),
        ("Chemistry: Metals, Non-Metals & Organic", r"\bmetal\b|metallurg|alloy|brass|bronze|steel|\bore\b|carbon|hydrocarbon|alkane|alkene|functional group|ethanol|bleaching|plaster of paris|metalloid|tetrachloromethane|धातु|मिश्रधातु|कार्बन|प्लास्टर"),
        ("Biology: Human Body, Health & Nutrition", r"human|heart|blood|brain|nervous|kidney|nephron|digesti|enzyme|hormone|vitamin|disease|deficiency|vaccine|antibiotic|respirat|alveoli|muscle|neuron|plasmodium|malaria|typhoid|rhinovirus|penicillin|roughage|रक्त|मस्तिष्क|विटामिन|रोग|पाचन"),
        ("Biology: Plants, Cell & Ecosystem", r"plant|photosynthesis|xylem|phloem|chlorophyll|\bcell\b|mitochondria|ribosome|\bdna\b|\brna\b|genetics|mendel|ecosystem|food chain|biodiversity|vascular|stomata|tricome|dicot|कोशिका|पादप|प्रकाश संश्लेषण|पारिस्थितिकी"),
    ],
    "Reasoning & Intelligence": [
        ("Blood Relations & Direction Sense", r"\bfather\b|\bmother\b|\bsister\b|\bbrother\b|\bson\b|\bdaughter\b|\bwife\b|\bhusband\b|\buncle\b|\baunt\b|\bnephew\b|\bniece\b|\bcousin\b|maternal|paternal|grandson|granddaughter|grandmother|grandfather|facing north|facing south|facing east|facing west|towards north|towards south|towards east|towards west|turns left|turns right|left turn|right turn|kilometre|distance from starting|starting point|रक्त संबंध|पिता|माता|बहन|भाई|पुत्र|पुत्री|पत्नी|पति|दिशा"),
        ("Syllogism & Logical Statements", r"syllogism|statement.*conclusion|conclusions?:|\ball\s+[a-z]+\s+are\b|\bsome\s+[a-z]+\s+are\b|\bno\s+[a-z]+\s+is\b|data.*sufficient|both needed|course of action|cause and effect|कथन|निष्कर्ष"),
        ("Seating Arrangement & Puzzles", r"sitting|seating|circular table|facing center|facing centre|floor|building|box(?:es)?\s+(?:is|are)\s+kept|kept one above|tallest|heavier|younger|elder|scored higher|row of|बैठक|पंक्ति|मंजिल"),
        ("Clock, Calendar, Venn & Visual", r"\bcalendar\b|day of.*week|leap year|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\bclock\b|angle between.*hands|venn diagram|mirror image|water image|paper fold|\bdice\b|how many triangles|how many squares|कैलेंडर|घड़ी|वेन आरेख|दर्पण|पासा"),
        ("Mathematical Operations & Sets", r"interchange|mathematical equation|balance the given equation|signs.*numbers|stands for|\bdenotes\b|what will come in place.*equation|गणितीय संक्रिया|समीकरण.*सही"),
        ("Series & Missing Numbers", r"given series|alpha-numeric|alphanumeric|missing number|next in the series|complete the series|letter-cluster series|number series|question mark \(\?\).*series|ascending order|descending order|दी गई श्रृंखला|श्रृंखला में प्रश्न|लुप्त संख्या"),
        ("Analogy & Classification (Odd One Out)", r"odd one out|odd pair|three of the following|four .* are alike|alike in a certain way|same logic|same pattern|related to .* in the same way|sets of numbers|triad|number-pair|following pairs|असंगत|बेजोड़|उसी प्रकार संबंधित|समान पैटर्न"),
        ("Coding-Decoding & Letter Patterns", r"code language|coded as|written as|letters of the word|meaningful.*word|alphabetical order|vowels|consonants|preceding|succeeding|\bcoded\b|कूट भाषा|कूटबद्ध|अंग्रेजी वर्णमाला|अक्षर-समूह"),
    ],
    "General Awareness & GK": [
        ("Indian Polity & Constitution", r"\barticle\b|constitution|amendment|parliament|supreme court|high court|president|prime minister|governor|election|panchayat|municip|fundamental right|fundamental dut|directive principle|niti aayog|finance commission|\bwrit\b|lok adalat|cabinet|lok sabha|rajya sabha|न्यायालय|संविधान|अनुच्छेद|संसद|राष्ट्रपति"),
        ("History, Art & Culture", r"harappa|lothal|dholavira|mohenjodaro|mohejo-daro|vedic|buddh|jain|maury|ashok|gupta|chola|sultan|tughlaq|khilji|khalji|sayyid|lodhi|akbar|mughal|maratha|british|colonial|revolt|rebellion|uprising|satyagraha|swadeshi|gandhi|nehru|tilak|patel|subhas|bhagat|congress|act of 1|act 17|act 18|east india|viceroy|governor general|freedom struggle|nationalist|young india|prashasti|sangam|dynasty|empire|dance|temple|sculpture|painting|monument|music|theatre|folk|संगम|हड़प्पा|मुगल|कांग्रेस|नृत्य|मंदिर|इतिहास|विद्रोह"),
        ("Geography, Rivers & Ecology", r"river|tributary|monsoon|soil|mountain|himalaya|ghat|desert|thar|island|strait|\bpass\b|national park|wildlife|reserve|biosphere|climate|weather|latitude|longitude|tropic|solstice|crop|kharif|rabi|zaid|irrigat|farming|agricultur|plateau|coastal|plain|glacier|wind|jet stream|pollution|pm2\.5|air quality|forest|vegetation|census|urbanis|population density|नदी|मानसून|मृदा|पर्वत|अभयारण्य|कृषि|जलवायु|जनसंख्या"),
        ("Economy, Banking & Schemes", r"\bgdp\b|\bgva\b|\brbi\b|\bbank\b|repo|inflation|fiscal|monetary|budget|\btax\b|\bgst\b|\bmsme\b|export|import|\bfdi\b|poverty|primary sector|secondary sector|tertiary|yojana|scheme|mission|pradhan mantri|\bpm\s|co-operative|cooperative|\bwto\b|trade|tariff|currency|exchange rate|disinvestment|privatis|globalis|subsid|planning commission|five-year|five year|\bbpo\b|अर्थव्यवस्था|बैंक|योजना|बजट|सहकारी"),
        ("Awards, Sports, Books & Summits", r"award|prize|nobel|padma|bharat ratna|booker|pulitzer|trophy|world cup|cricket|hockey|football|badminton|tennis|chess|athletic|olympic|paralympic|equestrian|medal|author|book|novel|poet|summit|conference|\bg20\b|\bbrics\b|\basean\b|\bunesco\b|\bun\b|theme|day\b|observance|index|ranking|report|\bhdi\b|पुरस्कार|खेल|पुस्तक|उपन्यास|शिखर सम्मेलन|दिवस"),
        ("Science, Tech & Computers", r"computer|software|hardware|windows|excel|powerpoint|ms word|browser|\bcpu\b|\bram\b|\brom\b|cache|memory|file system|directory|shortcut|alt \+ tab|ctrl|isro|drdo|missile|satellite|bomb|weapon|naval|military exercise|submarine|aircraft|quantum|semiconductor|\bai\b|physics|chemistry|biology|\bcell\b|\bacid\b|\bbase\b|\bsalt\b|oxide|reaction|mirror|lens|\bwave\b|\bsound\b|\bforce\b|pressure|energy|\bmetal\b|\batom\b|electron|virus|bacteria|fungus|vaccine|vitamin|\bdna\b|\brna\b|protein|enzyme|neuron|kidney|heart|blood|plant|chromosome|कंप्यूटर|इसरो|विटामिन|कोशिका|अम्ल"),
    ],
    "Basic Science & Engineering": [
        ("Engineering Drawing & Views", r"drawing|projection|orthographic|isometric|title block|line|hatching|compass|scale|pencil"),
        ("Work, Power, Energy & Motion", r"\bwork\b|\bpower\b|\benergy\b|kinetic|potential|speed|velocity|accelerat|\bmass\b|weight|density|gravity|momentum|torque|friction|pressure|\bwatt\b|\bjoule\b|\bforce\b"),
        ("Simple Machines & Levers", r"lever|fulcrum|pulley|mechanical advantage|velocity ratio|efficiency|effort|load|inclined|screw|wedge"),
        ("Heat, Temperature & Units", r"\bheat\b|temperature|specific heat|latent|conduction|convection|radiation|thermometer|kelvin|celsius|fahrenheit|si unit|measurement|caliper|micrometer|vernier"),
        ("Basic Electricity, IT & Safety", r"\bohm\b|voltage|current|ampere|resistan|circuit|conductor|insulator|battery|\bfuse\b|computer|binary|\bram\b|\bcpu\b|software|windows|touch gesture|input and output|internet|safety|fire extinguisher|\bppe\b|hazard|wastewater|fault tree"),
    ],
}

COMPILED = {s: [(ch, re.compile(rx, re.I)) for ch, rx in rules] for s, rules in RULES.items()}

def classify(q):
    s = norm_subj(q.get("section"))
    # Match actual question stem FIRST so legacy coarse section tags never override true chapter
    q_blob = " ".join([
        (q.get("question") or {}).get("en", ""),
        (q.get("question") or {}).get("hi", ""),
    ])
    for ch, rx in COMPILED.get(s, []):
        if rx.search(q_blob):
            return s, ch
    meta_blob = " ".join([
        (q.get("topic") or "").split("•")[0],
        ((q.get("solution") or {}).get("approach") or ""),
        ((q.get("solution") or {}).get("keyConcept") or ""),
    ])
    for ch, rx in COMPILED.get(s, []):
        if rx.search(meta_blob):
            return s, ch
    return s, f"Miscellaneous ({s.split()[0]})"

def clean_key_concept(s, ch, kc):
    k = (kc or "").strip()
    if not k or k == ch or k.startswith(ch):
        return None
    # Strip leading generic prefixes like "General Intelligence & Reasoning • "
    if "•" in k:
        k = k.split("•")[-1].strip()
    # Skip broad umbrella labels containing multiple unrelated chapter names
    if "," in k and "&" in k:
        return None
    # Ensure kc doesn't belong to a strictly different chapter regex
    for other_ch, rx in COMPILED.get(s, []):
        if other_ch != ch and rx.search(k):
            return None
    return k or None

def load_files(pattern_spec):
    files = []
    for pat in pattern_spec.split("|"):
        files.extend(glob.glob(os.path.join(DATA_DIR, pat)))
    return sorted(set(files))

def main():
    exam_profiles = {}
    all_subj_counts = Counter()
    all_chap_counts = defaultdict(Counter)
    all_topics_sample = defaultdict(Counter)
    total_q = 0
    total_shifts = 0

    # 1. Compute Exact Chapter Weightage per Exam & All Combined
    for key, title, subtitle, pat, _ in DATASET_GROUPS:
        files = load_files(pat)
        sh_n = len(files)
        total_shifts += sh_n
        subj_c = Counter()
        chap_c = defaultdict(Counter)
        ex_topics = defaultdict(Counter)
        ex_q = 0
        for fp in files:
            arr = json.load(open(fp))
            qs = arr if isinstance(arr, list) else arr.get("questions", [])
            for q in qs:
                ex_q += 1
                total_q += 1
                s, ch = classify(q)
                subj_c[s] += 1
                chap_c[s][ch] += 1
                all_subj_counts[s] += 1
                all_chap_counts[s][ch] += 1
                if not ch.startswith("Miscellaneous"):
                    kc = clean_key_concept(s, ch, (q.get("solution") or {}).get("keyConcept"))
                    if kc:
                        ex_topics[(s, ch)][kc] += 1
                        all_topics_sample[(s, ch)][kc] += 1

        subj_list = []
        for s, sc in sorted(subj_c.items(), key=lambda x: -x[1]):
            ch_list = []
            for ch, cc in sorted(chap_c[s].items(), key=lambda x: -x[1]):
                pct_s = round((cc / sc) * 100, 1) if sc else 0
                avg_sh = round(cc / sh_n, 2) if sh_n else 0
                tier = "MUST DO" if pct_s >= 14 or avg_sh >= 3.5 else ("HIGH YIELD" if pct_s >= 7 or avg_sh >= 1.5 else "CORE")
                ch_list.append({
                    "chapter": ch,
                    "count": cc,
                    "pctInSubject": pct_s,
                    "avgPerShift": avg_sh,
                    "tier": tier,
                    "topTopics": [t for t, _ in ex_topics[(s, ch)].most_common(3)],
                })
            subj_list.append({
                "subject": s,
                "totalCount": sc,
                "avgPerShift": round(sc / sh_n, 1) if sh_n else 0,
                "pctOfExam": round((sc / ex_q) * 100, 1) if ex_q else 0,
                "chapters": ch_list,
            })

        exam_profiles[key] = {
            "key": key,
            "title": title,
            "subtitle": subtitle,
            "shiftsCount": sh_n,
            "totalQuestions": ex_q,
            "subjects": subj_list,
        }

    # Build 'all' combined profile
    all_subj_list = []
    for s, sc in sorted(all_subj_counts.items(), key=lambda x: -x[1]):
        ch_list = []
        for ch, cc in sorted(all_chap_counts[s].items(), key=lambda x: -x[1]):
            pct_s = round((cc / sc) * 100, 1)
            avg_sh = round(cc / total_shifts, 2)
            tier = "MUST DO" if pct_s >= 14 else ("HIGH YIELD" if pct_s >= 7 else "CORE")
            ch_list.append({
                "chapter": ch,
                "count": cc,
                "pctInSubject": pct_s,
                "avgPerShift": avg_sh,
                "tier": tier,
                "topTopics": [t for t, _ in all_topics_sample[(s, ch)].most_common(3)],
            })
        all_subj_list.append({
            "subject": s,
            "totalCount": sc,
            "avgPerShift": round(sc / total_shifts, 1),
            "pctOfExam": round((sc / total_q) * 100, 1),
            "chapters": ch_list,
        })

    profiles_ordered = [
        {
            "key": "all",
            "title": "All Official Railway CBT Papers Combined",
            "subtitle": f"{total_shifts} Shifts • {total_q:,} Official PYQs",
            "shiftsCount": total_shifts,
            "totalQuestions": total_q,
            "subjects": all_subj_list,
        }
    ] + [exam_profiles[k[0]] for k in DATASET_GROUPS]

    # 2. Compute Year-over-Year Cycle Trend: NTPC Grad Jun 2025 (CEN 05/2024) vs Mar 2026 (CEN 06/2025)
    def chap_lookup(ekey):
        d = {}
        for s_obj in exam_profiles[ekey]["subjects"]:
            for c_obj in s_obj["chapters"]:
                d[(s_obj["subject"], c_obj["chapter"])] = c_obj["avgPerShift"]
        return d

    m25 = chap_lookup("ntpc-grad-2025")
    m26 = chap_lookup("ntpc-grad-2026")
    ntpc_trends = []
    for (s, ch) in sorted(set(m25.keys()) | set(m26.keys())):
        if ch.startswith("Miscellaneous"):
            continue
        v25 = m25.get((s, ch), 0.0)
        v26 = m26.get((s, ch), 0.0)
        diff = round(v26 - v25, 2)
        if abs(diff) < 0.25:
            status = "stable"
        elif diff > 0:
            status = "rising"
        else:
            status = "cooling"
        ntpc_trends.append({
            "subject": s,
            "chapter": ch,
            "prevAvg": v25,
            "currAvg": v26,
            "delta": diff,
            "trend": status,
        })
    ntpc_trends.sort(key=lambda x: -abs(x["delta"]))

    # 3. Extract Curated Top Repeated PYQs & High-Frequency Pattern Templates (verified, zero junk!)
    BOILERPLATE = re.compile(
        r"^(?:read the given statements|in this question|refer to the following|"
        r"this question is based on|three of the following four|select the set in which|"
        r"select the option that is related|based on the english alphabetical|"
        r"in a certain code language,?\s*['\"]?a\s*[+\-$@#])",
        re.I
    )
    STOP_DOMAIN = {
        "which","following","what","where","when","india","indian","government","statement","statements",
        "correct","incorrect","regarding","context","refer","among","between","first","known","called",
        "does","made","from","with","that","this","were","been","have","into","most","main","major",
        "primarily","mainly","usually","associated","related","used","during","under","introduced",
        "established","located","found","about","their","there","city","hosted","state","union","territory",
        "launched","scheme","initiative","minister","ministry","april","march","june","july","august",
        "september","october","november","december","january","february","2023","2024","2025","2026",
        "year","years","national","international","world","global","country","option","true","false"
    }

    SHORT_NAME = {
        "ntpc-grad-2026": "NTPC Grad Mar 2026",
        "ntpc-grad-2025": "NTPC Grad Jun 2025",
        "ntpc-ug-2024": "NTPC UG Aug 2025",
        "tech3-2024": "Tech Gr-III 2024",
        "groupd-2025": "Group D 2025",
        "alp-2026": "ALP 2026",
        "alp-2025": "ALP 2025 / CBT-2",
    }

    exact_map = defaultdict(list)
    tpl_map = defaultdict(list)
    concept_ans_map = defaultdict(list)

    for key, title, subtitle, pat, _ in DATASET_GROUPS:
        files = load_files(pat)
        for fp in files:
            arr = json.load(open(fp))
            qs = arr if isinstance(arr, list) else arr.get("questions", [])
            for q in qs:
                q_en = (q.get("question") or {}).get("en", "")
                q_hi = (q.get("question") or {}).get("hi", "")
                o_en = (q.get("options") or {}).get("en") or []
                o_hi = (q.get("options") or {}).get("hi") or []
                if "![" in q_en or "![" in q_hi or any("![" in o for o in o_en) or any("![" in o for o in o_hi):
                    continue
                if len(q_en.strip()) < 26 or len(q_hi.strip()) < 10 or len(o_en) != 4 or len(o_hi) != 4:
                    continue
                if BOILERPLATE.match(q_en.strip()):
                    continue
                s, ch = classify(q)
                g = q.get("correctIndex", 0)
                if g not in (0, 1, 2, 3):
                    continue
                ans_en = o_en[g]
                na = re.sub(r"[^a-z0-9]+", " ", ans_en.lower()).strip()
                norm_q = re.sub(r"[^a-z0-9]+", " ", q_en.lower()).strip()
                item_meta = (key, os.path.basename(fp), s, ch, q)

                exact_map[(norm_q, na)].append(item_meta)

                if s in ("Mathematics", "General Science", "Basic Science & Engineering"):
                    tn = re.sub(r"\b\d+(?:[.,:/]\d+)?\b", "<N>", re.sub(r"\s+", " ", q_en.lower()).strip())
                    tn = re.sub(r"\b[a-z]\b", "<X>", tn)
                    tn = re.sub(r"[^a-z0-9<>]+", " ", tn).strip()
                    if len(tn) >= 42:
                        tpl_map[tn].append(item_meta)

                if s in ("General Awareness & GK", "General Science") and 4 <= len(na) <= 45 and not na.isdigit():
                    if na.startswith(("only ", "1,", "1 and", "2 and", "neither ", "both ")):
                        continue
                    toks = {w for w in re.findall(r"[a-z]{4,}", q_en.lower()) if w not in STOP_DOMAIN}
                    if len(toks) >= 2:
                        concept_ans_map[na].append((toks, item_meta))

    def sanitize_q(q, s, ch, rtype, rcnt, exams_list, note=""):
        q_clean = {
            "id": q.get("id", 1),
            "section": s,
            "subject": s,
            "topic": f"{ch} • {note}" if note else ch,
            "question": q["question"],
            "options": q["options"],
            "correctIndex": q["correctIndex"],
            "correctIndexHi": q.get("correctIndexHi", q["correctIndex"]),
            "solution": q.get("solution") or {
                "en": f"Verified answer: {q['options']['en'][q['correctIndex']]}",
                "hi": f"सही उत्तर: {q['options']['hi'][q['correctIndex']]}",
                "keyConcept": ch,
            },
            "repeatType": rtype,
            "repeatCount": rcnt,
            "examBadges": exams_list,
            "chapter": ch,
        }
        return q_clean

    def dedup_synthetic(occ):
        out = []
        seen_synth = set()
        for x in occ:
            ek = x[0]
            # Avoid artificial multi-copy counts from older curated shifts
            if ek in ("groupd-2025", "alp-2025", "alp-2026"):
                if ek in seen_synth:
                    continue
                seen_synth.add(ek)
            out.append(x)
        return out

    repeated_bank = []
    seen_q_texts = set()

    # Track 1: Exact Verbatim Multi-Shift / Cross-Exam Repeats (skip math/code variations with trivial 2-word drift)
    exact_list = []
    for (nq, na), occ in exact_map.items():
        d = dedup_synthetic(occ)
        if len(d) >= 2:
            ex_set = sorted({SHORT_NAME[x[0]] for x in d})
            exact_list.append((len({x[0] for x in d}), len(d), d, ex_set))
    exact_list.sort(key=lambda x: (-x[0], -x[1]))

    for _, cnt, d, ex_set in exact_list:
        if len(repeated_bank) >= 35:
            break
        _, _, s, ch, q0 = d[0]
        qkey = re.sub(r"[^a-z0-9]+", " ", q0["question"]["en"].lower()).strip()[:90]
        if qkey in seen_q_texts:
            continue
        seen_q_texts.add(qkey)
        repeated_bank.append(sanitize_q(q0, s, ch, "exact", cnt, ex_set, f"Exact Repeat ({cnt}×)"))

    # Track 2: Genuine GA & Science Concept-Twin Repeats (requires >=2 rare domain words + identical answer)
    concept_list = []
    for na, pairs in concept_ans_map.items():
        if len(pairs) < 2:
            continue
        used = set()
        for i in range(len(pairs)):
            if i in used:
                continue
            t_i, m_i = pairs[i]
            comp = [m_i]
            used.add(i)
            for j in range(i + 1, len(pairs)):
                if j in used:
                    continue
                t_j, m_j = pairs[j]
                ov = t_i & t_j
                # Stricter overlap to ensure genuinely same core question
                if len(ov) >= 3 or (len(ov) >= 2 and min(len(t_i), len(t_j)) <= 5):
                    comp.append(m_j)
                    used.add(j)
            comp_d = dedup_synthetic(comp)
            distinct_shifts = {(x[0], x[1]) for x in comp_d}
            if len(distinct_shifts) >= 2:
                ex_set = sorted({SHORT_NAME[x[0]] for x in comp_d})
                concept_list.append((len({x[0] for x in comp_d}), len(distinct_shifts), comp_d, ex_set))
    concept_list.sort(key=lambda x: (-x[0], -x[1]))

    added_concept = 0
    for _, cnt, comp_d, ex_set in concept_list:
        if added_concept >= 40:
            break
        _, _, s, ch, q0 = comp_d[0]
        qkey = re.sub(r"[^a-z0-9]+", " ", q0["question"]["en"].lower()).strip()[:90]
        if qkey in seen_q_texts:
            continue
        seen_q_texts.add(qkey)
        repeated_bank.append(sanitize_q(q0, s, ch, "concept", cnt, ex_set, f"Repeated Concept ({cnt}× Shifts)"))
        added_concept += 1

    # Track 3: High-Frequency Maths & Science Numerical Pattern Templates (>= 7 shifts)
    tpl_list = []
    for tn, occ in tpl_map.items():
        d = dedup_synthetic(occ)
        if len(d) >= 7:
            ex_set = sorted({SHORT_NAME[x[0]] for x in d})
            tpl_list.append((len({x[0] for x in d}), len(d), d, ex_set))
    tpl_list.sort(key=lambda x: (-x[1], -x[0]))

    added_tpl = 0
    for _, cnt, d, ex_set in tpl_list:
        if added_tpl >= 45:
            break
        _, _, s, ch, q0 = d[0]
        qkey = re.sub(r"[^a-z0-9]+", " ", q0["question"]["en"].lower()).strip()[:90]
        if qkey in seen_q_texts:
            continue
        seen_q_texts.add(qkey)
        repeated_bank.append(sanitize_q(q0, s, ch, "template", cnt, ex_set, f"High-Freq Pattern ({cnt}× Shifts)"))
        added_tpl += 1

    # Final ordering: mix exact & high-count patterns clearly
    repeated_bank.sort(key=lambda x: (-len(x["examBadges"]), -x["repeatCount"]))

    stats_payload = {
        "summary": {
            "totalUniqueQuestions": total_q,
            "totalShifts": total_shifts,
            "examCount": len(DATASET_GROUPS),
            "repeatedBankCount": len(repeated_bank),
            "otherBreakdownPct": round(sum(
                c["count"]
                for s in all_subj_list
                for c in s["chapters"]
                if c["chapter"].startswith("Miscellaneous")
            ) / total_q * 100, 1),
        },
        "examProfiles": profiles_ordered,
        "ntpcGradTrends": ntpc_trends,
    }

    with open(os.path.join(DATA_DIR, "pyqWeightageStatsData.js"), "w", encoding="utf-8") as f:
        f.write("// Auto-generated by scripts/build_pyq_analytics.py from all 220 official shift JSONs.\n")
        f.write("export const PYQ_WEIGHTAGE_STATS = ")
        json.dump(stats_payload, f, ensure_ascii=False, indent=2)
        f.write(";\n")

    with open(os.path.join(DATA_DIR, "repeatedPyqsBankData.js"), "w", encoding="utf-8") as f:
        f.write("// Auto-generated curated Top Repeated Official Railway PYQs & Pattern Templates.\n")
        f.write("export const REPEATED_PYQS_BANK = ")
        json.dump(repeated_bank, f, ensure_ascii=False, indent=2)
        f.write(";\n")

    print(f"Total unique Qs analyzed: {total_q} across {total_shifts} shifts")
    print(f"Misc leftover rate: {stats_payload['summary']['otherBreakdownPct']}%")
    print(f"Generated pyqWeightageStatsData.js & repeatedPyqsBankData.js ({len(repeated_bank)} repeated clusters: "
          f"exact={sum(1 for x in repeated_bank if x['repeatType']=='exact')}, "
          f"concept={sum(1 for x in repeated_bank if x['repeatType']=='concept')}, "
          f"template={sum(1 for x in repeated_bank if x['repeatType']=='template')})")

if __name__ == "__main__":
    main()
