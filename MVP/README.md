
# HeiHeiCopenhagen – Bachelorprojekt

Udvikling af et webbaseret MVP til garnregistrering og AI-assisteret opskriftssøgning.

## Onlineprodukt

https://heiheicopenhagen-bachelor.onrender.com

## Vejledning til afprøvning

Formularen kan eksempelvis udfyldes med følgende garnoplysninger:

| Felt | Eksempel 1 | Eksempel 2 |
| --- | --- | --- |
| Garnets navn | Arwetta | Peruvian Highland Wool |
| Mærke | Filcolana | Filcolana |
| Samlet mængde garn (gram) | 300 | 500 |
| Løbelængde pr. nøgle (meter) | 210 | 100 |
| Gram pr. nøgle | 50 | 50 |
| Farve | Blå | Grøn |
| Strikkefasthed | 26-28 | 18-20 |
| Pindestørrelse | 3 | 4,5 |

Felter markeret med * er obligatoriske.

Den samlede løbelængde beregnes automatisk ud fra de indtastede oplysninger.

### Find opskrifter

Ved klik på "Find opskrifter" startes en søgning med udgangspunkt i det indtastede garn. Garnet gemmes ikke i garnlageret.

### Gem i garnlager

Ved klik på "Gem i garnlager" gemmes garnet i brugerens garnlager.

Under "Mit garnlager" kan brugeren se sit gemte garn og efterfølgende søge efter opskrifter med udgangspunkt i det valgte garn.

## Bemærkninger til MVP

- Garnlageret gemmes lokalt i brugerens browser.
- Opskriftssøgningen kan tage tid, da opskriftsdata udtrækkes og struktureres ved hjælp af AI.
- Søgeresultaterne kan variere fra søgning til søgning.
- Oplysningerne bør altid kontrolleres mod den originale opskrift.
