import { BrowserWindow } from "electron";


export interface MainWindowOptions {
  appUrl: string;
  title: string;
  iconPath: string;
  backgroundColor: string;
  preloadPath: string;
  zoomPercent: number;
}

export class MainWindow {
  private readonly window: BrowserWindow;

  public constructor(options: MainWindowOptions) {
    this.window = new BrowserWindow({
      width: 1400,
      height: 900,
      autoHideMenuBar: true,
      title: options.title,
      show: false,
      //backgroundColor: "#FFFFFF",
      backgroundColor: options.backgroundColor,
      icon: options.iconPath,
      webPreferences: {
        preload: options.preloadPath,
        contextIsolation: true,
        nodeIntegration: false,
      },
    });

    this.window.setMenu(null);
    this.window.setMenuBarVisibility(false);
    this.window.maximize();

    this.window.webContents.on("did-finish-load", () => {
      this.window.webContents.setZoomFactor(
        options.zoomPercent / 100,
      );

      console.log(
        `Zoom aplicado: ${options.zoomPercent}%`,
      );
    });

    this.window.loadURL(options.appUrl).catch((error) => {
      console.error("No se pudo cargar AppSheet:", error);
    });
  }

  public getBrowserWindow(): BrowserWindow {
    return this.window;
  }

  public setZoom(zoomPercent: number): void {
    if (this.window.isDestroyed()) {
      return;
    }

    this.window.webContents.setZoomFactor(
      zoomPercent / 100,
    );

    console.log(
      `Zoom actualizado: ${zoomPercent}%`,
    );
  }

  public show(): void {
    if (!this.window.isDestroyed()) {
      this.window.show();
      this.window.focus();
    }
  }

  public close(): void {
    if (!this.window.isDestroyed()) {
      this.window.close();
    }
  }

  public onReadyToShow(callback: () => void): void {
    this.window.once("ready-to-show", callback);
  }

  public onClosed(callback: () => void): void {
    this.window.on("closed", callback);
  }

  public isDestroyed(): boolean {
    return this.window.isDestroyed();
  }
}