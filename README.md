# Matikkatreeni

Matematiikan harjoittelua ja koetreeniä alakoululaisille. Toimii puhelimella, tabletilla ja tietokoneella selaimessa, ja sen voi lisätä puhelimen kotinäytölle kuin sovelluksen.

**Avaa sovellus:** https://jeppe1984.github.io/Matikka/

## Mitä sillä tehdään

- **Harjoittelijat:** jokaisella lapsella on oma profiili, oma kirja ja omat tähdet.
- **Vapaa harjoittelu:** ruksitaan aiheet, ja tehtäviä arvotaan niin kauan kuin halutaan.
- **Koetreeni:** ruksitaan kokeeseen tulevat kappaleet ja asetetaan kokeen päivä. Sovellus tekee päiväkohtaisen treenisuunnitelman, ja viimeisenä päivänä ennen koetta on harjoituskoe.
- Tehtävät arvotaan joka kerta uudelleen. Vaikeustaso nousee, kun menee hyvin, ja laskee, jos tulee virheitä. Väärin menneet tehtävät tulevat uudestaan.

Kirjat: Matikka 2A ja Matikka 5A. Kappaleiden numerot vastaavat kirjojen sisällysluetteloita. Tehtävät on tehty itse, eikä kirjojen sisältöä ole kopioitu.

## Tietosuoja

Sovellus ei lähetä tietoja minnekään. Nimet, tähdet ja koetreenit tallentuvat vain kyseisen laitteen selaimeen. Laitteelta toiselle voi siirtää tiedot siirtokoodilla (Asetukset → Siirrä toiselle laitteelle).

## Kehittäjälle

Pelkkää HTML:ää, CSS:ää ja JavaScriptiä, ei käännösvaihetta.

- `js/book2a.js`, `js/book5a.js`: kirjojen kappaleet ja tehtävägeneraattorit
- `js/app.js`: käyttöliittymä, profiilit ja koetreeni
- `js/svg.js`: tehtävien kuvat
- `npm test`: ajaa jokaista generaattoria tuhansia kertoja ja tarkistaa vastaukset

Paikallinen testaus: `python3 -m http.server` ja selaimella http://localhost:8000.
Kun julkaiset muutoksia, nosta `CACHE`-versiota tiedostossa `sw.js`.
