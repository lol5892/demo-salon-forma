'use strict';
const services = [
  { id: 'cut-shape', name: 'Стрижка и укладка', price: 4500, minutes: 70, masters: ['mira'] },
  { id: 'cut-style', name: 'Укладка', price: 2800, minutes: 45, masters: ['mira'] },
  { id: 'color-tone', name: 'Тонирование', price: 6900, minutes: 90, masters: ['vera'] },
  { id: 'color-balayage', name: 'Балаяж', price: 12500, minutes: 180, masters: ['vera'] },
  { id: 'care-hydrate', name: 'Глубокое увлажнение', price: 5200, minutes: 60, masters: ['vera', 'mira'] }
];
const masters = { mira: 'Мира', vera: 'Вера' };
const slots = {
  'Пятница': { mira: ['10:30', '12:00', '16:00'], vera: ['11:00', '14:30', '17:00'] },
  'Суббота': { mira: ['11:00', '13:30'], vera: ['10:00', '12:30', '15:30'] },
  'Воскресенье': { mira: ['10:00', '14:00', '17:30'], vera: ['11:30', '14:30'] }
};
const service = document.querySelector('#service');
const master = document.querySelector('#master');
const day = document.querySelector('#day');
const time = document.querySelector('#time');
const summary = document.querySelector('#summary');
const result = document.querySelector('#booking-result');
const currency = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });

function setChoices(field, placeholder, entries) {
  const prior = field.value;
  field.replaceChildren(new Option(placeholder, ''), ...entries.map(([value, name]) => new Option(name, value)));
  field.value = entries.some(([value]) => value === prior) ? prior : '';
}
function syncBooking() {
  const selection = services.find(item => item.id === service.value);
  const available = selection ? selection.masters : Object.keys(masters);
  setChoices(master, 'Выберите мастера', available.map(key => [key, masters[key]]));
  const times = slots[day.value]?.[master.value] ?? [];
  setChoices(time, !master.value || !day.value ? 'Выберите мастера и день' : 'Выберите время', times.map(value => [value, value]));
  summary.textContent = selection ? `${selection.name} · ${selection.minutes} мин · ${currency.format(selection.price)}` : '';
  result.hidden = true;
}
function goToBooking() {
  document.querySelector('#booking').scrollIntoView();
  service.focus({ preventScroll: true });
}
setChoices(service, 'Выберите процедуру', services.map(item => [item.id, item.name]));
syncBooking();
[service, master, day, time].forEach(field => field.addEventListener('change', syncBooking));
document.querySelectorAll('[data-service]').forEach(button => button.addEventListener('click', () => {
  service.value = button.dataset.service;
  syncBooking();
  goToBooking();
}));
document.querySelectorAll('[data-master]').forEach(button => button.addEventListener('click', () => {
  const selected = button.dataset.master;
  const chosen = services.find(item => item.id === service.value);
  if (chosen && !chosen.masters.includes(selected)) service.value = '';
  syncBooking();
  master.value = selected;
  syncBooking();
  goToBooking();
}));
document.querySelector('#booking-form').addEventListener('submit', event => {
  event.preventDefault();
  const selection = services.find(item => item.id === service.value);
  if (!selection || !selection.masters.includes(master.value) || !slots[day.value]?.[master.value]?.includes(time.value)) return;
  result.textContent = `Демо подтверждено: ${selection.name}, мастер ${masters[master.value]}, ${day.value.toLowerCase()} в ${time.value}. Данные не отправлены.`;
  result.hidden = false;
});
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  document.querySelectorAll('[data-category]').forEach(item => { item.hidden = button.dataset.filter !== 'all' && item.dataset.category !== button.dataset.filter; });
}));
const dialog = document.querySelector('#gallery-dialog');
document.querySelectorAll('[data-photo]').forEach(button => button.addEventListener('click', () => {
  const photo = document.querySelector('#gallery-photo');
  photo.src = 'assets/' + button.dataset.photo;
  photo.alt = button.querySelector('img').alt;
  document.querySelector('#gallery-caption').textContent = button.dataset.caption;
  dialog.showModal();
}));
document.querySelector('#gallery-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
