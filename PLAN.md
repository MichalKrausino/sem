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
Svět: 1 j. = 1 m, sim x,y = zem, render X,Z (y sim -> Z, k divákovi), Y nahoru. Všechno je z tuhých dílů (golem, nepřátelé, kulisy, stěny) -> instancování, jeden atlas pro celý svět. Plášť golema je jediná měkká věc.

## Druhé zadání (26. 12. 2026)
- Maximálně rozšířit obsah, dynamiku, věci a sety. Nepřeplácané, ale s obrovským množstvím možností, kam směřovat: styly hraní, sety, benefity, vedlejší, pasivní a aktivní schopnosti.
- Komplexně zdokonalit grafiku: velmi atmosférická, práce se světlem a stíny na objemové úrovni.
- Postup zůstává (staré uložení se převede v `src/app/save.ts`).

## Třetí zadání (26. 12. 2026)
- Hra běží plynule, ale graficky se mu nelíbila: přepracovat celý vizuál, mapy i všechno ostatní. Když kvalitě pomůže Blender, použít ho.
- Vadilo: golem je hromada kostek, mapy jsou prázdné a stejné, nepřátelé a předměty nemají detail. Nevadila mlha a barevné světlo.
- Styl jako World of Warcraft (ručně malované povrchy, výrazné tvary). Golem je kamenný rytíř: těsná zbroj z kamene a kovu, přilba, plášť, runy. Kamera zůstává.

## Čtvrté zadání (26. 12. 2026, večer)
- Kamera o kus dál (volba Blízko, Dál, Nejdál v Nastavení). Procházel stěnami: obrys síně, u kterého chyběla překážka, je opravený a golem naráží podle své velikosti.
- Málo věcí, stavět šly jen dvě sady: chce různé věci i setové věci. „Nikde tam není inventář.“
- Sad má být hrozně moc a sada je styl hraní: výběrem sady si vybírá, jestli je nekromant, tank, zloděj a tak dále. Každý se v tom má najít.

## Páté zadání (27. 12. 2026)
- „Jeden styl, jedna sada“ nechtěl. Chce hrozně moc stylů a pro každý různé sady, které si postupně buduje: horší, lepší a tak dále.
- Řešení: styl × čtyři sady (I prostá, II cechovní, III mistrovská, IV bájná). Všech 40 stylů jde hrát od začátku, sady II, III a IV otevírají kraje 2, 4 a 6. Kusy různých sad jednoho stylu se sčítají a starší kus jde překovat do lepší sady.

## Jak vznikají tvary
`blender/*.py` popisuje sochy jazykem z `soch.py`. `sochar.cpp` z nich udělá hustou síť se stopami dláta a lehkou síť do hry. `maluj.osl` je v Blenderu nabarví (světlé hrany, tmavé spáry, přechody, škrábance) a `peceni.py` barvu upeče na lehkou síť. `svet.py` všechno složí do stran 2048 x 2048 a do `assets/svet.bin`. `podlahy.py` dělá povrchy podlah a skal, `obrazky.py` obrázky do rozhraní, `ramy.py` kované rámy, pergamen, pečeti, logo a ikonu (spouští se ručně, `ramy.py jmeno`). Obrázek pod načítáním je snímek titulu: `W=932 H=430 D=2 INS=0 node test/ui.mjs test/uvod.mjs`.
Mnoho drobností na jednoduchém tělese (cihly, knihy): `Soch.rough()`, lehká síť je pak jen těleso a drobnosti jsou na něm namalované.
Co se nosí („šatna“), leží mimo hlavní soubor: každá sada má svůj `assets/s_<sada>.bin` s tvary i malbou. Do paměti grafiky jde, jen když to někdo má na sobě nebo to leží na zemi: šestnáct míst na jedné straně atlasu. Telefon si do kopie bez internetu bere jen sady, které má nebo které si prohlédl.
Podoby sad I, III a IV skládá `stupne.py` z ozdob v `ozdoby.py`; sada II je původní podoba z `zbroj.py` a `cechy.py`. Ramena patří k trupu (`rameno_*`). Pět obrázků jedné sady leží v jednom pásu `assets/o_sada-<sada>.webp`.
Změna malby: přepsat `blender/verze.txt`, tím se upeče všechno znovu (na dvou jádrech asi půl hodiny). Stálých stran je málo schválně, každá zabere v telefonu 22 MB; strana kraje se vyměňuje.

## Výbava a možnosti
Osm míst: hlava (kolik kusů unese), trup (odolnost), pěsti (zbraň), nohy (rychlost, zbroj), srdce (rozpad a schopnost), šém (všechno poškození a schopnost), pojivo (co dělají kusy ve vzduchu), společník.
Styl hraní = `SETS[id]` v `src/sim/sady.ts` (40): jméno, role (boj, obrana, střelba, magie, vojsko, lest), obtížnost, čtyři sady a dary za 2, 4 a 5 kusů. Kus je `hlava_mars3`: místo, styl, sada.
Dar je jedna věta s čísly pro čtyři sady ve složených závorkách a pravidla si čísla berou z ní (`w.val('mars4', 1)`), takže text a hra se nemůžou rozejít. Každý dar umí od určité sady něco navíc: za 2 kusy od II, za 4 od III, za 5 od IV. Dar je tak dobrý jako nejslabší kus, který ho drží (`degrees`). Mastery se počítá za dva.
Pravidla stylů jsou v `cechy.ts` a `moc.ts`, jejich zbraně a kouzla v `zbrane.ts`. Síla kusu podle sady 0,9 / 1 / 1,1 / 1,22 (`TMUL`), kdy která padá: `tierAt`.
Ceny: I železo, II stříbro a železo, III cín a měď, IV olovo, rtuť, vltavín a trofeje pána, ke kterému styl patří. Překování stojí jako nový kus a něco navíc za vzácnost.
Kdo styl sleduje, tomu jeho kusy padají častěji a poznají se podle zlaté značky. Slova, která k nasazenému stylu sedí, nabízí šém častěji a mají v rohu znak. Záznam `ways` drží nejvyšší hodinu dokončenou s každým stylem.
Kusy bez sady: 25 (`kusy.ts`), hodí se ke každému stylu.
Kdo styl sleduje, tomu jeho kusy padají častěji. Slova, která k nasazené sadě sedí, nabízí šém častěji a mají v rohu znak. Záznam `ways` drží nejvyšší hodinu dokončenou s každým stylem.
Znaky (Skriptorium): 42 trvalých vlastností za výkony, místo se platí rydly, deset zákonů mění pravidla a platí jen jeden.
Slova do šému: 90, z toho 16 vznikne spojením dvou slov.
Inventář: golem s osmi místy, vedle batoh (řazení, filtr místa a stylu, zámek, překování, hromadné tavení) a suroviny s tím, kde se berou. Pauza na výpravě ukáže, co má na sobě, slova a co našel.

## Progres (čísla ladí roboti a `test/ekonomika.mjs`)
Kus: {id, k základ, r rarita 0-4, lv, a:[vlastnost, hod]}. Strop úrovně 10/20/30/40/50 podle rarity a kovadliny.
Drahokamy = brány rarity: granát -> Epic, vltavín -> Legendary, kámen mudrců (`lapis`) -> Mastery. Přesné ceny: `rarCost`, `upCost`, `craftCost` v `src/meta/meta.ts`.
Obtížnost = hodina orloje bez stropu. Přiměřená síla: `fairPower` v `src/sim/items.ts`. Od 5. hodiny roste zdraví a rány o něco rychleji.
Další hodina se otevře po 1 až 10 dokončených výpravách v té nejvyšší (`hourNeed`; lov a osm pater se počítá dvakrát). Kraje začínají v hodině 1, 2, 4, 6, 9, 12, 15.
Mise: 3 nabídky na kraj, délka 3/5/8 pater, předem vidět šance na konkrétní kusy. Lov (pán kraje) po 3 dokončených výpravách, výhra otevře další kraj.
Základna: Pec, Kovadlina, Skriptorium, Hliniště, Permoníci, Orloj a další.
Páni: Praha Smrtka z orloje · Kutná Hora Kostěný lustr · Krkonoše Krakonoš · Cínovec Cínový generál · Jedová hora Rtuťový dvojník · Březové Hory Požírač · Jílové Zlatý lev · Hranická propast bez konce, pán v každém pátém patře.
Model (zručný hráč): 2. kraj asi za 20 minut, 3. za 1 až 5 h, 7. za 12 až 20 h, první Legendary za 3 až 5 h, první Mastery za 12 až 14 h, celá výbava Mastery za 29 až 43 h.

## Dotyk (stížnost 27. 12.: na mobilu se muselo klepat několikrát)
iPhone neudělá z dotyku klik, když mu někdo odmítne pohyb prstu (stačí pixel), když na skle leží druhý prst nebo když se tlačítko mezitím překreslí. Proto tlačítka dotyk vyhodnocují sama v `src/ui/dotyk.ts` a na klik čekají jen myš, klávesnice a čtečka.
Pravidla: stisk se rozsvítí hned (třída `dotek`, žádné `:active`), zvednutí prstu akci udělá. Snese posun 18 bodů a dopad 14 bodů vedle. V seznamu delší tah posouvá. Delší tah než 36 bodů není klepnutí nikde. Rychlé druhé klepnutí na něco, co se pod prstem teprve objevilo, neplatí. Palec, který jen leží, nic nespustí.
Nové tlačítko dělej přes `btn` nebo `tap`, zavření klepnutím vedle přes `beside`, opakování držením přes `hold`. Nikdy `preventDefault` na `touchmove` nad rozhraním; co se má dát posouvat, musí být `.rol` nebo ve výčtu v `style.css`.

## Hudba
Každý kraj má píseň a čtyři hladiny podle divokosti boje (`src/audio/pisne.ts`, `hudba.ts`), páni mají vlastní. Vzorky nástrojů v `assets/kapela.m4a` (vyrábí `music/nastroje.py`).

## Co se nedá ověřit odsud
Skutečný iPhone (výkon, dotyk, zvuk) a poslech hudby uchem.
