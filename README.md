# For friends

MetorS's own Deadlock mods, installable and updatable straight from
[Deadlock Mod Manager](https://deadlockmods.app/) (DMM).

Friends: open https://claudingitup.github.io/forfriends/ and follow the steps there.

## Layout

- `docs/` is the published site (GitHub Pages, `main` branch, `/docs` folder):
  `dmm-source.json` (DMM source descriptor), `catalog.json`, `mods/*.json`,
  `files/<mod>/<version>/*.zip`, `media/`, and `index.html` (friend page with
  the add-source and install buttons).
- `docs/hero-themes/` is the hero theme song maker (one self-contained page that builds a
  hero select music VPK in the browser). The generator never rewrites it; the main page links
  to it through `"tools"` in `tools/mods_config.json`.
- `tools/` holds the generator. Never edit `docs/` by hand; rebuild it:

```sh
python3 tools/rebuild.py                            # page, text or style changes
python3 tools/rebuild.py my-mod=/folder/with/zips   # a new mod or a new version
```

**Adding a mod? Read [CLAUDE.md](CLAUDE.md) first** (and have your Claude read it). It says how the
page has to look and lists every step. The build refuses a card that does not match.
