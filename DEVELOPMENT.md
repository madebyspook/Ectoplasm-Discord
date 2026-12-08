# Development

Use Node.js 22 or newer and npm. Install BetterDiscord before testing in Discord.

## Commands

```sh
npm ci                                       # Install locked dependencies
npm run watch                                # Watch and install the development theme on macOS
npm run watch -- --themes-dir "<path>"       # Watch and install into a specified themes folder
npm run build                                # Generate public loader and stylesheet
npm run release:check                        # Validate generated files and run builder tests
```

`npm run build` and `npm run watch` fetch Brand’s CSS custom properties from `main` at startup and bundle them into the compiled theme. Watch rebuilds reuse the download in `.generated/`. Restart the watcher to refresh the tokens. Checks and tests also fetch the tokens before running. [Brand CSS export](https://github.com/madebyspook/brand/blob/main/src/tokens.css)

## Set up local testing

1. Run `npm ci` from the repository root.
2. Run `npm run watch` to install **EctoplasmDev** in the default macOS BetterDiscord themes folder and rebuild it as you edit. On other platforms or when using a custom folder, get the path from **Discord → Settings → BetterDiscord → Themes → Open Themes Folder** and run `npm run watch -- --themes-dir "<path>"`.
3. Once **EctoplasmDev** appears in BetterDiscord, disable **Ectoplasm** and any other full theme, then enable **EctoplasmDev**.
4. To test with a personal BackgroundManager wallpaper, uncomment `--spook-background-image: var(--bgm-url);` in `src/abstracts/_configuration.scss`. The watcher also regenerates both public CSS files with that setting.

## Test in Discord

1. After the development theme reloads, repeat the affected interaction. Move the pointer for hover states and use the keyboard for focus states.
2. For Collapsible UI, check the collapsed and permanently expanded panels, then move the pointer to reveal and dismiss the temporary overlay.
3. If you changed the build script while the watcher was running, stop and restart the watcher.

## Before release

1. Stop the watcher with `Ctrl+C`.
2. Restore the shipped background defaults in `src/abstracts/_configuration.scss` by commenting out any personal wallpaper override.
3. Run `npm run build`, then `npm run release:check`. Check that both generated CSS files use the shipped defaults.
4. To return to the public theme, disable **EctoplasmDev** and enable **Ectoplasm**.
