// Symptom checklists for the condition pages: "which rating level do my symptoms match?"
// Each item is one fact from the 38 CFR Part 4 criteria (eCFR text current through Sept 30, 2026).
// A level is met when any of its `ways` is fully checked (each way = items that must ALL be true).
// This mirrors what the schedule says. It never predicts a rating: the examiner and the VA decide.

export type CheckItem = { id: string; text: string };
export type CheckLevel = { pct: number; ways: string[][] };
export type Checklist = {
  intro?: string;
  items: CheckItem[];
  top?: string[]; // items about you (not tied to one level), shown first
  levels: CheckLevel[]; // low to high
  examples?: boolean; // mental health: symptoms are examples, the VA weighs overall impact
  bonus?: { id: string; add: number; text: string }; // e.g. scars: +10% if a scar is both painful and unstable
  crisis?: string[]; // item ids that should surface the Veterans Crisis Line
};

const any = (...ids: string[]) => ids.map((i) => [i]);

export const CHECKLISTS: Record<string, Checklist> = {
  tinnitus: {
    items: [{ id: 'rec', text: 'Ringing, buzzing or hissing in one or both ears (or in your head) that keeps coming back' }],
    levels: [{ pct: 10, ways: any('rec') }],
  },
  'knee-limited-flexion': {
    intro: 'Your exam measures how far the knee bends, in degrees. Normal is 140. Check the one that fits your measured (or most recent) range.',
    items: [
      { id: 'f60', text: 'Knee bends no further than 60 degrees' },
      { id: 'f45', text: 'Knee bends no further than 45 degrees' },
      { id: 'f30', text: 'Knee bends no further than 30 degrees' },
      { id: 'f15', text: 'Knee bends no further than 15 degrees' },
    ],
    levels: [{ pct: 0, ways: any('f60') }, { pct: 10, ways: any('f45') }, { pct: 20, ways: any('f30') }, { pct: 30, ways: any('f15') }],
  },
  ptsd: {
    intro: 'These are the example symptoms the VA’s mental health formula lists for each level. The VA looks at how much your symptoms, together, affect work and relationships, so treat this as a guide to which description fits you best.',
    examples: true,
    crisis: ['si', 'danger'],
    items: [
      { id: 'dx', text: 'Diagnosed, but symptoms don’t affect work or social life and don’t need daily medication' },
      { id: 'stress', text: 'Mild or short-lived symptoms that only affect work during periods of significant stress' },
      { id: 'meds', text: 'Symptoms are controlled by continuous medication' },
      { id: 'mood', text: 'Depressed mood' },
      { id: 'anx', text: 'Anxiety' },
      { id: 'susp', text: 'Suspiciousness' },
      { id: 'panicw', text: 'Panic attacks once a week or less' },
      { id: 'sleep', text: 'Chronic sleep problems' },
      { id: 'mem1', text: 'Mild memory loss (forgetting names, directions, recent events)' },
      { id: 'flat', text: 'Flattened affect (little emotional expression)' },
      { id: 'speech1', text: 'Rambling, roundabout or repetitive speech' },
      { id: 'panic2', text: 'Panic attacks more than once a week' },
      { id: 'cmd', text: 'Trouble understanding complex instructions' },
      { id: 'mem2', text: 'Short- and long-term memory problems (forgetting to finish tasks, keeping only well-learned material)' },
      { id: 'judg', text: 'Impaired judgment or abstract thinking' },
      { id: 'motiv', text: 'Disturbances of motivation and mood' },
      { id: 'rel1', text: 'Difficulty making and keeping work and social relationships' },
      { id: 'si', text: 'Suicidal thoughts' },
      { id: 'ritual', text: 'Obsessive rituals that get in the way of daily routines' },
      { id: 'speech2', text: 'Speech that is at times illogical, unclear or irrelevant' },
      { id: 'panic3', text: 'Near-constant panic or depression that affects your ability to function on your own' },
      { id: 'impulse', text: 'Poor impulse control, such as unprovoked irritability with periods of violence' },
      { id: 'spatial', text: 'Getting disoriented in familiar places' },
      { id: 'hyg', text: 'Neglecting personal appearance and hygiene' },
      { id: 'adapt', text: 'Difficulty adapting to stressful situations, including work' },
      { id: 'rel2', text: 'Unable to make and keep effective relationships' },
      { id: 'thought', text: 'Gross impairment in thinking or communication' },
      { id: 'halluc', text: 'Persistent delusions or hallucinations' },
      { id: 'behav', text: 'Grossly inappropriate behavior' },
      { id: 'danger', text: 'Persistent danger of hurting yourself or others' },
      { id: 'adl', text: 'At times unable to handle basic daily activities, including personal hygiene' },
      { id: 'orient', text: 'Disoriented to time or place' },
      { id: 'mem3', text: 'Memory loss for names of close relatives, your own job, or your own name' },
    ],
    levels: [
      { pct: 0, ways: any('dx') },
      { pct: 10, ways: any('stress', 'meds') },
      { pct: 30, ways: any('mood', 'anx', 'susp', 'panicw', 'sleep', 'mem1') },
      { pct: 50, ways: any('flat', 'speech1', 'panic2', 'cmd', 'mem2', 'judg', 'motiv', 'rel1') },
      { pct: 70, ways: any('si', 'ritual', 'speech2', 'panic3', 'impulse', 'spatial', 'hyg', 'adapt', 'rel2') },
      { pct: 100, ways: any('thought', 'halluc', 'behav', 'danger', 'adl', 'orient', 'mem3') },
    ],
  },
  'back-and-neck-strain': {
    intro: 'For the low and mid back (thoracolumbar spine). Your exam measures forward bending in degrees; normal is 90. Your neck has its own scale (see “Good to know”).',
    items: [
      { id: 'f85', text: 'Forward bending more than 60 but no more than 85 degrees' },
      { id: 'c235', text: 'Combined range of motion more than 120 but no more than 235 degrees' },
      { id: 'spasm1', text: 'Muscle spasm, guarding or localized tenderness, but walk and spine shape are normal' },
      { id: 'frac', text: 'Vertebral fracture with 50% or more loss of height' },
      { id: 'f60', text: 'Forward bending more than 30 but no more than 60 degrees' },
      { id: 'c120', text: 'Combined range of motion of 120 degrees or less' },
      { id: 'spasm2', text: 'Muscle spasm or guarding severe enough to cause an abnormal walk or spine shape (scoliosis, reversed lordosis, abnormal kyphosis)' },
      { id: 'f30', text: 'Forward bending of 30 degrees or less' },
      { id: 'fav', text: 'Entire thoracolumbar spine fused (favorable ankylosis)' },
      { id: 'unfav', text: 'Entire thoracolumbar spine fused in an unfavorable position' },
      { id: 'whole', text: 'Entire spine fused in an unfavorable position' },
    ],
    levels: [
      { pct: 10, ways: any('f85', 'c235', 'spasm1', 'frac') },
      { pct: 20, ways: any('f60', 'c120', 'spasm2') },
      { pct: 40, ways: any('f30', 'fav') },
      { pct: 50, ways: any('unfav') },
      { pct: 100, ways: any('whole') },
    ],
  },
  'sciatic-nerve-radiculopathy': {
    intro: 'The examiner grades severity from strength, reflexes, sensation and muscle wasting. Check what your exam or nerve tests describe.',
    items: [
      { id: 'mild', text: 'Mild symptoms (for example, mostly numbness or tingling)' },
      { id: 'mod', text: 'Moderate symptoms' },
      { id: 'modsev', text: 'Moderately severe symptoms' },
      { id: 'sev', text: 'Severe symptoms with marked muscle wasting (atrophy)' },
      { id: 'comp', text: 'Complete paralysis: foot drop, no active movement below the knee' },
    ],
    levels: [{ pct: 10, ways: any('mild') }, { pct: 20, ways: any('mod') }, { pct: 40, ways: any('modsev') }, { pct: 60, ways: any('sev') }, { pct: 80, ways: any('comp') }],
  },
  'ankle-limited-motion': {
    intro: 'Normal is 20 degrees of upward bending (dorsiflexion) and 45 degrees of downward bending (plantar flexion).',
    items: [
      { id: 'mod', text: 'Less than 15 degrees of upward bending, or less than 30 degrees of downward bending' },
      { id: 'mark', text: 'Less than 5 degrees of upward bending, or less than 10 degrees of downward bending' },
    ],
    levels: [{ pct: 10, ways: any('mod') }, { pct: 20, ways: any('mark') }],
  },
  'painful-or-unstable-scars': {
    items: [
      { id: 's1', text: 'One or two scars that are painful or unstable' },
      { id: 's3', text: 'Three or four scars that are painful or unstable' },
      { id: 's5', text: 'Five or more scars that are painful or unstable' },
      { id: 'both', text: 'At least one scar is both painful and unstable (skin over it often breaks down)' },
    ],
    levels: [{ pct: 10, ways: any('s1') }, { pct: 20, ways: any('s3') }, { pct: 30, ways: any('s5') }],
    bonus: { id: 'both', add: 10, text: 'plus 10% because a scar is both painful and unstable' },
  },
  migraines: {
    intro: '“Prostrating” generally means an attack makes you stop what you’re doing and lie down.',
    items: [
      { id: 'less', text: 'Migraines, but prostrating attacks happen less than once every 2 months' },
      { id: 'two', text: 'Prostrating attacks averaging one every 2 months over the last several months' },
      { id: 'month', text: 'Prostrating attacks averaging once a month over the last several months' },
      { id: 'freq', text: 'Very frequent, completely prostrating and prolonged attacks that cause severe economic inadaptability (seriously affect your ability to work)' },
    ],
    levels: [{ pct: 0, ways: any('less') }, { pct: 10, ways: any('two') }, { pct: 30, ways: any('month') }, { pct: 50, ways: any('freq') }],
  },
  'shoulder-limited-motion': {
    intro: 'Measured as how high you can raise the arm forward or out to the side. Your dominant arm is the one you write with.',
    top: ['dom'],
    items: [
      { id: 'dom', text: 'This is my dominant arm' },
      { id: 'm90', text: 'I can raise the arm only to shoulder level (90 degrees)' },
      { id: 'm45', text: 'I can raise the arm only halfway to shoulder level (45 degrees)' },
      { id: 'm25', text: 'I can raise the arm only 25 degrees from my side' },
    ],
    levels: [
      { pct: 20, ways: any('m90', 'm45', 'm25') },
      { pct: 30, ways: [['m45', 'dom'], ['m25']] },
      { pct: 40, ways: [['m25', 'dom']] },
    ],
  },
  'sleep-apnea': {
    items: [
      { id: 'dx', text: 'A sleep study documents sleep-disordered breathing' },
      { id: 'sleepy', text: 'Persistent daytime sleepiness' },
      { id: 'cpap', text: 'A doctor requires a CPAP or other breathing assistance device' },
      { id: 'resp', text: 'Chronic respiratory failure with CO2 retention or cor pulmonale, or a tracheostomy' },
    ],
    levels: [{ pct: 0, ways: any('dx') }, { pct: 30, ways: any('sleepy') }, { pct: 50, ways: any('cpap') }, { pct: 100, ways: any('resp') }],
  },
  hypertension: {
    intro: '“Predominantly” means most of your readings. High blood pressure must be confirmed on at least three different days.',
    items: [
      { id: 'hist', text: 'History of diastolic (bottom number) 100+ and I take daily medication to control it' },
      { id: 'd100', text: 'Diastolic mostly 100 or higher' },
      { id: 's160', text: 'Systolic (top number) mostly 160 or higher' },
      { id: 'd110', text: 'Diastolic mostly 110 or higher' },
      { id: 's200', text: 'Systolic mostly 200 or higher' },
      { id: 'd120', text: 'Diastolic mostly 120 or higher' },
      { id: 'd130', text: 'Diastolic mostly 130 or higher' },
    ],
    levels: [{ pct: 10, ways: any('hist', 'd100', 's160') }, { pct: 20, ways: any('d110', 's200') }, { pct: 40, ways: any('d120') }, { pct: 60, ways: any('d130') }],
  },
  'plantar-fasciitis': {
    items: [
      { id: 'pf', text: 'Diagnosed plantar fasciitis in one or both feet' },
      { id: 'one', text: 'One foot: no relief from both non-surgical and surgical treatment (or surgery was recommended but I’m not a surgical candidate)' },
      { id: 'both', text: 'Both feet: no relief from both non-surgical and surgical treatment (or surgery was recommended but I’m not a surgical candidate)' },
      { id: 'loss', text: 'Actual loss of use of the foot' },
    ],
    levels: [{ pct: 10, ways: any('pf') }, { pct: 20, ways: any('one') }, { pct: 30, ways: any('both') }, { pct: 40, ways: any('loss') }],
  },
  'flat-feet': {
    items: [
      { id: 'mild', text: 'Mild: symptoms relieved by built-up shoes or arch supports' },
      { id: 'mod', text: 'Moderate: weight-bearing line over or inside the big toe, Achilles tendon bows inward, pain on use' },
      { id: 'sev1', text: 'Severe in one foot: marked deformity, pain made worse by use, swelling on use, calluses' },
      { id: 'sev2', text: 'Severe in both feet' },
      { id: 'pro1', text: 'Pronounced in one foot: marked pronation, extreme tenderness of the sole, Achilles spasm, not helped by orthopedic shoes or appliances' },
      { id: 'pro2', text: 'Pronounced in both feet' },
    ],
    levels: [{ pct: 0, ways: any('mild') }, { pct: 10, ways: any('mod') }, { pct: 20, ways: any('sev1') }, { pct: 30, ways: any('sev2', 'pro1') }, { pct: 50, ways: any('pro2') }],
  },
  'knee-instability': {
    items: [
      { id: 'inst', text: 'Persistent knee instability from a sprain or ligament tear' },
      { id: 'brace', text: 'A medical provider prescribed a knee brace for walking' },
      { id: 'device', text: 'A medical provider prescribed a cane, crutches or a walker' },
      { id: 'comp', text: 'The ligament tear is complete and unrepaired, or the repair failed' },
    ],
    levels: [
      { pct: 10, ways: any('inst') },
      { pct: 20, ways: [['inst', 'brace'], ['inst', 'device']] },
      { pct: 30, ways: [['inst', 'comp', 'brace', 'device']] },
    ],
  },
  'hip-limited-flexion': {
    intro: 'How far your thigh bends forward at the hip, measured at your exam. Normal is 125 degrees.',
    items: [
      { id: 'f45', text: 'Hip bends no further than 45 degrees' },
      { id: 'f30', text: 'Hip bends no further than 30 degrees' },
      { id: 'f20', text: 'Hip bends no further than 20 degrees' },
      { id: 'f10', text: 'Hip bends no further than 10 degrees' },
    ],
    levels: [{ pct: 10, ways: any('f45') }, { pct: 20, ways: any('f30') }, { pct: 30, ways: any('f20') }, { pct: 40, ways: any('f10') }],
  },
  sinusitis: {
    intro: 'An incapacitating episode is one that requires bed rest and treatment by a doctor.',
    items: [
      { id: 'xray', text: 'Sinusitis seen on X-ray only' },
      { id: 'inc1', text: '1 or 2 incapacitating episodes a year needing 4 to 6 weeks of antibiotics' },
      { id: 'non3', text: '3 to 6 non-incapacitating episodes a year with headaches, pain, and pus or crusting' },
      { id: 'inc3', text: '3 or more incapacitating episodes a year needing 4 to 6 weeks of antibiotics' },
      { id: 'non6', text: 'More than 6 non-incapacitating episodes a year with headaches, pain, and pus or crusting' },
      { id: 'surg', text: 'Radical sinus surgery with chronic bone infection (osteomyelitis)' },
      { id: 'const', text: 'Near-constant sinusitis with headaches, pain, tenderness, and pus or crusting after repeated surgeries' },
    ],
    levels: [{ pct: 0, ways: any('xray') }, { pct: 10, ways: any('inc1', 'non3') }, { pct: 30, ways: any('inc3', 'non6') }, { pct: 50, ways: any('surg', 'const') }],
  },
  rhinitis: {
    items: [
      { id: 'obs', text: 'More than 50% blockage of the nasal passage on both sides, or complete blockage on one side' },
      { id: 'polyp', text: 'Nasal polyps' },
    ],
    levels: [{ pct: 10, ways: any('obs') }, { pct: 30, ways: any('polyp') }],
  },
  asthma: {
    intro: 'FEV-1 comes from a pulmonary function (breathing) test. Check whichever applies: test results or treatment.',
    items: [
      { id: 'fev80', text: 'FEV-1 (or FEV-1/FVC) of 71% to 80%' },
      { id: 'occ', text: 'Occasional use of an inhaled or oral bronchodilator (rescue inhaler)' },
      { id: 'fev70', text: 'FEV-1 (or FEV-1/FVC) of 56% to 70%' },
      { id: 'daily', text: 'Daily inhaled or oral bronchodilator' },
      { id: 'anti', text: 'Inhaled anti-inflammatory medication (such as a steroid inhaler)' },
      { id: 'fev55', text: 'FEV-1 (or FEV-1/FVC) of 40% to 55%' },
      { id: 'visits', text: 'At least monthly doctor visits for flare-ups' },
      { id: 'courses', text: 'At least 3 courses a year of oral or injected steroids' },
      { id: 'fev40', text: 'FEV-1 (or FEV-1/FVC) below 40%' },
      { id: 'attacks', text: 'More than one attack a week with episodes of respiratory failure' },
      { id: 'hidose', text: 'Daily high-dose oral or injected steroids, or immunosuppressants' },
    ],
    levels: [
      { pct: 10, ways: any('fev80', 'occ') },
      { pct: 30, ways: any('fev70', 'daily', 'anti') },
      { pct: 60, ways: any('fev55', 'visits', 'courses') },
      { pct: 100, ways: any('fev40', 'attacks', 'hidose') },
    ],
  },
  'diabetes-type-2': {
    intro: 'Diabetes levels build on each other, so check everything that applies. “Regulation of activities” means a doctor told you to avoid strenuous work and recreation.',
    items: [
      { id: 'diet', text: 'A restricted diet' },
      { id: 'oral', text: 'Oral diabetes medication' },
      { id: 'ins', text: 'Insulin, one or more injections a day' },
      { id: 'ins2', text: 'More than one insulin injection a day' },
      { id: 'reg', text: 'A doctor restricts my activities (regulation of activities)' },
      { id: 'ep1', text: 'Ketoacidosis or low blood sugar episodes needing 1–2 hospital stays a year, or diabetes care visits twice a month' },
      { id: 'ep3', text: 'Ketoacidosis or low blood sugar episodes needing 3+ hospital stays a year, or weekly diabetes care visits' },
      { id: 'compl', text: 'Complications from diabetes' },
      { id: 'wt', text: 'Progressive loss of weight and strength' },
    ],
    levels: [
      { pct: 10, ways: any('diet') },
      { pct: 20, ways: [['diet', 'ins'], ['diet', 'oral']] },
      { pct: 40, ways: [['diet', 'ins', 'reg']] },
      { pct: 60, ways: [['diet', 'ins', 'reg', 'ep1', 'compl']] },
      { pct: 100, ways: [['diet', 'ins2', 'reg', 'ep3', 'wt'], ['diet', 'ins2', 'reg', 'ep3', 'compl']] },
    ],
  },
  gerd: {
    intro: 'Under the 2024 rules, GERD is rated by narrowing of the esophagus (stricture), confirmed by barium swallow, CT or upper endoscopy.',
    items: [
      { id: 'hist', text: 'Documented GERD, without daily symptoms or daily medication' },
      { id: 'meds', text: 'Documented stricture; daily medication controls trouble swallowing' },
      { id: 'dil2', text: 'Recurring stricture with trouble swallowing, needing dilation (stretching) up to 2 times a year' },
      { id: 'dil3', text: 'Stricture needing dilation 3 or more times a year' },
      { id: 'ster', text: 'Dilation with steroids at least once a year' },
      { id: 'stent', text: 'An esophageal stent' },
      { id: 'sev', text: 'Aspiration, undernutrition or substantial weight loss from the stricture' },
      { id: 'surg', text: 'Surgery to correct the stricture, or a feeding (PEG) tube' },
    ],
    levels: [
      { pct: 0, ways: any('hist') },
      { pct: 10, ways: any('meds') },
      { pct: 30, ways: any('dil2') },
      { pct: 50, ways: any('dil3', 'ster', 'stent') },
      { pct: 80, ways: [['sev', 'surg']] },
    ],
  },
  ibs: {
    top: ['sx'],
    intro: 'Based on the past 3 months. Every level also needs two or more of: change in how often you go, change in stool form, straining or urgency, mucus, bloating, or visible distension.',
    items: [
      { id: 'sx', text: 'Two or more of the symptoms listed above' },
      { id: 'once', text: 'Belly pain related to bowel movements at least once in the past 3 months' },
      { id: 'month', text: 'That pain at least 3 days a month' },
      { id: 'week', text: 'That pain at least 1 day a week' },
    ],
    levels: [
      { pct: 10, ways: [['once', 'sx'], ['month', 'sx'], ['week', 'sx']] },
      { pct: 20, ways: [['month', 'sx'], ['week', 'sx']] },
      { pct: 30, ways: [['week', 'sx']] },
    ],
  },
};

// Records that show the VA where you are, per condition.
export const EVIDENCE: Record<string, string[]> = {
  tinnitus: ['Tell the examiner when it started and that it keeps coming back. Tinnitus is rated on what you report.', 'Service records showing noise exposure (your job, weapons, aircraft, machinery).', 'A statement from you or people who knew you in service about when the ringing began.'],
  'hearing-loss': ['A VA exam by a state-licensed audiologist: puretone test plus Maryland CNC word recognition, done without hearing aids.', 'Earlier hearing tests from service (entrance and separation audiograms) to show the change.', 'Service records showing noise exposure.'],
  'knee-limited-flexion': ['Range of motion measured with a goniometer at your exam, including after repeated use.', 'Describe flare-ups: how often, how long, and how much less you can move during them.', 'Treatment records, imaging and any surgery reports.'],
  ptsd: ['Mental health treatment records (VA, Vet Center or private), including medications.', 'Statements from a spouse, family, friends or coworkers about how symptoms affect your work and relationships.', 'Work records such as missed days, warnings or job losses.', 'A stressor statement describing what happened in service (VA Form 21-0781).'],
  'back-and-neck-strain': ['Range of motion measured in degrees at your exam, including after repeated use and during flare-ups.', 'Notes on muscle spasm, guarding, an abnormal walk or spine shape.', 'Imaging such as X-ray or MRI, and a neurological exam if pain travels down a leg or arm.'],
  'sciatic-nerve-radiculopathy': ['A neurological exam recording strength, reflexes, sensation and any muscle wasting in each leg.', 'Nerve conduction or EMG testing, if done.', 'Records linking it to your back condition, if you’re claiming it as secondary.'],
  'ankle-limited-motion': ['Upward and downward bending measured in degrees at your exam, including after repeated use.', 'Treatment records, imaging, and any brace prescription.'],
  'painful-or-unstable-scars': ['Count each scar and note which are painful and which break down (unstable).', 'Photos and treatment records showing skin breakdown.', 'Surgery or injury records explaining where each scar came from.'],
  migraines: ['A headache log: date, how long it lasted, and whether you had to stop and lie down.', 'Treatment records and medications, including emergency visits.', 'Work records showing missed time or lost work because of migraines.'],
  'shoulder-limited-motion': ['How high you can raise each arm, measured in degrees at your exam, including after repeated use.', 'Which hand you write with (your dominant arm rates higher).', 'Treatment records, imaging and any surgery reports.'],
  'sleep-apnea': ['A sleep study (polysomnography) with the diagnosis.', 'A CPAP prescription and the machine’s usage data.', 'A medical opinion linking it to service or to another rated condition, if claimed as secondary.'],
  hypertension: ['Blood pressure readings taken two or more times on at least three different days.', 'Your medication list showing daily blood pressure medication.', 'Service treatment records with any high readings while in service.'],
  'plantar-fasciitis': ['Treatment history: orthotics, injections, physical therapy and any surgery, and whether they helped.', 'A note from a provider if surgery was recommended but you aren’t a candidate.'],
  'flat-feet': ['Exam findings on pain, swelling, calluses, deformity and the Achilles tendon.', 'Whether orthotics or special shoes help, documented by your provider.'],
  'knee-instability': ['A provider’s prescription for a brace, cane, crutches or walker.', 'MRI or surgery reports showing whether the ligament tear is complete, repaired, or failed.', 'Exam findings on instability testing.'],
  'hip-limited-flexion': ['Range of motion measured in degrees at your exam, including after repeated use.', 'Imaging and treatment records.'],
  sinusitis: ['Records of each episode: dates, symptoms, and how long antibiotics were prescribed.', 'A doctor’s note when bed rest was prescribed (that makes an episode incapacitating).', 'Imaging and any sinus surgery reports.'],
  rhinitis: ['An ENT exam recording how blocked each nasal passage is and whether polyps are present.', 'Service and deployment records if claiming it under the PACT Act.'],
  asthma: ['A recent pulmonary function test (FEV-1 and FEV-1/FVC).', 'Prescription records: rescue inhaler, daily inhalers, steroid courses.', 'Records of doctor visits for flare-ups.'],
  'diabetes-type-2': ['Prescriptions for oral medication or insulin.', 'A doctor’s note prescribing a restricted diet and, if it applies, regulation of activities. The VA needs this from a doctor.', 'Records of hospital stays or diabetes care visits for low blood sugar or ketoacidosis.'],
  gerd: ['Barium swallow, CT or upper endoscopy (EGD) results documenting a stricture.', 'Records of each dilation procedure, stent or surgery.', 'Your medication list.'],
  ibs: ['Treatment records describing symptoms and how often they happen over the past 3 months.', 'A symptom diary to show frequency.'],
  tbi: ['A TBI exam by a specialist, such as a neurologist or psychiatrist.', 'Neuropsychological testing if memory, attention or thinking are affected.', 'Records of the injury in service (blast, vehicle accident, fall).'],
};
