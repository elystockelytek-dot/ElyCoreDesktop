import { BrowserWindow } from "electron";
import {
    ApplicationConfig,
    BrandingConfig,
} from "../config/AppConfig";
import { HtmlTemplateService } from "../services/HtmlTemplateService";

export interface SplashWindowOptions {
    iconPath: string;
    splashPath: string;
    branding: BrandingConfig;
    application: ApplicationConfig;
}

export class SplashWindow {
  private window: BrowserWindow;

  public constructor(
    private readonly options: SplashWindowOptions,
  ) {
    this.window = new BrowserWindow({
      width: 500,
      height: 300,
      frame: false,
      alwaysOnTop: true,
      resizable: false,
      backgroundColor: this.options.branding.primaryColor,
      icon: this.options.iconPath,
      show: false,
    });

    const splashHtml = this.buildSplashHtml();

    this.window.loadURL(
        "data:text/html;charset=utf-8," +
        encodeURIComponent(splashHtml),
    );

    this.window.webContents.once(
        "did-finish-load",
        () => {
            if (!this.window.isDestroyed()) {
                this.window.show();
            }
        },
    );
  }

  private getTemplateVariables(): Record<string, string> {
    return {
      TITLE:
        this.options.application.name,

      SUBTITLE:
        this.options.branding.splash.subtitle,

      LOADING_TEXT:
        this.options.branding.splash.loadingText,
    };
  }

  /*private buildSplashHtml(): string {
    let html = readFileSync(
      this.options.splashPath,
      "utf-8",
    );

    for (
      const [key, value]
      of Object.entries(
        this.getTemplateVariables(),
      )
    ) {
      html = html.replaceAll(
        `{{${key}}}`,
        value,
      );
    }

    return html;
  }*/

  private buildSplashHtml(): string {
    return HtmlTemplateService.render(
      this.options.splashPath,
      this.getTemplateVariables(),
    );
  }

  public close(): void {
    if (!this.window.isDestroyed()) {
      this.window.close();
    }
  }

  public isDestroyed(): boolean {
    return this.window.isDestroyed();
  }
}