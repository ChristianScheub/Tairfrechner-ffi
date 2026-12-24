import { JobSelection } from "../../services/publicServiceCalculatorService/IPublicServiceCalculatorService";

/** the choices of the user; invalid or missing values are resolved by the selectors */
export interface PublicServiceState extends JobSelection {
  /** 'auto' = usual fund of the employer, 'keine' = none */
  pensionFund: string;
}
