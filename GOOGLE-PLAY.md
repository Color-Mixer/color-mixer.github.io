# Color Mixer — Google Play listing

Enter the text in **Play Console → Grow users → Store presence → Main store listing**. Start with English (United States) and add Russian as a translation. [Google Play listing instructions](https://support.google.com/googleplay/android-developer/answer/9859152)

## App details

- **App name:** Color Mixer (11 characters)
- **App type:** App
- **Suggested category:** Art & Design
- **Android application ID:** `app.chroma.mixer`
- **Website:** https://color-mixer.github.io/
- **Privacy policy:** https://color-mixer.github.io/privacy/ after the policy is finalized and published
- **Support email:** Add the real public support address
- **Release artifact:** Signed Android App Bundle (AAB). Use the debug APK for local testing.

## English (en-US)

### Short description · 68 / 80 characters

Mix HEX colors, match shades, sample photos, and save color recipes.

### Full description · 1020 / 4,000 characters

Color Mixer is a workspace for blending colors and saving the proportions that produced them.

Mix colors by ratio
Choose colors with the swatches or enter HEX values. Adjust each component in parts, percentages, or milliliters, and see the resulting color update. Compare linear RGB, OKLab, and approximate paint mixing using the same proportions.

Find a target shade
Enter a target HEX and get suggested proportions for the colors already in your mixture. Compare the target and the closest result before applying the recipe.

Pick a color from a photo
Choose a PNG, JPEG, or WebP image, then tap an area to sample its color. Apply the sample to a component and fine-tune the blend. Photo processing happens on your device.

Save and share recipes
Keep recipes on your device, import or export JSON, and save a PNG recipe card. Copy a recipe link to let someone open your mix in the browser.

Color Mixer does not require an account. Paint results are approximate. Test a physical sample when the exact shade matters.

## Русский (ru-RU)

### Short description · 65 / 80 characters

Смешивайте HEX-цвета, берите оттенки с фото и сохраняйте рецепты.

### Full description · 1056 / 4,000 characters

Color Mixer помогает смешивать цвета и сохранять пропорции, чтобы повторить результат позже.

Смешивайте цвета в нужных пропорциях
Выберите цвета на палитре или введите HEX-коды. Меняйте количество каждого компонента в частях, процентах или миллилитрах и сразу смотрите результат. Сравнивайте линейный RGB, OKLab и приблизительный режим смешивания красок.

Подбирайте целевой оттенок
Введите целевой HEX. Миксер предложит пропорции из уже выбранных цветов. Сравните образцы цели и результата, а затем примените предложенный рецепт.

Берите цвет с фото
Выберите PNG, JPEG или WebP и нажмите на нужный участок изображения. Примените выбранный цвет к компоненту смеси. Фото обрабатывается на устройстве.

Сохраняйте рецепты и делитесь ими
Храните рецепты на устройстве, импортируйте и экспортируйте JSON, сохраняйте карточки в PNG. Ссылку на смесь можно скопировать и отправить, чтобы получатель открыл рецепт в браузере.

Для работы не нужен аккаунт. Результат режима «Краска» приблизительный. Если точный оттенок важен, проверьте смесь на небольшом образце.

## Graphics and screenshot captions

Prepare the store icon (512 × 512), feature graphic (1024 × 500), and real Android screenshots. See [Google Play asset specifications](https://support.google.com/googleplay/android-developer/answer/9866151).

| Screen | English caption | Russian caption |
| --- | --- | --- |
| Mixer | Mix colors and adjust the ratios | Смешивайте цвета и меняйте пропорции |
| Target shade | Find a recipe for a target shade | Подбирайте пропорции под целевой оттенок |
| Photo picker | Pick a color from a photo | Берите цвет с фото |
| Recipes | Save a mix and use it again | Сохраняйте смеси, чтобы повторить их |

## Release notes

**English:** Initial release. Mix colors, match target shades, sample photos, and save or export recipes.

**Русский:** Первый выпуск. Смешивайте цвета, подбирайте оттенки, берите цвета с фото и сохраняйте рецепты.

## Share a link

The current Android build copies a web link to the recipe. The link contains the ingredient HEX values, proportions, total volume, and mixing model. Opening it in a regular browser restores the mixture on the Color Mixer website. If clipboard access fails, the app displays the URL for manual copying. It does not attach the source photo or upload the recipe to the app server.

Before submitting the listing, test the link from the release build on a second device. Complete the Play Console app-content questionnaires based on the final binary and actual data practices.

