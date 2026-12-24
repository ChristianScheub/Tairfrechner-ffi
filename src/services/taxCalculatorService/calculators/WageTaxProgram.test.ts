import { runWageTaxProgram } from './WageTaxProgram';
import reference from './bmfReference.json';

/**
 * Reference results of the official BMF interface (code LSt2026ext):
 * https://www.bmf-steuerrechner.de/interface/2026Version1.xhtml
 */
describe('wage tax program 2026', () => {
  it('matches the official calculator', () => {
    const deviations = reference.filter(({ in: i, out }) => {
      const result = runWageTaxProgram({
        RE4: i.RE4,
        LZZ: i.LZZ as 1 | 2,
        STKL: i.STKL,
        ZKF: i.ZKF,
        KVZ: i.KVZ,
        PVS: i.PVS === 1,
        PVZ: i.PVZ === 1,
        PVA: i.PVA,
        PKV: i.PKV === 1,
        PKPV: i.PKPV,
        PKPVAGZ: i.PKPVAGZ,
        KRV: i.KRV === 1,
        ALV: i.ALV === 1,
        LZZFREIB: i.LZZFREIB,
      });
      return result.LSTLZZ !== out[0] || result.SOLZLZZ !== out[1] || result.BK !== out[2];
    });
    expect(deviations).toEqual([]);
  });
});
