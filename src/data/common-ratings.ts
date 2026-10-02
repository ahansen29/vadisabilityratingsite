// Mini dictionary of common VA ratings: what the rating schedule (38 CFR Part 4) allows for each condition.
// Levels checked against the eCFR text of 38 CFR Part 4, current through Sept 30, 2026.
// "rank" is a rough order of how often VA grants the condition (VA Annual Benefits Report); lower = more common.
// Plain-English summaries only. Never predict a rating: always link to the full criteria.

export type BodySystem = 'Hearing' | 'Mental health' | 'Joints & spine' | 'Nerves & head' | 'Skin' | 'Breathing & sleep' | 'Heart & blood' | 'Digestive' | 'Hormones';

export type CommonRating = {
  name: string;
  dc: string; // diagnostic code
  system: BodySystem;
  levels: number[]; // every percentage the schedule allows, low to high
  what: string; // what the VA looks at, in plain English
  note?: string;
  cfr: string; // section of 38 CFR, e.g. '4.71a'
  va?: { href: string; label: string }; // a VA.gov page specific to this condition, when one exists
  keywords?: string; // extra words people search for
  rank: number;
};

export const DBQ_URL = 'https://www.benefits.va.gov/compensation/dbq_publicdbqs.asp';
export const cfrUrl = (section: string) => `https://www.ecfr.gov/current/title-38/section-${section}`;
export const RATING_SCHEDULE_URL = 'https://www.ecfr.gov/current/title-38/chapter-I/part-4/subpart-B';
export const ABR_URL = 'https://www.benefits.va.gov/REPORTS/abr/';
export const VERIFIED_LABEL = 'October 2026';

const PACT = { href: 'https://www.va.gov/resources/the-pact-act-and-your-va-benefits/', label: 'PACT Act presumptive conditions' };

export const COMMON_RATINGS: CommonRating[] = [
  {
    name: 'Tinnitus (ringing in the ears)', dc: '6260', system: 'Hearing', levels: [10], cfr: '4.87', rank: 1,
    what: 'Recurring ringing, buzzing or hissing. 10% is the only rating, and it covers both ears.',
    keywords: 'ears ringing buzzing',
  },
  {
    name: 'Hearing loss', dc: '6100', system: 'Hearing', levels: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100], cfr: '4.85', rank: 2,
    what: 'Set by your hearing test: tone thresholds plus a word-recognition score, run through the VA’s tables.',
    note: 'Many hearing loss ratings are 0%. A 0% rating still counts as service-connected.',
    keywords: 'deaf audiology ears',
  },
  {
    name: 'Knee, limited bending (flexion)', dc: '5260', system: 'Joints & spine', levels: [0, 10, 20, 30], cfr: '4.71a', rank: 3,
    what: 'How far the knee bends. 30% when bending is limited to 15 degrees.',
    note: 'Limited straightening (DC 5261, up to 50%) and instability (DC 5257, up to 30%) can be rated separately.',
    keywords: 'knee pain arthritis leg',
  },
  {
    name: 'PTSD, depression and anxiety', dc: '9411', system: 'Mental health', levels: [0, 10, 30, 50, 70, 100], cfr: '4.130', rank: 4,
    what: 'How much symptoms affect work and relationships, under one formula used for all mental health conditions.',
    note: 'You get one mental health rating that covers all diagnoses. Depression is DC 9434.',
    va: { href: 'https://www.va.gov/disability/eligibility/ptsd/', label: 'PTSD claims on VA.gov' },
    keywords: 'mental health depression anxiety mdd post traumatic stress',
  },
  {
    name: 'Back or neck strain', dc: '5237', system: 'Joints & spine', levels: [10, 20, 40, 50, 100], cfr: '4.71a', rank: 5,
    what: 'Mostly how far you can bend forward, measured in degrees. Back: 10–50% (100% for a fully fused spine). Neck: 10, 20, 30, 40 or 100%.',
    note: 'Nerve pain down a leg (radiculopathy) is rated separately.',
    keywords: 'lumbar lumbosacral cervical spine back pain neck pain ddd',
  },
  {
    name: 'Sciatic nerve (leg radiculopathy)', dc: '8520', system: 'Nerves & head', levels: [10, 20, 40, 60, 80], cfr: '4.124a', rank: 6,
    what: 'Mild, moderate, moderately severe or severe nerve symptoms; 80% is complete paralysis. Each leg is rated on its own.',
    keywords: 'sciatica radiculopathy numbness leg nerve',
  },
  {
    name: 'Ankle, limited motion', dc: '5271', system: 'Joints & spine', levels: [10, 20], cfr: '4.71a', rank: 7,
    what: 'Moderate limitation is 10%. Marked limitation is 20%.',
    keywords: 'ankle sprain',
  },
  {
    name: 'Painful or unstable scars', dc: '7804', system: 'Skin', levels: [10, 20, 30], cfr: '4.118', rank: 8,
    what: 'How many scars are painful or unstable: 1–2 is 10%, 3–4 is 20%, 5 or more is 30%.',
    note: 'If a scar is both painful and unstable, the VA adds 10%.',
    keywords: 'scar surgery skin',
  },
  {
    name: 'Migraine', dc: '8100', system: 'Nerves & head', levels: [0, 10, 30, 50], cfr: '4.124a', rank: 9,
    what: 'How often “prostrating” attacks happen (you have to stop and lie down). 30% for about one a month; 50% for very frequent, prolonged attacks.',
    keywords: 'headaches migraines head',
  },
  {
    name: 'Shoulder, limited arm motion', dc: '5201', system: 'Joints & spine', levels: [20, 30, 40], cfr: '4.71a', rank: 10,
    what: 'How high you can raise the arm. Your dominant arm can rate up to 40%, the other arm up to 30%.',
    keywords: 'shoulder arm rotator cuff',
  },
  {
    name: 'Sleep apnea', dc: '6847', system: 'Breathing & sleep', levels: [0, 30, 50, 100], cfr: '4.97', rank: 11,
    what: 'Daytime sleepiness is 30%. Needing a CPAP or other breathing device is 50%.',
    keywords: 'cpap osa sleep',
  },
  {
    name: 'High blood pressure (hypertension)', dc: '7101', system: 'Heart & blood', levels: [10, 20, 40, 60], cfr: '4.104', rank: 12,
    what: 'Your typical blood pressure readings. 10% minimum if you’ve had diastolic 100+ and need daily medication.',
    va: PACT,
    keywords: 'blood pressure hypertension agent orange',
  },
  {
    name: 'Plantar fasciitis', dc: '5269', system: 'Joints & spine', levels: [10, 20, 30, 40], cfr: '4.71a', rank: 13,
    what: '10% for one or both feet. 20% (one foot) or 30% (both) when neither non-surgical nor surgical treatment helps. 40% with loss of use of the foot.',
    keywords: 'foot heel pain feet',
  },
  {
    name: 'Flat feet', dc: '5276', system: 'Joints & spine', levels: [0, 10, 20, 30, 50], cfr: '4.71a', rank: 14,
    what: 'Severity and whether one or both feet. 50% is the most severe, both feet, not helped by orthopedic shoes.',
    keywords: 'pes planus feet foot',
  },
  {
    name: 'Knee instability', dc: '5257', system: 'Joints & spine', levels: [10, 20, 30], cfr: '4.71a', rank: 15,
    what: 'Ligament damage that makes the knee give way, and whether a doctor prescribed a brace, cane or walker.',
    keywords: 'acl mcl ligament knee brace',
  },
  {
    name: 'Hip, limited bending', dc: '5252', system: 'Joints & spine', levels: [10, 20, 30, 40], cfr: '4.71a', rank: 16,
    what: 'How far the thigh bends forward at the hip. 40% when bending is limited to 10 degrees.',
    keywords: 'hip thigh',
  },
  {
    name: 'Sinusitis', dc: '6510–6514', system: 'Breathing & sleep', levels: [0, 10, 30, 50], cfr: '4.97', rank: 17,
    what: 'How many sinus infections you have each year and whether they need long antibiotic treatment.',
    note: 'Chronic sinusitis is a PACT Act presumptive condition for many Gulf War and post-9/11 veterans.',
    va: PACT,
    keywords: 'sinus burn pit',
  },
  {
    name: 'Rhinitis (allergic)', dc: '6522', system: 'Breathing & sleep', levels: [10, 30], cfr: '4.97', rank: 18,
    what: '10% for major nasal blockage without polyps. 30% with polyps.',
    note: 'Chronic rhinitis is a PACT Act presumptive condition for many Gulf War and post-9/11 veterans.',
    va: PACT,
    keywords: 'nose allergies burn pit',
  },
  {
    name: 'Asthma', dc: '6602', system: 'Breathing & sleep', levels: [10, 30, 60, 100], cfr: '4.97', rank: 19,
    what: 'Lung function test results (FEV-1) and how much medication you need, such as daily inhalers or steroid courses.',
    va: PACT,
    keywords: 'lungs breathing inhaler burn pit',
  },
  {
    name: 'Diabetes, type 2', dc: '7913', system: 'Hormones', levels: [10, 20, 40, 60, 100], cfr: '4.119', rank: 20,
    what: 'What it takes to manage it: diet alone, pills, insulin, and limits on activity.',
    note: 'Complications like nerve damage in the feet are rated separately.',
    va: { href: 'https://www.va.gov/disability/eligibility/hazardous-materials-exposure/agent-orange/', label: 'Agent Orange exposure on VA.gov' },
    keywords: 'diabetes agent orange blood sugar',
  },
  {
    name: 'GERD (acid reflux)', dc: '7206', system: 'Digestive', levels: [0, 10, 30, 50, 80], cfr: '4.114', rank: 21,
    what: 'Since 2024, rated by narrowing of the esophagus (stricture) and the treatment it needs, such as daily medicine or dilation.',
    keywords: 'reflux heartburn stomach',
  },
  {
    name: 'Irritable bowel syndrome (IBS)', dc: '7319', system: 'Digestive', levels: [10, 20, 30], cfr: '4.114', rank: 22,
    what: 'How often bowel-related belly pain happens over the last 3 months, plus other symptoms.',
    keywords: 'ibs stomach gulf war',
  },
  {
    name: 'Traumatic brain injury (TBI)', dc: '8045', system: 'Nerves & head', levels: [0, 10, 40, 70, 100], cfr: '4.124a', rank: 23,
    what: 'The most affected area of thinking and daily function, such as memory, attention and judgment.',
    note: 'Physical and emotional effects can be rated separately.',
    keywords: 'tbi concussion brain blast',
  },
];

export const BODY_SYSTEMS: BodySystem[] = ['Joints & spine', 'Mental health', 'Hearing', 'Nerves & head', 'Breathing & sleep', 'Heart & blood', 'Digestive', 'Hormones', 'Skin'];
