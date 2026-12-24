import React from "react";
import Popup from "../../ui/Popup/Popup";
import { PAP_YEAR } from "../../services/taxCalculatorService/taxConfig";

interface HelpTextTaxContainerProps {
  onClose: () => void;
}

const warningStyle: React.CSSProperties = {
  background: "#fff3cd",
  border: "1px solid #ffc107",
  borderRadius: "6px",
  padding: "12px",
  marginBottom: "16px",
};

const HelpTextTaxContainer: React.FC<HelpTextTaxContainerProps> = ({ onClose }) => {
  const content = (
    <div>
      <h2>Erklärung der Steuerberechnung</h2>
      <div style={warningStyle}>
        <strong>⚠️ Keine Steuerberatung</strong>
        <p style={{ margin: "8px 0 0 0" }}>
          Die App dient nur zur Orientierung. Für die Richtigkeit, Vollständigkeit und Aktualität wird keine Haftung übernommen.
          Verbindliche Auskünfte geben Steuerberatung, Lohnsteuerhilfe oder Finanzamt.
        </p>
      </div>
      <p>
        Die Lohnsteuer wird nach dem amtlichen <strong>Programmablaufplan {PAP_YEAR}</strong> des Bundesfinanzministeriums berechnet,
        also wie in der Gehaltsabrechnung. Das gilt auch für Tabellen ab 2027, weil der Tarif 2027 noch nicht beschlossen ist.
      </p>
      <ul>
        <li>Steuerklassen I bis VI, Kinderfreibeträge, Solidaritätszuschlag</li>
        <li>Kirchensteuer 8 % in Bayern und Baden-Württemberg, sonst 9 % (ohne Kappung)</li>
        <li>Vorsorgepauschale für gesetzlich und privat Versicherte, für Beamtinnen und Beamte ohne Renten- und Arbeitslosenversicherung</li>
        <li>Entfernungspauschale: 0,38 € je Kilometer einfacher Weg und Arbeitstag, als Freibetrag, soweit die Werbungskosten über 1.230 € liegen</li>
      </ul>
      <p>
        Das Jahresnetto ist die Steuer auf die Jahressumme. In der Abrechnung werden Sonderzahlungen im Auszahlungsmonat versteuert;
        kleine Abweichungen sind möglich und werden mit der Steuererklärung ausgeglichen.
      </p>
    </div>
  );

  return <Popup content={content} onClose={onClose} />;
};

export default HelpTextTaxContainer;
