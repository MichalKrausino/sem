# Šém

Roguelike z bájného podzemí Čech pro iPhone i počítač. Jsi golem složený z toho, co vytěžíš. Rozpadneš se na kusy do nepřátel, složíš se jinde a doneseš domů suroviny na lepší tělo.

**Hrát:** https://michalkrausino.github.io/sem/

Na iPhonu otevři adresu v Safari, klepni na Sdílet a vyber Přidat na plochu. Hra se pak spustí bez lišt a funguje i bez internetu.

## Jak se hraje

- **Levý palec** běhá. Pěsti buší samy, když je někdo nebo nějaká ruda blízko.
- **Pravý palec** rozpad: ťuknutím vybuchneš kolem sebe, tažením se přeneseš daným směrem. Kdo ťukne přesně ve chvíli, kdy se skládá, rozpadne se znovu zadarmo.
- **Dvě schopnosti** vedle rozpadu dává šém a srdce, které máš na sobě.
- **Tělo je život.** Každá rána urazí kus. Bez kusů zbude jen šém a další rána ho zničí.
- Co sebereš, to ti zůstane, i když padneš.
- V Inventáři a na stránce stylu golema otočíš tažením.

Na počítači: W A S D pohyb, mezerník nebo klik rozpad, Shift nebo pravé tlačítko přenos k myši, Q a E schopnosti, Esc pauza a zpět.

## Co ve hře je

7 krajů a bezedná Hranická propast, 5 druhů výprav, lov na pány krajů a denní výprava. **40 stylů hraní a pro každý čtyři sady**, dohromady 160 sad a 800 kusů: nekromant, štítonoš, zloděj, mág, stavitel děl, pán krys, upír, bard, druid, drak a další. Každý styl jde hrát od začátku v prosté sadě, pak přijde cechovní, mistrovská a bájná. Každá je silnější, vypadá jinak a umí něco navíc. Starší kus jde překovat do lepší sady a nechá si vzácnost i úroveň. K tomu 25 kusů, které se hodí ke každému stylu, 16 relikvií, 42 znaků (z toho 10 zákonů, které mění pravidla) a 90 slov do šému včetně 16 spojených. Pět stupňů vzácnosti: Common, Rare, Epic, Legendary, Mastery. Všechno, co může padnout, je vidět předem i se šancí.

## Z čeho je hra složená

| Složka | Co v ní je |
| --- | --- |
| `src/sim` | pravidla bez grafiky: jeskyně, golem, nepřátelé, vlny, slova, znaky, společníci; hraje je i robot |
| `src/meta` | pravidla mezi výpravami: nabídka, ceny, výroba, úkoly |
| `src/gfx` | vlastní WebGL 2 engine: světlo golema se stínovou mapou, objemová mlha se světelnými pruhy, kaluže s odleskem, tuhé díly na pružinách, plášť z látky, srázy do hlubiny |
| `src/ui`, `src/app` | ovládání, obrazovky, ukládání, záloha postupu, chod bez internetu |
| `src/audio` | zvuky v prostoru; hudba hraje živě takt po taktu podle divokosti boje |
| `music` | výroba nástrojů a zvuků v Pythonu |
| `blender` | všechny tvary, povrchy a obrázky: sochy popsané v Pythonu, vlastní sochař v C++, ruční malba a pečení v Blenderu |
| `test` | robot, který hraje celé výpravy i celé kariéry, a snímky obrazovek |

Sestavení: `sh tools/build.sh`, celá stránka: `python3 tools/site.py`, vydání: `sh tools/deploy.sh "co je nového"`. Zvuky a nástroje: `sh tools/zvuk.sh`. Tvary a povrchy: `sh tools/svet.sh` (upeče jen to, co se změnilo). Soubory na webu mají v názvu otisk obsahu, takže aktualizace stáhne jen to, co se změnilo.

| Zkouška | Co ukáže |
| --- | --- |
| `node test/hraj.mjs solid tezba 3 1 8` | robot odehraje osm výprav |
| `node test/sila.mjs 10 745 solid tezba 8 12` | kolik výprav vyhraje s danou silou v dané hodině |
| `node test/sady.mjs sady 6 8 1` | všech čtyřicet stylů za stejných podmínek (`T=1` až `4` vybere sadu) |
| `node test/ekonomika.mjs 40 1` | jak rychle roste výbava během čtyřiceti hodin hraní |
| `node test/jeskyne.mjs` | jestli se dá v každé síni všude dojít |
| `node test/nahoda.mjs 200 1` | náhodná výbava, znaky, slova a výpravy: nic nesmí spadnout ani uváznout |
| `node test/ui.mjs test/cela.mjs` | totéž i s obrazem, zvukem a ukazateli |
| `node test/ui.mjs test/opice.mjs` | náhodné klepání po dílně |
| `node test/ui.mjs test/dotyk.mjs` | prsty: každé tlačítko pěti způsoby klepnutí, posouvání seznamů, držení a oba palce v boji (`CO=ruce` jen skutečné dotyky, `PART=0/3` třetina obrazovek) |
| `node test/ui.mjs test/mira.mjs` | malá tlačítka, uříznutá slova a překryvy na čtyřech velikostech telefonu |
| `node test/hudba.mjs vse "0,1,2,3" 8` | písně jako WAV |
| `node test/aktualizace.mjs` | chod bez internetu a velikost aktualizace |
| `STEPS=kroky.mjs node test/wk.mjs` | totéž v jádru Safari |

## Zdroje

Ikony: [game-icons.net](https://game-icons.net) (Lorc, Delapouite, Skoll a další), CC BY 3.0. Písma: New Rocker a Eczar, OFL. Nahrávky části nástrojů: Versilian Studios (VCSL a VSCO 2 Community Edition), CC0. Modely a povrchy (tvořené v Blenderu), dudy, niněra, cimbál a sbor, písně, zvuky, příběh i pravidla jsou původní.
