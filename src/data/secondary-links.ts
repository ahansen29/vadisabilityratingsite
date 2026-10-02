// Secondary conditions map (/secondary-conditions): which conditions are commonly claimed as secondary to others.
// Legal basis: 38 CFR § 3.310 (checked against the eCFR text, October 2026). Only (c) and (d) are written-in rules;
// every other link still needs a diagnosis and a medical opinion. Describe the link, never promise a grant.

export type Strength = 'rule' | 'common' | 'harder';

export const STRENGTH: Record<Strength, { tag: string; label: string; about: string }> = {
  rule: {
    tag: 'VA rule',
    label: 'Written into VA rules',
    about: 'The regulation itself presumes this link (38 CFR § 3.310), as long as the conditions in it are met. You don’t need a medical opinion to connect the two.',
  },
  common: {
    tag: 'Common',
    label: 'Commonly claimed',
    about: 'A well-known medical link that veterans often claim. You still need a diagnosis and a medical opinion that ties the two together for you.',
  },
  harder: {
    tag: 'Harder',
    label: 'Harder to prove',
    about: 'Research supports a link, but it’s debated and VA examiners often find it too weak. Expect to need a detailed, well-reasoned private medical opinion.',
  },
};

export type SecondaryNode = {
  id: string;
  name: string;
  page?: string; // slug of the /conditions page, when there is one
};

// Ids match the /conditions slugs where a page exists.
export const NODES: SecondaryNode[] = [
  { id: 'flat-feet', name: 'Flat feet', page: 'flat-feet' },
  { id: 'plantar-fasciitis', name: 'Plantar fasciitis', page: 'plantar-fasciitis' },
  { id: 'ankle', name: 'Ankle', page: 'ankle-limited-motion' },
  { id: 'knee', name: 'Knee', page: 'knee-limited-flexion' },
  { id: 'hip', name: 'Hip', page: 'hip-limited-flexion' },
  { id: 'back', name: 'Back or neck', page: 'back-and-neck-strain' },
  { id: 'shoulder', name: 'Shoulder', page: 'shoulder-limited-motion' },
  { id: 'radiculopathy', name: 'Radiculopathy (nerve pain in a leg or arm)', page: 'sciatic-nerve-radiculopathy' },
  { id: 'ptsd', name: 'PTSD', page: 'ptsd' },
  { id: 'depression', name: 'Depression or anxiety', page: 'ptsd' },
  { id: 'tbi', name: 'TBI', page: 'tbi' },
  { id: 'migraines', name: 'Migraines or headaches', page: 'migraines' },
  { id: 'tinnitus', name: 'Tinnitus', page: 'tinnitus' },
  { id: 'sleep-apnea', name: 'Sleep apnea', page: 'sleep-apnea' },
  { id: 'hypertension', name: 'High blood pressure', page: 'hypertension' },
  { id: 'heart', name: 'Heart disease' },
  { id: 'kidney', name: 'Kidney disease' },
  { id: 'diabetes', name: 'Type 2 diabetes', page: 'diabetes-type-2' },
  { id: 'neuropathy', name: 'Peripheral neuropathy' },
  { id: 'eye', name: 'Diabetic eye disease' },
  { id: 'ed', name: 'Erectile dysfunction' },
  { id: 'gerd', name: 'GERD or stomach irritation', page: 'gerd' },
  { id: 'ibs', name: 'IBS', page: 'ibs' },
  { id: 'asthma', name: 'Asthma', page: 'asthma' },
  { id: 'rhinitis', name: 'Rhinitis', page: 'rhinitis' },
  { id: 'sinusitis', name: 'Sinusitis', page: 'sinusitis' },
  { id: 'amputation', name: 'Leg amputation' },
  { id: 'seizures', name: 'Seizures' },
  { id: 'parkinsonism', name: 'Parkinsonism' },
  { id: 'dementia', name: 'Dementia' },
  { id: 'hormone', name: 'Hormone deficiency (pituitary)' },
];

export type SecondaryLink = { from: string; to: string; strength: Strength; how: string };

const GAIT = (part: string) =>
  `Pain in the ${part} changes how you stand and walk. Years of favoring one side can wear on other joints.`;
const NSAID = 'Long-term use of anti-inflammatory pain relievers (NSAIDs like ibuprofen or naproxen) for a rated condition can irritate the stomach and esophagus.';
const PAIN_MOOD = 'Living with chronic pain or limits on what you can do is a well-known cause of depression and anxiety.';
const TBI_RULE = (when: string) => `38 CFR § 3.310(d) presumes this is caused by a service-connected TBI ${when}.`;

export const LINKS: SecondaryLink[] = [
  // Joints and spine: altered gait
  { from: 'flat-feet', to: 'knee', strength: 'common', how: GAIT('feet') },
  { from: 'flat-feet', to: 'hip', strength: 'common', how: GAIT('feet') },
  { from: 'flat-feet', to: 'back', strength: 'common', how: GAIT('feet') },
  { from: 'plantar-fasciitis', to: 'knee', strength: 'common', how: GAIT('heel and arch') },
  { from: 'plantar-fasciitis', to: 'hip', strength: 'common', how: GAIT('heel and arch') },
  { from: 'plantar-fasciitis', to: 'back', strength: 'common', how: GAIT('heel and arch') },
  { from: 'ankle', to: 'knee', strength: 'common', how: `${GAIT('ankle')} This includes the other knee, which carries extra weight.` },
  { from: 'ankle', to: 'hip', strength: 'common', how: GAIT('ankle') },
  { from: 'ankle', to: 'back', strength: 'common', how: GAIT('ankle') },
  { from: 'knee', to: 'hip', strength: 'common', how: `${GAIT('knee')} The other knee can be claimed too, from carrying extra weight.` },
  { from: 'knee', to: 'back', strength: 'common', how: GAIT('knee') },
  { from: 'hip', to: 'back', strength: 'common', how: GAIT('hip') },
  { from: 'hip', to: 'knee', strength: 'common', how: GAIT('hip') },
  { from: 'back', to: 'radiculopathy', strength: 'common', how: 'A disc or spine problem can press on nerve roots, causing pain, numbness or weakness down a leg (sciatica) or an arm. The VA rates each affected limb separately from the spine.' },

  // Pain medicine
  { from: 'back', to: 'gerd', strength: 'common', how: NSAID },
  { from: 'knee', to: 'gerd', strength: 'common', how: NSAID },
  { from: 'shoulder', to: 'gerd', strength: 'common', how: NSAID },

  // Chronic pain and mood
  { from: 'back', to: 'depression', strength: 'common', how: PAIN_MOOD },
  { from: 'knee', to: 'depression', strength: 'common', how: PAIN_MOOD },
  { from: 'migraines', to: 'depression', strength: 'common', how: 'Frequent migraines that disrupt work and family life are closely tied to depression and anxiety.' },
  { from: 'tinnitus', to: 'depression', strength: 'common', how: 'Constant ringing can disrupt sleep and concentration, and severe tinnitus is linked to depression and anxiety.' },
  { from: 'ibs', to: 'depression', strength: 'common', how: 'Ongoing digestive symptoms and the limits they put on daily life are linked to depression and anxiety.' },

  // Mental health
  { from: 'ptsd', to: 'ed', strength: 'common', how: 'PTSD itself, and common PTSD medicines such as SSRI antidepressants, are known causes of erectile dysfunction.' },
  { from: 'depression', to: 'ed', strength: 'common', how: 'Depression and many antidepressant medicines are known causes of erectile dysfunction.' },
  { from: 'ptsd', to: 'sleep-apnea', strength: 'harder', how: 'Some studies link PTSD to sleep apnea, and weight gain from psychiatric medicine can play a part. VA examiners often find the evidence too weak.' },
  { from: 'ptsd', to: 'hypertension', strength: 'harder', how: 'Long-term stress from PTSD is linked to high blood pressure in research, but VA examiners often say the link isn’t proven.' },
  { from: 'ptsd', to: 'gerd', strength: 'harder', how: 'Stress and some psychiatric medicines can worsen reflux. The link is debated.' },
  { from: 'ptsd', to: 'ibs', strength: 'harder', how: 'Research ties PTSD and chronic stress to IBS through the gut–brain connection. The link is debated.' },
  { from: 'ptsd', to: 'migraines', strength: 'harder', how: 'PTSD is associated with more frequent headaches and migraines in research. The link is debated.' },

  // Brain injury: written into 38 CFR § 3.310(d)
  { from: 'tbi', to: 'depression', strength: 'rule', how: TBI_RULE('if it shows up within 3 years of a moderate or severe TBI, or within 12 months of a mild one') },
  { from: 'tbi', to: 'seizures', strength: 'rule', how: TBI_RULE('when the seizures are unprovoked and follow a moderate or severe TBI') },
  { from: 'tbi', to: 'parkinsonism', strength: 'rule', how: TBI_RULE('when it follows a moderate or severe TBI. This includes Parkinson’s disease') },
  { from: 'tbi', to: 'dementia', strength: 'rule', how: TBI_RULE('for certain types (Alzheimer-type presenile dementia, frontotemporal dementia, and dementia with Lewy bodies) that show up within 15 years of a moderate or severe TBI') },
  { from: 'tbi', to: 'hormone', strength: 'rule', how: TBI_RULE('when hormone deficiency from pituitary changes shows up within 12 months of a moderate or severe TBI') },
  { from: 'tbi', to: 'migraines', strength: 'common', how: 'Headaches are one of the most common lasting effects of a brain injury.' },

  // Heart, blood and sleep
  { from: 'amputation', to: 'heart', strength: 'rule', how: '38 CFR § 3.310(c) presumes heart and blood vessel disease is caused by a service-connected leg amputation at or above the knee, or amputation of both legs at or above the ankles.' },
  { from: 'sleep-apnea', to: 'hypertension', strength: 'common', how: 'Repeated drops in oxygen during sleep raise blood pressure. Sleep apnea is a recognized cause of high blood pressure.' },
  { from: 'hypertension', to: 'heart', strength: 'common', how: 'Years of high blood pressure strain the heart and arteries.' },
  { from: 'hypertension', to: 'kidney', strength: 'common', how: 'High blood pressure damages the small blood vessels in the kidneys over time.' },
  { from: 'hypertension', to: 'ed', strength: 'common', how: 'High blood pressure narrows blood vessels, and some blood pressure medicines can cause erectile dysfunction.' },

  // Diabetes. DC 7913: complications rated 10%+ are rated separately; smaller ones are part of the diabetes rating.
  { from: 'diabetes', to: 'neuropathy', strength: 'common', how: 'High blood sugar damages nerves, usually starting in the feet and hands. Each affected limb can be rated separately.' },
  { from: 'diabetes', to: 'kidney', strength: 'common', how: 'Diabetes is a leading cause of kidney disease.' },
  { from: 'diabetes', to: 'eye', strength: 'common', how: 'High blood sugar damages the blood vessels in the retina.' },
  { from: 'diabetes', to: 'ed', strength: 'common', how: 'Diabetes damages the nerves and blood vessels involved in erections.' },
  { from: 'diabetes', to: 'heart', strength: 'common', how: 'Diabetes raises the risk of heart and blood vessel disease.' },
  { from: 'diabetes', to: 'hypertension', strength: 'common', how: 'Diabetes, especially once it affects the kidneys, often leads to high blood pressure.' },

  // Breathing and digestion
  { from: 'rhinitis', to: 'sinusitis', strength: 'common', how: 'Ongoing swelling inside the nose can block the sinuses from draining, leading to sinus infections.' },
  { from: 'gerd', to: 'asthma', strength: 'harder', how: 'Stomach acid reaching the airways can make asthma worse. This is usually claimed as aggravation, so only the worsening counts.' },
];

// Notes shown with a condition when it's selected.
export const NODE_NOTES: Record<string, string> = {
  depression: 'All mental health conditions share one rating. A secondary mental health claim adds a rating only if you don’t have one yet, or raises it if your symptoms are worse.',
  diabetes: 'Under the diabetes rating, complications that would be rated 10% or more are rated separately. Smaller ones count as part of the diabetes rating.',
  ptsd: 'Depression or anxiety on top of PTSD is rated together with it, not separately.',
};

export const findNode = (id: string) => NODES.find((n) => n.id === id);
export const causesOf = (id: string) => LINKS.filter((l) => l.to === id);
export const effectsOf = (id: string) => LINKS.filter((l) => l.from === id);
// Every condition that appears in at least one link, A–Z.
export const MAP_NODES = NODES.filter((n) => LINKS.some((l) => l.from === n.id || l.to === n.id)).sort((a, b) => a.name.localeCompare(b.name));
export const DEFAULT_NODE = 'back';
// The map entry for a /conditions page, if it has one (several entries can share a page; the first wins).
export const nodeForPage = (slug: string) => NODES.find((n) => n.page === slug && LINKS.some((l) => l.from === n.id || l.to === n.id));
