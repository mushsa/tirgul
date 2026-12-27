/**
 * npm run approve -- <test id> all | <kind id> …
 * Writes down what the owner approved. Only after the owner said so, about these very kinds.
 */
import { allTests } from '../content/index.ts';
import { approve, notApproved, waitingKinds } from './approvals.ts';

const [testId, ...ids] = process.argv.slice(2), test = allTests.find((t) => t.id === testId);
if (!test || !ids.length) throw new Error(`usage: npm run approve -- <${allTests.map((t) => t.id).join(' | ')}> all | <kind id> …`);
const waiting = waitingKinds(test).map((k) => k.id), chosen = ids[0] === 'all' ? waiting : ids, unknown = chosen.filter((id) => !waiting.includes(id));
if (unknown.length) throw new Error(`not waiting for approval in ${test.id}: ${unknown.join(' ')}`);
approve(test, chosen);
console.log(`${chosen.length} kinds approved. ${notApproved(allTests).join('\n') || 'Nothing is waiting.'}`);
