# Color Mixer for Figma

Mix two colors with the same linear RGB, OKLab, and approximate paint models used in Color Mixer. Choose colors manually or read the first visible solid fill from each of two selected objects. Set the ratio and insert a new swatch without editing the source objects.

## Build and import

From the parent directory containing `package.json`:

```sh
npm ci
npm run figma:build
```

In Figma Desktop, open a Figma Design file and choose **Plugins → Development → Import plugin from manifest**. Select `figma-plugin/manifest.json`. Open **Plugins → Development → Color Mixer**. Select two shapes with solid fills and use **Use two selected fills**, or pick colors directly in the panel.

The manifest uses a development identifier. If Figma requires an assigned ID, create a development plugin in Figma and copy the generated ID into this manifest. Use the Figma-assigned ID for Community publication.

The plugin has no network access. It reads fills only when requested and inserts a new rectangle only when you press **Add swatch to canvas**.
