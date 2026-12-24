import React from "react";
import Popup from "../../ui/Popup/Popup";

interface HelpTextSocialSecurityContainerProps {
  onClose: () => void;
}

const HelpTextSocialSecurityContainer: React.FC<HelpTextSocialSecurityContainerProps> = ({ onClose }) => {
  const content = (
    <div>
      <h2>Sozialabgaben und Vorsorge</h2>
      <h3>Tarifbeschäftigte (Arbeitnehmeranteil)</h3>
      <ul>
        <li>Rentenversicherung 9,3 %, Arbeitslosenversicherung 1,3 %</li>
        <li>Krankenversicherung 7,3 % plus halber Zusatzbeitrag (Durchschnitt 2,9 %)</li>
        <li>Pflegeversicherung 1,8 % (Sachsen 2,3 %). Kinderlose zahlen einen Zuschlag (2026: 0,6 %, ab 2027: 0,9 %). Ab dem zweiten Kind unter 25 sinkt der Beitrag um je 0,25 %.</li>
        <li>Beitragsbemessungsgrenzen je Monat: 2026 Kranken/Pflege 5.812,50 €, Renten/Arbeitslosen 8.450 €; ab 2027 6.375 € und 8.850 €</li>
      </ul>
      <h3>Zusatzversorgung</h3>
      <p>
        VBL oder kommunale Kasse mit Ihrem Eigenanteil sowie der steuer- und beitragspflichtige Anteil des Arbeitgebers.
        Die übliche Kasse wird nach Tarif und Bundesland gewählt und lässt sich unter „Steuer &amp; Versicherung“ ändern.
      </p>
      <h3>Beamtinnen und Beamte</h3>
      <p>
        Keine Renten- und Arbeitslosenversicherung. Voreingestellt ist die private Kranken- und Pflegeversicherung mit Beihilfe:
        Tragen Sie Ihren eigenen Monatsbeitrag ein. Alternativ freiwillig gesetzlich, auf Wunsch mit pauschaler Beihilfe.
      </p>
    </div>
  );

  return <Popup content={content} onClose={onClose} />;
};

export default HelpTextSocialSecurityContainer;
