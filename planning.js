const dayMs = 86_400_000;
const firstSunday = Date.parse('2027-01-03');
const shifts = [
  { name: 'Nuit', short: 'N', color: 'night', hours: '22 h – 6 h le lendemain' },
  { name: 'Matin', short: 'M', color: 'morning', hours: '6 h – 14 h' },
  { name: 'Après-midi', short: 'AM', color: 'afternoon', hours: '14 h – 22 h' }
];
const rest = { name: 'Repos', short: 'R', color: 'rest', hours: 'Aucun poste ne commence ce jour.' };
const outside = { name: 'Hors planning', hours: 'Le planning commence le 3 janvier 2027.' };
const fullDate = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full', timeZone: 'UTC' });
const monthDate = new Intl.DateTimeFormat('fr-FR', { year: 'numeric', month: 'long', timeZone: 'UTC' });

function shiftOn(timestamp) {
  const offset = (timestamp - firstSunday) / dayMs;
  if (offset < 0) return outside;
  const week = Math.floor(offset / 7) % shifts.length;
  const weekday = offset % 7;
  const works = week === 0 ? weekday <= 4 : weekday >= 1 && weekday <= 5;
  return works ? shifts[week] : rest;
}

function localToday() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

const date = document.querySelector('#date');
const days = document.querySelector('#days');
let selected = Math.max(firstSunday, localToday());
let visible = new Date(selected);
visible.setUTCDate(1);

function renderDetail() {
  const shift = shiftOn(selected);
  const endsAtSix = shift === rest && shiftOn(selected - dayMs) === shifts[0];
  date.valueAsNumber = selected;
  document.querySelector('#day').textContent = fullDate.format(selected);
  document.querySelector('#shift').textContent = shift.name;
  document.querySelector('#hours').textContent = shift.hours +
    (endsAtSix ? ' La nuit de la veille se termine à 6 h.' : '');
}

function renderMonth() {
  document.querySelector('#month').textContent = monthDate.format(visible);
  const end = new Date(visible);
  end.setUTCMonth(end.getUTCMonth() + 1);
  const leading = (visible.getUTCDay() + 6) % 7;
  const count = (end - visible) / dayMs;
  const cellCount = Math.ceil((leading + count) / 7) * 7;
  const cells = document.createDocumentFragment();
  const today = localToday();
  for (let index = 0; index < cellCount; index += 1) {
    const number = index - leading + 1;
    if (number < 1 || number > count) {
      const empty = document.createElement('div');
      empty.className = 'cell empty';
      cells.append(empty);
      continue;
    }
    const timestamp = visible.getTime() + (number - 1) * dayMs;
    const shift = shiftOn(timestamp);
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'cell';
    cell.setAttribute('aria-label', fullDate.format(timestamp) + ', ' + shift.name);
    cell.setAttribute('aria-pressed', String(timestamp === selected));
    if (timestamp === today) cell.setAttribute('aria-current', 'date');
    cell.innerHTML = '<span class="number">' + number + '</span>';
    if (shift.color) {
      const chip = document.createElement('span');
      chip.className = 'chip ' + shift.color;
      chip.innerHTML = '<span class="full">' + shift.name + '</span><span class="short">' + shift.short + '</span>';
      cell.append(chip);
    }
    cell.addEventListener('click', () => {
      days.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
      selected = timestamp;
      cell.setAttribute('aria-pressed', 'true');
      renderDetail();
    });
    cells.append(cell);
  }
  days.replaceChildren(cells);
}

function selectDate(timestamp) {
  if (!Number.isFinite(timestamp)) return;
  selected = timestamp;
  visible = new Date(timestamp);
  visible.setUTCDate(1);
  renderDetail();
  renderMonth();
}

function changeMonth(offset) {
  visible.setUTCMonth(visible.getUTCMonth() + offset);
  renderMonth();
}

document.querySelector('#previous').addEventListener('click', () => changeMonth(-1));
document.querySelector('#next').addEventListener('click', () => changeMonth(1));
document.querySelector('#today').addEventListener('click', () => selectDate(localToday()));
date.addEventListener('input', () => selectDate(date.valueAsNumber));
selectDate(selected);
