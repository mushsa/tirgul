import './ui/tokens.css';
import './ui/base.css';
import './ui/app.css';
import { start } from './app/router.ts';
import { end, mistakes } from './app/screens/end.ts';
import { exam, handin } from './app/screens/exam.ts';
import { home } from './app/screens/home.ts';
import { map } from './app/screens/map.ts';
import { meScreen } from './app/screens/me.ts';
import { listenForFiles, move, past } from './app/screens/past.ts';
import { practice } from './app/screens/practice.ts';
import { getMe, open } from './app/state.ts';
import type { Route } from './app/router.ts';

/** These need a chosen grade first. */
const known = (r: Route): Route => (...args) => (getMe() ? r(...args) : null);

open();
listenForFiles();
start({ '': home, me: meScreen, exam: known(exam), handin: known(handin), end: known(end), mistakes: known(mistakes), practice: known(practice), map: known(map), past: known(past), move: known(move) });

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL });
}
