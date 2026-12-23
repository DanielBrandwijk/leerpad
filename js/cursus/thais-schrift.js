// Het Thaise schrift: letters, klinkers, toonregels en schriftlessen. Klankschrift: elke lettergreep eindigt op een tooncijfer:
// 0 midden, 1 laag, 2 dalend, 3 hoog, 4 stijgend.
// {P} = beleefdheidswoord, {Q} = idem na een vraag, {I} = ik. Die hangen af van de spreker.

export const TONEN = [
  { naam: 'midden', uitleg: 'vlak, op je gewone spreekhoogte', d: 'M2 10H38', f: [150, 148] },
  { naam: 'laag', uitleg: 'vlak en lager dan je gewone stem', d: 'M2 13C12 16 26 17 38 17', f: [130, 112] },
  { naam: 'dalend', uitleg: 'hoog beginnen en omlaag, zoals een stellig “já!”', d: 'M2 5C12 1 20 3 38 17', f: [185, 200, 115] },
  { naam: 'hoog', uitleg: 'hoog, met aan het eind nog iets omhoog', d: 'M2 7C16 7 28 6 38 2', f: [175, 178, 205] },
  { naam: 'stijgend', uitleg: 'laag beginnen en omhoog, zoals een vragend “ja?”', d: 'M2 13C12 19 22 17 38 3', f: [128, 110, 185] },
];

export const KLASSEN = { m: 'midden', h: 'hoog', l: 'laag' };

// letter | naamwoord | klankschrift | betekenis | beginklank | eindklank | klasse
const LETTERS = `
ก|ไก่|kai1|kip|k|k|m
ข|ไข่|khai1|ei|kh|k|h
ค|ควาย|khwaai0|buffel|kh|k|l
ฆ|ระฆัง|ra3-khang0|bel|kh|k|l
ง|งู|ngoeh0|slang|ng|ng|l
จ|จาน|tjaan0|bord|tj|t|m
ฉ|ฉิ่ง|tsjing1|bekkentjes|tsj||h
ช|ช้าง|tsjaang3|olifant|tsj|t|l
ซ|โซ่|soo2|ketting|s|t|l
ฌ|เฌอ|tsjəə0|boom|tsj||l
ญ|หญิง|jing4|vrouw|j|n|l
ฎ|ชฎา|tsja3-daa0|danskroon|d|t|m
ฏ|ปฏัก|pa1-tak1|prikstok|t|t|m
ฐ|ฐาน|thaan4|voetstuk|th|t|h
ฑ|มณโฑ|mon0-thoo0|Montho, een koningin uit het Ramakien|th|t|l
ฒ|ผู้เฒ่า|phoeh2-thao2|oude man|th|t|l
ณ|เณร|neen0|jonge monnik|n|n|l
ด|เด็ก|dek1|kind|d|t|m
ต|เต่า|tao1|schildpad|t|t|m
ถ|ถุง|thoeng4|zak|th|t|h
ท|ทหาร|tha3-haan4|soldaat|th|t|l
ธ|ธง|thong0|vlag|th|t|l
น|หนู|noeh4|muis|n|n|l
บ|ใบไม้|bai0-maai3|blad|b|p|m
ป|ปลา|plaa0|vis|p|p|m
ผ|ผึ้ง|phʉng2|bij|ph||h
ฝ|ฝา|faa4|deksel|f||h
พ|พาน|phaan0|offerschaal|ph|p|l
ฟ|ฟัน|fan0|tand|f|p|l
ภ|สำเภา|sam4-phao0|zeilschip|ph|p|l
ม|ม้า|maa3|paard|m|m|l
ย|ยักษ์|jak3|reus|j|j|l
ร|เรือ|rʉa0|boot|r|n|l
ล|ลิง|ling0|aap|l|n|l
ว|แหวน|wèèn4|ring|w|w|l
ศ|ศาลา|saa4-laa0|paviljoen|s|t|h
ษ|ฤๅษี|rʉʉ0-sie4|kluizenaar|s|t|h
ส|เสือ|sʉa4|tijger|s|t|h
ห|หีบ|hiep1|kist|h||h
ฬ|จุฬา|tjoe1-laa0|vlieger|l|n|l
อ|อ่าง|aang1|kom||​|m
ฮ|นกฮูก|nok3-hoehk2|uil|h||l`;

// teken met อ als stille drager | klank | uitleg
const KLINKERS = `
อา|aa|lang, zoals in “maan”. Staat rechts van de medeklinker.
อี|ie|lang, zoals in “vier”. Staat boven de medeklinker.
อิ|i|kort, tussen “pit” en “piet” in. Staat boven de medeklinker.
อู|oeh|lange oe, zoals in “boer”. Staat onder de medeklinker.
อุ|oe|korte oe, zoals in “boek”. Staat onder de medeklinker.
เอ|ee|lang, een ee zonder j-klank aan het eind. Staat vóór de medeklinker, maar je spreekt hem erna uit.
แอ|èè|lang, zoals in “crème”. Staat vóór de medeklinker.
โอ|oo|lang, een oo zonder w-klank aan het eind. Staat vóór de medeklinker.
อะ|a|kort en afgebroken, zoals in “dat”. Staat aan het eind van een lettergreep.
อัน|an|korte a tussen twee medeklinkers: het boogje erboven is de a. Hier met น erachter.
ไอ|ai|zoals “ai” in “Thai”. Staat vóór de medeklinker.
ใอ|ai|klinkt precies als ไ, maar komt in maar twintig woorden voor.
เอา|ao|korte a die naar oe glijdt. Staat om de medeklinker heen.
อำ|am|“am” in één teken.
ออ|òò|lang, zoals in “roze”. De letter อ is hier zelf de klinker.
อึ|ʉ|kort: zeg “oe” met brede lippen, alsof je lacht.
อือ|ʉʉ|dezelfde klank, maar lang. Zonder eindmedeklinker komt er een extra อ achter.
เออ|əə|lang, de klank van “de” maar dan aangehouden.
เอีย|ia|van ie naar a, zoals in “Mia”.
เอือ|ʉa|van ʉ naar a.
อัว|oea|van oe naar a. Tussen twee medeklinkers blijft alleen ว over.`;

export const regels = (t) => t.trim().split('\n').map((r) => r.split('|'));

export const LETTER = Object.fromEntries(regels(LETTERS).map(([ch, th, rom, nl, klank, eind, klas]) =>
  [ch, { id: 'l:' + ch, t: 'l', ch, th, rom, nl, klank, eind: (eind || '').replace(/\u200b/g, ''), klas }]));
export const KLINKER = Object.fromEntries(regels(KLINKERS).map(([ch, klank, uitleg]) =>
  [ch, { id: 'k:' + ch, t: 'k', ch, klank, uitleg }]));

export const MERKEN = [
  ['่', 'mai eek'], ['้', 'mai thoo'], ['๊', 'mai trie'], ['๋', 'mai tjat-ta-waa'],
];
// Toon per klasse: zonder teken en open, zonder teken en gesloten (kort/lang), dan met de vier tekens.
export const TOONREGELS = [
  ['midden', 0, [1, 1], [1, 2, 3, 4]],
  ['hoog', 4, [1, 1], [1, 2, null, null]],
  ['laag', 0, [3, 2], [2, 3, null, null]],
];
export const CIJFERS = '๐๑๒๓๔๕๖๗๘๙';

// Schriftlessen: titel, uitleg, nieuwe tekens, leeswoorden
export const SCHRIFT = [
['De eerste vier letters', 'Thais lees je van links naar rechts, zonder spaties tussen woorden. Bijna elke letter begin je bij het rondje. Elke medeklinker heeft een naam met een woord erbij, zoals “k van kip”. En elke medeklinker hoort bij een klasse (midden, hoog of laag), die later de toon bepaalt.', 'ก จ ด ต อา', `
กา|kaa0|kraai
ตา|taa0|oog
ตาก|taak1|te drogen hangen
จาก|tjaak1|uit, vanaf`],
['Drie erbij, en de ie', 'De letter อ heeft zelf geen klank. Hij draagt een klinker als het woord met een klinker begint. Let op: ป is een p zonder luchtstootje, zoals in het Nederlandse “pan”.', 'บ ป อ อี อิ', `
ดี|die0|goed
ปี|pie0|jaar
ตี|tie0|slaan
อา|aa0|tante of oom (jonger dan je vader)
ปีก|piek1|vleugel
ปิด|pit1|sluiten, dicht`],
['Zachte klanken', 'Deze letters zijn van de lage klasse. Aan het eind van een woord klinkt ร als een n.', 'น ม ย ร', `
มา|maa0|komen
มี|mie0|hebben, er is
นา|naa0|rijstveld
ยา|jaa0|medicijn
นาน|naan0|lang (tijd)
ยาย|jaai0|oma (moeders moeder)
อาย|aai0|verlegen`],
['Slangen en de oe', 'ง is de ng van “zing”, maar in het Thais kan een woord er ook mee beginnen. Oefen: zeg “zingen” en laat steeds meer van het begin weg.', 'ล ว ง อู อุ', `
งู|ngoeh0|slang
ดู|doeh0|kijken
ปู|poeh0|krab
ลุง|loeng0|oom
วาง|waang0|neerleggen
ยุง|joeng0|mug
งาน|ngaan0|werk`],
['Klinkers die vooropstaan', 'Deze drie klinkers schrijf je vóór de medeklinker, maar je leest ze erna. เ + ล is dus “lee”.', 'เอ แอ โอ', `
เวลา|wee0-laa0|tijd
แดง|dèèng0|rood
แกง|kèèng0|curry
แปด|pèèt1|acht
โต|too0|groot worden
โมง|moong0|uur (kloktijd)`],
['Hoge klasse', 'Een open lettergreep met een letter uit de hoge klasse krijgt vanzelf een stijgende toon. ข en ถ hebben een luchtstootje: houd je hand voor je mond, je moet het voelen.', 'ข ส ห ถ', `
ขา|khaa4|been
หา|haa4|zoeken
หู|hoeh4|oor
สี|sie4|kleur
สาม|saam4|drie
ถาม|thaam4|vragen
ขาย|khaai4|verkopen`],
['Lage klasse met een zuchtje', 'ค klinkt net als ข, en ท net als ถ. Het verschil is de klasse, en dus de toon.', 'ค ช ซ ท พ', `
ชา|tsjaa0|thee
ทาง|thaang0|weg, route
ชาม|tsjaam0|kom
พูด|phoeht2|spreken
ซีด|siet2|bleek
คาง|khaang0|kin`],
['Korte klinkers', 'Staan er twee medeklinkers naast elkaar zonder klinker, dan lees je er een korte o tussen: คน is “khon”.', 'อะ อัน', `
คน|khon0|mens
นม|nom0|melk
รถ|rot3|auto
วัน|wan0|dag
รัก|rak3|houden van
วัด|wat3|tempel
จะ|tja1|zullen`],
['Hoge klasse, deel twee', 'ศ klinkt als ส. Het Thais heeft vaak meerdere letters voor één klank, omdat veel woorden uit het Sanskriet komen.', 'ผ ฉ ฝ ศ', `
ผม|phom4|ik (man), haar
ฉัน|tsjan4|ik
ฝน|fon4|regen
ผัก|phak1|groente
ฝาก|faak1|achterlaten, in bewaring geven
ศาลา|saa4-laa0|paviljoen`],
['Lage klasse, deel twee', 'Let op het verschil tussen de tweelingen: ฝ en ฟ, ผ en พ. Bij de hoge letters zit het eerste rondje aan de binnenkant.', 'ฟ ภ ธ ฮ ษ', `
ฟัง|fang0|luisteren
ฟัน|fan0|tand
ธง|thong0|vlag
ภาพ|phaap2|plaatje, beeld
ภาษา|phaa0-saa4|taal`],
['Ai, ao en am', 'ไ en ใ klinken precies hetzelfde. De meeste woorden gebruiken ไ.', 'ไอ ใอ เอา อำ', `
ไป|pai0|gaan
ไฟ|fai0|vuur, licht
ใจ|tjai0|hart, geest
เขา|khao4|hij, zij; berg
ทำ|tham0|doen, maken
ดำ|dam0|zwart
ไทย|thai0|Thais`],
['De brede klinkers', 'ʉ bestaat niet in het Nederlands. Zeg “oe”, houd je tong stil en trek je lippen breed.', 'ออ อึ อือ เออ', `
รอ|ròò0|wachten
นอน|nòòn0|slapen, liggen
มือ|mʉʉ0|hand
คืน|khʉʉn0|nacht; teruggeven
ดึก|dʉk1|laat op de avond
ลึก|lʉk3|diep
เธอ|thəə0|jij, zij`],
['Dubbelklanken', 'Tussen twee medeklinkers wordt –ัว korter geschreven: alleen de ว blijft staan, zoals in สวน.', 'เอีย เอือ อัว', `
เรือ|rʉa0|boot
เดือน|dʉan0|maand
เขียน|khian4|schrijven
เรียน|rian0|leren
วัว|woea0|koe
หัว|hoea4|hoofd
สวน|soean4|tuin`],
['Toontekens', 'De vier toontekens staan boven de medeklinker. Welke toon je krijgt, hangt af van het teken én de klasse: ข้าว (hoog) en น้ำ (laag) hebben hetzelfde teken, maar een andere toon. De hele tabel vind je bij Naslag.', '', `
ไก่|kai1|kip
บ้าน|baan2|huis
แม่|mèè2|moeder
ข้าว|khaaw2|rijst
น้ำ|naam3|water
ร้อน|ròòn3|heet
ห้า|haa2|vijf
โต๊ะ|to3|tafel
ตั๋ว|toea4|kaartje`],
['Stille ห en medeklinkerparen', 'Een ห vóór een lage letter spreek je niet uit. Hij maakt van die letter een hoge, dus met een andere toon: มา is komen, หมา is hond.', '', `
หมา|maa4|hond
หมู|moeh4|varken
หนู|noeh4|muis
ปลา|plaa0|vis
ครู|khroeh0|leraar
ตรง|trong0|recht
กลัว|kloea0|bang zijn
พระ|phra3|monnik`],
['Zeldzame letters', 'De laatste tien. Je komt ze vooral tegen in namen en deftige woorden, dus herkennen is genoeg. Een letter met ์ erboven spreek je niet uit. (ฃ en ฅ bestaan ook, maar worden niet meer gebruikt.)', 'ณ ญ ฐ ฆ ฎ ฏ ฑ ฒ ฌ ฬ', `
คุณ|khoen0|jij, u
หญิง|jing4|vrouw
รัฐ|rat3|staat
กีฬา|kie0-laa0|sport
เบียร์|bia0|bier`],
];
