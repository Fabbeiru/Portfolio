# Portfolio

Fabbeiru's website: [fabbeiru.github.io/Portfolio](https://fabbeiru.github.io/Portfolio/)

![Preview](assets/preview.png)

## Development

```bash
npm install
npm run build   # compiles src/ into build/ (script.js, theme-init.js, style.css, fonts/)
```

`src/` is the source of truth (JS modules, CSS split by domain); everything in `build/`
(scripts, stylesheet and self-hosted fonts) is generated and is what GitHub Pages actually serves, and needs to stay
committed and rebuilt before each push. `assets/` holds static images only (logos, project
screenshots) — nothing in it is generated. See [docs/aprendizaje.md](docs/aprendizaje.md) for
notes on the concepts and decisions behind the project.
