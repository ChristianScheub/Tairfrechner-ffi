import React from "react";
import Popup from "../../ui/Popup/Popup";

interface HelpTextSalaryContainerProps {
  onClose: () => void;
}

const HelpTextSalaryContainer: React.FC<HelpTextSalaryContainerProps> = ({ onClose }) => {
  const content = (
    <div>
      <h2>Gehalt, Besoldung und Sonderzahlungen</h2>
      <p>
        Die Entgelt- und Besoldungstabellen, Familienzuschläge, Zulagen und Sonderzahlungen stammen von{" "}
        <a href="https://oeffentlicher-dienst.info" target="_blank" rel="noopener noreferrer">oeffentlicher-dienst.info</a>.
        Dieser Rechner ist inoffiziell. Verbindlich sind nur die Tarifverträge, Gesetze und Ihre Bezügemitteilung.
      </p>
      <h3>Tarifbeschäftigte</h3>
      <ul>
        <li>TVöD (Kommunen, Bund, Sozial- und Erziehungsdienst, Pflege), TV-L (auch Pflege sowie Sozial- und Erziehungsdienst) und TV-H</li>
        <li>Jahressonderzahlung laut Tabelle, im November. Sie können den Prozentsatz überschreiben.</li>
        <li>Leistungsentgelt im TVöD: individuell, deshalb als Prozentsatz eingebbar.</li>
        <li>Kinderzulage: nur im TV-H.</li>
      </ul>
      <p>Nicht enthalten sind z. B. TV-Ärzte, TV-V, TV-N, Zeitzuschläge, Schichtzulagen und Besitzstände. Feste Zulagen können Sie als „sonstige Zulage“ eintragen.</p>
      <h3>Beamtinnen und Beamte</h3>
      <ul>
        <li>Bund und alle 16 Länder mit den Besoldungsordnungen A, B, R, W und Anwärterbezügen</li>
        <li>Familienzuschlag nach Familienstand und Kindern, je nach Land auch nach Ortsklasse oder Mietenstufe</li>
        <li>Allgemeine Zulagen automatisch, Stellenzulagen (z. B. Polizei, Feuerwehr) zum Ankreuzen</li>
        <li>Sonderzahlungen, soweit das Land welche zahlt</li>
        <li>Sind beide Ehepartner im öffentlichen Dienst, wird der Verheiratetenanteil halbiert.</li>
      </ul>
      <p>Manche Tabellen sind noch nicht endgültig beschlossen. Das steht dann direkt bei der Auswahl.</p>
    </div>
  );

  return <Popup content={content} onClose={onClose} />;
};

export default HelpTextSalaryContainer;
