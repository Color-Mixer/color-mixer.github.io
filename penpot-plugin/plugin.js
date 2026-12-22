penpot.ui.open('Color Mixer', PANEL_URL, { width: 360, height: 480 });

const validHex = (color) => typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color);

penpot.ui.onMessage((message) => {
  if (message?.type === 'read-selection') {
    const selected = penpot.selection;
    const colors = selected.length === 2 ? selected.map((shape) => {
      const fill = Array.isArray(shape.fills) && shape.fills.find((item) =>
        validHex(item.fillColor) && !item.fillColorGradient && !item.fillImage &&
        (item.fillOpacity ?? 1) > 0
      );
      return fill ? fill.fillColor.toUpperCase() : null;
    }).filter(Boolean) : [];
    penpot.ui.sendMessage({ type: 'selection', colors });
    return;
  }
  if (message?.type !== 'insert-swatch' || !validHex(message.hex)) return;

  const hex = message.hex.toUpperCase();
  const swatch = penpot.createRectangle();
  swatch.name = `Color Mixer · ${hex}`;
  swatch.resize(160, 112);
  swatch.fills = [{ fillColor: hex, fillOpacity: 1 }];
  const { x, y } = penpot.viewport.center;
  swatch.x = x - swatch.width / 2;
  swatch.y = y - swatch.height / 2;
  penpot.selection = [swatch];
  penpot.ui.sendMessage({ type: 'notice', text: `Added ${hex} to the canvas.` });
});
