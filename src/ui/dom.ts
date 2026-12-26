// Small helpers for the interface: elements, signs, buttons that never fire twice.
import { ICONS } from './icons.js';
type Kid = Node | string | number | null | undefined | false;
/** A single letter must not stay alone at the end of a line. */
export const tie = (s: string): string => s.replace(/(^|[\s(„])([kvszouaiKVSZOUAI]) (?=\S)/g, '$1$2\u00a0').replace(/(\d) (?=(?:%|s|min|ze?|z)(?:\b|$))/g, '$1\u00a0');
export function h<K extends keyof HTMLElementTagNameMap>(t: K, c = '', ...k: Kid[]): HTMLElementTagNameMap[K] { const e = document.createElement(t); if (t === 'img') (e as HTMLImageElement).alt = ''; if (c) e.className = c; for (const q of k) if (q !== null && q !== undefined && q !== false) e.append(typeof q === 'object' ? q : document.createTextNode(typeof q === 'string' ? tie(q) : String(q))); return e; }
export function ico(n: string, c = ''): SVGSVGElement { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 512 512'); s.setAttribute('class', 'ic ' + c); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICONS[n] ?? ''); s.append(p); return s; }
export const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
export function tap(e: HTMLElement, f: (e: Event) => void): void { let last = 0; e.addEventListener('click', ev => { ev.stopPropagation(); const t = performance.now(); if (t - last < 160) return; last = t; tapped?.(e); f(ev); }); }
let tapped: ((e: HTMLElement) => void) | null = null; export const onTap = (f: (e: HTMLElement) => void): void => { tapped = f; };
export function btn(c: string, f: () => void, ...k: Kid[]): HTMLButtonElement { const b = h('button', c, ...k); b.type = 'button'; tap(b, f); return b; }
export const num = (n: number): string => Math.round(n).toLocaleString('cs-CZ');
/** Czech plural: 1 kus, 2 kusy, 5 kusů */ export const cnt = (n: number, a: string, b: string, c: string): string => `${num(n)}\u00a0${n === 1 ? a : n > 1 && n < 5 ? b : c}`;
export const span = (s: number): string => (s < 3600 ? `${Math.max(1, Math.round(s / 60))}\u00a0min` : `${Math.floor(s / 3600)}\u00a0h ${Math.round((s % 3600) / 60)}\u00a0min`);
export const clock = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
