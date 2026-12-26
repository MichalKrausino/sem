// Where a file of the game lies. On the site every file carries a print of its content in its name, so an update fetches only what has changed.
const box = document.getElementById('soubory'), M: Record<string, string> = box ? (JSON.parse(box.textContent || '{}') as Record<string, string>) : {};
export const file = (n: string): string => (document.documentElement.dataset.base ?? './') + (M[n] ?? n);
