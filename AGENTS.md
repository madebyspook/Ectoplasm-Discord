# Ectoplasm Discord

A custom BetterDiscord theme within the Made by Spook ecosystem, featuring dark translucent surfaces, customizable accents, and neon glow.

## Architecture

- `src/main.scss` — Ordered SCSS entry point. Preserve module order.
- `src/abstracts/` — Design tokens, configuration, and shared mixins.
- `src/abstracts/_classes.scss` — Semantic aliases for generated Discord classes.
- `src/sections/` — Styling grouped by Discord interface area.
- `src/loader.scss` — SCSS entry point for the loader's user configuration.
- `scripts/build.mjs` — Production and development theme generation.
- `Ectoplasm.theme.css` — Generated remote theme loader.
- `dist/Ectoplasm.css` — Generated hosted stylesheet.

## Styling

- Preserve the established visual identity, layout, and behavior unless explicitly requested otherwise.
- Preserve semantically distinct `--spook-*` variables and reuse existing mixins.
- Scope selectors to their intended interface area. Avoid unintended changes to specificity, declaration order, `!important`, and cascade behavior.
- Inspect the live Discord DOM, relevant states, and winning computed styles before changing selectors. Prefer stable identifiers where reliable and define generated classes as semantic aliases.
- Keep styling rules in their owning section and verify selectors do not affect neighboring components.
- Preserve BackgroundManager integration, wallpaper configuration, and macOS Vibrancy.
- Preserve Collapsible UI's permanently expanded panels and blurred temporary overlays.

## Development

- Use the existing local Dart Sass dependency.
- Preserve the remote-loader architecture, public filenames, and GitHub Pages URLs.
- Write the installed development theme in place. Atomic replacement can cause BetterDiscord to unload it. Repository-generated outputs may use atomic replacement.
- Use temporary fixtures for tooling tests, never the user's actual BetterDiscord themes directory.
- Both regular and development builds regenerate the public artifacts from the current source configuration.
- Keep the uncommented `--spook-background-image: var(--bgm-url);` declaration in `src/abstracts/_configuration.scss` local. Before pushing, verify the outgoing diff excludes the active override in both the source configuration and the generated public CSS. Build public artifacts for release with the shipped defaults.
- Version references: `package.json`, `package-lock.json`.
- See [DEVELOPMENT.md](DEVELOPMENT.md) for manual setup and testing.

## Validation

- Use `npm run build` for generation and `npm run check` for read-only validation of generated outputs and metadata. Run applicable checks once after completing changes.
- After reloading the development theme, verify affected interactions in the live Discord client, including actual pointer movement for hover states.
- When changing Collapsible UI, verify collapsed and permanently expanded states, then use pointer movement to check temporary overlay reveal and dismissal.
- For appearance-preserving refactors, compare compiled CSS against a baseline, excluding metadata and comment differences.
- Keep [COVERAGE.md](COVERAGE.md) limited to outstanding styling gaps, unverified states, and blocked checks. Include short reproduction steps or prerequisites where useful and remove verified resolved items.

## Distribution

- A release tag does not freeze the remotely hosted stylesheet.
- Do not change hosting infrastructure or GitHub Pages configuration without explicit approval.
- Do not choose or add a license without explicit approval.
