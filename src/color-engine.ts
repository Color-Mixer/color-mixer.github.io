import { converter, formatHex, parse } from 'culori';

export type MixMode = 'screen' | 'design' | 'paint';
export type MixColor = { id: string; hex: string; amount: number };
const toRgb = converter('rgb');
const toOklab = converter('oklab');
export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
export const toLinear = (value: number) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
export const toSrgb = (value: number) => { const v = clamp(value, 0, 1); return v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055; };

export function mixColors(colors: MixColor[], mode: MixMode) {
  const total = colors.reduce((sum, color) => sum + Math.max(0, color.amount), 0) || 1;
  const weighted = colors.map((color) => ({ color, weight: Math.max(0, color.amount) / total }));
  if (mode === 'design') {
    const value = weighted.reduce((acc, item) => { const lab = toOklab(parse(item.color.hex)); return { ...acc, l: acc.l + (lab?.l ?? 0) * item.weight, a: acc.a + (lab?.a ?? 0) * item.weight, b: acc.b + (lab?.b ?? 0) * item.weight }; }, { mode: 'oklab' as const, l: 0, a: 0, b: 0 });
    return (formatHex(value) ?? '#000000').toUpperCase();
  }
  const rgb = weighted.reduce((acc, item) => { const value = toRgb(parse(item.color.hex)); [value?.r ?? 0, value?.g ?? 0, value?.b ?? 0].forEach((channel, index) => { acc[index] += mode === 'paint' ? -Math.log(Math.max(.01, toLinear(channel))) * item.weight : toLinear(channel) * item.weight; }); return acc; }, [0, 0, 0]);
  const channels = rgb.map((value) => toSrgb(mode === 'paint' ? Math.exp(-value) : value));
  return (formatHex({ mode: 'rgb', r: channels[0], g: channels[1], b: channels[2] }) ?? '#000000').toUpperCase();
}
