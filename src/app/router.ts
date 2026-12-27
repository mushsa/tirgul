import { hush, prepare, speak } from '../speech/speech.ts';

/** One screen at a time, chosen by the address after #, so the phone's back button works. */
export interface Screen {
  html: string;
  /** What each data-act does. The button is passed in; its value is in data-v. */
  on?: Record<string, (button: HTMLElement) => void>;
  /** Typed text, by data-input. */
  typed?: Record<string, (value: string) => void>;
}
/** Null: there is nothing to show there, so she goes home. */
export type Route = (...args: string[]) => Screen | null;

const app = () => document.querySelector<HTMLElement>('#app')!;
let routes: Record<string, Route> = {};
let shown: Screen | null = null, address = '';

export const go = (path: string, { replace = false } = {}): void => {
  const to = `#/${path}`;
  if (replace) history.replaceState(null, '', to); else if (location.hash !== to) history.pushState(null, '', to);
  render();
};

/** Which control has the focus, so that drawing the screen again does not lose it. */
function focused(): string | null {
  const b = document.activeElement as HTMLElement | null;
  if (!b || !app().contains(b)) return null;
  const { act, v, go: to } = b.dataset;
  return act ? `[data-act="${act}"]${v === undefined ? '' : `[data-v="${CSS.escape(v)}"]`}` : to === undefined ? null : `[data-go="${CSS.escape(to)}"]`;
}

export function render(): void {
  const [name = '', ...args] = location.hash.replace(/^#\/?/, '').split('/');
  const screen = routes[name]?.(...args);
  if (!screen) {
    if (name) { go('', { replace: true }); return; }
    throw new Error('no home screen');
  }
  const same = address === location.hash, keep = same ? focused() : null;
  shown = screen;
  app().innerHTML = screen.html;
  // Entrance animations play when she arrives, not on every tap.
  app().classList.toggle('still', same);
  if (keep) app().querySelector<HTMLElement>(keep)?.focus({ preventScroll: true });
  if (!same) {
    hush();
    scrollTo(0, 0);
    if (address) { const h = app().querySelector<HTMLElement>('h1, .qtext'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  }
  address = location.hash;
  prepare([...app().querySelectorAll<HTMLElement>('[data-act=say]')].slice(0, 8).map((b) => [b.dataset.text ?? '', b.dataset.v === 'slow']));
}

export function start(table: Record<string, Route>): void {
  routes = table;
  app().addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-act], [data-go]');
    if (!b) return;
    if (b.dataset.act === 'say') { void speak(b.dataset.text ?? '', b.dataset.v === 'slow', b); return; }
    if (b.dataset.go !== undefined) go(b.dataset.go); else shown?.on?.[b.dataset.act!]?.(b);
  });
  app().addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.dataset.input) shown?.typed?.[t.dataset.input]?.(t.value);
  });
  // A keyboard on an iPad or a computer.
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || (e.target as Element).matches('input, textarea')) return;
    const key = e.key === 'Backspace' ? 'del' : /^\d$/.test(e.key) ? e.key : null;
    const b = key && app().querySelector<HTMLElement>(`.keypad [data-v="${key}"], .erase[data-v="${key}"]`);
    if (b) { e.preventDefault(); shown?.on?.key?.(b); }
  });
  addEventListener('popstate', render); // back, forward, or an address typed by hand
  render();
}

export interface Choice { title: string; text?: string; yes: string; no: string }
/** A question before something that cannot be undone. True for `no`, the action that goes ahead. */
export function ask({ title, text, yes, no }: Choice): Promise<boolean> {
  return new Promise((done) => {
    const d = document.createElement('dialog');
    d.className = 'sheet';
    d.innerHTML = `<h2>${title}</h2>${text ? `<p>${text}</p>` : ''}<button class="btn primary" value="stay">${yes}</button><button class="btn quiet" value="go">${no}</button>`;
    d.addEventListener('click', (e) => { const b = (e.target as Element).closest('button'); if (b) d.close(b.value); });
    d.addEventListener('close', () => { d.remove(); done(d.returnValue === 'go'); });
    document.body.append(d);
    d.showModal();
  });
}

export function toast(text: string): void {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('p');
  t.className = 'toast';
  t.setAttribute('role', 'status');
  t.textContent = text;
  document.body.append(t);
  setTimeout(() => t.remove(), 3500);
}
