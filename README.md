# Color Mixer

**Mix colors, match a shade, and save the recipe.**

Color Mixer is a workspace for experimenting with color on the web and Android. Start with two HEX colors or pick a color from a photo, adjust the proportions, and see the result as you work.

## What you can do

- **Compare mixing models.** See the same recipe in linear RGB, OKLab, and an approximate paint model. Paint results are estimates for planning and experimentation.
- **Match a target shade.** Enter a target HEX and get a suggested ratio for the colors you already have.
- **Pick a color from a photo.** Open a PNG, JPEG, or WebP and sample the part of the image you want. The photo is processed on your device.
- **Keep and share recipes.** Save mixes locally, export and reimport JSON, download a PNG recipe card, or share a link to the mix.
- **Work in your language.** The web interface offers 15 languages, with a dedicated mixer workspace at `/mixer/` and matching localized routes.

There’s no account to create. Drafts and saved recipes stay on your device. A previously cached web workspace can reopen offline.

## Try it locally

```sh
npm install
npm run dev
```

Open the local URL printed by Astro and choose **Open mixer** for the full workspace.

## Production build

```sh
npm run build
```

GitHub Pages deploys the static build using the repository workflow. For a manual build, `SITE_URL` is the public origin and `SITE_BASE` is the repository path (for example, `/color-mixer`). Leave `SITE_BASE` unset for a root-domain deployment. Builds without `SITE_URL` omit canonical links and sitemap entries and mark pages as noindex.

## Android

```sh
npm run android:sync
npm run android:open
```

The Android project requires Android Studio, Android SDK, and JDK 21. Debug APK output:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

For a signed Play Store bundle, create a private keystore and define the four `CHROMA_KEYSTORE_*` environment variables shown in `.env.example`. Then run `gradlew bundleRelease`; the AAB is written to `android/app/build/outputs/bundle/release/app-release.aab`.

## Verification

See [the release checklist and Google Play listing draft](RELEASE.md).

```sh
npm run check
npm run test:e2e
```

`npm run check` runs unit tests and the production build. Playwright requires an installed browser and permission to start the local preview server.

