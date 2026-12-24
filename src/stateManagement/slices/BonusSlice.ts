import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import Logger from "../../services/logger/logger";
import { BonusState } from "./IBonusSlice";

export const initialBonusState: BonusState = {
  performancePayPercent: null,
  specialPaymentPercent: null,
  monthlyAllowance: null,
  yearlyPayment: null,
};

const bonusSlice = createSlice({
  name: "bonus",
  initialState: initialBonusState,
  reducers: {
    setPerformancePayPercent: (state, action: PayloadAction<number | null>) => {
      Logger.infoRedux("Performance pay % was set to " + action.payload);
      state.performancePayPercent = action.payload;
    },
    setSpecialPaymentPercent: (state, action: PayloadAction<number | null>) => {
      Logger.infoRedux("Special payment % was set to " + action.payload);
      state.specialPaymentPercent = action.payload;
    },
    setMonthlyAllowance: (state, action: PayloadAction<number | null>) => {
      Logger.infoRedux("Monthly allowance was set to " + action.payload);
      state.monthlyAllowance = action.payload;
    },
    setYearlyPayment: (state, action: PayloadAction<number | null>) => {
      Logger.infoRedux("Yearly payment was set to " + action.payload);
      state.yearlyPayment = action.payload;
    },
  },
});

export const {
  setPerformancePayPercent,
  setSpecialPaymentPercent,
  setMonthlyAllowance,
  setYearlyPayment,
} = bonusSlice.actions;

export default bonusSlice.reducer;
