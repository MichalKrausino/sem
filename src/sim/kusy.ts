// Things that belong to no set: each has one trick of its own and can be worn with anything.
import { nb } from './sady.js';
import type { Base } from './items.js';
const X = (id: string, slot: Base['slot'], n: string, region: number, d: string, o: Partial<Base> = {}): Base => ({ id: 'x_' + id, slot, n, region, d: nb(d), ...(slot === 'srdce' ? {} : { mesh: `${{ hlava: 'hlava', trup: 'trup', pesti: 'pest', nohy: 'noha' }[slot as 'hlava']}_${id}` }), ...o });
const F = (id: string): Partial<Base> => ({ flag: 'x_' + id });
export const KUSY: Base[] = [
  X('lampa', 'hlava', 'Havířská lampa', 0, 'Svítíš dál do tmy a z žil padá o 25 % víc rudy.', { ...F('lampa'), add: { ore: 0.25 } }),
  X('sasek', 'hlava', 'Šašková čepice', 0, 'Každý desátý mrtvý vybuchne jako ohňostroj.', F('sasek')),
  X('kohout', 'hlava', 'Kohoutí hlava', 1, 'Každých 10 s zakokrhá a všichni blízko na 1,5 s ztuhnou.', F('kohout')),
  X('houba', 'hlava', 'Houbový klobouk', 2, 'Když se složíš, vyrostou kolem tebe tři houby. Za chvíli prasknou a otráví, kdo stojí blízko.', F('houba')),
  X('zelezna', 'hlava', 'Železná maska', 4, 'Rány bolí o 12 % míň a žádná ti nevezme víc než dva kusy těla.', { ...F('zelezna'), add: { armor: 0.12 } }),
  X('sud', 'trup', 'Sud piva', 0, 'Když tě zraní, vyšplíchne pivo a všichni blízko se 2 s motají.', F('sud')),
  X('kozich', 'trup', 'Medvědí kožich', 1, 'Kusy těla vydrží o polovinu víc, ale běháš o 5 % pomaleji.', { add: { tough: 0.5, speed: -0.05 } }),
  X('kamna', 'trup', 'Kamna na zádech', 2, 'Každých 7 s kolem tebe vyšlehne kruh ohně.', { words: { salamandr: 1 } }),
  X('ul', 'trup', 'Včelí úl', 3, 'Když tě zraní, vyletí pět včel a každá si najde cíl.', F('ul')),
  X('umiracek', 'trup', 'Umíráček', 5, 'Každých 13 s zazní zvon a omráčí všechny blízko.', { words: { zvon: 1 } }),
  X('kladiva', 'pesti', 'Kovářská kladiva', 0, 'Poctivá a těžká. Každý třetí úder vykřeše jiskry a zapálí.', { weapon: 'kovar' }),
  X('prak', 'pesti', 'Praky', 0, 'Místo pěstí střílíš kamení na dálku.', { weapon: 'prak' }),
  X('retezy', 'pesti', 'Řetězy', 1, 'Dosáhnou daleko a seberou celý půlkruh.', { weapon: 'retez' }),
  X('vrtaky', 'pesti', 'Důlní vrtáky', 2, 'Vrtají bez přestání. Žílu vytěžíš dvakrát rychleji.', { weapon: 'vrtak' }),
  X('rampouchy', 'pesti', 'Rampouchy', 4, 'Házíš led na dálku. Zpomaluje a někdy zmrazí.', { weapon: 'rampouch' }),
  X('pera', 'nohy', 'Pružiny', 0, 'Přenos doletí o třetinu dál a dopad dá o čtvrtinu víc.', F('pera')),
  X('boty', 'nohy', 'Sedmimílové boty', 1, 'Běháš o 20 % rychleji.', { add: { speed: 0.2 } }),
  X('brusle', 'nohy', 'Brusle', 2, 'Kudy běžíš, tam za tebou zůstává led.', F('brusle')),
  X('kola', 'nohy', 'Kola od kočáru', 3, 'V běhu srazíš každého, kdo je menší než ty.', F('kola')),
  X('koule', 'nohy', 'Vězeňské koule', 5, 'Dopad po přenosu je o 80 % silnější a o 30 % širší.', { words: { lavina: 2 } }),
  X('hrnec', 'srdce', 'Hrnečku, vař!', 0, 'Kaše zaplaví celé okolí.', { abil: 'hrnec', heart: 0xffe2a0 }),
  X('obusek', 'srdce', 'Obušku, z pytle ven!', 0, 'Obušek ví sám, koho má bít.', { abil: 'obusek', heart: 0xd9a05a }),
  X('rakety', 'srdce', 'Ohňostroj', 2, 'Rachejtle si najdou cíl.', { abil: 'rakety', heart: 0xff6ad0 }),
  X('kovadlina', 'srdce', 'Kovadlina z nebe', 3, 'Spadne přesně tam, kam ukážeš.', { abil: 'kovadlina', heart: 0x9fb8d8 }),
  X('medovina', 'srdce', 'Medovina', 4, 'Dodá sílu a zacelí tělo.', { abil: 'medovina', heart: 0xffb02e }),
];
