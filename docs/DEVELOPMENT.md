# Development

## Commands

| Command | Description |
| --- | --- |
| `node scripts/build.mjs --watch --dev` | Start development watcher |
| `npm run build` | Build theme |
| `Cmd + Option + I` | Open Discord DevTools |

## Setup

- Disable **Ectoplasm** and enable **EctoplasmDev**.
- Uncomment in `src/abstracts/_configuration.scss`:
  `--spook-background-image: var(--bgm-url);`

## Before Release

- Stop the watcher.
- Comment out the personal background override.
- Rebuild the theme.
- Switch back to Ectoplasm.

# Themes for inspiration

- https://github.com/ClearVision/ClearVision-v7
- https://github.com/DiscordStyles/DarkMatter
- https://github.com/PlusInsta/discord-plus/
- https://github.com/puckzxz/NotAnotherAnimeTheme