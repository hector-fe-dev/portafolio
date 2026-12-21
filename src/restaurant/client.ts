// Live parts of the restaurant page: the open-now label, the menu filters and the booking form.
// The form is a demo: it checks what you type and shows a summary, and sends nothing anywhere.
interface I18n {
  lang: 'en' | 'es'; hours: ([number, number] | null)[]; locale: string; days: string[];
  open: string; closed: string; closes: string; opens: string; today: string; at: string; midnight: string;
  pickDate: string; noTimes: string; errDate: string; errClosed: string; errTime: string; errName: string; errEmail: string;
  one: string; many: string;
}

const $ = <T extends Element = HTMLElement>(q: string, root: ParentNode = document) => root.querySelector<T>(q)!;
const $$ = <T extends Element = HTMLElement>(q: string, root: ParentNode = document) => [...root.querySelectorAll<T>(q)];
const pad = (n: number) => String(n).padStart(2, '0');

// The restaurant's own clock, whatever the visitor's time zone.
function restaurantNow() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
  return { day, minutes: Number(parts.hour) * 60 + Number(parts.minute), date: `${parts.year}-${parts.month}-${parts.day}` };
}

export function startRestaurant() {
  const s: I18n = JSON.parse($('#i18n').textContent!);
  const clock = (m: number) => (m >= 1440 ? s.midnight : `${pad(Math.floor(m / 60))}:${pad(m % 60)}`);

  // Open now
  const status = $('[data-status]'), statusText = $('[data-status-text]');
  function paintStatus() {
    const now = restaurantNow(), h = s.hours[now.day];
    $$('.hours tr').forEach((tr) => tr.classList.toggle('today', Number(tr.dataset.day) === now.day));
    if (h && now.minutes >= h[0] && now.minutes < h[1]) {
      status.className = 'status is-open'; statusText.textContent = `${s.open} · ${s.closes} ${clock(h[1])}`; return;
    }
    status.className = 'status is-closed';
    for (let k = 0; k < 8; k++) {
      const d = (now.day + k) % 7, next = s.hours[d];
      if (!next || (k === 0 && now.minutes >= next[0])) continue;
      statusText.textContent = `${s.closed} · ${s.opens} ${k === 0 ? s.today : (s.lang === 'es' ? s.days[d].toLowerCase() : s.days[d])} ${s.at} ${clock(next[0])}`; return;
    }
  }
  paintStatus(); setInterval(paintStatus, 60_000);

  // Menu filters
  const chips = $$<HTMLButtonElement>('[data-filter]'), dishes = $$('.sec li'), empty = $('[data-empty]');
  chips.forEach((chip) => chip.addEventListener('click', () => {
    const f = chip.dataset.filter!;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    dishes.forEach((li) => { li.hidden = f !== 'all' && !li.dataset[f]; });
    let shown = 0;
    $$('.sec').forEach((sec) => { const n = $$('li:not([hidden])', sec).length; sec.hidden = n === 0; shown += n; });
    empty.hidden = shown > 0;
  }));

  // Booking form
  const form = $<HTMLFormElement>('[data-book]'), done = $('[data-done]');
  const date = $<HTMLInputElement>('#b-date'), time = $<HTMLSelectElement>('#b-time'), name = $<HTMLInputElement>('#b-name'), email = $<HTMLInputElement>('#b-email');
  const guests = $<HTMLOutputElement>('#b-guests'), steps = $$<HTMLButtonElement>('[data-step]');
  const today = restaurantNow().date, last = new Date(`${today}T12:00:00`); last.setDate(last.getDate() + 60);
  date.min = today; date.max = `${last.getFullYear()}-${pad(last.getMonth() + 1)}-${pad(last.getDate())}`;
  let count = 2;
  const people = (n: number) => (n === 1 ? s.one : s.many.replace('{n}', String(n)));
  const setCount = (n: number) => { count = Math.min(10, Math.max(1, n)); guests.value = String(count); guests.textContent = String(count); steps[0].disabled = count <= 1; steps[1].disabled = count >= 10; };
  steps.forEach((b) => b.addEventListener('click', () => setCount(count + Number(b.dataset.step))));
  setCount(2);

  const weekday = (v: string) => new Date(`${v}T12:00:00`).getDay();
  function fillTimes() {
    const v = date.value, keep = time.value;
    time.replaceChildren();
    const add = (value: string, label: string) => time.append(new Option(label, value));
    if (!v) { add('', s.pickDate); time.disabled = true; return; }
    const h = s.hours[weekday(v)];
    if (!h) { add('', s.noTimes); time.disabled = true; return; }
    const now = restaurantNow(), from = v === now.date ? Math.max(h[0], Math.ceil((now.minutes + 60) / 30) * 30) : h[0];
    const slots: number[] = []; for (let m = from; m <= h[1] - 90; m += 30) slots.push(m);
    if (!slots.length) { add('', s.noTimes); time.disabled = true; return; }
    add('', '—'); slots.forEach((m) => add(clock(m), clock(m)));
    time.disabled = false; if (slots.map(clock).includes(keep)) time.value = keep;
  }

  const rules: [HTMLInputElement | HTMLSelectElement, () => string][] = [
    [date, () => (!date.value || date.value < date.min || date.value > date.max ? s.errDate : !s.hours[weekday(date.value)] ? s.errClosed : '')],
    [time, () => (time.value ? '' : s.errTime)],
    [name, () => (name.value.trim() ? '' : s.errName)],
    [email, () => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim()) ? '' : s.errEmail)],
  ];
  const check = (el: HTMLElement, rule: () => string) => {
    const msg = rule(); el.setAttribute('aria-invalid', String(!!msg)); $(`#${el.id}-err`).textContent = msg; return !msg;
  };
  // Errors appear once a field has been left, then update as you fix them.
  rules.forEach(([el, rule]) => {
    el.addEventListener('blur', () => { el.dataset.touched = '1'; check(el, rule); });
    el.addEventListener('input', () => { if (el.dataset.touched) check(el, rule); });
  });
  date.addEventListener('change', () => { fillTimes(); date.dataset.touched = '1'; check(date, rules[0][1]); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = rules.filter(([el, rule]) => { el.dataset.touched = '1'; return !check(el, rule); });
    if (bad.length) { bad[0][0].focus(); return; }
    const when = new Intl.DateTimeFormat(s.locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${date.value}T12:00:00`));
    $('[data-summary]').textContent = `${name.value.trim()}, ${people(count)}. ${when.charAt(0).toUpperCase() + when.slice(1)}, ${time.value}.`;
    form.hidden = true; done.hidden = false; done.focus();
  });
  $('[data-again]').addEventListener('click', () => {
    form.reset(); setCount(2); fillTimes();
    rules.forEach(([el]) => { delete el.dataset.touched; el.removeAttribute('aria-invalid'); $(`#${el.id}-err`).textContent = ''; });
    done.hidden = true; form.hidden = false; date.focus();
  });
}
