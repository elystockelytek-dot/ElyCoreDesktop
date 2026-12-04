export {};

interface PrinterInfo {
  name: string;
  displayName?: string;
  description?: string;
  status?: number;
  isDefault?: boolean;
}

interface PrinterSettings {
  name: string;
  silent: boolean;
}

type DocumentType =
  | "html"
  | "pdf";

interface DocumentWindowSettings {
  width: number;
  initialHeight: number;
  minHeight: number;
  maxHeight: number;
  resizable: boolean;
}

interface DocumentDefinition {
  id: string;
  title: string;
  loadingText: string;
  urlPrefix: string;
  type: DocumentType;
  window: DocumentWindowSettings;
}

interface ScannerSettings {
  inputSelector: string;
  focusIntervalMs: number;
}

interface SettingsConfig {
  printer: PrinterSettings;
  scanner: ScannerSettings;
  documents: DocumentDefinition[];
  zoomPercent: number;
}

interface PrinterValidationResult {
  exists: boolean;
  printer: PrinterInfo | null;
}

interface PrintTestResult {
  success: boolean;
  message: string;
}

declare global {
  interface Window {
    elyStockSettings: {
      getConfig(): Promise<SettingsConfig>;

      listPrinters(): Promise<
        PrinterInfo[]
      >;

      validatePrinter(
        printerName: string,
      ): Promise<PrinterValidationResult>;

      testPrinter(
        printer: PrinterSettings,
      ): Promise<PrintTestResult>;

      savePrinter(
        printer: PrinterSettings,
      ): Promise<PrinterSettings>;

      saveConfig(
        config: SettingsConfig,
      ): Promise<SettingsConfig>;
    };
  }
}