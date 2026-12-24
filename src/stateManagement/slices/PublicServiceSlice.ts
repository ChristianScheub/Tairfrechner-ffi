import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import Logger from "../../services/logger/logger";
import { Bundesland } from "../../services/isWestGermany/Bundesland";
import { CareerLevel, defaultRentLevel, defaultSelection, EmploymentType } from "../../services/publicServiceCalculatorService/publicServiceConfig";
import { PublicServiceState } from "./IPublicServiceSlice";

export const initialPublicServiceState: PublicServiceState = {
  employmentType: "tarif",
  selectedContract: defaultSelection.contract,
  selectedEmployer: defaultSelection.employer,
  selectedRegion: Bundesland.BADEN_WUERTTEMBERG,
  selectedYear: "",
  careerLevel: "gehoben",
  selectedSalaryGroup: "",
  selectedStep: defaultSelection.step,
  workingHours: null,
  isMarried: false,
  spouseInPublicService: false,
  receivesChildBenefit: true,
  rentLevel: defaultRentLevel,
  selectedAllowances: [],
  pensionFund: "auto",
};

const publicServiceSlice = createSlice({
  name: "publicService",
  initialState: initialPublicServiceState,
  reducers: {
    setEmploymentType: (state, action: PayloadAction<EmploymentType>) => {
      Logger.infoRedux("Employment type has been set to: " + action.payload);
      state.employmentType = action.payload;
      state.workingHours = null;
      state.selectedYear = "";
    },
    setSelectedContract: (state, action: PayloadAction<string>) => {
      Logger.infoRedux("Contract has been set to: " + action.payload);
      state.selectedContract = action.payload;
      state.workingHours = null;
      state.selectedYear = "";
    },
    setSelectedEmployer: (state, action: PayloadAction<string>) => {
      Logger.infoRedux("Employer has been set to: " + action.payload);
      state.selectedEmployer = action.payload;
      state.workingHours = null;
      state.selectedYear = "";
      state.selectedAllowances = [];
    },
    setSelectedRegion: (state, action: PayloadAction<Bundesland>) => {
      Logger.infoRedux("Selected region has been set to: " + action.payload);
      state.selectedRegion = action.payload;
    },
    setSelectedYear: (state, action: PayloadAction<string>) => {
      Logger.infoRedux("Selected year has been set to: " + action.payload);
      state.selectedYear = action.payload;
    },
    setCareerLevel: (state, action: PayloadAction<CareerLevel>) => {
      Logger.infoRedux("Career level has been set to: " + action.payload);
      state.careerLevel = action.payload;
    },
    setSelectedSalaryGroup: (state, action: PayloadAction<string>) => {
      Logger.infoRedux("Selected salary group has been set to: " + action.payload);
      state.selectedSalaryGroup = action.payload;
    },
    setSelectedStep: (state, action: PayloadAction<string>) => {
      Logger.infoRedux("Selected step has been set to: " + action.payload);
      state.selectedStep = action.payload;
    },
    setWorkingHours: (state, action: PayloadAction<number | null>) => {
      Logger.infoRedux("Working hours have been set to: " + action.payload);
      state.workingHours = action.payload;
    },
    setIsMarried: (state, action: PayloadAction<boolean>) => {
      Logger.infoRedux("Married was set to: " + action.payload);
      state.isMarried = action.payload;
    },
    setSpouseInPublicService: (state, action: PayloadAction<boolean>) => {
      Logger.infoRedux("Spouse in public service was set to: " + action.payload);
      state.spouseInPublicService = action.payload;
    },
    setReceivesChildBenefit: (state, action: PayloadAction<boolean>) => {
      Logger.infoRedux("Receives child benefit was set to: " + action.payload);
      state.receivesChildBenefit = action.payload;
    },
    setRentLevel: (state, action: PayloadAction<string>) => {
      Logger.infoRedux("Rent level has been set to: " + action.payload);
      state.rentLevel = action.payload;
    },
    setSelectedAllowances: (state, action: PayloadAction<string[]>) => {
      Logger.infoRedux("Allowances have been set to: " + action.payload.join(", "));
      state.selectedAllowances = action.payload;
    },
    setPensionFund: (state, action: PayloadAction<string>) => {
      Logger.infoRedux("Pension fund has been set to: " + action.payload);
      state.pensionFund = action.payload;
    },
  },
});

export const {
  setEmploymentType,
  setSelectedContract,
  setSelectedEmployer,
  setSelectedRegion,
  setSelectedYear,
  setCareerLevel,
  setSelectedSalaryGroup,
  setSelectedStep,
  setWorkingHours,
  setIsMarried,
  setSpouseInPublicService,
  setReceivesChildBenefit,
  setRentLevel,
  setSelectedAllowances,
  setPensionFund,
} = publicServiceSlice.actions;

export default publicServiceSlice.reducer;
