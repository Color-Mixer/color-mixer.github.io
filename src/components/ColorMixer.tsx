import { useEffect, useMemo, useState } from 'react';
import Dexie, { type EntityTable } from 'dexie';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { saveRecipeFile } from './recipe-export';
import { converter, parse } from 'culori';
import { clamp, mixColors, toLinear, toSrgb, type MixColor, type MixMode } from '../color-engine';
export { mixColors } from '../color-engine';
import { translations, type Locale } from '../i18n';
import { mixerCopy } from '../mixer-i18n';
import baseStyles from './ColorMixer.module.css';
import extraStyles from './ColorMixerExtras.module.css';
const styles = { ...baseStyles, ...extraStyles };
for (const key of Object.keys(baseStyles)) {
  if (extraStyles[key]) styles[key] = `${baseStyles[key]} ${extraStyles[key]}`;
}

type Unit = 'parts' | 'percent' | 'ml';
type MixState = { colors: MixColor[]; mode: MixMode; unit: Unit; volume: number };
type Recipe = { id: string; name: string; result: string; mode: MixMode; colors: MixColor[]; volume: number; createdAt: number };

const defaultState: MixState = { colors: [{ id: 'red', hex: '#F04438', amount: 2 }, { id: 'blue', hex: '#2F68E8', amount: 1 }], mode: 'design', unit: 'parts', volume: 100 };
const db = new Dexie('chroma-recipes') as Dexie & { recipes: EntityTable<Recipe, 'id'> };
db.version(2).stores({ recipes: 'id, createdAt, result' }).upgrade((tx) => tx.table('recipes').toCollection().modify((recipe) => { recipe.volume ??= 100; }));
const toRgb = converter('rgb');
const toOklab = converter('oklab');
const uid = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;

function contrastText(hex: string) { const rgb = toRgb(parse(hex)); return .2126 * (rgb?.r ?? 0) + .7152 * (rgb?.g ?? 0) + .0722 * (rgb?.b ?? 0) > .58 ? '#171713' : '#fff'; }
function encodeMix(state: MixState) { return `${state.mode}|${state.colors.map(({ hex, amount }) => `${hex.slice(1)}:${amount}`).join(',')}|${state.volume}`; }
function decodeMix(value: string | null): MixState | null {
  if (!value) return null;
  try { const [mode, list, volume] = value.split('|'); if (!['screen','design','paint'].includes(mode)) return null; const colors = list.split(',').slice(0, 8).map((item) => { const [hex, amount] = item.split(':'); if (!/^[0-9a-f]{6}$/i.test(hex)) throw new Error(); return { id: uid(), hex: `#${hex.toUpperCase()}`, amount: clamp(Number(amount) || 1, .01, 10000) }; }); return colors.length >= 2 ? { colors, mode: mode as MixMode, unit: 'parts', volume: clamp(Number(volume) || 100, 1, 100000) } : null; } catch { return null; }
}

export default function ColorMixer({ locale = 'en', publicUrl, spacious = false }: { locale?: Locale; publicUrl?: string; spacious?: boolean }) {
  const t = translations[locale];
  const toolsCopy = mixerCopy(locale);
  const [state, setState] = useState<MixState>(defaultState);
  const [past, setPast] = useState<MixState[]>([]);
  const [future, setFuture] = useState<MixState[]>([]);
  const [drafts, setDrafts] = useState<Record<string,string>>({});
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [showLibrary, setShowLibrary] = useState(false);
  const [toast, setToast] = useState('');
  const [storageError, setStorageError] = useState(false);
  const [ready, setReady] = useState(false);
  const [native, setNative] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const screen = showLibrary ? 'recipes' : showTools ? 'tools' : 'mix';
  const toolsLabel = locale === 'ru' ? 'Инструменты' : 'Tools';
  const navLabel = locale === 'ru' ? 'Разделы приложения' : 'App navigation';
  const ingredientHelp = locale === 'ru'
    ? 'Нажмите на цветной образец, чтобы изменить цвет. Кнопки − и + меняют пропорцию.'
    : 'Tap a swatch to change its color. Use − and + to adjust its proportion.';
  const { colors, mode, unit, volume } = state;
  const total = colors.reduce((sum, color) => sum + color.amount, 0) || 1;
  const result = useMemo(() => mixColors(colors, mode), [colors, mode]);
  const rgb = toRgb(parse(result));

  useEffect(() => {
    setNative(Capacitor.getPlatform() === 'android');
    const shared = decodeMix(new URLSearchParams(location.search).get('mix'));
    if (shared) setState(shared); else { try { const saved = localStorage.getItem('chroma-draft'); if (saved) setState(JSON.parse(saved)); } catch { /* ignore invalid draft */ } }
    db.recipes.orderBy('createdAt').reverse().toArray().then(setRecipes).catch(() => setStorageError(true));
    setReady(true);
  }, []);
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let handle: { remove: () => Promise<void> } | undefined;
    App.addListener('backButton', ({ canGoBack }) => {
      if (showLibrary || showTools) {
        setShowLibrary(false);
        setShowTools(false);
        window.scrollTo(0, 0);
      } else if (canGoBack) history.back();
      else App.exitApp();
    }).then((listener) => { handle = listener; });
    return () => { handle?.remove(); };
  }, [showLibrary, showTools]);
  useEffect(() => { if (!ready) return; try { localStorage.setItem('chroma-draft', JSON.stringify(state)); } catch { setStorageError(true); } }, [state, ready]);

  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 1800); };
  const commit = (next: MixState) => { setPast((items) => [...items.slice(-39), state]); setFuture([]); setState(next); };
  const patchState = (patch: Partial<MixState>) => commit({ ...state, ...patch });
  const updateColor = (id: string, patch: Partial<MixColor>) => commit({ ...state, colors: colors.map((color) => color.id === id ? { ...color, ...patch } : color) });
  const undo = () => { const previous = past.at(-1); if (!previous) return; setFuture((items) => [state, ...items]); setPast((items) => items.slice(0, -1)); setState(previous); };
  const redo = () => { const next = future[0]; if (!next) return; setPast((items) => [...items, state]); setFuture((items) => items.slice(1)); setState(next); };
  const reset = () => commit({ ...defaultState, colors: defaultState.colors.map((color) => ({ ...color })) });

  function setDisplayedAmount(id: string, raw: number) {
    const color = colors.find((item) => item.id === id); if (!color || !Number.isFinite(raw)) return;
    if (unit === 'parts') return updateColor(id, { amount: clamp(raw, .01, 10000) });
    const fraction = clamp(unit === 'percent' ? raw / 100 : raw / volume, .001, .999);
    const others = Math.max(.01, total - color.amount);
    updateColor(id, { amount: fraction * others / (1 - fraction) });
  }
  function finishHex(id: string) { const value = drafts[id]; if (value && /^#[0-9a-f]{6}$/i.test(value)) updateColor(id, { hex: value.toUpperCase() }); setDrafts((all) => { const next = { ...all }; delete next[id]; return next; }); }
  async function saveRecipe() { try { const recipe: Recipe = { id: uid(), name: `${t.mix} ${recipes.length + 1}`, result, mode, colors, volume, createdAt: Date.now() }; await db.recipes.add(recipe); setRecipes((all) => [recipe, ...all]); if (native) openScreen('recipes'); else setShowLibrary(true); notify(t.saved); } catch { setStorageError(true); } }
  async function updateRecipe(recipe: Recipe, patch: Partial<Recipe>) { const next = { ...recipe, ...patch }; await db.recipes.put(next); setRecipes((all) => all.map((item) => item.id === recipe.id ? next : item)); }
  async function deleteRecipe(recipe: Recipe) { if (!window.confirm(t.confirmDelete)) return; try { await db.recipes.delete(recipe.id); setRecipes((all) => all.filter((item) => item.id !== recipe.id)); notify(t.deleted); } catch { setStorageError(true); } }
  async function duplicateRecipe(recipe: Recipe) { const copy = { ...recipe, id: uid(), name: `${recipe.name} ${t.copy}`, createdAt: Date.now() }; await db.recipes.add(copy); setRecipes((all) => [copy, ...all]); }
  async function copyText(value: string, message: string) {
    try {
      await navigator.clipboard.writeText(value);
      notify(message);
    } catch {
      window.prompt(message === t.linkCopied ? t.share : t.copy, value);
    }
  }
  function share() {
    const url = new URL(Capacitor.isNativePlatform() && publicUrl ? publicUrl : location.href);
    url.search = '';
    url.hash = 'mixer';
    url.searchParams.set('mix', encodeMix(state));
    void copyText(url.toString(), t.linkCopied);
  }
  function exportFile(blob: Blob, name: string) {
    void saveRecipeFile(blob, name).catch(() => {
      notify(locale === 'ru' ? 'Не удалось сохранить файл рецепта.' : 'Could not save the recipe file.');
    });
  }

  function exportRecipe() {
    const payload = { version: 1, app: 'Chroma', createdAt: new Date().toISOString(), result, ...state };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    exportFile(blob, `chroma-${result.slice(1).toLowerCase()}.json`);
  }
  const [importError, setImportError] = useState(false);
  const [photo, setPhoto] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [photoError, setPhotoError] = useState(false);
  const [picked, setPicked] = useState('');
  const [photoIngredient, setPhotoIngredient] = useState(0);

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);

  function samplePhoto(image: HTMLImageElement, x: number, y: number) {
    const width = Math.min(5, image.naturalWidth);
    const height = Math.min(5, image.naturalHeight);
    if (!width || !height) return;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const left = clamp(Math.floor(x * image.naturalWidth) - 2, 0, image.naturalWidth - width);
    const top = clamp(Math.floor(y * image.naturalHeight) - 2, 0, image.naturalHeight - height);
    ctx.drawImage(image, left, top, width, height, 0, 0, width, height);
    const pixels = ctx.getImageData(0, 0, width, height).data;
    const sums = [0, 0, 0];
    let weight = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const alpha = pixels[i + 3] / 255;
      weight += alpha;
      for (let channel = 0; channel < 3; channel++) sums[channel] += toLinear(pixels[i + channel] / 255) * alpha;
    }
    setPicked(weight ? '#' + sums.map((sum) => Math.round(toSrgb(sum / weight) * 255).toString(16).padStart(2, '0')).join('').toUpperCase() : '');
  }

  function exportPng() {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 260 + colors.length * 55;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#f3f0e8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = result;
    ctx.fillRect(32, 32, 836, 160);
    ctx.fillStyle = contrastText(result);
    ctx.font = 'bold 42px system-ui';
    ctx.fillText(result, 56, 125);
    ctx.fillStyle = '#171713';
    ctx.font = '22px system-ui';
    ctx.fillText(`Color Mixer · ${t[mode]}`, 32, 230);
    colors.forEach((color, index) => {
      const y = 250 + index * 55;
      ctx.fillStyle = color.hex;
      ctx.fillRect(32, y, 40, 40);
      ctx.fillStyle = '#171713';
      ctx.fillText(`${color.hex}  ·  ${Number((color.amount / total * 100).toFixed(2))}%`, 88, y + 28);
    });
    canvas.toBlob((blob) => {
      if (!blob) return;
      exportFile(blob, `chroma-${result.slice(1)}.png`);
    }, 'image/png');
  }
  const [targetHex, setTargetHex] = useState('#808080');
  const [targetInvalid, setTargetInvalid] = useState(false);
  const [suggestion, setSuggestion] = useState<MixColor[] | null>(null);

  function findRecipe() {
    if (!/^#[0-9a-f]{6}$/i.test(targetHex)) {
      setTargetInvalid(true);
      return;
    }
    const target = toOklab(targetHex)!;
    const palette = colors.map((color) => toOklab(color.hex)!);
    // Keep every ingredient and search integer recipes totaling twelve parts.
    const parts = Array<number>(colors.length).fill(1);
    let bestDistance = Infinity;
    let best = [...parts];
    function search(index: number, remaining: number) {
      if (index === parts.length - 1) {
        parts[index] = remaining;
        const sum = palette.reduce((acc, color, i) => ({
          l: acc.l + color.l * parts[i] / 12,
          a: acc.a + color.a * parts[i] / 12,
          b: acc.b + color.b * parts[i] / 12,
        }), { l: 0, a: 0, b: 0 });
        const distance = Math.hypot(sum.l - target.l, sum.a - target.a, sum.b - target.b);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = [...parts];
        }
        return;
      }
      for (let count = 1; count <= remaining - (parts.length - index - 1); count++) {
        parts[index] = count;
        search(index + 1, remaining - count);
      }
    }
    search(0, 12);
    setSuggestion(colors.map((color, i) => ({ ...color, amount: best[i] })));
  }

  const currentSuggestion = suggestion?.length === colors.length &&
    suggestion.every((color, i) => color.id === colors[i].id && color.hex === colors[i].hex)
    ? suggestion : null;
  async function importRecipe(file: File) {
    try {
      if (file.size > 32768) throw new Error();
      const data = JSON.parse(await file.text());
      if (data?.version !== 1 || data.app !== 'Chroma' ||
          !['screen', 'design', 'paint'].includes(data.mode) ||
          !['parts', 'percent', 'ml'].includes(data.unit) ||
          !Number.isFinite(data.volume) || data.volume < 1 || data.volume > 100000 ||
          !Array.isArray(data.colors) || data.colors.length < 2 || data.colors.length > 8) throw new Error();
      const imported = data.colors.map((color: MixColor) => {
        if (typeof color?.hex !== 'string' || !/^#[0-9a-f]{6}$/i.test(color.hex) ||
            !Number.isFinite(color.amount) || color.amount <= 0 || color.amount > 1e12) throw new Error();
        return { id: uid(), hex: color.hex.toUpperCase(), amount: color.amount };
      });
      commit({ colors: imported, mode: data.mode, unit: data.unit, volume: data.volume });
      setImportError(false);
    } catch {
      setImportError(true);
    }
  }

  function openScreen(next: 'mix' | 'tools' | 'recipes') {
    setShowLibrary(next === 'recipes');
    setShowTools(next === 'tools');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  return <div className={styles.shell} data-ready={ready} data-native-screen={native ? screen : undefined}>
    {native && <nav className={styles.appNavigation} aria-label={navLabel}>
      {([['mix', t.navMixer, '◉'], ['tools', toolsLabel, '◇'], ['recipes', t.recipes, '▤']] as const).map(([key, label, icon]) =>
        <button key={key} type="button" aria-current={screen === key ? 'page' : undefined} onClick={() => openScreen(key)}>
          <span aria-hidden="true">{icon}</span>{label}
        </button>
      )}
    </nav>}
    <div className={styles.fileTools}>
    <label>
      {toolsCopy.importRecipe}
      <input type="file" accept=".json,application/json" disabled={!ready} onChange={(event) => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';
        if (file) void importRecipe(file);
      }} />
    </label>
    <a href="#photo-tools">{toolsCopy.photoTitle}</a>
    </div>
    {importError && <p role="alert">{toolsCopy.importError}</p>}
    <div className={styles.toolbar}><div><span className={styles.kicker}>{t.workspace}</span><h2>{t.newRecipe}</h2></div><div className={styles.actions}><button onClick={undo} disabled={!past.length}>{t.undo}</button><button onClick={redo} disabled={!future.length}>{t.redo}</button><button onClick={reset}>{t.reset}</button><button className={styles.libraryButton} onClick={() => setShowLibrary(!showLibrary)}>{t.recipes} <span>{recipes.length}</span></button></div></div>
    {storageError && <div className={styles.notice} role="alert">{t.storageError}</div>}
    <div className={styles.modeBar}><div className={styles.tabs} role="tablist" aria-label={t.mixingModel}>{(['screen','design','paint'] as MixMode[]).map((key) => <button key={key} role="tab" aria-selected={mode === key} onClick={() => patchState({ mode: key })}>{t[key]}</button>)}</div><p><span></span>{t.notes[mode === 'screen' ? 0 : mode === 'design' ? 1 : 2]}</p></div>
    <div className={styles.workspace}>
      <div className={styles.ingredients}>
        {native && <p className={styles.appHint}>{ingredientHelp}</p>}
        <div className={styles.sectionHead}><h3>{t.ingredients}</h3><div className={styles.unitControls}><select value={unit} onChange={(e) => patchState({ unit: e.target.value as Unit })} aria-label={t.unit}><option value="parts">{t.parts}</option><option value="percent">{t.percent}</option><option value="ml">{t.ml}</option></select>{unit === 'ml' && <label>{t.totalVolume}<input type="number" min="1" max="100000" value={volume} onChange={(e) => patchState({ volume: clamp(Number(e.target.value) || 1, 1, 100000) })} /> ml</label>}</div></div>
        <div className={styles.colorList}>{colors.map((color, index) => { const displayed = unit === 'percent' ? color.amount / total * 100 : unit === 'ml' ? color.amount / total * volume : color.amount; return <div className={styles.colorRow} key={color.id}>
          <label className={styles.swatch} style={{ background: color.hex }}><input type="color" value={color.hex} onChange={(e) => updateColor(color.id, { hex: e.target.value.toUpperCase() })} /><span>{t.change} {index + 1}</span></label>
          <div className={styles.colorMeta}><span>{t.color} {String(index + 1).padStart(2, '0')}</span><input aria-label={`HEX ${index + 1}`} value={drafts[color.id] ?? color.hex} onChange={(e) => setDrafts((all) => ({ ...all, [color.id]: e.target.value }))} onBlur={() => finishHex(color.id)} onKeyDown={(e) => e.key === 'Enter' && finishHex(color.id)} className={drafts[color.id] && !/^#[0-9a-f]{6}$/i.test(drafts[color.id]) ? styles.invalid : ''} /></div>
          <div className={styles.amount}><button aria-label={t.decrease} onClick={() => setDisplayedAmount(color.id, Math.max(.01, displayed - (unit === 'percent' ? 1 : .5)))}>−</button><input aria-label={`${t.amount} ${index + 1}`} type="number" min="0" step={unit === 'percent' ? 1 : .5} value={Number(displayed.toFixed(2))} onChange={(e) => setDisplayedAmount(color.id, Number(e.target.value))} /><span>{unit === 'percent' ? '%' : unit === 'ml' ? 'ml' : ''}</span><button aria-label={t.increase} onClick={() => setDisplayedAmount(color.id, displayed + (unit === 'percent' ? 1 : .5))}>+</button></div>
          <button className={styles.remove} aria-label={t.remove} onClick={() => commit({ ...state, colors: colors.filter((item) => item.id !== color.id) })} disabled={colors.length <= 2}>×</button>
        </div>; })}</div>
        <button className={styles.addButton} onClick={() => colors.length < 8 ? commit({ ...state, colors: [...colors, { id: uid(), hex: '#F2C94C', amount: 1 }] }) : notify(t.maxColors)} disabled={colors.length >= 8}>{t.add}</button>
      </div>
      <div className={styles.result} style={{ background: result, color: contrastText(result) }}><span className={styles.resultLabel}>{t.result} · {t[mode]}</span><div className={styles.resultValue}><strong>{result}</strong><button onClick={() => copyText(result, t.copied)}>{t.copy}</button></div><div className={styles.rgb}>RGB&nbsp; {Math.round((rgb?.r ?? 0) * 255)} &nbsp; {Math.round((rgb?.g ?? 0) * 255)} &nbsp; {Math.round((rgb?.b ?? 0) * 255)}</div><div className={styles.ratio}>{colors.map((color, index) => <span key={color.id}><i style={{ background: color.hex }}></i>{index + 1}: {Math.round(color.amount / total * 100)}%</span>)}</div><div className={styles.resultActions}><button className={styles.saveButton} onClick={saveRecipe}>{t.save}</button><button onClick={share}>{t.share}</button><button onClick={exportRecipe}>{t.exportRecipe}</button><button onClick={exportPng}>{toolsCopy.download}</button></div></div>
    </div>
    {showLibrary && <aside className={styles.library} aria-label={t.myRecipes}><div className={styles.sectionHead}><h3>{t.myRecipes}</h3><button onClick={() => setShowLibrary(false)}>{t.close}</button></div>{recipes.length === 0 ? <p>{t.empty}</p> : <div className={styles.recipeGrid}>{recipes.map((recipe) => <article key={recipe.id}><i style={{ background: recipe.result }} onClick={() => { setState({ colors: recipe.colors, mode: recipe.mode, unit: 'parts', volume: recipe.volume }); setShowLibrary(false); }}></i><div><input value={recipe.name} aria-label={t.recipeName} onChange={(e) => updateRecipe(recipe, { name: e.target.value })} /><span>{recipe.result} · {t[recipe.mode]}</span></div><div className={styles.recipeActions}><button title={t.duplicate} onClick={() => duplicateRecipe(recipe)}>+</button><button title={t.delete} onClick={() => deleteRecipe(recipe)}>×</button></div></article>)}</div>}</aside>}
    <div className={native ? styles.appTools : spacious ? styles.spaciousTools : undefined}>
    <section className={styles.comparisons}>
      <h3>{toolsCopy.matchTitle}</h3>
      <form onSubmit={(event) => { event.preventDefault(); findRecipe(); }}>
        <label>{toolsCopy.targetHex} <input dir="ltr" value={targetHex} aria-invalid={targetInvalid} maxLength={7} onChange={(event) => {
          setTargetHex(event.target.value);
          setTargetInvalid(false);
          setSuggestion(null);
        }} /></label>
        <button type="submit">{toolsCopy.find}</button>
      </form>
      {targetInvalid && <p role="alert">{toolsCopy.invalidHex}</p>}
      {currentSuggestion && <>
        <ul>
          {[[toolsCopy.target, targetHex], [t.result, mixColors(currentSuggestion, 'design')]].map(([label, hex]) => <li key={label}>
            <span aria-hidden="true" style={{ backgroundColor: hex }} /><strong>{label}</strong><bdi>{hex}</bdi>
          </li>)}
        </ul>
        <p dir="ltr">{currentSuggestion.map((color) => `${color.hex} × ${color.amount}`).join(' · ')}</p>
        <button onClick={() => { commit({ ...state, colors: currentSuggestion, mode: 'design', unit: 'parts' }); if (native) openScreen('mix'); }}>
          {toolsCopy.applyRecipe}
        </button>
      </>}
    </section>
    <section id="photo-tools" className={styles.comparisons}>
      <h3>{toolsCopy.photoTitle}</h3>
      <div className={styles.fileTools}>
      <label>{toolsCopy.choosePhoto} <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';
        if (!file) return;
        setPicked('');
        // Some Android file providers omit the MIME type. Verify by decoding the preview.
        const supported = /\.(png|jpe?g|webp)$/i.test(file.name) ||
          ['image/png', 'image/jpeg', 'image/webp'].includes(file.type);
        const valid = file.size > 0 && file.size <= 20 * 1024 * 1024 && supported;
        setPhotoError(!valid);
        setPhotoName(valid ? file.name : '');
        setPhoto(valid ? URL.createObjectURL(file) : '');
      }} /></label>
      </div>
      {photoError && <p role="alert">{toolsCopy.photoError}</p>}
      {photo && <><p><bdi>{photoName}</bdi> · {toolsCopy.sample}</p><button type="button" className={styles.photoPicker} aria-label={toolsCopy.sample} onClick={(event) => {
        const image = event.currentTarget.querySelector('img')!;
        const rect = image.getBoundingClientRect();
        samplePhoto(image, event.detail ? (event.clientX - rect.left) / rect.width : .5, event.detail ? (event.clientY - rect.top) / rect.height : .5);
      }}><img src={photo} alt="" onLoad={(event) => samplePhoto(event.currentTarget, .5, .5)} onError={() => { setPhoto(''); setPhotoError(true); }} /></button></>}
      {picked && <div>
        <output className={styles.sampledColor} dir="ltr" aria-live="polite"><span aria-hidden="true" style={{ background: picked }} />{picked}</output>{' '}
        <select aria-label={t.color} value={Math.min(photoIngredient, colors.length - 1)} onChange={(event) => setPhotoIngredient(Number(event.target.value))}>
          {colors.map((color, index) => <option key={color.id} value={index}>{t.color} {index + 1} · {color.hex}</option>)}
        </select>{' '}
        <button onClick={() => { updateColor(colors[Math.min(photoIngredient, colors.length - 1)].id, { hex: picked }); if (native) openScreen('mix'); }}>{toolsCopy.applyColor}</button>
      </div>}
    </section>
    <section className={styles.comparisons} aria-label={t.mixingModel}>
      <h3>{t.mixingModel}</h3>
      <ul>
        {(['screen', 'design', 'paint'] as const).map((model) => {
          const hex = mixColors(colors, model);
          return <li key={model}>
            <span aria-hidden="true" style={{ backgroundColor: hex }} />
            <strong>{t[model]}</strong>
            <bdi>{hex}</bdi>
          </li>;
        })}
      </ul>
      <p>{t.disclaimer}</p>
    </section>
    </div>
    {toast && <div className={styles.toast} role="status">{toast}</div>}
  </div>;
}
