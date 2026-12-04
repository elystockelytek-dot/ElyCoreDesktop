import { BrowserWindow } from "electron";

import { DocumentManager } from "../managers/DocumentManager";

export class NavigationService {
  public constructor(
    private readonly documentManager:
      DocumentManager,
  ) {}

  public register(
    mainWindow: BrowserWindow,
  ): void {
    mainWindow.webContents.setWindowOpenHandler(
      ({ url }) => {
        if (
          !this.documentManager.canHandle(url)
        ) {
          return {
            action: "allow",
          };
        }

        this.documentManager
          .open(url)
          .catch((error) => {
            console.error(
              "No se pudo abrir el documento:",
              error,
            );
          });

        return {
          action: "deny",
        };
      },
    );
  }
}