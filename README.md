# Šém

Roguelike z bájného podzemí Čech pro iPhone i počítač. Jsi golem složený z toho, co vytěžíš. Rozpadneš se na kusy do nepřátel, složíš se jinde a doneseš domů suroviny na lepší tělo.

**Hrát:** https://michalkrausino.github.io/sem/

Na iPhonu otevři adresu v Safari, klepni na Sdílet a vyber Přidat na plochu. Hra se pak spustí bez lišt a funguje i bez internetu.

## Jak se hraje

- **Levý palec** běhá. Pěsti buší samy, když je někdo nebo nějaká ruda blízko.
- **Pravý palec** rozpad: ťuknutím vybuchneš kolem sebe, tažením se přeneseš daným směrem. Kdo ťukne přesně ve chvíli, kdy se skládá, rozpadne se znovu zadarmo.
- **Tělo je život.** Každá rána urazí kus. Bez kusů zbude jen šém a další rána ho zničí.
- Co sebereš, to ti zůstane, i když padneš.

Na počítači: W A S D pohyb, mezerník nebo klik rozpad, Shift nebo pravé tlačítko přenos k myši, Q a E schopnosti, Esc pauza.

## Z čeho je hra složená

| Složka | Co v ní je |
| --- | --- |
| `src/sim` | pravidla bez grafiky: jeskyně, golem, nepřátelé, vlny, slova; hraje je i robot |
| `src/gfx` | vlastní WebGL 2 engine: mapa světla, stíny vržené golemem, tuhé díly na pružinách, jiskry |
| `src/ui`, `src/app` | ovládání, obrazovky, ukládání |
| `src/audio`, `music` | zvuky vyrobené z šumu a znějících těles, hudba |
| `art` | sochaření dílů a malování povrchů v C++ |
| `test` | robot, který hraje celé výpravy, a snímky obrazovek |

Sestavení: `sh tools/build.sh`, celá stránka: `python3 tools/site.py`, vydání: `sh tools/deploy.sh "co je nového"`. Vyvážení: `node test/hraj.mjs solid tezba 3 1 8`.

## Zdroje

Ikony: [game-icons.net](https://game-icons.net) (Lorc, Delapouite, Skoll a další), CC BY 3.0. Písma: New Rocker a Eczar, OFL. Modely, povrchy, zvuky, hudba, příběh i pravidla jsou původní.
