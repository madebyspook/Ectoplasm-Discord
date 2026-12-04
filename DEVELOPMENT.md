# Development

Use Node.js 22 or newer and npm. Install BetterDiscord before testing in Discord.

## Commands

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the locked dependencies. |
| `npm run watch -- --dev` | Watch for changes and update the installed development theme on macOS. |
| `npm run watch -- --dev --themes-dir "<path>"` | Use an existing BetterDiscord themes folder on any platform. |
| `npm run build` | Generate the public loader and stylesheet. |
| `npm run release:check` | Check generated files and run builder tests. |
| `⌘ + ⌥ + I` | Open Discord DevTools on macOS when enabled. |

## Set up local testing

1. Run `npm ci` from the repository root.
2. Start the development watcher. If it cannot find the themes folder, open **Discord → Settings → BetterDiscord → Themes → Open Themes Folder** and pass that path with `--themes-dir`.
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
