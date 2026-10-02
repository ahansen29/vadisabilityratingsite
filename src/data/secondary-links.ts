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
  aka?: string; // other words people search for
};

// Ids match the /conditions slugs where a page exists.
export const NODES: SecondaryNode[] = [
  { id: 'flat-feet', name: 'Flat feet', page: 'flat-feet', aka: 'foot feet pes planus arches' },
  { id: 'plantar-fasciitis', name: 'Plantar fasciitis', page: 'plantar-fasciitis', aka: 'foot feet heel arch' },
  { id: 'ankle', name: 'Ankle', page: 'ankle-limited-motion', aka: 'foot sprain' },
  { id: 'knee', name: 'Knee', page: 'knee-limited-flexion', aka: 'knees leg' },
  { id: 'hip', name: 'Hip', page: 'hip-limited-flexion', aka: 'pelvis' },
  { id: 'back', name: 'Back or neck', page: 'back-and-neck-strain', aka: 'spine lumbar cervical neck lower back pain degenerative disc ddd' },
  { id: 'shoulder', name: 'Shoulder', page: 'shoulder-limited-motion', aka: 'arm rotator cuff' },
  { id: 'radiculopathy', name: 'Radiculopathy (nerve pain in a leg or arm)', page: 'sciatic-nerve-radiculopathy', aka: 'sciatica nerve leg arm numbness' },
  { id: 'ptsd', name: 'PTSD', page: 'ptsd', aka: 'mental health stress trauma' },
  { id: 'depression', name: 'Depression or anxiety', page: 'ptsd', aka: 'mental health anxiety mdd' },
  { id: 'tbi', name: 'TBI', page: 'tbi', aka: 'brain injury concussion head' },
  { id: 'migraines', name: 'Migraines or headaches', page: 'migraines', aka: 'headache head' },
  { id: 'tinnitus', name: 'Tinnitus', page: 'tinnitus', aka: 'ringing ears hearing' },
  { id: 'sleep-apnea', name: 'Sleep apnea', page: 'sleep-apnea', aka: 'osa cpap snoring' },
  { id: 'hypertension', name: 'High blood pressure', page: 'hypertension', aka: 'hypertension blood pressure htn' },
  { id: 'heart', name: 'Heart disease', aka: 'cardiovascular ischemic ihd coronary' },
  { id: 'kidney', name: 'Kidney disease', aka: 'renal nephropathy ckd' },
  { id: 'diabetes', name: 'Type 2 diabetes', page: 'diabetes-type-2', aka: 'diabetes sugar dm2' },
  { id: 'neuropathy', name: 'Peripheral neuropathy', aka: 'nerve numbness feet hands' },
  { id: 'eye', name: 'Diabetic eye disease', aka: 'retinopathy vision eyes' },
  { id: 'ed', name: 'Erectile dysfunction', aka: 'ed sexual smc-k' },
  { id: 'gerd', name: 'GERD or stomach irritation', page: 'gerd', aka: 'acid reflux heartburn stomach gastritis ulcer' },
  { id: 'ibs', name: 'IBS', page: 'ibs', aka: 'bowel gut stomach digestive' },
  { id: 'asthma', name: 'Asthma', page: 'asthma', aka: 'breathing lungs' },
  { id: 'rhinitis', name: 'Rhinitis', page: 'rhinitis', aka: 'nose allergies' },
  { id: 'sinusitis', name: 'Sinusitis', page: 'sinusitis', aka: 'sinus' },
  { id: 'amputation', name: 'Leg amputation', aka: 'leg amputee limb' },
  { id: 'seizures', name: 'Seizures', aka: 'epilepsy' },
  { id: 'parkinsonism', name: 'Parkinsonism', aka: 'parkinson\'s' },
  { id: 'dementia', name: 'Dementia', aka: 'alzheimer memory' },
  { id: 'hormone', name: 'Hormone deficiency (pituitary)', aka: 'pituitary hypothalamic' },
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
// Shown first on phones, before the full list is opened.
export const POPULAR = ['back', 'knee', 'flat-feet', 'ptsd', 'tinnitus', 'sleep-apnea', 'migraines', 'diabetes'];
// Conditions whose name or other names contain every word of the query.
export function searchNodes(query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return MAP_NODES.filter((n) => {
    const hay = `${n.name} ${n.aka ?? ''}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}
// The map entry for a /conditions page, if it has one (several entries can share a page; the first wins).
export const nodeForPage = (slug: string) => NODES.find((n) => n.page === slug && LINKS.some((l) => l.from === n.id || l.to === n.id));
