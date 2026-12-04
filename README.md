# Ectoplasm

A dark BetterDiscord theme featuring translucent glass surfaces, electric blue accents, and neon glow effects.

![Ectoplasm Preview](assets/preview.png)

## Installation

1. Install [BetterDiscord](https://betterdiscord.app/).
2. [Download Ectoplasm.theme.css](https://madebyspook.github.io/Ectoplasm-Discord/Ectoplasm.theme.css).
3. Open **Discord → Settings → BetterDiscord → Themes → Open Themes Folder** and place the downloaded file there.
4. Enable **Ectoplasm**.

## Configuration

Open `Ectoplasm.theme.css` in a text editor or BetterDiscord's theme editor to customize its appearance.

- Change `--spook-accent` to customize the accent color.
- Set `--spook-bg-primary` for a solid background, or uncomment one `--spook-background-image` option for a custom or BackgroundManager wallpaper.
- For **macOS Vibrancy**, leave both wallpaper options commented out. In BetterDiscord's Window Preferences, enable **Transparency** and select a macOS Vibrancy effect, then restart Discord. The desktop can show through transparent areas, and CollapsibleUI's temporary overlays lose their blur in this mode.
- Use BetterDiscord's Custom CSS to adjust other theme variables.

Keep the `@import` line intact. Your configuration changes may be overwritten when replacing the theme file.

## Plugin Support

- **[CollapsibleUI](https://betterdiscord.app/plugin/CollapsibleUI)** — Temporarily revealed panels appear as blurred, translucent overlays.
- **[BackgroundManager](https://betterdiscord.app/plugin/BackgroundManager)** — Use wallpapers managed by BackgroundManager as the theme background.
