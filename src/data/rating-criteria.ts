// What each rating level requires, for the condition pages (/conditions/...).
// Plain-English paraphrase of 38 CFR Part 4, checked against the eCFR text current through Sept 30, 2026.
// Keep wording faithful to the regulation: describe what the schedule says, never predict a rating.
import { COMMON_RATINGS, type CommonRating } from './common-ratings';

type Criteria = {
  slug: string;
  short: string; // the name people search for: "Sleep Apnea VA Rating"
  phrase: string; // in a sentence: "VA rating for sleep apnea"
  criteria: [label: string, text: string][]; // label is "10%" etc.; low to high
  more?: string[]; // extra notes from the schedule
};

const CRITERIA: Record<string, Criteria> = {
  '6260': {
    slug: 'tinnitus', short: 'Tinnitus', phrase: 'tinnitus',
    criteria: [['10%', 'Recurrent tinnitus: ringing, buzzing or hissing that keeps coming back, in one ear, both ears, or in the head. This is the only rating the schedule allows.']],
    more: [
      'You get a single 10% rating whether the tinnitus is in one ear or both.',
      'Tinnitus can be rated on top of hearing loss, unless it’s already part of the rating for another ear condition.',
    ],
  },
  '6100': {
    slug: 'hearing-loss', short: 'Hearing Loss', phrase: 'hearing loss',
    criteria: [['0% to 100%', 'Set by a state-licensed audiologist’s test, done without hearing aids: a puretone threshold average and a Maryland CNC word-recognition score for each ear. The VA puts those results through Tables VI and VII in 38 CFR § 4.85 to get the percentage.']],
    more: [
      'Hearing loss ratings are mechanical: the test numbers decide the rating, not the examiner’s opinion.',
      'Many veterans are rated 0%. A 0% rating still means the hearing loss is service-connected, so it can be raised later if it gets worse.',
      'Certain very poor test patterns (exceptional patterns of hearing loss) can be rated under a different table, § 4.86.',
    ],
  },
  '5260': {
    slug: 'knee-limited-flexion', short: 'Knee', phrase: 'limited knee bending',
    criteria: [
      ['0%', 'The knee bends (flexes) no further than 60 degrees.'],
      ['10%', 'The knee bends no further than 45 degrees.'],
      ['20%', 'The knee bends no further than 30 degrees.'],
      ['30%', 'The knee bends no further than 15 degrees.'],
    ],
    more: [
      'Limited straightening (extension, DC 5261) is rated separately from 0% to 50%, and instability (DC 5257) from 10% to 30%. One knee can carry more than one rating.',
      'Normal knee flexion for VA purposes is 0 to 140 degrees.',
      'Pain, weakness and flare-ups that limit motion further should be noted by the examiner.',
    ],
  },
  '9411': {
    slug: 'ptsd', short: 'PTSD', phrase: 'PTSD',
    criteria: [
      ['0%', 'Formally diagnosed, but symptoms don’t interfere with work or social life and don’t require continuous medication.'],
      ['10%', 'Mild or temporary symptoms that affect work only during periods of significant stress, or symptoms controlled by continuous medication.'],
      ['30%', 'Occasional decrease in work efficiency and some periods of being unable to do work tasks, though generally functioning well, from symptoms such as depressed mood, anxiety, suspiciousness, panic attacks weekly or less, chronic sleep problems, or mild memory loss.'],
      ['50%', 'Reduced reliability and productivity, from symptoms such as panic attacks more than once a week, flattened affect, trouble understanding complex commands, impaired memory, judgment or abstract thinking, disturbed motivation and mood, or difficulty keeping work and social relationships.'],
      ['70%', 'Deficiencies in most areas, such as work, school, family relations, judgment, thinking or mood, from symptoms such as suicidal ideation, near-continuous panic or depression, impaired impulse control, neglect of hygiene, difficulty adapting to stressful situations, or inability to keep effective relationships.'],
      ['100%', 'Total occupational and social impairment, from symptoms such as gross impairment in thinking or communication, persistent delusions or hallucinations, persistent danger of hurting self or others, being unable at times to do basic daily activities, disorientation to time or place, or memory loss for names of close relatives or your own name.'],
    ],
    more: [
      'Depression, anxiety and other mental health conditions use this same General Rating Formula for Mental Disorders (38 CFR § 4.130).',
      'You receive one mental health rating that covers all mental health diagnoses together.',
      'The listed symptoms are examples. The VA looks at how much your symptoms, whatever they are, affect your work and relationships.',
    ],
  },
  '5237': {
    slug: 'back-and-neck-strain', short: 'Back & Neck', phrase: 'back and neck strain',
    criteria: [
      ['10%', 'Back: forward bending (flexion) more than 60 but not more than 85 degrees, or combined range of motion more than 120 but not more than 235 degrees, or muscle spasm, guarding or localized tenderness that doesn’t change your walk or spine shape, or a vertebral fracture with 50%+ loss of height.'],
      ['20%', 'Back: forward bending more than 30 but not more than 60 degrees, or combined range of motion of 120 degrees or less, or muscle spasm or guarding severe enough to cause an abnormal walk or spine shape (such as scoliosis, reversed lordosis or abnormal kyphosis).'],
      ['40%', 'Back: forward bending of 30 degrees or less, or favorable ankylosis (fusion) of the entire thoracolumbar spine.'],
      ['50%', 'Unfavorable ankylosis of the entire thoracolumbar spine.'],
      ['100%', 'Unfavorable ankylosis of the entire spine.'],
    ],
    more: [
      'Neck (cervical spine): 10% for forward bending more than 30 but not more than 40 degrees (or combined motion more than 170 but not more than 335); 20% for more than 15 but not more than 30 degrees (or combined motion of 170 or less, or spasm causing abnormal walk or spine shape); 30% for 15 degrees or less or favorable ankylosis; 40% for unfavorable ankylosis of the entire cervical spine.',
      'Nerve problems linked to the spine, such as sciatica down a leg, are rated separately.',
      'Normal forward bending for VA purposes is 0 to 90 degrees for the back and 0 to 45 degrees for the neck.',
      'Intervertebral disc syndrome (DC 5243) can instead be rated on incapacitating episodes, whichever is higher.',
    ],
  },
  '8520': {
    slug: 'sciatic-nerve-radiculopathy', short: 'Sciatica', phrase: 'sciatica (radiculopathy)',
    criteria: [
      ['10%', 'Mild incomplete paralysis of the sciatic nerve.'],
      ['20%', 'Moderate incomplete paralysis.'],
      ['40%', 'Moderately severe incomplete paralysis.'],
      ['60%', 'Severe incomplete paralysis, with marked muscle atrophy.'],
      ['80%', 'Complete paralysis: the foot dangles and drops, no active movement is possible below the knee, and bending the knee is weakened or (rarely) lost.'],
    ],
    more: [
      'Each leg is rated on its own. Both legs together can qualify for the bilateral factor.',
      'Sciatic neuritis (DC 8620) and neuralgia (DC 8720) use the same scale, with neuralgia usually capped at moderate.',
      'When the condition is mostly sensory, the rating is usually mild or at most moderate.',
    ],
  },
  '5271': {
    slug: 'ankle-limited-motion', short: 'Ankle', phrase: 'limited ankle motion',
    criteria: [
      ['10%', 'Moderate limitation: less than 15 degrees of upward bending (dorsiflexion) or less than 30 degrees of downward bending (plantar flexion).'],
      ['20%', 'Marked limitation: less than 5 degrees of dorsiflexion or less than 10 degrees of plantar flexion.'],
    ],
    more: ['Each ankle is rated on its own. Both ankles together can qualify for the bilateral factor.'],
  },
  '7804': {
    slug: 'painful-or-unstable-scars', short: 'Scar', phrase: 'painful or unstable scars',
    criteria: [
      ['10%', 'One or two scars that are unstable or painful.'],
      ['20%', 'Three or four scars that are unstable or painful.'],
      ['30%', 'Five or more scars that are unstable or painful.'],
    ],
    more: [
      'An unstable scar is one where the skin over it breaks down often.',
      'If one or more scars are both unstable and painful, the VA adds 10% to the rating.',
      'Large scars and scars on the head, face or neck can be rated under other codes (DC 7800 to 7805).',
    ],
  },
  '8100': {
    slug: 'migraines', short: 'Migraine', phrase: 'migraines',
    criteria: [
      ['0%', 'Less frequent attacks.'],
      ['10%', 'Characteristic prostrating attacks averaging one every 2 months over the last several months.'],
      ['30%', 'Characteristic prostrating attacks averaging once a month over the last several months.'],
      ['50%', 'Very frequent, completely prostrating and prolonged attacks productive of severe economic inadaptability.'],
    ],
    more: [
      '“Prostrating” generally means the attack forces you to stop what you’re doing and lie down.',
      'A headache diary showing how often attacks happen and how long they last can help the examiner.',
    ],
  },
  '5201': {
    slug: 'shoulder-limited-motion', short: 'Shoulder', phrase: 'limited shoulder motion',
    criteria: [
      ['20%', 'Raising the arm (forward or out to the side) is limited to shoulder level, 90 degrees. Same for either arm.'],
      ['30%', 'Dominant arm limited to midway between the side and shoulder level, 45 degrees. (The non-dominant arm is 20% at this level.)'],
      ['40%', 'Dominant arm limited to 25 degrees from the side. (The non-dominant arm is 30% at this level.)'],
    ],
    more: ['Your dominant (major) arm is the one you write with. The other is the minor arm and rates lower.'],
  },
  '6847': {
    slug: 'sleep-apnea', short: 'Sleep Apnea', phrase: 'sleep apnea',
    criteria: [
      ['0%', 'No symptoms, but a sleep study documents sleep-disordered breathing.'],
      ['30%', 'Persistent daytime sleepiness (hypersomnolence).'],
      ['50%', 'Requires a breathing assistance device such as a CPAP machine.'],
      ['100%', 'Chronic respiratory failure with carbon dioxide retention or cor pulmonale, or requires a tracheostomy.'],
    ],
    more: [
      'Covers obstructive, central and mixed sleep apnea.',
      'A sleep study diagnosis is needed. Service connection is often claimed as secondary to another condition, which needs a medical opinion linking the two.',
    ],
  },
  '7101': {
    slug: 'hypertension', short: 'Hypertension', phrase: 'hypertension',
    criteria: [
      ['10%', 'Diastolic pressure predominantly 100 or more, or systolic predominantly 160 or more. Also the minimum rating if you have a history of diastolic 100 or more and need continuous medication to control it.'],
      ['20%', 'Diastolic pressure predominantly 110 or more, or systolic predominantly 200 or more.'],
      ['40%', 'Diastolic pressure predominantly 120 or more.'],
      ['60%', 'Diastolic pressure predominantly 130 or more.'],
    ],
    more: [
      'High blood pressure must be confirmed by readings taken two or more times on at least three different days.',
      'Hypertension is a presumptive condition for veterans exposed to Agent Orange under the PACT Act.',
    ],
  },
  '5269': {
    slug: 'plantar-fasciitis', short: 'Plantar Fasciitis', phrase: 'plantar fasciitis',
    criteria: [
      ['10%', 'Plantar fasciitis in one or both feet that doesn’t meet a higher level.'],
      ['20%', 'One foot, with no relief from both non-surgical and surgical treatment.'],
      ['30%', 'Both feet, with no relief from both non-surgical and surgical treatment.'],
      ['40%', 'Actual loss of use of the foot.'],
    ],
    more: ['If surgery was recommended but you aren’t a surgical candidate, the VA uses the 20% or 30% level, whichever applies.'],
  },
  '5276': {
    slug: 'flat-feet', short: 'Flat Feet', phrase: 'flat feet',
    criteria: [
      ['0%', 'Mild: symptoms relieved by built-up shoes or arch supports.'],
      ['10%', 'Moderate, one or both feet: weight-bearing line over or inside the big toe, inward bowing of the Achilles tendon, pain on use and manipulation.'],
      ['20%', 'Severe, one foot: marked deformity, pain on use made worse by activity, swelling on use, and characteristic calluses.'],
      ['30%', 'Severe in both feet, or pronounced in one foot.'],
      ['50%', 'Pronounced, both feet: marked pronation, extreme tenderness of the soles, marked inward displacement and severe spasm of the Achilles tendon, not improved by orthopedic shoes or appliances.'],
    ],
  },
  '5257': {
    slug: 'knee-instability', short: 'Knee Instability', phrase: 'knee instability',
    criteria: [
      ['10%', 'Persistent instability from a sprain or ligament tear (repaired or not), without a prescription for a brace, cane, crutches or walker.'],
      ['20%', 'Persistent instability from a sprain, partial tear or repaired complete tear with a prescribed brace and/or assistive device; or an unrepaired or failed-repair complete tear with either a prescribed assistive device or brace.'],
      ['30%', 'An unrepaired or failed-repair complete ligament tear causing persistent instability, with a prescribed assistive device and a brace.'],
    ],
    more: [
      'Kneecap (patellar) instability has its own 10%, 20% and 30% levels, based on surgery history and prescribed devices.',
      'Instability can be rated on top of limited motion in the same knee.',
    ],
  },
  '5252': {
    slug: 'hip-limited-flexion', short: 'Hip', phrase: 'limited hip motion',
    criteria: [
      ['10%', 'The thigh bends forward (flexes) no further than 45 degrees.'],
      ['20%', 'Flexion limited to 30 degrees.'],
      ['30%', 'Flexion limited to 20 degrees.'],
      ['40%', 'Flexion limited to 10 degrees.'],
    ],
    more: ['Limited extension (DC 5251) and other hip impairments (DC 5253) can be rated separately.'],
  },
  '6510–6514': {
    slug: 'sinusitis', short: 'Sinusitis', phrase: 'sinusitis',
    criteria: [
      ['0%', 'Detected by X-ray only.'],
      ['10%', 'One or two incapacitating episodes a year needing 4 to 6 weeks of antibiotics, or 3 to 6 non-incapacitating episodes a year with headaches, pain, and purulent discharge or crusting.'],
      ['30%', 'Three or more incapacitating episodes a year needing 4 to 6 weeks of antibiotics, or more than 6 non-incapacitating episodes a year.'],
      ['50%', 'After radical surgery with chronic bone infection (osteomyelitis), or near-constant sinusitis with headaches, pain, tenderness and purulent discharge or crusting after repeated surgeries.'],
    ],
    more: [
      'An incapacitating episode is one that requires bed rest and treatment by a doctor.',
      'Chronic sinusitis is a PACT Act presumptive condition for many Gulf War and post-9/11 veterans.',
    ],
  },
  '6522': {
    slug: 'rhinitis', short: 'Rhinitis', phrase: 'rhinitis',
    criteria: [
      ['10%', 'Allergic or vasomotor rhinitis without polyps, but with more than 50% blockage of the nasal passage on both sides or complete blockage on one side.'],
      ['30%', 'With nasal polyps.'],
    ],
    more: ['Chronic rhinitis is a PACT Act presumptive condition for many Gulf War and post-9/11 veterans.'],
  },
  '6602': {
    slug: 'asthma', short: 'Asthma', phrase: 'asthma',
    criteria: [
      ['10%', 'FEV-1 of 71 to 80% predicted (or FEV-1/FVC of 71 to 80%), or occasional inhaled or oral bronchodilator therapy.'],
      ['30%', 'FEV-1 of 56 to 70% predicted (or FEV-1/FVC of 56 to 70%), or daily inhaled or oral bronchodilator therapy, or inhaled anti-inflammatory medication.'],
      ['60%', 'FEV-1 of 40 to 55% predicted (or FEV-1/FVC of 40 to 55%), or at least monthly doctor visits for flare-ups, or at least three courses a year of oral or injected corticosteroids.'],
      ['100%', 'FEV-1 below 40% predicted (or FEV-1/FVC below 40%), or more than one attack a week with episodes of respiratory failure, or daily high-dose oral or injected corticosteroids or immunosuppressants.'],
    ],
    more: [
      'If asthma isn’t active at the exam, a verified history of asthma attacks must be on record.',
      'Asthma diagnosed after service is a PACT Act presumptive condition for many Gulf War and post-9/11 veterans.',
    ],
  },
  '7913': {
    slug: 'diabetes-type-2', short: 'Diabetes', phrase: 'type 2 diabetes',
    criteria: [
      ['10%', 'Manageable by restricted diet only.'],
      ['20%', 'Needs insulin and a restricted diet, or an oral diabetes medication and a restricted diet.'],
      ['40%', 'Needs insulin, a restricted diet, and regulation of activities (avoiding strenuous work and recreation).'],
      ['60%', 'Insulin, restricted diet and regulation of activities, with ketoacidosis or low blood sugar episodes requiring 1 or 2 hospitalizations a year or twice-monthly visits to a diabetes care provider, plus complications that wouldn’t be rated on their own.'],
      ['100%', 'More than one daily insulin injection, restricted diet and regulation of activities, with episodes requiring at least 3 hospitalizations a year or weekly visits to a diabetes care provider, plus progressive loss of weight and strength or complications that would be rated on their own.'],
    ],
    more: [
      'Complications such as nerve damage in the feet, eye problems or kidney disease are rated separately when they’re ratable on their own.',
      'Type 2 diabetes is a presumptive condition for veterans exposed to Agent Orange.',
    ],
  },
  '7206': {
    slug: 'gerd', short: 'GERD', phrase: 'GERD (acid reflux)',
    criteria: [
      ['0%', 'Documented history without daily symptoms or a need for daily medication.'],
      ['10%', 'Documented history of esophageal narrowing (stricture) that needs daily medication to control trouble swallowing, otherwise without symptoms.'],
      ['30%', 'Recurrent stricture causing trouble swallowing that needs dilation (stretching) no more than 2 times a year.'],
      ['50%', 'Recurrent or hard-to-treat stricture that needs dilation 3 or more times a year, dilation with steroids at least once a year, or an esophageal stent.'],
      ['80%', 'Recurrent or hard-to-treat stricture with aspiration, undernutrition or substantial weight loss, treated with surgery or a feeding (PEG) tube.'],
    ],
    more: [
      'These rules took effect in May 2024. Ratings granted before then under the old code are protected unless the condition improves.',
      'Findings must be documented by a barium swallow, CT scan or upper endoscopy (EGD).',
    ],
  },
  '7319': {
    slug: 'ibs', short: 'IBS', phrase: 'IBS',
    criteria: [
      ['10%', 'Belly pain related to bowel movements at least once in the past 3 months, plus two or more of: change in how often you go, change in stool form, straining or urgency, mucus, bloating, or visible distension.'],
      ['20%', 'Belly pain related to bowel movements at least 3 days a month over the past 3 months, plus two or more of the symptoms above.'],
      ['30%', 'Belly pain related to bowel movements at least 1 day a week over the past 3 months, plus two or more of the symptoms above.'],
    ],
    more: ['IBS and other functional digestive disorders can be presumptive for Gulf War veterans with undiagnosed or chronic multisymptom illness.'],
  },
  '8045': {
    slug: 'tbi', short: 'TBI', phrase: 'TBI',
    criteria: [
      ['0%', 'The highest level of impairment for any facet is 0.'],
      ['10%', 'The highest level for any facet is 1.'],
      ['40%', 'The highest level for any facet is 2.'],
      ['70%', 'The highest level for any facet is 3.'],
      ['100%', 'Any facet is rated “total.”'],
    ],
    more: [
      'The VA scores 10 facets: memory, attention and executive function; judgment; social interaction; orientation; motor activity; visual-spatial orientation; subjective symptoms; neurobehavioral effects; communication; and consciousness.',
      'Physical effects (like migraines or hearing problems) and emotional effects (rated under the mental health formula) can be rated separately when they have their own diagnosis.',
    ],
  },
};

export type Condition = CommonRating & Criteria;

export const CONDITIONS: Condition[] = COMMON_RATINGS.map((c) => {
  const extra = CRITERIA[c.dc];
  if (!extra) throw new Error(`No criteria for DC ${c.dc}`);
  return { ...c, ...extra };
});

export const findCondition = (slug: string) => CONDITIONS.find((c) => c.slug === slug);
export const conditionByDc = (dc: string) => CONDITIONS.find((c) => c.dc === dc);

// "50%" → 50; "0% to 100%" → null (no single pay figure).
export const levelOf = (label: string) => (/^\d+%$/.test(label) ? parseInt(label, 10) : null);
