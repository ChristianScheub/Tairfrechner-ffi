import { ITaxCalculatorService } from './ITaxCalculatorService';
import { calculateWageTax } from './calculators/WageTaxCalculator';

const TaxCalculatorService: ITaxCalculatorService = {
  calculateWageTax,
};

export default TaxCalculatorService;
