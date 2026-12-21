// Catalog filters. The state lives in the address (?cat=treat&skin=oily&q=serum), so a filtered view can be shared or bookmarked.
const $ = <T extends Element = HTMLElement>(q: string) => document.querySelector<T>(q)!;
const $$ = <T extends Element = HTMLElement>(q: string) => [...document.querySelectorAll<T>(q)];

export function startCatalog() {
  const cards = $$('[data-grid] .card'), grid = $('[data-grid]');
  const catButtons = $$<HTMLButtonElement>('[data-cat]').filter((b) => b.tagName === 'BUTTON');
  const boxes = $$<HTMLInputElement>('.filters input[type=checkbox]');
  const search = $<HTMLInputElement>('[data-search]'), sort = $<HTMLSelectElement>('[data-sort]');
  const results = $('[data-results]'), none = $('[data-none]'), count = $('[data-filter-count]');
  const toggle = $<HTMLButtonElement>('[data-filter-toggle]'), panel = $('[data-panel]');

  const state = { cat: '', skin: new Set<string>(), concern: new Set<string>(), q: '', sort: 'featured' };
  const params = new URLSearchParams(location.search);
  state.cat = params.get('cat') ?? '';
  params.getAll('skin').forEach((v) => state.skin.add(v));
  params.getAll('concern').forEach((v) => state.concern.add(v));
  state.q = params.get('q') ?? '';
  state.sort = params.get('sort') ?? 'featured';

  function apply(push = false) {
    const words = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const card of cards) {
      const d = card.dataset;
      const ok = (!state.cat || d.cat === state.cat)
        && (!state.skin.size || d.skin!.split(' ').some((s) => state.skin.has(s)))
        && (!state.concern.size || d.concern!.split(' ').some((c) => state.concern.has(c)))
        && words.every((w) => d.text!.includes(w));
      card.hidden = !ok; if (ok) shown++;
    }
    const by: Record<string, (a: HTMLElement, b: HTMLElement) => number> = {
      featured: (a, b) => +a.dataset.order! - +b.dataset.order!,
      low: (a, b) => +a.dataset.price! - +b.dataset.price!,
      high: (a, b) => +b.dataset.price! - +a.dataset.price!,
      name: (a, b) => a.dataset.name!.localeCompare(b.dataset.name!),
    };
    grid.append(...[...cards].sort(by[state.sort] ?? by.featured));
    results.textContent = `${shown} ${shown === 1 ? 'product' : 'products'}`;
    none.hidden = shown > 0;
    const n = state.skin.size + state.concern.size + (state.q ? 1 : 0);
    count.textContent = n ? String(n) : '';

    // Reflect the controls.
    catButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)));
    boxes.forEach((b) => { b.checked = (b.name === 'skin' ? state.skin : state.concern).has(b.value); });
    if (search.value !== state.q) search.value = state.q;
    sort.value = state.sort;

    const next = new URLSearchParams();
    if (state.cat) next.set('cat', state.cat);
    state.skin.forEach((v) => next.append('skin', v));
    state.concern.forEach((v) => next.append('concern', v));
    if (state.q) next.set('q', state.q);
    if (state.sort !== 'featured') next.set('sort', state.sort);
    const url = `${location.pathname}${next.size ? `?${next}` : ''}${location.hash}`;
    history[push ? 'pushState' : 'replaceState'](null, '', url);
  }

  catButtons.forEach((b) => b.addEventListener('click', () => { state.cat = b.dataset.cat!; apply(true); }));
  boxes.forEach((b) => b.addEventListener('change', () => { const set = b.name === 'skin' ? state.skin : state.concern; if (b.checked) set.add(b.value); else set.delete(b.value); apply(); }));
  let typing = 0;
  search.addEventListener('input', () => { clearTimeout(typing); typing = window.setTimeout(() => { state.q = search.value; apply(); }, 150); });
  sort.addEventListener('change', () => { state.sort = sort.value; apply(); });
  $$('[data-clear]').forEach((b) => b.addEventListener('click', () => { state.skin.clear(); state.concern.clear(); state.q = ''; state.cat = ''; apply(); }));
  toggle.addEventListener('click', () => { const open = !panel.classList.contains('open'); panel.classList.toggle('open', open); toggle.setAttribute('aria-expanded', String(open)); });
  // Header links (?cat=treat) and the back button both land here.
  addEventListener('popstate', () => { state.cat = new URLSearchParams(location.search).get('cat') ?? ''; apply(); });
  apply();
}
