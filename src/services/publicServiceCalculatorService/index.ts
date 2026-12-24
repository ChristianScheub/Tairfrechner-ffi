import { IPublicServiceCalculatorService } from './IPublicServiceCalculatorService';
import { getOptions, resolveSelection } from './selection';
import { calculateSalary } from './calculator';

const PublicServiceCalculatorService: IPublicServiceCalculatorService = {
  resolveSelection,
  getOptions,
  calculateSalary,
};

export default PublicServiceCalculatorService;
