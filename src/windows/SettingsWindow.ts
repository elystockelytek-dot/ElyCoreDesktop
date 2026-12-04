import {
  BrowserWindow,
  ipcMain,
} from "electron";

import { PrinterService } from
  "../services/PrinterService";

import { ConfigService } from
  "../services/ConfigService";

declare const SETTINGS_WINDOW_WEBPACK_ENTRY:
  string;

declare const SETTINGS_WINDOW_PRELOAD_WEBPACK_ENTRY:
  string;

export class SettingsWindow {
  private window: BrowserWindow | null =
    null;
  private onConfigChanged?: () => void;
  public setConfigChangedHandler(
    handler: () => void,
  ): void {
    this.onConfigChanged = handler;
  }

  public constructor(
    private readonly configService:
        ConfigService,

        private readonly printerService:
        PrinterService,
    ) {
        this.registerIpcHandlers();
    }

  public open(): void {
    if (
      this.window &&
      !this.window.isDestroyed()
    ) {
      if (this.window.isMinimized()) {
        this.window.restore();
      }

      this.window.show();
      this.window.focus();
      return;
    }

    this.window = new BrowserWindow({
      width: 1000,
      height: 700,
      minWidth: 760,
      minHeight: 560,
      show: false,
      autoHideMenuBar: true,
      title: "Configuración de ElyStock",

      webPreferences: {
        preload:
          SETTINGS_WINDOW_PRELOAD_WEBPACK_ENTRY,

        contextIsolation: true,
        nodeIntegration: false,
      },
    });

    this.window.setMenu(null);
    this.window.setMenuBarVisibility(false);

    this.window.once(
      "ready-to-show",
      () => {
        this.window?.show();
        this.window?.focus();
      },
    );

    this.window.on(
      "closed",
      () => {
        this.window = null;
      },
    );

    void this.window.loadURL(
      SETTINGS_WINDOW_WEBPACK_ENTRY,
    );
  }

  public close(): void {
    if (
      this.window &&
      !this.window.isDestroyed()
    ) {
      this.window.close();
    }
  }

  public isOpen(): boolean {
    return Boolean(
      this.window &&
      !this.window.isDestroyed(),
    );
  }

  private registerIpcHandlers(): void {
    ipcMain.handle(
        "settings:get-config",
        () => {
            return this.configService.getConfig();
        },
    );
    
    ipcMain.handle(
      "settings:save-config",
      (
        _event,
        config,
      ) => {
        const savedConfig =
          this.configService.saveConfig(config);

        this.onConfigChanged?.();

        return savedConfig;
      },
    );

    ipcMain.handle(
        "settings:list-printers",
        async () => {
        if (
            !this.window ||
            this.window.isDestroyed()
        ) {
        return [];
        }

        return this.printerService
      .getPrinters(this.window);
        },
    );

    ipcMain.handle(
  "settings:validate-printer",
  async (
    _event,
    printerName: string,
  ) => {
    if (
      !this.window ||
      this.window.isDestroyed()
    ) {
      return {
        exists: false,
        printer: null,
      };
    }

    return this.printerService
      .validatePrinter(
        this.window,
        printerName,
      );
  },
);

ipcMain.handle(
  "settings:test-printer",
  async (
    _event,
    printer: {
      name: string;
      silent: boolean;
    },
  ) => {
    if (
      !this.window ||
      this.window.isDestroyed()
    ) {
      return {
        success: false,
        message:
          "La ventana de configuración no está disponible.",
      };
    }

    return this.printerService
      .printTestPage(
        this.window,
        printer.name,
        false,
      );
    },
    );

    ipcMain.handle(
      "settings:save-printer",
      (
        _event,
        printer: {
          name: string;
          silent: boolean;
        },
      ) => {
        const config =
          this.configService.update({
            printer: {
              name: printer.name,
              silent: printer.silent,
            },
          });

        return config.printer;
      },
    );
  }
}