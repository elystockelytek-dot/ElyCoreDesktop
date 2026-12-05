import { WindowFactory } from "./factories/WindowFactory";

import { ConfigService } from "./services/ConfigService";
import { logger } from "./services/LoggerService";
import { NavigationService } from "./services/NavigationService";
import { PrinterService } from "./services/PrinterService";
import { ScannerService } from "./services/ScannerService";
import { UpdateService } from "./services/UpdateService";

import { DocumentWindow } from "./windows/DocumentWindow";
import { MainWindow } from "./windows/MainWindow";
import { SplashWindow } from "./windows/SplashWindow";
import { DocumentManager } from "./managers/DocumentManager";
import { SettingsWindow } from "./windows/SettingsWindow";

declare const MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY: string;

export class Application {
  private documentWindow: DocumentWindow | null = null;
  private navigationService: NavigationService | null = null;
  private scannerService: ScannerService | null = null;
  private mainWindow: MainWindow | null = null;
  private splashWindow: SplashWindow | null = null;
  private configService: ConfigService | null = null;
  private windowFactory: WindowFactory | null = null;
  private printerService: PrinterService | null = null;
  private documentManager: DocumentManager | null = null;
  private settingsWindow: SettingsWindow | null = null;
  private updateService: UpdateService | null = null;

  public start(): void {
    logger.info(
      "Application",
      "Iniciando ElyStock Desktop",
    );

    this.configService = new ConfigService();

    const config = this.configService.getConfig();

    this.updateService = new UpdateService();
    this.updateService.start();

    logger.info(
      "ConfigService",
      `Configuración cargada desde ${this.configService.getConfigPath()}`,
    );

    logger.debug(
      "LoggerService",
      `Directorio de logs: ${logger.getLogDirectory()}`,
    );

    logger.info(
      "SettingsWindow",
      "Centro de configuración inicializado",
    );

    this.windowFactory = new WindowFactory(
        MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
        config.application,
        config.branding,
        config.zoomPercent,
    );

    this.splashWindow =
      this.windowFactory.createSplashWindow();

    logger.info(
      "SplashWindow",
      "Pantalla de carga creada",
    );

    this.documentWindow =
        this.windowFactory.createDocumentWindow();

    this.printerService = new PrinterService();

    this.settingsWindow =
      new SettingsWindow(
        this.configService,
        this.printerService,
      );

    this.settingsWindow.setConfigChangedHandler(
      () => {
        this.restartScannerService();

        if (!this.mainWindow || !this.configService) {
          return;
        }

        const config =
          this.configService.getConfig();

        this.mainWindow.setZoom(
          config.zoomPercent,
        );
      },
    );

    logger.info(
      "SettingsWindow",
      "Centro de configuración inicializado",
    );

    logger.info(
        "PrinterService",
        "Servicio de impresión inicializado",
    );

    this.documentManager =
      new DocumentManager(
      this.documentWindow,
      config.documents,
    );

    this.navigationService =
        new NavigationService(
          this.documentManager,
      );

    this.mainWindow =
    this.windowFactory.createMainWindow(
      config.appSheet.appUrl,
      config.application.name,
    );

    logger.info(
      "MainWindow",
      "Ventana principal creada",
    );

    const browserWindow =
      this.mainWindow.getBrowserWindow();

    browserWindow.webContents.on(
    "before-input-event",
    (event, input) => {
    const isSettingsShortcut =
      input.type === "keyDown" &&
      input.control &&
      input.key === ",";

    if (!isSettingsShortcut) {
      return;
    }

    event.preventDefault();

    logger.info(
      "SettingsWindow",
      "Abriendo Centro de Configuración",
    );

    this.settingsWindow?.open();
    },
    );

      const configuredPrinter =
          config.printer.name.trim();

        if (configuredPrinter) {
            this.printerService
            ?.validatePrinter(
            browserWindow,
            configuredPrinter,
        )
        .catch((error) => {
          logger.error(
            "PrinterService",
            "Error al validar la impresora configurada",
            error,
          );
        });
    }

      this.navigationService.register(
        browserWindow,
      );

      logger.info(
        "NavigationService",
        "Interceptor de navegación registrado",
      );

      this.scannerService = new ScannerService(
        browserWindow,
        {
          selector:
            config.scanner.inputSelector,

          intervalMs:
            config.scanner.focusIntervalMs,
        },
      );

      this.scannerService.start();

      logger.info(
        "ScannerService",
        "Servicio de foco del lector iniciado",
      );

      this.mainWindow.onReadyToShow(() => {
        logger.info(
          "MainWindow",
          "AppSheet cargado; mostrando ventana principal",
        );

        this.splashWindow?.close();
        this.mainWindow?.show();
      });

      this.mainWindow.onClosed(() => {
        logger.info(
          "Application",
          "Ventana principal cerrada",
        );

        this.stopServices();
      });
  }

  private restartScannerService(): void {
    if (
      !this.configService ||
      !this.mainWindow
    ) {
      return;
    }

    const config =
      this.configService.getConfig();

    const browserWindow =
      this.mainWindow.getBrowserWindow();

    this.scannerService?.stop();

    this.scannerService =
      new ScannerService(
        browserWindow,
        {
          selector:
            config.scanner.inputSelector,

          intervalMs:
            config.scanner.focusIntervalMs,
        },
      );

    this.scannerService.start();

    logger.info(
      "ScannerService",
      `Configuración actualizada: selector=${config.scanner.inputSelector}, intervalo=${config.scanner.focusIntervalMs} ms`,
    );
  }

  public stop(): void {
    logger.info(
      "Application",
      "Deteniendo ElyStock Desktop",
    );

    this.stopServices();

    this.documentWindow?.close();
    this.mainWindow?.close();
    this.splashWindow?.close();
    this.settingsWindow?.close();

    this.configService = null;
    this.windowFactory = null;
    this.documentWindow = null;
    this.navigationService = null;
    this.scannerService = null;
    this.mainWindow = null;
    this.splashWindow = null;
    this.printerService = null;
    this.documentManager = null;
    this.settingsWindow = null;

  }

  private stopServices(): void {
    this.scannerService?.stop();
    this.updateService?.stop();
    this.splashWindow?.close();
  }
}