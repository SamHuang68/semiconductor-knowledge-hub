/**
 * oxidation-kinetics-data.js - Silicon Thermal Oxidation Deal-Grove & Massoud Kinetics
 *
 * Simulates:
 * 1. Deal-Grove Classical Model:
 *    x_ox^2 + A * x_ox = B * (t + tau)
 *    Linear regime: x_ox ~ (B/A) * (t + tau) (interface reaction limited)
 *    Parabolic regime: x_ox^2 ~ B * t (diffusion limited)
 * 2. Dry O2 vs. Wet H2O Arrhenius temperature kinetics
 * 3. Wafer orientation effect: (111) linear rate is ~1.68x faster than (100)
 * 4. Massoud early-stage thin-oxide enhancement for dry O2 (decay length ~7 nm)
 *
 * 常數出處：(111) 乾氧 B 772 µm²/hr、1.23 eV，B/A 6.23e6 µm/hr、2.00 eV；水氣 B 386、0.78 eV，B/A 1.63e8、2.05 eV
 * （TU Wien Hollauer 論文 2.6 節、UW EE528 第 6 章講義）；(100) 的 B/A 為 (111) 除以 1.68（TU Wien Filipovic 論文）。
 * 薄氧化層修正 C·exp(−x/L) 用 Plummer 教科書的單一指數式；與 TU Wien 整理的 Massoud 實測擬合相比，
 * (100) 1000 °C 60 分鐘為 48 對 51.5 nm，900 °C 以上差距約一成五以內。
 *
 * Complies with Rule 0003 (Cleanroom Light Theme) and Rule 0013 (Strict ASCII filename).
 */

export const OXIDATION_KINETICS_DATA = {
  version: '2.9.0',
  ambients: [
    {
      id: 'dry_o2',
      name: { zh: '乾氧氧化 (Dry O2)', en: 'Dry Oxygen (Dry O2)' },
      // Parabolic B = B0 * exp(-Eb / (kB * T))
      b0: 772.0, // um^2 / hr
      eb: 1.23,  // eV
      // Linear (B/A) = (B/A)0 * exp(-Eba / (kB * T))
      ba0: 3.71e6, // um / hr, (100)
      eba: 2.00,   // eV
      // Massoud thin-oxide term: C0 * exp(-Ec / (kB * T)) * exp(-x / L)
      massoudC0: 3.6e8, // um / hr
      massoudEc: 2.35,  // eV
      massoudLNm: 7     // decay length in nm
    },
    {
      id: 'wet_h2o',
      name: { zh: '水氣濕氧氧化 (Wet H2O / Steam)', en: 'Wet Steam (Wet H2O)' },
      b0: 386.0,
      eb: 0.78, // lower activation energy due to high OH- solubility
      ba0: 9.7e7, // (100)
      eba: 2.05
    }
  ],

  /**
   * Calculate Deal-Grove rate constants for temperature.
   * @param {number} tempC - Furnace temperature in Celsius (800 - 1200)
   * @param {string} ambientId - 'dry_o2' or 'wet_h2o'
   * @param {string} orientation - '(100)' or '(111)'
   * @returns {{ B_um2_hr: number, BA_um_hr: number, A_um: number }}
   */
  getRateConstants(tempC, ambientId = 'dry_o2', orientation = '(100)') {
    const amb = this.ambients.find(a => a.id === ambientId) || this.ambients[0];
    const kB = 8.617333e-5; // eV/K
    const tempK = tempC + 273.15;

    const B = amb.b0 * Math.exp(-amb.eb / (kB * tempK));
    let BA = amb.ba0 * Math.exp(-amb.eba / (kB * tempK));

    // Orientation factor: (111) has higher dangling bond density than (100)
    if (orientation === '(111)') {
      BA *= 1.68;
    }

    const A = B / BA;
    return { B_um2_hr: B, BA_um_hr: BA, A_um: A };
  },

  /**
   * Time (hr) to grow from one thickness to another: integral of dx / (B/(2x+A) + C exp(-x/L)).
   * Forward and inverse answers both come from this integral, so they always agree.
   */
  growthTimeHr(fromUm, toUm, tempC, ambientId, orientation) {
    const amb = this.ambients.find(a => a.id === ambientId) || this.ambients[0];
    const { B_um2_hr, A_um } = this.getRateConstants(tempC, ambientId, orientation);
    const c = amb.massoudC0 ? amb.massoudC0 * Math.exp(-amb.massoudEc / (8.617333e-5 * (tempC + 273.15))) : 0;
    const hoursPerUm = x => 1 / (B_um2_hr / (2 * x + A_um) + (c && c * Math.exp(-(x * 1e3) / amb.massoudLNm)));
    const steps = 200; // Simpson
    const h = (toUm - fromUm) / steps;
    let sum = hoursPerUm(fromUm) + hoursPerUm(toUm);
    for (let i = 1; i < steps; i++) sum += (i % 2 ? 4 : 2) * hoursPerUm(fromUm + i * h);
    return (sum * h) / 3;
  },

  /**
   * Calculate oxide thickness for given oxidation time.
   * @param {number} tempC - Temperature in Celsius
   * @param {number} timeMin - Oxidation time in minutes
   * @param {string} ambientId - Ambient
   * @param {string} orientation - Silicon wafer orientation
   * @param {number} initialOxideNm - Native oxide or pre-existing oxide
   * @returns {{ thicknessNm: number, regime: 'linear' | 'transition' | 'parabolic' }}
   */
  calculateDealGroveThickness(tempC, timeMin, ambientId = 'dry_o2', orientation = '(100)', initialOxideNm = 2.0) {
    const { B_um2_hr, A_um } = this.getRateConstants(tempC, ambientId, orientation);
    const xi_um = initialOxideNm * 1e-3;
    const timeHr = Math.max(0, timeMin) / 60;

    // 上界：各項速率都取最大值時的膜厚；其間二分逼近
    let low = xi_um;
    let high = xi_um + Math.sqrt(B_um2_hr * timeHr) + 0.05;
    for (let i = 0; i < 30; i++) {
      const mid = (low + high) / 2;
      if (this.growthTimeHr(xi_um, mid, tempC, ambientId, orientation) < timeHr) low = mid;
      else high = mid;
    }
    const x_um = (low + high) / 2;

    let regime = 'transition';
    if (x_um < 0.05 * A_um) {
      regime = 'linear';
    } else if (x_um > 2.0 * A_um) {
      regime = 'parabolic';
    }

    return {
      thicknessNm: Number((x_um * 1000).toFixed(2)),
      regime
    };
  },

  /**
   * Calculate required oxidation time to reach target thickness.
   * @param {number} targetThicknessNm - Target oxide in nm
   * @param {number} tempC - Furnace temperature
   * @param {string} ambientId - Ambient
   * @param {string} orientation - Orientation
   * @returns {{ requiredTimeMin: number }}
   */
  getOxidationTimeForTarget(targetThicknessNm, tempC, ambientId = 'dry_o2', orientation = '(100)') {
    const xi_um = 0.002; // 2nm native oxide
    const x_um = Math.max(xi_um, targetThicknessNm * 1e-3);
    const requiredTimeMin = this.growthTimeHr(xi_um, x_um, tempC, ambientId, orientation) * 60;

    return {
      requiredTimeMin: Number(requiredTimeMin.toFixed(1))
    };
  }
};
