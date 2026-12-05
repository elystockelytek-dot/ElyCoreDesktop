
import {
  app,
  autoUpdater,
  dialog,
} from "electron";

import { logger } from "./LoggerService";

export class UpdateService {
  private checkTimer:
    ReturnType<typeof setTimeout> | null = null;

  private intervalTimer:
    ReturnType<typeof setInterval> | null = null;

  private started = false;

  public start(): void {
    if (this.started) {
      return;
    }

    if (!app.isPackaged) {
      logger.info(
        "UpdateService",
        "Actualizaciones deshabilitadas en modo desarrollo",
      );
      return;
    }

    if (process.platform !== "win32") {
      logger.info(
        "UpdateService",
        "Actualizaciones configuradas únicamente para Windows",
      );
      return;
    }

    this.started = true;

    const updateUrl =
      `https://update.electronjs.org/` +
      `elystockelytek-dot/ElyCoreDesktop/` +
      `${process.platform}-${process.arch}/` +
      `${app.getVersion()}`;

    autoUpdater.setFeedURL({
      url: updateUrl,
    });

    this.registerEvents();

    logger.info(
      "UpdateService",
      `Servicio iniciado. Versión actual: ${app.getVersion()}`,
    );

    // Primera comprobación después de 10 segundos.
    // Evita conflictos con el primer inicio de Squirrel.
    this.checkTimer = setTimeout(() => {
      this.checkForUpdates();
    }, 10000);

    // Comprobar nuevamente cada 30 minutos.
    this.intervalTimer = setInterval(() => {
      this.checkForUpdates();
    }, 30 * 60 * 1000);
  }

  private registerEvents(): void {
    autoUpdater.on("checking-for-update", () => {
      logger.info(
        "UpdateService",
        "Comprobando actualizaciones...",
      );
    });

    autoUpdater.on("update-available", () => {
      logger.info(
        "UpdateService",
        "Nueva actualización disponible. Descargando...",
      );
    });

    autoUpdater.on("update-not-available", () => {
      logger.info(
        "UpdateService",
        "ElyCore Desktop está actualizado",
      );
    });

    autoUpdater.on("update-downloaded", async () => {
      logger.info(
        "UpdateService",
        "Actualización descargada correctamente",
      );

      const result = await dialog.showMessageBox({
        type: "info",
        title: "Actualización disponible",
        message: "Hay una nueva versión de ElyCore Desktop lista para instalar.",
        detail:
          "Puedes reiniciar ahora para completar la actualización o hacerlo más tarde.",
        buttons: [
          "Reiniciar ahora",
          "Más tarde",
        ],
        defaultId: 0,
        cancelId: 1,
      });

      if (result.response === 0) {
        logger.info(
          "UpdateService",
          "Reiniciando para instalar la actualización",
        );

        autoUpdater.quitAndInstall();
      }
    });

    autoUpdater.on("error", (error) => {
      logger.error(
        "UpdateService",
        "Error durante la actualización",
        error,
      );
    });
  }

  private checkForUpdates(): void {
    try {
      autoUpdater.checkForUpdates();
    } catch (error) {
      logger.error(
        "UpdateService",
        "No se pudo comprobar si existen actualizaciones",
        error,
      );
    }
  }

  public stop(): void {
    if (this.checkTimer) {
      clearTimeout(this.checkTimer);
      this.checkTimer = null;
    }

    if (this.intervalTimer) {
      clearInterval(this.intervalTimer);
      this.intervalTimer = null;
    }

    if (this.started) {
      autoUpdater.removeAllListeners();
      this.started = false;
    }

    logger.info(
      "UpdateService",
      "Servicio de actualizaciones detenido",
    );
  }
}
