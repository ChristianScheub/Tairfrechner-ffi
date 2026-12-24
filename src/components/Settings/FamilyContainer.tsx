import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import FormCardView from "../../views/FormCard/FormCardView";
import { FormField } from "../../views/FormCard/FormCardViewProps";
import { selectTax } from "../../stateManagement/selectors/taxSelectors";
import { selectJob } from "../../stateManagement/selectors/publicServiceSelectors";
import { setChildren, setHasAdultChildren, setTaxClass } from "../../stateManagement/slices/TaxSlice";
import {
  setIsMarried,
  setReceivesChildBenefit,
  setSpouseInPublicService,
} from "../../stateManagement/slices/PublicServiceSlice";

const MAX_CHILDREN = 8;
const SINGLE_CLASSES = [1, 2];
const MARRIED_CLASSES = [3, 4, 5];

/** marital status and children: relevant for family allowance, care insurance and taxes */
const FamilyContainer: React.FC = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const tax = useSelector(selectTax);
  const job = useSelector(selectJob);

  // keep the tax class plausible: the user can still change it on the tax screen
  const changeMarried = (isMarried: boolean) => {
    dispatch(setIsMarried(isMarried));
    if (isMarried && SINGLE_CLASSES.includes(tax.taxClass)) dispatch(setTaxClass(4));
    if (!isMarried && MARRIED_CLASSES.includes(tax.taxClass)) dispatch(setTaxClass(1));
  };

  const fields: FormField[] = [
    {
      kind: "switch",
      id: "married",
      label: t("family_married"),
      checked: job.isMarried,
      onChange: changeMarried,
    },
    {
      kind: "select",
      id: "children",
      label: t("family_children"),
      helperText: t("family_childrenHelper"),
      value: String(tax.children),
      options: Array.from({ length: MAX_CHILDREN + 1 }, (_, count) => ({
        value: String(count),
        label: String(count),
      })),
      onChange: (value) => dispatch(setChildren(Number(value))),
    },
  ];

  if (tax.children === 0) {
    fields.push({
      kind: "switch",
      id: "adult-children",
      label: t("family_adultChildren"),
      helperText: t("family_adultChildrenHelper"),
      checked: tax.hasAdultChildren,
      onChange: (checked) => dispatch(setHasAdultChildren(checked)),
    });
  } else {
    fields.push({
      kind: "switch",
      id: "child-benefit",
      label: t("family_childBenefit"),
      helperText: t("family_childBenefitHelper"),
      checked: job.receivesChildBenefit,
      onChange: (checked) => dispatch(setReceivesChildBenefit(checked)),
    });
  }

  if (job.isMarried && job.employmentType === "beamte") {
    fields.push({
      kind: "switch",
      id: "spouse-public-service",
      label: t("family_spouseInPublicService"),
      helperText: t("family_spouseInPublicServiceHelper"),
      checked: job.spouseInPublicService,
      onChange: (checked) => dispatch(setSpouseInPublicService(checked)),
    });
  }

  return <FormCardView title={t("family_title")} fields={fields} />;
};

export default FamilyContainer;
