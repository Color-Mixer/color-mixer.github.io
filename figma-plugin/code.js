figma.showUI(__html__, { width: 360, height: 480, themeColors: true });

function readSelection() {
  const colors = [];
  for (const node of figma.currentPage.selection) {
    if (!('fills' in node) || !Array.isArray(node.fills)) continue;
    const fill = node.fills.find((paint) => paint.type === 'SOLID' && paint.visible !== false);
    if (!fill) continue;
    const { r, g, b } = fill.color;
    colors.push('#' + [r, g, b].map((value) =>
      Math.round(value * 255).toString(16).padStart(2, '0')
    ).join('').toUpperCase());
    if (colors.length === 2) break;
  }
  figma.ui.postMessage({ type: 'selection', colors });
}

figma.ui.onmessage = (message) => {
  if (message?.type === 'read-selection') {
    readSelection();
    return;
  }
  if (message?.type !== 'insert-swatch' || typeof message.hex !== 'string' ||
      !/^#[0-9a-f]{6}$/i.test(message.hex)) return;

  const hex = message.hex.toUpperCase();
  const [r, g, b] = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const swatch = figma.createRectangle();
  swatch.name = `Color Mixer · ${hex}`;
  swatch.resize(160, 112);
  swatch.cornerRadius = 12;
  swatch.fills = [{ type: 'SOLID', color: { r, g, b } }];
  const { x, y } = figma.viewport.center;
  swatch.x = x - swatch.width / 2;
  swatch.y = y - swatch.height / 2;
  figma.currentPage.selection = [swatch];
  figma.notify(`Added ${hex} to the canvas`);
};
