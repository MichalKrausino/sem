# ŠÉM — plán hry (roguelike, iPhone na šířku)

## Zadání a Michalovy odpovědi (26. 12. 2026)
- Špičková, velmi chytlavá roguelike na iPhone; ne klasika, nový styl, velmi dynamická; ovládání naprosto intuitivní.
- Progres z vln nepřátel; po smrti zůstanou suroviny; z nich výroba; věci i padají. Rarity: Common, Rare, Epic, Legendary, Mastery. Sety. Výpravy jako v Deep Rock Galactic: předem vím, co kde padá a s jakou šancí. Nejde dohrát hned.
- JÁDRO: golem složený z toho, co vytěží. Víc kusů = větší, silnější, víc života. ROZPAD: rozletí se na kusy a složí se jinde. Zásah kusy uráží.
- SVĚT: bájné podzemí Čech (Rudolf II., alchymie, permoníci, vodník, Krakonoš; Praha, Kutná Hora, Jáchymov, Macocha…).
- DRŽENÍ: na šířku, oběma palci. Levý běhá. PRAVÝ: rozpad (ťuk = výbuch kolem, tah = přenos směrem) + dvě schopnosti z výbavy. Pěsti buší samy.
- VZHLED: tma, kterou rozsvěcuješ ty (žhavé praskliny, krystaly, ohně, záblesky).
- HUDBA: středověké nástroje (dudy, cimbál, niněra) s tvrdým rytmem, přidává podle divokosti boje.
- DÉLKA: různě podle mise (5 až 15 min), delší = lepší kořist. SMRT: nechám si všechno, co jsem sebral, přijdu jen o odměnu za splnění.
- VÝROBA: rarita podle viditelných šancí, každý kus jde povýšit surovinami až na Mastery.
- OBTÍŽNOST: rozjezd v pohodě, pak přituhuje bez stropu. Drží ho: lov na kusy a sety, nové kombinace v každé výpravě, rostoucí základna, bossové a obtížnosti.
- JMÉNO: Šém. Repo MichalKrausino/sem (veřejné, souhlas dal), web michalkrausino.github.io/sem. Nejdřív základ na vyzkoušení, pak zbytek.
- Z dřívějška: vadil mu výběr prstem; i nejlehčí obtížnost Výhně byla moc těžká; artefakt nešel na celou obrazovku; iPhone 402x874 bodů, iOS 27, MacBook Air M2.

## Technika
TS (strict) -> esbuild -> web/. Simulace src/sim bez DOM, krok 1/60 s, vlastní RNG, hraje ji i robot v Node. WebGL2 vlastní engine. UI = DOM nad plátnem. Česky.
Svět: 1 j. = 1 m, sim x,y = zem, render X,Z (y sim -> Z, k divákovi), Y nahoru. Všechno je z tuhých dílů (golem, nepřátelé, kulisy) -> instancování.
