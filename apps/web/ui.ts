import project from "../../project.json" with { type: "json" };
import protocol from "../../results/protocol.json" with { type: "json" };

export { project, protocol };
export const repo = `https://github.com/${project.user}/${project.slug}`;
export const site = `https://${project.user}.github.io/${project.slug}/`;
export function el<T extends HTMLElement = HTMLElement>(id: string) {
  const found = document.getElementById(id);
  if (!found) throw Error(`Missing element ${id}`);
  return found as T;
}
export const set = (id: string, value: string | number) => {
  const node = el(id);
  if (node.textContent !== String(value)) node.textContent = String(value);
};
export function icon(name: string, side = 20) {
  const paths: Record<string, string> = {
    shield:
      '<path d="M12 2 3.8 5v6c0 5.2 3.6 8.9 8.2 11 4.6-2.1 8.2-5.8 8.2-11V5Z"/><path d="m8.4 11.7 2.6 2.6 4.8-5"/>',
    external: '<path d="M6 18 18 6M7 6h11v11"/>',
    cursor: '<path d="m4 3 16 9-7 1.2-3.5 6.9Z"/>',
    pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
    play: '<path fill="currentColor" d="m6 4 13 8-13 8Z"/>',
    reset: '<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>',
    miss: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m-6 0 6-6"/>',
    time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12 4 4 10-10" stroke-width="2.8"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/>',
    plus: '<path d="M5 12h14M12 5v14" stroke-width="5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 17v-6M12 7v.25"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 10-13h-8Z"/>',
    download: '<path d="M5 19h14M12 3v12M6 9l6 6 6-6"/>',
    screen: '<rect x="2" y="3" width="20" height="14" rx="3"/><path d="M12 17v4M7 21h10"/>',
    tune: '<path d="M4 7h7M15 7h5M4 17h3M11 17h9"/><circle cx="13" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  };
  return `<svg width="${side}" height="${side}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}
export function brand() {
  return `<svg width="39" height="39" viewBox="0 0 44 44" fill="none" aria-hidden="true"><rect width="44" height="44" rx="14" fill="#125BC4"/><path d="M6 25h4l2-7 3 14 3-23 3 16 2.5-5 1.5 3" stroke="white" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round"/><path d="m26 17 12 9-5.6 1-3 5.7Z" fill="#fff"/></svg>`;
}
export function segmented(id: string, name: string, labels: string[], value: string) {
  return `<div class="seg" id="${id}" role="group" aria-label="${name}">${labels.map((v) => `<button type="button" data-value="${v}" aria-pressed="${v === value}">${v}</button>`).join("")}</div>`;
}
export function choose(id: string, value: string) {
  for (const button of el(id).querySelectorAll("button"))
    button.setAttribute("aria-pressed", String(button.dataset.value === value));
}
export function onChoice(id: string, callback: (v: string) => void) {
  for (const button of el(id).querySelectorAll("button"))
    button.onclick = () => callback(button.dataset.value!);
}
export function legend() {
  return '<div class="legend"><span class="raw-line">Raw</span><span class="blue-line">Stabilized</span></div>';
}
export function tag(text: string) {
  return `<span class="kicker">${text}</span>`;
}
export const percent = (n: number, d = 1) => `${(n * 100).toFixed(d)}%`;
