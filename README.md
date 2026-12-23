# Kerstquiz

Een tijdlijnquiz voor in de huiskamer. Op de tv verschijnen foto's, nummers, filmfragmenten en
nieuwsberichten. Ieder team kiest op één telefoon het decennium en de plek op de eigen tijdlijn.
Vier kerstmannen racen door de polder naar de stolpboerderij.

| Pagina | Voor wie |
|---|---|
| `index.html` | Beginscherm, spelcode invullen |
| `tv.html` | Het scherm in de huiskamer |
| `team.html` | De telefoon van een team (via de QR-code op de tv) |
| `quizmaster.html` | Jouw bediening, op telefoon of laptop |

**Live:** <https://martijnvanmourik.github.io/kerstquiz-2026/>
De quizmaster logt in met het Supabase-account martijn@pinside.com (wachtwoord staat in de wachtwoordmanager).

## Waar staat wat

| Onderdeel | Plek |
|---|---|
| App (deze code) | GitHub Pages, branch `main`, map `/` |
| Database, login en besloten opslag | Supabase, organisatie *Martijn privé*, project `kerstquiz-2026` (Frankfurt, gratis abonnement) |
| Eigen foto's, fragmenten en `items.json` | Alleen in de opslagmap `quiz` van Supabase, nooit in deze repository |
| Voorbeeldvragen | `demo/`, openbaar, zonder persoonlijke inhoud |

De stappen hieronder onder *Supabase instellen* zijn voor dit project al gedaan. Ze staan er voor als je het ooit opnieuw moet opzetten.

## Eerst even proberen

Op de live site kies je op de quizmasterpagina **Voorbeeldvragen** om een proefronde te spelen.

Wil je lokaal testen zonder Supabase, maak dan beide waarden in `config.js` leeg. De quiz draait dan in **demomodus**:
alles werkt als vensters in één browser. Start in deze map een webserver en open <http://localhost:8000/quizmaster.html>:

    python3 -m http.server 8000

Dubbelklikken op een html-bestand werkt niet, omdat browsers losse modules dan blokkeren.

## Supabase instellen

1. Maak een project op supabase.com.
2. **SQL Editor**: plak `supabase/schema.sql` en klik op Run.
3. **Authentication > Users > Add user**: maak een gebruiker voor jezelf, met wachtwoord, en bevestig het e-mailadres meteen (auto confirm).
4. **SQL Editor**: zet je e-mailadres in `supabase/quizmaster.sql` en voer het uit. Er hoort één regel te verschijnen.
5. Zet in de instellingen van Authentication nieuwe aanmeldingen uit. Een vreemd account kan zonder stap 4 niets, maar dit is netter.
6. Zet de project-URL en de *publishable* (of *anon*) sleutel in `config.js`. Nooit de *secret* of *service_role* sleutel.

Een gratis project wordt na een week zonder gebruik gepauzeerd. Open het dus kort voor de quiz nog een keer.

## GitHub Pages

Zet deze map in een repository en kies **Settings > Pages > Deploy from a branch > main / (root)**.
Alleen de app staat dan openbaar. Zet je eigen foto's, fragmenten en `items.json` **niet** in de repository:
die gaan naar de besloten opslag van Supabase. Lokaal kun je ze bewaren in `mijn-quiz/`, want die map slaat git over.

## Je eigen items

Maak een `items.json` (begin met een kopie van `demo/items.json`) en upload die samen met alle foto's en
fragmenten op de quizmasterpagina. Die controleert meteen op ontbrekende bestanden, foute datums en jaartallen
die het antwoord verklappen.

```json
{
  "titel": "Kerstquiz 2026",
  "instellingen": { "tijd": 35, "klokVoorEinde": 30, "verbergStandLaatste": 5, "jokerVanaf": 5, "volgorde": "afwisselen",
    "sfeermuziek": "https://www.youtube.com/watch?v=7N_NPUDUiQc&t=3" },
  "items": [
    { "id": "f01", "soort": "foto", "datum": "1994-07", "titel": "Kamperen op Texel",
      "media": "f01.jpg", "van": "Anja", "uitleg": "De tent waaide de eerste nacht weg.",
      "bonus": { "vraag": "Wie staat er links?", "opties": ["Anja", "Petra", "Kees"], "goed": 0 } },
    { "id": "m01", "soort": "muziek", "datum": "1984", "titel": "Artiest - Nummer", "media": "m01.mp3" },
    { "id": "n01", "soort": "nieuws", "datum": "2002-01-01", "titel": "Betalen met de euro",
      "tekst": "Er komen nieuwe munten en biljetten uit de automaat.", "mediaNa": "n01.mp4" }
  ]
}
```

| Veld | Uitleg |
|---|---|
| `id` | Uniek, zonder jaartal. Verplicht |
| `soort` | `foto`, `muziek`, `film` of `nieuws`. Verplicht |
| `datum` | `"1987"`, `"1987-06"` of `"1987-06-14"`, altijd tussen aanhalingstekens. Verplicht |
| `titel` | Verschijnt pas bij de onthulling en daarna op de tijdlijn. Verplicht |
| `media` | Bestandsnaam: jpg, png, mp3, m4a of mp4. Geen jaartal in de naam |
| `mediaNa` | Extra foto of fragment bij de onthulling. Afspraak voor foto's: `ro-2.jpg` bij de vraag, `ro-2-onthul.jpg` bij de onthulling |
| `youtube` | In plaats van `media`: een link met tijdstip (`"https://youtu.be/abc123?t=65"`) of `{ "link": "...", "start": "1:05", "duur": 25 }`. Zonder eind duurt een fragment 20 seconden. Bij muziek klinkt alleen het geluid; met `"beeld": true` is de clip ook te zien |
| `youtubeNa` | YouTube-fragment bij de onthulling, bijvoorbeeld het origineel na een instrumentale versie. Altijd met beeld |
| `vraag`, `tekst` | Eigen vraag en tekst tijdens het raden. Bij een foto: zet in `tekst` een omschrijving zonder naam |
| `uitleg` | Verhaal bij de onthulling |
| `van` | Van wie de foto is. Komt pas bij de onthulling op de tv ("Foto van …"); de volgorde houdt er rekening mee |
| `bonus` | Meerkeuzevraag voor 1 punt. `goed` is het nummer van het juiste antwoord, tellend vanaf 0. Op de telefoon staan de opties gehusseld |
| `tijd` | Andere bedenktijd in seconden voor dit item |
| `reserve` | `true`: het item doet niet mee |
| `eerste` | `true`: het item opent de quiz en is dus de startkaart |
| `laatste` | `true`: het item komt altijd als laatste vraag |

De bedenktijd (`tijd`, standaard 35 seconden) begint bij een lang fragment pas te lopen als het fragment nog `klokVoorEinde` seconden duurt (standaard 30). Teams kunnen altijd al eerder antwoorden. Bij een fragment van 42 seconden begint de klok dus na 12 seconden.

Met `"volgorde": "afwisselen"` wisselen foto's en andere items elkaar af in een gehusselde volgorde: zijn er meer andere items dan foto's, dan komen die extra items vooraan, daarna om en om.
Met `"vast"` houdt de quiz de volgorde van het bestand aan.

`sfeermuziek` is een YouTube-link (met tijdstip) die eindeloos herhaald klinkt in de lobby en tijdens de pauze. In de lobby en de pauze staat er een kerstdorp op de tv en vliegt de arrenslee voorbij. De pauze zet je aan met **Pauze met kerstscherm** in het quizmasterscherm.

Bij foto's klinkt zachte speeldoosmuziek: vijf oude kerstliedjes (Jingle Bells, We Wish You a Merry Christmas, Stille Nacht, Deck the Halls, Joy to the World), om de beurt, één per foto. De muziek wordt in de browser gemaakt (`js/muziek.js`), er zijn geen bestanden nodig. Hij faadt uit als de tijd bijna om is en zwijgt bij de onthulling. Aan- en uitzetten kan met **Muziek bij foto's** in het quizmasterscherm, of standaard uit met `"fotomuziek": false` in de instellingen. Met `"fotomuziekBeat": true` speelt de muziek 20% sneller met een zachte beat eronder.

**Afsluiter.** `"afsluiter": "https://www.youtube.com/watch?v=...&t=0"` (of `{ "link", "start", "eind" }`) is een filmpje dat na de bekendmaking van de winnaar over het hele tv-scherm speelt. De quizmaster start en stopt het met **Afsluiter afspelen**. Aan het eind verschijnt "Fijne feestdagen!".

**Barrage.** Staan na het laatste item twee of meer teams gelijk bovenaan, dan biedt de quizmaster een barragevraag aan (of **Zonder barrage naar de winnaar**). Alleen de gelijke teams tikken een getal in; wie het dichtst bij zit krijgt 1 punt. Bij gelijke afstand krijgt niemand het punt en wint het team met de meeste kaarten op de tijdlijn; is dat ook gelijk, dan winnen ze samen.

```json
"barrage": { "vraag": "Hoeveel plaatsen steeg dit nummer dit jaar in de Top 2000?",
             "youtube": "https://www.youtube.com/shorts/...", "antwoord": 123, "uitleg": "..." }
```

`laadtijd` (standaard 5) geeft bij YouTube-fragmenten een paar seconden extra, omdat het laden even duurt; die gaan niet van de bedenktijd af.

**Reclame bij YouTube.** Video's waar de maker geld mee verdient, kunnen ook ingesloten reclame tonen, en die gaat van de bedenktijd af. Twee oplossingen voor de laptop aan de tv: (1) Firefox met de gratis adblocker uBlock Origin, of (2) YouTube Premium in Chrome, ingelogd, met `"youtubeInloggen": true` bij de instellingen. Dan laadt de app de filmpjes via youtube.com in plaats van youtube-nocookie.com, zodat Premium meetelt.

Na het laatste item start **Toon de winnaar** de finale: de sneeuwstorm trekt op, de sleeën rijden van de laatste naar de eerste plek binnen (met tromgeroffel), en de winnaar krijgt confetti. Met **Finale opnieuw afspelen** zie je hem nog een keer.

Een fragment testen kan op de quizmasterpagina onder **Fragmenten testen**. Een eigen fragment van 20 seconden knippen met ffmpeg, vanaf 1 minuut 5:

    ffmpeg -ss 65 -t 20 -i bron.mp4 -vf scale=-2:720 -c:v libx264 -crf 24 -c:a aac v01.mp4
    ffmpeg -ss 65 -t 20 -i bron.mp3 -af "afade=out:st=18:d=2" m01.mp3

## Spelregels

- Een team kiest steeds een decennium en daarna de plek tussen de kaarten die het al heeft. Het decennium is alleen een hulpmiddel om te bladeren.
- Het eerste item is de startkaart: die komt altijd bij alle teams op de tijdlijn. Wie het decennium goed had, krijgt er een punt voor.
- Daarna telt alleen de volgorde, net als bij Hitster: elke plek tussen de juiste twee kaarten is goed.
- Goede plek: 1 punt, en het item komt op de tijdlijn van het team. Fout: het vervalt.
- Bonusvraag goed: 1 punt, ook als de plek fout is. De bonusvraag verschijnt pas op de telefoon als een team zijn plek heeft verstuurd; die plek ligt dan vast. Zo verraden de opties niets, en snel zijn loont.
- Exacte jaar geraden (en plek goed): geen punt, maar een extra joker. Fout raden kost niets.
- Een team heeft nooit meer dan 3 jokers tegelijk; wie er al 3 heeft, verdient er geen bij.
- Ieder team begint met één joker. Een joker verdubbelt het punt voor de plek (dus 2 in plaats van 1); de bonusvraag blijft 1 punt; per item kan er maar één worden ingezet. Een ingezette joker is daarna altijd op, of de plek nu goed of fout is.
- Jokers mogen pas vanaf item 5 worden ingezet (instelling `jokerVanaf`). Zo blijft het begin, met nog weinig kaarten, eerlijk.
- Datums worden vergeleken zo precies als kan. Staat bij een van de twee alleen het jaar, dan is bij gelijke jaren de plek ervoor en erna goed.
- Bij een gelijke stand wint het team met de meeste items op de tijdlijn.

## Op de avond

1. Open de quizmasterpagina, vul de teams in en kies **Spel klaarzetten**.
2. Open op het apparaat bij de tv `index.html`, vul de spelcode in en kies **Dit apparaat is het tv-scherm**. Klik daarna één keer, anders houdt de browser het geluid tegen.
3. Teams scannen de QR-code. De eerste telefoon die een team kiest, hoort bij dat team. Is een batterij leeg: **Andere telefoon**.
4. De grote knop brengt je steeds naar de volgende stap. De tijd stopt vanzelf.

Pagina per ongeluk gesloten? Open hem opnieuw: telefoons en tv gaan vanzelf verder, jij kiest **Verder spelen**.
Loopt het uit: **Quiz inkorten** haalt eerst andere items weg en pas daarna foto's.

Na afloop: verwijder het spel op de quizmasterpagina en maak in Supabase de opslagmap `quiz` leeg.

## Techniek

Gewone html, css en JavaScript, zonder bouwstap. `js/regels.js` bevat de spelregels, `js/backend.js` de
koppeling met Supabase. Tests: `node --test`.

Meegeleverd: supabase-js (MIT), qrcode-generator (MIT), lettertypen Lilita One en Figtree (OFL).
