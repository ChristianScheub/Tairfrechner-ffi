import React from "react";
import WelcomeScreen4View from "../../screens/screen-welcome4";
import { useTranslation } from "react-i18next";

const WelcomeScreen4Container: React.FC = () => {
  const { t } = useTranslation();

  return <WelcomeScreen4View t={t} />;
};

export default WelcomeScreen4Container;
