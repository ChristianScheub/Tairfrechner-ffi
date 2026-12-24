import React from "react";
import "./screen-welcome4.css";
import { TFunction } from "i18next";
import TaxClassContainer from "../../components/Settings/TaxCalculatorContainer";

interface ViewWelcomeScreen4Props {
  t: TFunction;
}

const ViewWelcomeScreen4: React.FC<ViewWelcomeScreen4Props> = ({ t }) => {
  return (
    <div className="welcome-screen colorWhite">
      <div style={{ top: "4vh", width: "100vw", position: "absolute", zIndex: 5, paddingBottom: "22vh" }}>
        <center>
          <h1 className="welcome-screen-text" id="infoTitle4">
            {t("welcomeScreen4_Headline")}
          </h1>
        </center>
        <br />
        <TaxClassContainer showFamily={false} />
      </div>
    </div>
  );
};

export default ViewWelcomeScreen4;
