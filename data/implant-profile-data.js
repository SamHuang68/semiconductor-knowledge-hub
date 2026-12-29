/**
 * implant-profile-data.js - Ion Implantation Range & Anneal Profile Engine
 *
 * Simulates:
 * 1. Ion Implantation Range parameters (Rp, Delta-Rp)：與第 7 章速算器共用 curve-plotter.js 的 implantProfile()
 * 2. Gaussian concentration profile:
 *    C(x) = [Dose / (sqrt(2*pi) * Delta_Rp)] * exp(-(x - Rp)^2 / (2 * Delta_Rp^2))
 * 3. Channeling Tail & Pre-Amorphization Implantation (PAI) Suppression
 * 4. Transient Enhanced Diffusion (TED) during Rapid Thermal Anneal (RTA)
 *
 * Complies with Rule 0003 (Cleanroom Light Theme) and Rule 0013 (Strict ASCII filename).
 */

import { implantProfile } from './curve-plotter.js';

export const IMPLANT_PROFILE_DATA = {
  version: '2.9.0',
  dopants: [
    {
      id: 'boron_b11',
      name: { zh: '硼 (11B+ P型主流)', en: 'Boron (11B+ P-type)' },
      atomicMassAmu: 11.0,
      dopantType: 'P',
      ion: 1, // implantProfile() 的離子種類
      // cm²/s、eV：本質擴散係數；tedBoost 是暫態增強擴散的教學倍率，未校準
      diffusion: { d0: 0.76, ea: 3.46, tedBoost: 25 }
    },
    {
      id: 'phosphorus_p31',
      name: { zh: '磷 (31P+ N型井/深接面)', en: 'Phosphorus (31P+ N-type)' },
      atomicMassAmu: 31.0,
      dopantType: 'N',
      ion: 2, // implantProfile() 的離子種類
      diffusion: { d0: 3.85, ea: 3.66, tedBoost: 10 }
    },
    {
      id: 'arsenic_as75',
      name: { zh: '砷 (75As+ N型淺源汲極)', en: 'Arsenic (75As+ N-type S/D)' },
      atomicMassAmu: 75.0,
      dopantType: 'N',
      ion: 3, // implantProfile() 的離子種類
      diffusion: { d0: 22.9, ea: 4.1, tedBoost: 3 }
    },
    {
      id: 'germanium_ge72',
      name: { zh: '鍺 (72Ge+ 預非晶化 PAI)', en: 'Germanium (72Ge+ PAI)' },
      atomicMassAmu: 72.6,
      dopantType: 'neutral',
      ion: 4, // implantProfile() 的離子種類
      diffusion: null // 中性元素，不提供載子，也不形成 PN 接面
    }
  ],

  /**
   * Calculate Range (Rp) and Straggle (Delta-Rp) from implant energy.
   * @param {string} dopantId - Dopant identifier
   * @param {number} energyKeV - Implantation beam energy in keV (1 to 200 keV)
   * @returns {{ rpNm: number, deltaRpNm: number, lateralStraggleNm: number }}
   */
  calculateRangeParameters(dopantId, energyKeV) {
    const dopant = this.dopants.find(d => d.id === dopantId) || this.dopants[0];
    const { Rp: rpNm, deltaRp: deltaRpNm } = implantProfile({ ion: dopant.ion, energy: Math.max(1, energyKeV), dose: 1 });
    const lateralStraggleNm = deltaRpNm * 0.75;

    return {
      rpNm: Number(rpNm.toFixed(1)),
      deltaRpNm: Number(deltaRpNm.toFixed(1)),
      lateralStraggleNm: Number(lateralStraggleNm.toFixed(1))
    };
  },

  /**
   * Calculate peak concentration in atoms/cm^3.
   * Peak = Dose / (sqrt(2*pi) * Delta_Rp_cm)
   * @param {number} doseAtomsCm2 - Dose in cm^-2 (e.g. 1e14 to 5e15)
   * @param {number} deltaRpNm - Longitudinal straggle in nm
   * @returns {{ peakConcentrationCm3: number, peakConcentrationLog10: number }}
   */
  calculatePeakConcentration(doseAtomsCm2, deltaRpNm) {
    const deltaRpCm = deltaRpNm * 1e-7;
    const peak = doseAtomsCm2 / (Math.sqrt(2 * Math.PI) * deltaRpCm);
    return {
      peakConcentrationCm3: peak,
      peakConcentrationLog10: Number(Math.log10(peak).toFixed(2))
    };
  },

  /**
   * Concentration (cm^-3) at depth x. Same Gaussian + channeling tail for the curve and the junction.
   */
  concentrationAt(x, rpNm, sigmaNm, doseAtomsCm2, hasPai) {
    const { peakConcentrationCm3: peak } = this.calculatePeakConcentration(doseAtomsCm2, sigmaNm);
    const core = peak * Math.exp(-Math.pow(x - rpNm, 2) / (2 * Math.pow(sigmaNm, 2)));
    // Channeling tail (exponential tail for un-amorphized Si)
    const tail = !hasPai && x > rpNm ? peak * 0.05 * Math.exp(-(x - rpNm) / (sigmaNm * 2.2)) : 0;
    return core + tail;
  },

  /**
   * Generate 1D depth profile points C(x) as implanted.
   * @param {string} dopantId - Dopant identifier
   * @param {number} energyKeV - Beam energy
   * @param {number} doseAtomsCm2 - Dose
   * @param {boolean} hasPai - Whether Pre-Amorphization Implantation was performed
   * @param {number} maxDepthNm - Maximum depth to simulate
   * @returns {Array<{ depthNm: number, concentrationCm3: number, concentrationLog10: number }>}
   */
  calculateImplantProfile(dopantId, energyKeV, doseAtomsCm2, hasPai = true, maxDepthNm = 250) {
    const { rpNm, deltaRpNm } = this.calculateRangeParameters(dopantId, energyKeV);
    const points = [];
    for (let i = 0; i <= 100; i++) {
      const x = (i / 100) * maxDepthNm;
      const totalConc = Math.max(1e12, this.concentrationAt(x, rpNm, deltaRpNm, doseAtomsCm2, hasPai));
      points.push({
        depthNm: x,
        concentrationCm3: totalConc,
        concentrationLog10: Number(Math.log10(totalConc).toFixed(2))
      });
    }
    return points;
  },

  /**
   * Broadening after Rapid Thermal Anneal (RTA), and the junction where the profile falls to the background doping.
   * @param {string} dopantId - Dopant identifier
   * @param {number} energyKeV - Beam energy
   * @param {number} doseAtomsCm2 - Dose
   * @param {number} rtaTempC - Peak RTA temp (e.g. 1000 - 1050 C)
   * @param {number} rtaTimeSec - Spike anneal time (e.g. 1 to 5 s)
   * @param {boolean} hasPai - Whether PAI was performed
   * @param {number} backgroundCm3 - Background doping of the opposite type
   * @returns {{ junctionDepthXjNm: number|null, stragglePostAnnealNm: number }} Xj 為 null：中性元素，或濃度未高過背景
   */
  simulateRtaAnnealDiffusion(dopantId, energyKeV, doseAtomsCm2, rtaTempC = 1020, rtaTimeSec = 2, hasPai = true, backgroundCm3 = 1e17) {
    const dopant = this.dopants.find(d => d.id === dopantId) || this.dopants[0];
    const { rpNm, deltaRpNm } = this.calculateRangeParameters(dopantId, energyKeV);
    if (!dopant.diffusion) return { junctionDepthXjNm: null, stragglePostAnnealNm: deltaRpNm };

    const kB = 8.617333e-5; // eV/K
    const { d0, ea, tedBoost } = dopant.diffusion;
    const dNm2S = d0 * Math.exp(-ea / (kB * (rtaTempC + 273.15))) * tedBoost * 1e14;
    // Post-anneal effective straggle: sigma_eff^2 = sigma_0^2 + 2 * D * t
    const sigma = Math.sqrt(Math.pow(deltaRpNm, 2) + 2 * dNm2S * rtaTimeSec);

    // 由峰值往深處二分，找濃度降到背景值的深度
    const at = x => this.concentrationAt(x, rpNm, sigma, doseAtomsCm2, hasPai);
    let low = rpNm;
    let high = rpNm + sigma * 40;
    const hasJunction = at(low) > backgroundCm3;
    for (let i = 0; i < 40; i++) {
      const mid = (low + high) / 2;
      if (at(mid) > backgroundCm3) low = mid;
      else high = mid;
    }

    return {
      junctionDepthXjNm: hasJunction ? Number(low.toFixed(1)) : null,
      stragglePostAnnealNm: Number(sigma.toFixed(1))
    };
  }
};
