// 段落實物示意圖（視覺升級第 2 階段）：把方框加字換成畫出實物或機制的圖。
// 每張圖一個繪製函式，經 section-diagrams.js 的 pictorial 圖型呼叫；圖內文字一律取自規格的 labels，
// 標籤須逐字出自該段正文，或沿用既有圖已用的標籤（from: 'figure'），由 scripts/test-section-diagrams.mjs 檢查。
// 只有規格標明 sourcedNumbers 的圖可以放數字，且數字須出現在該段正文（Sam 2026-11-03 核可，改用「依正文數值繪製」標章）。
// 2.36.9 起繪製函式依章拆到 pictorials/<章節>.js、共用工具在 pictorials/shared.js，章節頁只載入本章；
// 本檔依原順序彙總成完整的 PICTORIALS，供檢查腳本使用，網頁不載入。
import { industryMap, scaleTiles, frontBack, threeUnits } from './pictorials/ch00.js';
import { cleanroom, toolTypes, fabRoles, facilities, cycleTime } from './pictorials/ch01.js';
import { dopingLattice, cmosWells, semiControl, transistorsToChip, shrinkWhy, bandgapBars, swingScale } from './pictorials/ch02.js';
import { sandToPoly, ingotToWafer, waferSizes, specialWafers, scheilIngots } from './pictorials/ch03.js';
import { overlayCd, lithoDefects, scannerFields, printSmaller, lithoGens, lithoLaws } from './pictorials/ch04.js';
import { filmStack, thermalOxidation, cvdTypes, epitaxy, filmMetrics, filmDefects, filmClauses, filmLaws, filmFailures } from './pictorials/ch05.js';
import { etchTransfer, plasma, etchMetrics, endpointTrace, harHoles, etchDefects, boschClauses, etchLaws, etchFailures } from './pictorials/ch06.js';
import { doseEnergy, thermalBudget, diffuseVsImplant, annealRepair, annealLaws, implantFailures } from './pictorials/ch07.js';
import { whyPlanarize, dummyFill, cmpUses, cmpStop, cmpDefects, cmpClauses, bondRecess, cmpFailures } from './pictorials/ch08.js';
import { contaminants, crossContamination, cleanEverywhere, qtimeBar, cleanDefects, cleanClauses, dryCollapse, cleanFailures } from './pictorials/ch09.js';
import { alToCu, thinWires, metalDefects, beolTiers, contactsVias, lowK, rcLevers } from './pictorials/ch10.js';
import { processLoop, molSteps, beolSteps, maskCount, tierThermal } from './pictorials/ch11.js';
import { planarLeak, gaaFlow, backsidePower, strainHkmg, sacrificial } from './pictorials/ch12.js';
import { hbmStack, memoryChip, nvmCells, memoryLaws } from './pictorials/ch13.js';
import { nodeShrink, cppScale, noThreeNm, dtcoPdk } from './pictorials/ch14.js';
import { metrologyVsInspection, fiveMeasurements, samplingLevels, crossSectionAnalysis, metrologyPitfalls, metrologyLaws } from './pictorials/ch15.js';
import { yieldMoney, yieldStages, commonality, faSteps, yieldLaws, chamberMask } from './pictorials/ch16.js';
import { cpkParking, r2rFdc, driftWhy, limitsRoad, splitLot, cpkLadder, r2rPoison } from './pictorials/ch17.js';
import { suspectScope, dispositions, ocapCard, holdLines, eightD, patScreens } from './pictorials/ch18.js';
import { watVsCp, probeCards, watKeys, mapToPack, probeProblems, overdriveLaw } from './pictorials/ch19.js';
import { packagingFlow, flipChipBumps, packageFamilies, packageDefects, packageJobs } from './pictorials/ch20.js';
import { splitChip, interposerTypes, bondingPitch, fanOutSteps, chipletYield, warpFlip } from './pictorials/ch21.js';
import { finalTest, agingMechanisms, accelTests } from './pictorials/ch22.js';
import { fabSystemsHub, lotArrival, fabScale, waferHistory } from './pictorials/ch23.js';
import { eccSoftErrors, steppingLayers, dramRefresh, rowHammer, nandStates } from './pictorials/ch24.js';
import { lotJourney, toolJargon, systemVsPhysical, oocOos, areasPeople, lotStates, edgeRingCase } from './pictorials/app-jargon.js';
import { standardsMap } from './pictorials/app-reading.js';

export const PICTORIALS = {
  industryMap, cleanroom, toolTypes, fabRoles, dopingLattice, cmosWells, sandToPoly, ingotToWafer, waferSizes, specialWafers,
  overlayCd, lithoDefects, filmStack, thermalOxidation, cvdTypes, epitaxy, filmMetrics,
  etchTransfer, plasma, etchMetrics, doseEnergy, thermalBudget,
  whyPlanarize, dummyFill, contaminants, crossContamination, alToCu, thinWires, metalDefects, beolTiers,
  processLoop, planarLeak, gaaFlow, backsidePower, hbmStack, nodeShrink,
  metrologyVsInspection, fiveMeasurements, samplingLevels, crossSectionAnalysis,
  cpkParking, r2rFdc, suspectScope, dispositions, watVsCp, probeCards,
  packagingFlow, flipChipBumps, packageFamilies, packageDefects, splitChip, interposerTypes, bondingPitch,
  finalTest, agingMechanisms, fabSystemsHub, lotArrival,
  eccSoftErrors, steppingLayers, lotJourney, toolJargon, systemVsPhysical, oocOos, areasPeople, standardsMap,
  cppScale,
  scaleTiles, frontBack, threeUnits, facilities, cycleTime,
  semiControl, transistorsToChip, shrinkWhy, bandgapBars, swingScale, scheilIngots,
  scannerFields, printSmaller, lithoGens, lithoLaws, filmDefects, filmClauses, filmLaws, filmFailures,
  endpointTrace, harHoles, etchDefects, boschClauses, etchLaws, etchFailures, diffuseVsImplant, annealRepair, annealLaws, implantFailures,
  cmpUses, cmpStop, cmpDefects, cmpClauses, bondRecess, cmpFailures, cleanEverywhere, qtimeBar, cleanDefects, cleanClauses, dryCollapse, cleanFailures,
  contactsVias, lowK, rcLevers, molSteps, beolSteps, maskCount, tierThermal,
  strainHkmg, sacrificial, memoryChip, nvmCells, memoryLaws,
  noThreeNm, dtcoPdk, metrologyPitfalls, metrologyLaws, yieldMoney, yieldStages, commonality, faSteps, yieldLaws, chamberMask,
  driftWhy, limitsRoad, splitLot, cpkLadder, r2rPoison, ocapCard, holdLines, eightD, patScreens,
  watKeys, mapToPack, probeProblems, overdriveLaw, packageJobs, fanOutSteps, chipletYield, warpFlip,
  accelTests, fabScale, waferHistory, dramRefresh, rowHammer, nandStates, lotStates, edgeRingCase
};
