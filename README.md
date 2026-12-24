# Tarifrechner Öffentlicher Dienst

Brutto-Netto-, Jahres- und Stundenlohnrechner für den öffentlichen Dienst in Deutschland, für Tarifbeschäftigte
und für Beamtinnen und Beamte (auch gehobener Dienst), mit allen Bundesländern.

Sprache: TypeScript, React, Redux Toolkit, Capacitor. Schwesterprojekt des
[IG Metall Tarifrechners](https://github.com/ChristianScheub/Typescript_Capacitor_UnionCalculatorIGM) mit derselben Architektur.

Website: https://christianscheub.github.io/Tairfrechner-ffi/

**Inoffiziell.** Alle Angaben ohne Gewähr; keine Steuer- oder Rechtsberatung.

## Datenquelle

Entgelt- und Besoldungstabellen, Zulagen, Sonderzahlungen und Zusatzversorgungskassen stammen von
**[oeffentlicher-dienst.info](https://oeffentlicher-dienst.info)**. Die Quelle wird auch in der App genannt.
Stand des Imports: siehe `src/services/publicServiceCalculatorService/data/importInfo.json`.

## Was gerechnet wird

| Bereich | Inhalt |
| --- | --- |
| Tarif | TVöD (VKA, Bund, Sozial- und Erziehungsdienst, Pflege), TV-L (auch KR und S), TV-H |
| Besoldung | Bund und 16 Länder, A, B, R, W und Anwärter, Familienzuschlag, Zulagen, Sonderzahlungen |
| Familie | Familienstand, Kinder, Kindergeld-Empfänger, Ehepartner im öffentlichen Dienst, Ortsklasse/Mietenstufe |
| Steuer | Amtlicher Programmablaufplan 2026 (Steuerklassen I–VI, Soli, Kirchensteuer, Freibeträge) |
| Abgaben | Sozialversicherung 2026 und 2027, Zusatzversorgung, private Kranken-/Pflegeversicherung, pauschale Beihilfe |

Nicht enthalten: unter anderem TV-Ärzte, TV-V, TV-N, Zeitzuschläge und Besitzstände.

## Entwicklung

Voraussetzung: Node 22.22 oder neuer.

```bash
npm install
npm start          # Entwicklungsserver
npm test           # Tests
npm run build      # Prüfungen (Tests, Architekturregeln, Lizenzliste) und Build
npm run import-data  # Tabellen neu von der Quelle einlesen
```

## Architektur

| Ordner | Aufgabe |
| --- | --- |
| `src/ui` | Atomare Bausteine (Karten, Eingaben, Diagramme) |
| `src/views` | Reine Darstellung (`*View.tsx`, `*ViewProps.tsx`), ohne Logik |
| `src/components` | Container (`*Container.tsx`): verbinden Zustand, Dienste und Ansichten |
| `src/services` | Rechenlogik ohne Abhängigkeit zur Oberfläche |
| `src/stateManagement` | Redux Toolkit, Speicherung im Browser nur mit Zustimmung |

Die Regeln prüft `prebuild-check.js` bei jedem Build.

## Veröffentlichung

- **GitHub Pages:** `.github/workflows/github-pages.yml` baut jeden Pull Request und veröffentlicht `main`.
  In den Repository-Einstellungen muss unter *Pages* als Quelle *GitHub Actions* gewählt sein.
- **Android / iOS:** Capacitor-Projekte in `android/` und `ios/`. Die Release-Workflows laufen bei Tags `v*`
  und benötigen die Signatur-Secrets.

## Tests

Die Lohnsteuer wird gegen 240 Ergebnisse der amtlichen Schnittstelle des Bundesfinanzministeriums geprüft,
die Zusatzversorgung und Beispielabrechnungen gegen den Rechner der Datenquelle. Bei Kindern ab dem zweiten
Kind und in Sachsen weicht die App bewusst von der Quelle ab: Sie berücksichtigt den Kinderabschlag der
Pflegeversicherung auch in der Lohnsteuer und den höheren sächsischen Arbeitnehmeranteil.
