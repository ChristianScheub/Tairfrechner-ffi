import Logger from "../logger/logger";

// Utility function for converting and validating a value into a number
export function parseAndValidateNumber(value: string): number | null {
    const trimmed = value.trim().replace(',', '.');

    if (trimmed === '') {
        return null;
    }

    const numberValue = parseFloat(trimmed);
    if (!isNaN(numberValue)) {
      return numberValue;
    }
    Logger.error("Invalid value should have been set " + value);
    return null;
  }
