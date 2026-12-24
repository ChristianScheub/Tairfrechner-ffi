import { NavigateFunction, useLocation } from "react-router-dom";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import SettingsView from "../../views/settings/SettingsView";
import HelpTextSocialSecurityContainer from "../HelpText/HelpTextSocialSecurityContainer";
import HelpTextTaxContainer from "../HelpText/HelpTextTaxContainer";
import HelpTextSalaryContainer from "../HelpText/HelpTextSalaryContainer";
import { dataSource } from "../../services/publicServiceCalculatorService/getters";

type PopupName = "salary" | "tax" | "social" | null;

const ContainerSettings: React.FC = () => {
  const [popup, setPopup] = useState<PopupName>(null);
  const [useLocalStorageRedux, setUseLocalStorageRedux] = useState(
    () => localStorage.getItem("storeReduxLocal") === "true",
  );
  const { t } = useTranslation();
  const location = useLocation();
  const isInfoStart = location.pathname.includes("infoStart");

  const handleImpressumClick = (navigate: NavigateFunction) => {
    navigate(isInfoStart ? "/impressumStart" : "/impressum");
  };
  const handleDatenschutzClick = (navigate: NavigateFunction) => {
    navigate(isInfoStart ? "/datenschutzStart" : "/datenschutz");
  };

  const handleLocalStorageChange = (value: boolean) => {
    if (!window.confirm(t("settings_Dialog_ChangeStore"))) return;
    setUseLocalStorageRedux(value);
    if (value) {
      localStorage.setItem("storeReduxLocal", "true");
    } else {
      localStorage.clear();
    }
  };

  const handleDeleteAllClick = () => {
    if (window.confirm(t("settings_Dialog_DeleteAll"))) {
      localStorage.clear();
      window.alert(t("settings_Dialog_DeleteAllSuccessful"));
      window.location.reload();
    }
  };

  const closePopup = () => setPopup(null);

  return (
    <>
      <SettingsView
        onDatenschutzClick={handleDatenschutzClick}
        onImpressumClick={handleImpressumClick}
        onSalarySettingClick={(navigate) => navigate("/salary")}
        onTaxSettingClick={(navigate) => navigate("/government")}
        onSalaryInformationClick={() => setPopup("salary")}
        onTaxInformationClick={() => setPopup("tax")}
        onSocialSecurityInformationClick={() => setPopup("social")}
        onDeleteAllClick={handleDeleteAllClick}
        isInfoStart={isInfoStart}
        useLocalStorageRedux={useLocalStorageRedux}
        setUseLocalStorageRedux={handleLocalStorageChange}
        dataSourceText={t("settings_DataSource", { date: dataSource.importedAt.split("-").reverse().join(".") })}
        dataSourceUrl={dataSource.source}
      />

      {popup === "social" && <HelpTextSocialSecurityContainer onClose={closePopup} />}
      {popup === "salary" && <HelpTextSalaryContainer onClose={closePopup} />}
      {popup === "tax" && <HelpTextTaxContainer onClose={closePopup} />}
    </>
  );
};

export default ContainerSettings;
