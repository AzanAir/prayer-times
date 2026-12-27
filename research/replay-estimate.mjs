// Historical comparisons may load a separate local build of tag v0.3.0.
// No historical module is imported by the package or the calculator.
import { pathToFileURL } from "node:url";
import { calculateDiyanetEstimate } from "../dist/index.js";

const path = process.env.AZANAIR_HORIZON_MODULE;
const historical = path && (await import(pathToFileURL(path).href)).calculateDiyanetEstimate;
export const policies = historical ? ["seasonal", "seasonal-horizon"] : ["seasonal"];

export function estimate(options) {
  if (options.polar !== "seasonal-horizon") return calculateDiyanetEstimate(options);
  if (!historical) throw Error("Set AZANAIR_HORIZON_MODULE to a local v0.3.0 dist/index.js for this historical replay");
  return historical(options);
}
