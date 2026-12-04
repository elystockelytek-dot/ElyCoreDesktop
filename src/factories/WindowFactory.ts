import { app } from "electron";
import path from "path";
import {
    ApplicationConfig,
    BrandingConfig,
} from "../config/AppConfig";

import { DocumentWindow } from "../windows/DocumentWindow";
import {
  MainWindow,
  MainWindowOptions,
} from "../windows/MainWindow";
import { SplashWindow } from "../windows/SplashWindow";

export interface WindowResourcePaths {
  iconPath: string;
  splashPath: string;
}

export class WindowFactory {
  private readonly resourcePaths: WindowResourcePaths;

  public constructor(
      private readonly preloadPath: string,
      private readonly application: ApplicationConfig,
      private readonly branding: BrandingConfig,
      private readonly zoomPercent: number
  ) {
      this.resourcePaths =
          this.resolveResourcePaths();
  }

  public createSplashWindow(): SplashWindow {
    return new SplashWindow({
        iconPath: this.resourcePaths.iconPath,
        splashPath: this.resourcePaths.splashPath,
        application: this.application,
        branding: this.branding,
    });
  }

  public createMainWindow(
    appUrl: string,
    title: string,
  ): MainWindow {
    const options: MainWindowOptions = {
      appUrl,
      title,
      iconPath: this.resourcePaths.iconPath,
      preloadPath: this.preloadPath,
      backgroundColor: this.branding.backgroundColor,
      zoomPercent: this.zoomPercent,
    };

    return new MainWindow(options);
  }

  public createDocumentWindow(): DocumentWindow {
    return new DocumentWindow();
  }

  public getResourcePaths(): WindowResourcePaths {
    return {
      ...this.resourcePaths,
    };
  }

  private resolveResourcePaths(): WindowResourcePaths {
    if (app.isPackaged) {
      return {
        iconPath: path.join(
          process.resourcesPath,
          "assets",
          this.branding.iconPath,
        ),

        splashPath: path.join(
          process.resourcesPath,
          "assets",
          this.branding.splashPath,
        ),
      };
    }

    return {
      iconPath: path.join(
        process.cwd(),
        "assets",
        this.branding.iconPath,
      ),

      splashPath: path.join(
        process.cwd(),
        "assets",
        this.branding.splashPath,
      ),
    };
  }
}