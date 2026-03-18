import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import type {
  Carrier,
  SafetyScore,
  Inspection,
  Crash,
  ParseOptions,
} from "./types.js";

const DEFAULT_OPTIONS: Required<ParseOptions> = {
  delimiter: "|",
  skipHeader: true,
  limit: Infinity,
  filter: () => true,
};

/**
 * Parse a pipe-delimited text file line by line using streams.
 * Memory-efficient — handles files with millions of rows.
 */
async function* parseLines(
  filePath: string,
  options: ParseOptions = {}
): AsyncGenerator<string[]> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const rl = createInterface({
    input: createReadStream(filePath, { encoding: "utf-8" }),
    crlfDelay: Infinity,
  });

  let lineNum = 0;
  let yielded = 0;

  for await (const line of rl) {
    lineNum++;
    if (lineNum === 1 && opts.skipHeader) continue;
    if (line.trim() === "") continue;

    const fields = line.split(opts.delimiter).map((f: string) => f.trim());

    if (!opts.filter(fields)) continue;

    yield fields;
    yielded++;

    if (yielded >= opts.limit) break;
  }
}

// --- Field helpers ---

function str(val: string | undefined): string | null {
  if (!val || val === "" || val === "N" || val === "NONE") return null;
  return val;
}

function int(val: string | undefined): number | null {
  if (!val) return null;
  const n = parseInt(val, 10);
  return Number.isNaN(n) ? null : n;
}

function float(val: string | undefined): number | null {
  if (!val) return null;
  const n = parseFloat(val);
  return Number.isNaN(n) ? null : n;
}

function bool(val: string | undefined): boolean {
  return val === "Y" || val === "X" || val === "1" || val === "true";
}

function list(val: string | undefined): string[] {
  if (!val) return [];
  return val
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

// --- Public parsers ---

/**
 * Parse an FMCSA Census file into Carrier objects.
 *
 * The Census file is the core FMCSA dataset containing registration
 * info for all US motor carriers with a USDOT number.
 *
 * @example
 * ```ts
 * import { parseCensus } from "fmcsa-census-parser";
 *
 * const carriers = await parseCensus("FMCSA_CENSUS1_2024Oct.txt");
 * console.log(carriers[0].legalName);
 * ```
 */
export async function parseCensus(
  filePath: string,
  options?: ParseOptions
): Promise<Carrier[]> {
  const results: Carrier[] = [];

  for await (const row of parseLines(filePath, options)) {
    const dotNumber = int(row[0]);
    if (!dotNumber) continue;

    results.push({
      dotNumber,
      legalName: row[1] ?? "",
      dbaName: str(row[2]),
      entityType: str(row[3]),
      operatingStatus: str(row[4]),
      physicalAddress: str(row[5]),
      physicalCity: str(row[6]),
      physicalState: str(row[7]),
      physicalZip: str(row[8]),
      phone: str(row[9]),
      mailingAddress: str(row[10]),
      mailingCity: str(row[11]),
      mailingState: str(row[12]),
      mailingZip: str(row[13]),
      mcNumber: str(row[14]),
      fleetSize: int(row[15]),
      driversTotal: int(row[16]),
      cargoCarried: list(row[17]),
      operationClassification: list(row[18]),
      carrierOperation: str(row[19]),
      hmFlag: bool(row[20]),
      safetyRating: str(row[21]),
      safetyRatingDate: str(row[22]),
    });
  }

  return results;
}

/**
 * Stream-parse an FMCSA Census file. Use this for large files
 * to avoid loading everything into memory.
 *
 * @example
 * ```ts
 * import { streamCensus } from "fmcsa-census-parser";
 *
 * for await (const carrier of streamCensus("FMCSA_CENSUS1_2024Oct.txt")) {
 *   if (carrier.physicalState === "TX") {
 *     console.log(carrier.legalName);
 *   }
 * }
 * ```
 */
export async function* streamCensus(
  filePath: string,
  options?: ParseOptions
): AsyncGenerator<Carrier> {
  for await (const row of parseLines(filePath, options)) {
    const dotNumber = int(row[0]);
    if (!dotNumber) continue;

    yield {
      dotNumber,
      legalName: row[1] ?? "",
      dbaName: str(row[2]),
      entityType: str(row[3]),
      operatingStatus: str(row[4]),
      physicalAddress: str(row[5]),
      physicalCity: str(row[6]),
      physicalState: str(row[7]),
      physicalZip: str(row[8]),
      phone: str(row[9]),
      mailingAddress: str(row[10]),
      mailingCity: str(row[11]),
      mailingState: str(row[12]),
      mailingZip: str(row[13]),
      mcNumber: str(row[14]),
      fleetSize: int(row[15]),
      driversTotal: int(row[16]),
      cargoCarried: list(row[17]),
      operationClassification: list(row[18]),
      carrierOperation: str(row[19]),
      hmFlag: bool(row[20]),
      safetyRating: str(row[21]),
      safetyRatingDate: str(row[22]),
    };
  }
}

/**
 * Parse an FMCSA SMS/BASIC scores file into SafetyScore objects.
 */
export async function parseSafetyScores(
  filePath: string,
  options?: ParseOptions
): Promise<SafetyScore[]> {
  const results: SafetyScore[] = [];

  for await (const row of parseLines(filePath, options)) {
    const dotNumber = int(row[0]);
    if (!dotNumber) continue;

    results.push({
      dotNumber,
      unsafeDriving: float(row[1]),
      hosFatigue: float(row[2]),
      driverFitness: float(row[3]),
      controlledSubstances: float(row[4]),
      vehicleMaintenance: float(row[5]),
      crashIndicator: float(row[6]),
    });
  }

  return results;
}

/**
 * Parse an FMCSA Inspections file into Inspection objects.
 */
export async function parseInspections(
  filePath: string,
  options?: ParseOptions
): Promise<Inspection[]> {
  const results: Inspection[] = [];

  for await (const row of parseLines(filePath, options)) {
    results.push({
      reportNumber: row[0] ?? "",
      dotNumber: int(row[1]) ?? 0,
      inspectionDate: row[2] ?? "",
      state: str(row[3]),
      level: int(row[4]),
      vehicleOos: int(row[5]) ?? 0,
      driverOos: int(row[6]) ?? 0,
      hazmatOos: int(row[7]) ?? 0,
      violations: [], // Violations come from a separate file
    });
  }

  return results;
}

/**
 * Parse an FMCSA Crash file into Crash objects.
 */
export async function parseCrashes(
  filePath: string,
  options?: ParseOptions
): Promise<Crash[]> {
  const results: Crash[] = [];

  for await (const row of parseLines(filePath, options)) {
    results.push({
      reportNumber: row[0] ?? "",
      dotNumber: int(row[1]) ?? 0,
      reportDate: row[2] ?? "",
      reportState: str(row[3]),
      fatalities: int(row[4]) ?? 0,
      injuries: int(row[5]) ?? 0,
      towAway: bool(row[6]),
      hazmatReleased: bool(row[7]),
    });
  }

  return results;
}
