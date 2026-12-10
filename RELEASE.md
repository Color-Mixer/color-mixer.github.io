# Chroma release checklist

## Before connecting the domain

- Finish the older interface translations and review the Privacy and Terms text. Replace the draft operator paragraphs with the operator's public name, contact email, and applicable jurisdiction.
- Install the debug APK on a physical Android device. Check photo selection, PNG export, recipe persistence after reopening, appearance at large font sizes, and operation in airplane mode.
- Capture store screenshots from the actual Android build. Show the mixer, the target shade comparison, and the photo picker.

## After connecting the domain

- Enable GitHub Actions as the publishing source in GitHub Pages. The workflow reads the public origin and base path from Pages and deploys `site/dist`.
- Check the published home page, language routes, Privacy and Terms, robots.txt, sitemap, canonical URLs, and hreflang. Check that the production pages no longer emit noindex.
- Save a recipe, open the share link in a clean browser, and verify the mixture. Reload a previously cached page offline and reopen the saved recipe.
- Set `SITE_URL` to the published origin when running `npm run android:sync`. For a GitHub Pages project URL, set `ANDROID_SHARE_BASE` to the repository path and leave `SITE_BASE` unset so the Android bundle still opens at its local root. Rebuild the debug APK and verify a shared recipe in a second browser.
- Build the signed AAB using the upload key in the intended Play Console account. Inspect the resulting signature and use an internal test release to verify the installed build before publishing.

## Google Play listing draft (English)

**App name**  
Chroma Color Mixer

**Short description**  
Mix colors, find a target shade, and save your color recipes.

**Full description**  
Combine colors and adjust their proportions to see the result. Compare screen, OKLab, and approximate paint mixing side by side, or enter a target HEX color to find a recipe using the colors you already selected.

Sample a color from a photo, save recipes on your device, and export mixtures as JSON or PNG. Import a Chroma JSON recipe to edit it again.

Paint results are estimates. Test a small physical sample when the final shade matters.
