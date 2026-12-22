import { mixColors, type MixMode } from '../src/color-engine';

const first = document.querySelector<HTMLInputElement>('#first')!;
const second = document.querySelector<HTMLInputElement>('#second')!;
const ratio = document.querySelector<HTMLInputElement>('#ratio')!;
const mode = document.querySelector<HTMLSelectElement>('#mode')!;
const proportion = document.querySelector<HTMLOutputElement>('#proportion')!;
const result = document.querySelector<HTMLOutputElement>('#result')!;
const swatch = document.querySelector<HTMLElement>('#swatch')!;
const status = document.querySelector<HTMLElement>('#status')!;
const penpotHost = document.documentElement.dataset.host === 'penpot';

function send(message: { type: string; hex?: string }) {
  parent.postMessage(penpotHost ? message : { pluginMessage: message }, '*');
}

function updateResult() {
  const amount = Number(ratio.value);
  const hex = amount === 0 ? second.value.toUpperCase() : amount === 100 ? first.value.toUpperCase() :
    mixColors([
      { id: 'first', hex: first.value, amount },
      { id: 'second', hex: second.value, amount: 100 - amount },
    ], mode.value as MixMode);
  proportion.value = `${amount}% / ${100 - amount}%`;
  result.value = hex;
  swatch.style.backgroundColor = hex;
}

for (const control of [first, second, ratio, mode]) control.addEventListener('input', updateResult);

document.querySelector('#selection')!.addEventListener('click', () => {
  send({ type: 'read-selection' });
});
document.querySelector('#insert')!.addEventListener('click', () => {
  send({ type: 'insert-swatch', hex: result.value });
});

window.addEventListener('message', (event) => {
  if (event.source !== parent) return;
  const message = penpotHost ? event.data : event.data?.pluginMessage;
  if (message?.type === 'notice' && typeof message.text === 'string') {
    status.textContent = message.text;
    return;
  }
  if (message?.type !== 'selection') return;
  const { colors } = message;
  if (!Array.isArray(colors) || colors.length !== 2 || !colors.every((hex) =>
    typeof hex === 'string' && /^#[0-9a-f]{6}$/i.test(hex))) {
    status.textContent = 'Select two objects with solid fills, or choose the colors manually.';
    return;
  }
  [first.value, second.value] = colors;
  status.textContent = 'Loaded two selected fills.';
  updateResult();
});

updateResult();
