# Portfolio

Fabbeiru's website: [fabbeiru.github.io/Portfolio](https://fabbeiru.github.io/Portfolio/)

![Preview](assets/preview.png)

## Development

```bash
npm install
npm run build   # compiles src/ into build/script.js and build/style.css
```

`src/` is the source of truth (JS modules, CSS split by domain); `build/script.js` and
`build/style.css` are the generated files GitHub Pages actually serves, and need to stay
committed and rebuilt before each push. `assets/` holds static images only (logos, project
screenshots) — nothing in it is generated. See [docs/aprendizaje.md](docs/aprendizaje.md) for
notes on the concepts and decisions behind the project.
