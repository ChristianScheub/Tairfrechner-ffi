export type PayGroups = Record<string, Record<string, number>>;

export interface TariffTable {
  validFrom: string;
  validTo: string;
  source: string;
  groups: PayGroups;
  /** monthly child allowance for 1, 2, ... children (TV-H) */
  childAllowance?: number[];
  /** yearly special payment (Jahressonderzahlung) in percent of a month's pay */
  specialPaymentPercent: Record<string, number>;
  /** overrides the group value where the special payment depends on the step (E 13Ü) */
  specialPaymentPercentByStep?: Record<string, Record<string, number>>;
}

export interface TariffContract {
  name: string;
  weeklyHours: number;
  weeklyHoursByState?: Record<string, number>;
  states: string[];
  tables: Record<string, TariffTable>;
}

/** monthly family allowance for 0 to 4 children */
export interface FamilyAllowanceSet {
  married: number[];
  single: number[];
}

export interface FamilyAllowance {
  /** Mietenstufen, only in states where the allowance depends on the place of residence */
  levels?: string[];
  sets: (FamilyAllowanceSet | Record<string, FamilyAllowanceSet>)[];
  setByGroup: Record<string, number>;
  /** overrides setByGroup where the allowance also depends on the step */
  setByStep?: Record<string, Record<string, number>>;
}

export interface OptionalAllowance {
  id: string;
  label: string;
  amount: number;
}

export interface SpecialPayment {
  annualPercent?: Record<string, number>;
  annualFlat?: Record<string, number>;
  annualExtra?: Record<string, number>;
  holiday?: Record<string, number>;
  /** share of the monthly pay which is paid every month */
  monthlyPercent?: number;
  /** groups without the monthly part, e.g. trainees */
  monthlyExcluded?: string[];
  /** share of the monthly family allowance */
  familyPercent?: number;
  perChild?: number;
  /** groups with another amount per child */
  perChildByGroup?: Record<string, number>;
  /** the percentage applies to base salary plus general allowance */
  includesAllowance?: boolean;
}

export interface SalaryScaleTable {
  validFrom: string;
  validTo: string | null;
  status?: string;
  source: string;
  groups: PayGroups;
  familyAllowance: FamilyAllowance;
  allowances: {
    standard: Record<string, number>;
    optional: OptionalAllowance[];
  };
  specialPayment: SpecialPayment;
  supplementPercent?: number;
  supplementExcluded?: string[];
  deductionPercent?: number;
}

export interface Employer {
  weeklyHours: number;
  tables: Record<string, SalaryScaleTable>;
}
