import { BrowserWindow, screen } from "electron";
import { HtmlTemplateService } from "../services/HtmlTemplateService";

export interface DocumentWindowOptions {
  url: string;

  title?: string;

  loadingText?: string;

  width?: number;

  initialHeight?: number;

  minHeight?: number;

  maxHeight?: number;

  resizable?: boolean;

  maximizable?: boolean;
}

export class DocumentWindow {
  private window: BrowserWindow | null = null;

  public async open(
  options: DocumentWindowOptions,
): Promise<void> {
  const {
    url,
    title = "Documento",
    loadingText = "Cargando documento...",
    width = 360,
    initialHeight = 500,
    minHeight = 300,
    maxHeight = 900,
    resizable = false,
    maximizable = false,
  } = options;

  this.close();

  this.window = new BrowserWindow({
    show: false,
    width,
    height: initialHeight,
    useContentSize: true,
    minWidth: 240,
    minHeight,
    maxWidth: 1200,
    maxHeight,
    resizable,
    maximizable,
    autoHideMenuBar: true,
    title,
    backgroundColor: "#FFFFFF",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });

  this.window.setMenu(null);
  this.window.setMenuBarVisibility(false);

  try {
    const loadingHtml = this.buildLoadingHtml(
      title,
      loadingText,
    );

    const loadingUrl =
      "data:text/html;charset=UTF-8," +
      encodeURIComponent(loadingHtml);

    await this.window.loadURL(loadingUrl);

    if (!this.window || this.window.isDestroyed()) {
      return;
    }

    this.window.center();
    this.window.show();
    this.window.focus();

    // Ahora carga el ticket real en la misma ventana.
    await this.window.loadURL(url);

    // Da tiempo a Apps Script para terminar de renderizar.
    await this.delay(300);

    if (!this.window || this.window.isDestroyed()) {
      return;
    }

    const contentHeight =
      await this.getDocumentHeight(this.window);

    const workArea =
      screen.getPrimaryDisplay().workAreaSize;

    const finalHeight = Math.min(
      Math.max(contentHeight + 40, minHeight),
      Math.min(maxHeight, workArea.height - 80),
    );

    this.window.setSize(
      Math.round(width),
      Math.round(finalHeight),
    );

    this.window.center();

    this.window.on("closed", () => {
      this.window = null;
    });
  } catch (error) {
    this.close();
    throw error;
  }
}

  public close(): void {
    if (this.window && !this.window.isDestroyed()) {
      this.window.close();
    }

    this.window = null;
  }

  private async getDocumentHeight(
    browserWindow: BrowserWindow,
  ): Promise<number> {
    const result =
      await browserWindow.webContents.executeJavaScript(`
        (() => {
          const body = document.body;
          const html = document.documentElement;

          return Math.max(
            body?.scrollHeight || 0,
            body?.offsetHeight || 0,
            html?.scrollHeight || 0,
            html?.offsetHeight || 0
          );
        })();
      `);

    const height = Number(result);

    return Number.isFinite(height) && height > 0
      ? height
      : 500;
  }

  /*private buildLoadingHtml(
    title: string,
    loadingText: string,
  ): string {
    let html = readFileSync(
      "assets/document-loading.html",
      "utf-8",
    );

    for (
      const [key, value]
      of Object.entries(
        this.getTemplateVariables(
          title,
          loadingText,
        ),
      )
    ) {
      html = html.replaceAll(
        `{{${key}}}`,
        value,
      );
    }

    return html;
  }*/

  private buildLoadingHtml(
    title: string,
    loadingText: string,
  ): string {
    return HtmlTemplateService.render(
      "assets/document-loading.html",
      this.getTemplateVariables(
        title,
        loadingText,
      ),
    );
  }

  private getTemplateVariables(
    title: string,
    loadingText: string,
  ): Record<string, string> {
    return {
      TITLE: title,
      LOADING_TEXT: loadingText,
    };
  }

  private delay(milliseconds: number): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(resolve, milliseconds);
    });
  }

  public getBrowserWindow(): BrowserWindow | null {
    if (
        !this.window ||
        this.window.isDestroyed()
    ) {
        return null;
    }

    return this.window;
  }
}