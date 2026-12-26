/** The map of skills: three stars each, by topic. Every line starts a round of its own. */
import { dayOf } from '../../engine/rewards.ts';
import { dueSkills, type Plan } from '../../engine/round.ts';
import { STARS } from '../../engine/skills.ts';
import { icon } from '../../ui/art.ts';
import { go, type Screen } from '../router.ts';
import { beginRound, save, subject, testOf } from '../state.ts';
import { stamp, stars, titlebar } from './parts.ts';

export function map(): Screen | null {
  const test = testOf();
  if (!test?.skills) return null;
  const states = save().skills[subject], due = dueSkills(test, states, dayOf(Date.now())).length;
  const have = test.skills.reduce((n, s) => n + (states[s.id]?.stars ?? 0), 0);
  const play = (plan: Plan) => { beginRound(plan); go('practice'); };
  return {
    html: `<main class="screen map">${titlebar('המפה שלי')}
      <p class="lead">${have ? `${have === 1 ? 'כוכב אחד' : `${have} כוכבים`} מתוך ${test.skills.length * STARS}.` : 'כאן יופיעו הכוכבים שלך.'} כוכב מקבלים על תשובה נכונה בלי רמז, אחד ביום בכל שורה.</p>
      ${due ? `<button class="btn primary" data-act="weak">${icon.flash} לחזק ${due === 1 ? 'מיומנות אחת' : `${due} מיומנויות`}</button>` : ''}
      ${Object.entries(test.topics).map(([topic, name]) => {
        const list = test.skills!.filter((s) => s.topic === topic);
        return list.length ? `<section class="card skills"><header><h2>${name}</h2><button class="btn quiet" data-act="topic" data-v="${topic}" aria-label="לתרגל ${name}">לתרגל ${icon.next}</button></header>
          ${list.map((s) => `<button class="skill" data-act="skill" data-v="${s.id}"><span>${s.title}${states[s.id]?.shaky ? '<small>כדאי לרענן</small>' : ''}</span>${stars(states[s.id]?.stars ?? 0)}</button>`).join('')}</section>` : '';
      }).join('')}${stamp()}</main>`,
    on: { weak: () => { play({ mode: 'weak' }); }, topic: (b) => { play({ mode: 'topic', id: b.dataset.v! }); }, skill: (b) => { play({ mode: 'skill', id: b.dataset.v! }); } },
  };
}
