import { useNavigate, NavigateFunction } from "react-router-dom";
import React from "react";
import SwitchSlider from "../../ui/SwitchSlider/SwitchSlider";
import { useTranslation } from "react-i18next";
import UsedLibsListContainer from "../../legal/usedLibs/container_usedLibList";

interface ViewSettingsProps {
  onDatenschutzClick: (navigate: NavigateFunction) => void;
  onImpressumClick: (navigate: NavigateFunction) => void;
  onTaxSettingClick: (navigate: NavigateFunction) => void;
  onSalarySettingClick: (navigate: NavigateFunction) => void;
  onTaxInformationClick: () => void;
  onSalaryInformationClick: () => void;
  onSocialSecurityInformationClick: () => void;
  onDeleteAllClick: () => void;
  isInfoStart: boolean;
  useLocalStorageRedux: boolean;
  setUseLocalStorageRedux: (value: boolean) => void;
  dataSourceText: string;
  dataSourceUrl: string;
}

const ViewSettings: React.FC<ViewSettingsProps> = ({
  onDatenschutzClick,
  onImpressumClick,
  onTaxSettingClick,
  onSalarySettingClick,
  onTaxInformationClick,
  onSalaryInformationClick,
  onSocialSecurityInformationClick,
  onDeleteAllClick,
  isInfoStart,
  useLocalStorageRedux,
  setUseLocalStorageRedux,
  dataSourceText,
  dataSourceUrl,
}) => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const entry = (testId: string, label: string, onClick: () => void) => (
    <>
      <p data-testid={testId} onClick={onClick} style={{ cursor: "pointer" }}>
        {label}
      </p>
      <hr />
    </>
  );

  return (
    <div className="backgroundColor">
      <div>
        <br />
        <div className="after-login-container">
          {!isInfoStart && (
            <>
              <h1>{t("settings_Title")}</h1>
              <hr />
              {entry("settings-salary", t("settings_Salary"), () => onSalarySettingClick(navigate))}
              {entry("settings-tax", t("settings_Tax"), () => onTaxSettingClick(navigate))}
              {entry("settings-delete-all", t("settings_DeleteAll"), onDeleteAllClick)}
              <SwitchSlider
                checked={useLocalStorageRedux}
                onChange={(event) => setUseLocalStorageRedux(event.target.checked)}
                label={t("settings_SaveLocally")}
              />
              <hr />
            </>
          )}

          <div className="mb-3 margin2vw">
            <h1>{t("settings_Information")}</h1>
            <i>{t("warning_calulcationIsEstimation")}</i>
            <hr />
            {entry("settings-info-salary", t("settings_SalaryInfo"), onSalaryInformationClick)}
            {entry("settings-info-tax", t("settings_TaxInfo"), onTaxInformationClick)}
            {entry("settings-info-social", t("settings_SocialSecurityInfo"), onSocialSecurityInformationClick)}
            {entry("settings-datenschutz", t("settings_Datenschutz"), () => onDatenschutzClick(navigate))}
            {entry("settings-impressum", t("settings_Impressum"), () => onImpressumClick(navigate))}
            <p data-testid="settings-data-source">
              <a href={dataSourceUrl} target="_blank" rel="noopener noreferrer">
                {dataSourceText}
              </a>
            </p>
            <hr />
            <UsedLibsListContainer />
            <hr />
            <a
              href="https://github.com/ChristianScheub/Tairfrechner-ffi"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "inherit", textDecoration: "none" }}
            >
              <p>{t("settings_GitHubRepo")}</p>
            </a>
            <hr />
            <br /> <br /> <br /> <br /> <br />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewSettings;
