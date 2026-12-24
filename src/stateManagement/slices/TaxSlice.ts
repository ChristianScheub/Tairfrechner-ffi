import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import Logger from "../../services/logger/logger";
import { DEFAULT_PRIVATE_PREMIUM, socialSecurityRates } from "../../services/socialSecurityCalculator/socialSecurityConfig";
import { TaxState } from "./ITaxSlice";

export const initialTaxState: TaxState = {
  taxClass: 1,
  children: 0,
  hasAdultChildren: false,
  childAllowances: null,
  routeToWork: null,
  writeOff: null,
  healthInsuranceSupplement: socialSecurityRates.averageSupplement,
  isInChurch: false,
  healthInsuranceType: "auto",
  privatePremium: DEFAULT_PRIVATE_PREMIUM,
  hasFlatRateAllowance: false,
};

const taxSlice = createSlice({
  name: "tax",
  initialState: initialTaxState,
  reducers: {
    setTaxClass: (state, action: PayloadAction<number>) => {
      Logger.infoRedux("Tax class has been set to: " + action.payload);
      state.taxClass = action.payload;
    },
    setChildren: (state, action: PayloadAction<number>) => {
      Logger.infoRedux("Number of children was set to " + action.payload);
      state.children = action.payload;
    },
    setHasAdultChildren: (state, action: PayloadAction<boolean>) => {
      Logger.infoRedux("Adult children was set to " + action.payload);
      state.hasAdultChildren = action.payload;
    },
    setChildAllowances: (state, action: PayloadAction<number | null>) => {
      Logger.infoRedux("Child allowances were set to " + action.payload);
      state.childAllowances = action.payload;
    },
    setRouteToWork: (state, action: PayloadAction<number | null>) => {
      Logger.infoRedux("RouteToWork was set to " + action.payload);
      state.routeToWork = action.payload;
    },
    setWriteOff: (state, action: PayloadAction<number | null>) => {
      Logger.infoRedux("WriteOff was set to " + action.payload);
      state.writeOff = action.payload;
    },
    setHealthInsuranceSupplement: (state, action: PayloadAction<number | null>) => {
      Logger.infoRedux("HealthInsuranceSupplement % was set to " + action.payload);
      state.healthInsuranceSupplement = action.payload;
    },
    setIsInChurch: (state, action: PayloadAction<boolean>) => {
      Logger.infoRedux("IsInChurch was set to " + action.payload);
      state.isInChurch = action.payload;
    },
    setHealthInsuranceType: (state, action: PayloadAction<"gkv" | "pkv">) => {
      Logger.infoRedux("Health insurance was set to " + action.payload);
      state.healthInsuranceType = action.payload;
    },
    setPrivatePremium: (state, action: PayloadAction<number | null>) => {
      Logger.infoRedux("Private premium was set to " + action.payload);
      state.privatePremium = action.payload;
    },
    setHasFlatRateAllowance: (state, action: PayloadAction<boolean>) => {
      Logger.infoRedux("Flat rate allowance was set to " + action.payload);
      state.hasFlatRateAllowance = action.payload;
    },
  },
});

export const {
  setTaxClass,
  setChildren,
  setHasAdultChildren,
  setChildAllowances,
  setRouteToWork,
  setWriteOff,
  setHealthInsuranceSupplement,
  setIsInChurch,
  setHealthInsuranceType,
  setPrivatePremium,
  setHasFlatRateAllowance,
} = taxSlice.actions;

export default taxSlice.reducer;
