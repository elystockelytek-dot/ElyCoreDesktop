import {
  contextBridge,
  ipcRenderer,
} from "electron";

export interface PrinterInfo {
  name: string;
  displayName?: string;
  description?: string;
  status?: number;
  isDefault?: boolean;
}

export interface PrinterSettings {
  name: string;
  silent: boolean;
}

export interface ScannerSettings {
  inputSelector: string;
  focusIntervalMs: number;
}

export type DocumentType =
  | "html"
  | "pdf";

export interface DocumentWindowSettings {
  width: number;
  initialHeight: number;
  minHeight: number;
  maxHeight: number;
  resizable: boolean;
}

export interface DocumentDefinition {
  id: string;
  title: string;
  loadingText: string;
  urlPrefix: string;
  type: DocumentType;
  window: DocumentWindowSettings;
}

export interface SettingsConfig {
  printer: PrinterSettings;
  scanner: ScannerSettings;
  documents: DocumentDefinition[];
  zoomPercent: number;
}

export interface PrinterValidationResult {
  exists: boolean;
  printer: PrinterInfo | null;
}

export interface PrintTestResult {
  success: boolean;
  message: string;
}

contextBridge.exposeInMainWorld(
  "elyStockSettings",
  {
    getConfig: async (): Promise<SettingsConfig> => {
      return ipcRenderer.invoke(
        "settings:get-config",
      );
    },

    listPrinters: async (): Promise<
      PrinterInfo[]
    > => {
      return ipcRenderer.invoke(
        "settings:list-printers",
      );
    },

    validatePrinter: async (
        printerName: string,
        ): Promise<PrinterValidationResult> => {
        return ipcRenderer.invoke(
        "settings:validate-printer",
        printerName,
        );
    },

    testPrinter: async (
        printer: PrinterSettings,
        ): Promise<PrintTestResult> => {
        return ipcRenderer.invoke(
        "settings:test-printer",
        printer,
        );
    },

    savePrinter: async (
      printer: PrinterSettings,
    ): Promise<PrinterSettings> => {
      return ipcRenderer.invoke(
        "settings:save-printer",
        printer,
      );
    },
    saveConfig: async (
      config: SettingsConfig,
    ): Promise<SettingsConfig> => {
      return ipcRenderer.invoke(
        "settings:save-config",
        config,
      );
    },
  },
);