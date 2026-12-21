// The shopping bag: saved in this browser only, shared by every page of the store and kept in step across tabs.
export interface Line { id: string; size: string; qty: number }
interface Catalog { free: number; shop: string; products: Record<string, { name: string; sizes: { label: string; price: number }[]; tint: string }> }

const KEY = 'ferna-bag-v1';
const $ = <T extends Element = HTMLElement>(q: string, root: ParentNode = document) => root.querySelector<T>(q);
const $$ = <T extends Element = HTMLElement>(q: string, root: ParentNode = document) => [...root.querySelectorAll<T>(q)];
export const money = (n: number) => `$${n.toLocaleString('en-US')} MXN`;

let catalog: Catalog;
let lines: Line[] = [];

export function getCatalog(): Catalog {
  return (catalog ??= JSON.parse($('#catalog')!.textContent!));
}
const read = (): Line[] => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    // Drop anything that no longer matches a product or size, so an old bag can't break the page.
    return Array.isArray(raw) ? raw.filter((l) => getCatalog().products[l.id]?.sizes.some((s) => s.label === l.size) && l.qty > 0).map((l) => ({ id: l.id, size: l.size, qty: Math.min(9, Math.floor(l.qty)) })) : [];
  } catch { return []; }
};
const write = () => { try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* private mode: the bag lasts for this page only */ } };

export const priceOf = (l: Line) => getCatalog().products[l.id].sizes.find((s) => s.label === l.size)!.price;
export const getLines = () => lines;
export const subtotal = () => lines.reduce((sum, l) => sum + priceOf(l) * l.qty, 0);
export const itemCount = () => lines.reduce((n, l) => n + l.qty, 0);

function change() { write(); render(); document.dispatchEvent(new CustomEvent('bag:change')); }
export function add(id: string, size: string, qty = 1) {
  const line = lines.find((l) => l.id === id && l.size === size);
  if (line) line.qty = Math.min(9, line.qty + qty); else lines.push({ id, size, qty: Math.min(9, qty) });
  change();
  const count = $('[data-bag-count]'); count?.classList.remove('bump'); void count?.offsetWidth; count?.classList.add('bump');
}
export function setQty(i: number, qty: number) { if (qty <= 0) lines.splice(i, 1); else lines[i].qty = Math.min(9, qty); change(); }
export function clear() { lines = []; change(); }

export function packFor(id: string) {
  const t = $<HTMLTemplateElement>(`template[data-pack="${id}"]`);
  return t ? (t.content.cloneNode(true) as DocumentFragment) : document.createDocumentFragment();
}

function render() {
  const n = itemCount(), sub = subtotal(), { free } = getCatalog();
  $$('[data-bag-count]').forEach((c) => { c.textContent = String(n); c.setAttribute('aria-label', `${n} ${n === 1 ? 'item' : 'items'}`); });
  $$('[data-open-bag]').forEach((b) => b.setAttribute('aria-label', `Bag, ${n} ${n === 1 ? 'item' : 'items'}`));
  const list = $('[data-bag-lines]');
  if (!list) return;
  $('[data-bag-empty]')!.hidden = n > 0; $('[data-bag-foot]')!.hidden = n === 0; $('[data-ship]')!.hidden = n === 0;
  $('[data-bag-subtotal]')!.textContent = money(sub);
  $('[data-ship-text]')!.textContent = sub >= free ? 'Your order ships free.' : `Add ${money(free - sub)} more for free shipping.`;
  $<HTMLElement>('[data-ship-bar]')!.style.width = `${Math.min(100, (sub / free) * 100)}%`;
  list.replaceChildren(...lines.map((l, i) => {
    const p = getCatalog().products[l.id], li = document.createElement('li');
    li.className = 'line';
    li.innerHTML = `<a class="thumb" tabindex="-1" aria-hidden="true"></a><div><h3><a></a></h3><p class="meta"></p><div class="row"><div class="stepper" role="group"><button type="button" data-d="-1">−</button><output></output><button type="button" data-d="1">+</button></div><span class="line-price"></span></div><button type="button" class="remove">Remove</button></div>`;
    const href = `${getCatalog().shop}${l.id}/`;
    const thumb = $<HTMLAnchorElement>('.thumb', li)!; thumb.href = href; thumb.style.background = p.tint; thumb.append(packFor(l.id));
    const name = $<HTMLAnchorElement>('h3 a', li)!; name.href = href; name.textContent = p.name;
    $('.meta', li)!.textContent = l.size;
    $('.stepper', li)!.setAttribute('aria-label', `Quantity of ${p.name}`);
    $('output', li)!.textContent = String(l.qty);
    const [less, more] = $$<HTMLButtonElement>('[data-d]', li);
    less.setAttribute('aria-label', l.qty === 1 ? `Remove ${p.name}` : `One fewer ${p.name}`); more.setAttribute('aria-label', `One more ${p.name}`); more.disabled = l.qty >= 9;
    less.onclick = () => { setQty(i, l.qty - 1); focusLine(i, '[data-d="-1"]'); };
    more.onclick = () => { setQty(i, l.qty + 1); focusLine(i, '[data-d="1"]'); };
    $('.line-price', li)!.textContent = money(priceOf(l) * l.qty);
    const remove = $<HTMLButtonElement>('.remove', li)!; remove.setAttribute('aria-label', `Remove ${p.name} from bag`);
    remove.onclick = () => { setQty(i, 0); focusLine(i, '.remove'); };
    return li;
  }));
}
// After the list redraws, keep keyboard focus where it was, or on the close button if the line went away.
function focusLine(i: number, q: string) {
  const items = $$('[data-bag-lines] .line');
  ($<HTMLElement>(q, items[Math.min(i, items.length - 1)] ?? document) ?? $<HTMLElement>('[data-close-bag]'))?.focus();
}

let toastTimer = 0;
export function toast(text: string) {
  const el = $('[data-toast]')!;
  el.innerHTML = '<span></span><button type="button">View bag</button>';
  el.querySelector('span')!.textContent = text;
  el.querySelector('button')!.onclick = () => { el.classList.remove('show'); openBag(); };
  requestAnimationFrame(() => el.classList.add('show'));
  clearTimeout(toastTimer); toastTimer = window.setTimeout(() => el.classList.remove('show'), 4000);
}

export function openBag() { const d = $<HTMLDialogElement>('[data-bag]'); if (d && !d.open) d.showModal(); }

export function startBag() {
  lines = read(); render();
  addEventListener('storage', (e) => { if (e.key === KEY) { lines = read(); render(); document.dispatchEvent(new CustomEvent('bag:change')); } });
  const dialog = $<HTMLDialogElement>('[data-bag]');
  $$('[data-open-bag]').forEach((b) => b.addEventListener('click', openBag));
  $$('[data-close-bag]').forEach((b) => b.addEventListener('click', () => dialog?.close()));
  // A click on the dimmed backdrop closes the drawer.
  dialog?.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  // Quick add buttons on product cards.
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-quick-add]');
    if (!b) return;
    const id = b.dataset.quickAdd!, p = getCatalog().products[id];
    add(id, p.sizes[0].label); toast(`${p.name} added`);
  });
}
