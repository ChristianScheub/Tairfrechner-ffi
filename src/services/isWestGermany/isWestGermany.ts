import { Bundesland } from './Bundesland';

/**
 * Still relevant in the public service: the East German states have their own
 * supplementary pension scheme (VBL Ost / municipal funds with funded cover).
 */
export function isWestGermany(land: Bundesland): boolean {
  switch (land) {
    case Bundesland.BRANDENBURG:
    case Bundesland.MECKLENBURG_WESTERN_POMERANIA:
    case Bundesland.SAXONY:
    case Bundesland.SAXONY_ANHALT:
    case Bundesland.THURINGIA:
      return false;
    default:
      return true;
  }
}

export function mapStringToBundesland(input: string): Bundesland | undefined {
  return Object.values(Bundesland).find(land => land === input);
}
