# Leerpad

Leerapp voor het gezin: elke dag een kwartiertje, met als eerste cursus Thais voor op reis.
Gemaakt door Daniël Brandwijk.

- Gewone HTML en JavaScript, zonder bouwstap. Lokaal: `python -m http.server 8200` in deze map.
- Werkt offline (`sw.js`). Verhoog bij elke uitgave `leerpad-v1` in `sw.js`.
- Voortgang staat op het toestel (`js/opslag.js`) en gaat naar Supabase zodra een ouder is ingelogd (`js/sync.js`).
- Namen, voortgang en reisdata staan alleen in de database, nooit in deze code. Opnames blijven op het toestel.
- Uitspraak komt van de Thaise stem op de telefoon.

## Lesstof

`js/cursus/thais-weken.js` bevat de weken en rollenspellen, `thais-schrift.js` het schrift.
Klankschrift: elke lettergreep eindigt op een tooncijfer (0 midden, 1 laag, 2 dalend, 3 hoog, 4 stijgend).
Controleer na een wijziging met `python tools/controle.py`.

## Een cursus toevoegen

1. Maak `js/cursus/naam.js` met als default export `{ id, naam, plaatje, weken, schrift: [], items }`.
   Gebruik voor vragen items van soort `q`: `{ id, t: 'q', vraag, nl, opties, tip }`.
2. Zet hem in de lijst in `js/cursus/index.js` en in `BESTANDEN` in `sw.js`.
3. Een keuzescherm voor meerdere cursussen is er nog niet; `js/app.js` opent nu de eerste cursus.
