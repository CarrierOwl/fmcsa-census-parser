/** A parsed FMCSA motor carrier record from the Census file */
export interface Carrier {
  dotNumber: number;
  legalName: string;
  dbaName: string | null;
  entityType: string | null;
  operatingStatus: string | null;
  physicalAddress: string | null;
  physicalCity: string | null;
  physicalState: string | null;
  physicalZip: string | null;
  phone: string | null;
  mailingAddress: string | null;
  mailingCity: string | null;
  mailingState: string | null;
  mailingZip: string | null;
  mcNumber: string | null;
  fleetSize: number | null;
  driversTotal: number | null;
  cargoCarried: string[];
  operationClassification: string[];
  carrierOperation: string | null;
  hmFlag: boolean;
  safetyRating: string | null;
  safetyRatingDate: string | null;
}

/** A parsed FMCSA SMS/BASIC safety score record */
export interface SafetyScore {
  dotNumber: number;
  unsafeDriving: number | null;
  hosFatigue: number | null;
  driverFitness: number | null;
  controlledSubstances: number | null;
  vehicleMaintenance: number | null;
  crashIndicator: number | null;
}

/** A parsed FMCSA inspection record */
export interface Inspection {
  reportNumber: string;
  dotNumber: number;
  inspectionDate: string;
  state: string | null;
  level: number | null;
  vehicleOos: number;
  driverOos: number;
  hazmatOos: number;
  violations: Violation[];
}

/** A single violation within an inspection */
export interface Violation {
  code: string;
  description: string | null;
  oos: boolean;
  basic: string | null;
}

/** A parsed FMCSA crash record */
export interface Crash {
  reportNumber: string;
  dotNumber: number;
  reportDate: string;
  reportState: string | null;
  fatalities: number;
  injuries: number;
  towAway: boolean;
  hazmatReleased: boolean;
}

/** Options for the parser */
export interface ParseOptions {
  /** Delimiter character (default: "|" for FMCSA pipe-delimited) */
  delimiter?: string;
  /** Skip the header row (default: true) */
  skipHeader?: boolean;
  /** Maximum number of records to parse (default: Infinity) */
  limit?: number;
  /** Filter function applied to raw rows before mapping */
  filter?: (row: string[]) => boolean;
}

/** Options for downloading FMCSA files */
export interface DownloadOptions {
  /** Output directory (default: current directory) */
  outputDir?: string;
  /** Overwrite existing files (default: false) */
  overwrite?: boolean;
}

/** Available FMCSA dataset types */
export type DatasetType = "census" | "sms" | "inspections" | "crashes";
