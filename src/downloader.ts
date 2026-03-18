import { writeFile, access, mkdir } from "node:fs/promises";
import { join } from "node:path";
import type { DatasetType, DownloadOptions } from "./types.js";

/**
 * Known FMCSA data download URLs.
 *
 * These are the official public-domain sources maintained by the
 * Federal Motor Carrier Safety Administration (FMCSA).
 *
 * @see https://ai.fmcsa.dot.gov/SMS/Tools/Downloads.aspx
 * @see https://data.transportation.gov
 */
const DATASET_URLS: Record<DatasetType, string> = {
  census: "https://data.transportation.gov/api/views/6qg9-x4f8/rows.csv?accessType=DOWNLOAD",
  sms: "https://ai.fmcsa.dot.gov/SMS/Tools/Downloads.aspx",
  inspections: "https://ai.fmcsa.dot.gov/SMS/Tools/Downloads.aspx",
  crashes: "https://ai.fmcsa.dot.gov/SMS/Tools/Downloads.aspx",
};

const DEFAULT_OPTIONS: Required<DownloadOptions> = {
  outputDir: ".",
  overwrite: false,
};

/**
 * Download an FMCSA Census CSV from data.transportation.gov.
 *
 * The Census dataset is freely available via the DOT DataHub Socrata API.
 * No API key required for public datasets.
 *
 * @example
 * ```ts
 * import { downloadCensus } from "fmcsa-census-parser";
 *
 * const filePath = await downloadCensus({ outputDir: "./data" });
 * console.log(`Downloaded to ${filePath}`);
 * ```
 */
export async function downloadCensus(
  options?: DownloadOptions
): Promise<string> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const outPath = join(opts.outputDir, "fmcsa_census.csv");

  if (!opts.overwrite) {
    try {
      await access(outPath);
      console.log(`File already exists: ${outPath} (use overwrite: true to replace)`);
      return outPath;
    } catch {
      // File doesn't exist, proceed with download
    }
  }

  await mkdir(opts.outputDir, { recursive: true });

  console.log("Downloading FMCSA Census from data.transportation.gov...");
  const response = await fetch(DATASET_URLS.census);

  if (!response.ok) {
    throw new Error(`Download failed: ${response.status} ${response.statusText}`);
  }

  const data = await response.text();
  await writeFile(outPath, data, "utf-8");

  const lines = data.split("\n").length - 1;
  console.log(`Downloaded ${lines.toLocaleString()} records to ${outPath}`);

  return outPath;
}

/**
 * Get the direct download URL for an FMCSA dataset.
 *
 * Note: SMS, Inspections, and Crash files require manual download
 * from the FMCSA SMS portal due to CAPTCHA protection.
 * Only the Census file is available via direct API download.
 */
export function getDatasetUrl(type: DatasetType): string {
  return DATASET_URLS[type];
}
