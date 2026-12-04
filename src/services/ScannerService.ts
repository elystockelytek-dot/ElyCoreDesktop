import { BrowserWindow } from "electron";

import { logger } from "./LoggerService";

export interface ScannerServiceOptions {
  selector: string;
  intervalMs?: number;
}

type ScannerSelectorState =
  | "unknown"
  | "waiting"
  | "found";

export class ScannerService {
  private interval:
    NodeJS.Timeout | null = null;

  private selectorState:
    ScannerSelectorState = "unknown";

  private checkInProgress = false;

  private selectorMissingSince:
    number | null = null;

  private readonly selectorMissingDelayMs =
    500;

  public constructor(
    private readonly mainWindow:
      BrowserWindow,

    private readonly options:
      ScannerServiceOptions,
  ) {}

  public start(): void {
    if (this.interval) {
      return;
    }

    const intervalMs =
      this.options.intervalMs ?? 300;

    this.selectorState = "unknown";
    this.selectorMissingSince = null;

    logger.info(
      "ScannerService",
      `Iniciando servicio: selector=${this.options.selector}, intervalo=${intervalMs} ms`,
    );

    void this.checkAndFocusInput();

    this.interval = setInterval(
      () => {
        void this.checkAndFocusInput();
      },
      intervalMs,
    );
  }

  public stop(): void {
    if (!this.interval) {
      return;
    }

    clearInterval(this.interval);

    this.interval = null;
    this.selectorState = "unknown";
    this.selectorMissingSince = null;
    this.checkInProgress = false;

    logger.info(
      "ScannerService",
      "Servicio detenido",
    );
  }

  private async checkAndFocusInput():
    Promise<void> {
    if (this.checkInProgress) {
      return;
    }

    if (this.mainWindow.isDestroyed()) {
      this.stop();
      return;
    }

    if (
      this.mainWindow.webContents
        .isDestroyed()
    ) {
      this.stop();
      return;
    }

    this.checkInProgress = true;

    const selector =
      JSON.stringify(
        this.options.selector,
      );

    try {
      const selectorFound =
        await this.mainWindow
          .webContents
          .executeJavaScript(`
            (() => {
              const elyInput =
                document.querySelector(
                  ${selector}
                );

              if (!elyInput) {
                return false;
              }

              if (
                document.activeElement !==
                elyInput
              ) {
                elyInput.focus();
              }

              return {
                  found: !!elyInput,
                  focused:
                      document.activeElement === elyInput,
                  title: document.title,
                  url: location.href
              };
            })();
          `);

      this.updateSelectorState(
        Boolean(selectorFound),
      );
    } /*catch (error) {
      this.updateSelectorState(false);

      logger.debug(
        "ScannerService",
        "No fue posible comprobar el selector durante la navegación",
        error,
      );
    }*/ 
   catch {
        this.updateSelectorState(false);
    }
   finally {
      this.checkInProgress = false;
    }
  }

  private updateSelectorState(
      selectorFound: boolean,
    ): void {
      if (selectorFound) {
        this.selectorMissingSince = null;

        if (
          this.selectorState !== "found"
        ) {
          this.selectorState = "found";

          logger.info(
            "ScannerService",
            `Selector encontrado: ${this.options.selector}`,
          );
        }

        return;
      }

      // Si acaba de desaparecer,
      // inicia el tiempo de espera.
      if (
        this.selectorMissingSince === null
      ) {
        this.selectorMissingSince =
          Date.now();

        return;
      }

      // Ignora ausencias menores a 500 ms.
      if (
        Date.now() -
          this.selectorMissingSince <
        this.selectorMissingDelayMs
      ) {
        return;
      }

      // El selector lleva ausente
      // más de 500 ms.
      if (
        this.selectorState !== "waiting"
      ) {
        this.selectorState = "waiting";

        logger.warn(
          "ScannerService",
          `Esperando selector: ${this.options.selector}`,
        );
    }
  }
}