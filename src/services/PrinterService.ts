import {
  BrowserWindow,
  PrinterInfo,
} from "electron";

import { logger } from "./LoggerService";

export interface PrinterValidationResult {
  exists: boolean;
  printer: PrinterInfo | null;
}

export interface PrintTestResult {
  success: boolean;
  message: string;
}

export class PrinterService {
  /**
   * Obtiene las impresoras instaladas en Windows.
   */
  public async getPrinters(
    browserWindow: BrowserWindow,
  ): Promise<PrinterInfo[]> {
    if (browserWindow.isDestroyed()) {
      logger.warn(
        "PrinterService",
        "No se pudieron consultar impresoras: la ventana fue destruida",
      );

      return [];
    }

    try {
      const printers =
        await browserWindow.webContents.getPrintersAsync();

      logger.info(
        "PrinterService",
        `Se detectaron ${printers.length} impresoras`,
      );

      return printers;
    } catch (error) {
      logger.error(
        "PrinterService",
        "No se pudo obtener la lista de impresoras",
        error,
      );

      return [];
    }
  }

  /**
   * Busca una impresora por su nombre interno.
   */
  public async findPrinter(
    browserWindow: BrowserWindow,
    printerName: string,
  ): Promise<PrinterInfo | null> {
    const normalizedName =
      printerName.trim().toLocaleLowerCase();

    if (!normalizedName) {
      return null;
    }

    const printers =
      await this.getPrinters(browserWindow);

    return (
      printers.find(
        (printer) =>
          printer.name
            .trim()
            .toLocaleLowerCase() === normalizedName,
      ) ?? null
    );
  }

  /**
   * Comprueba si la impresora configurada existe.
   */
  public async validatePrinter(
    browserWindow: BrowserWindow,
    printerName: string,
  ): Promise<PrinterValidationResult> {
    const printer = await this.findPrinter(
      browserWindow,
      printerName,
    );

    if (!printer) {
      logger.warn(
        "PrinterService",
        printerName.trim()
          ? `No se encontró la impresora: ${printerName}`
          : "No hay una impresora configurada",
      );

      return {
        exists: false,
        printer: null,
      };
    }

    logger.info(
      "PrinterService",
      `Impresora encontrada: ${printer.name}`,
    );

    return {
      exists: true,
      printer,
    };
  }

  /**
   * Abre el diálogo de impresión usando window.print().
   *
   * Esta es la ruta estable que actualmente funciona
   * con la Epson TM-T20III.
   */
  public async showPrintDialog(
    browserWindow: BrowserWindow,
  ): Promise<boolean> {
    if (browserWindow.isDestroyed()) {
      logger.warn(
        "PrinterService",
        "No se pudo imprimir: la ventana fue destruida",
      );

      return false;
    }

    try {
      await browserWindow.webContents.executeJavaScript(`
        (() => {
          window.focus();
          window.print();
          return true;
        })();
      `);

      logger.info(
        "PrinterService",
        "Se abrió el diálogo de impresión",
      );

      return true;
    } catch (error) {
      logger.error(
        "PrinterService",
        "No se pudo abrir el diálogo de impresión",
        error,
      );

      return false;
    }
  }

  /**
   * Imprime una página de prueba en la impresora indicada.
   */
  public async printTestPage(
    browserWindow: BrowserWindow,
    printerName: string,
    silent: boolean,
  ): Promise<PrintTestResult> {
    if (browserWindow.isDestroyed()) {
      return {
        success: false,
        message:
          "La ventana utilizada para imprimir ya no está disponible.",
      };
    }

    const validation =
      await this.validatePrinter(
        browserWindow,
        printerName,
      );

    if (!validation.exists) {
      return {
        success: false,
        message:
          "La impresora seleccionada no está disponible en Windows.",
      };
    }

    const testWindow =
      new BrowserWindow({
        width: 320,
        height: 400,
        resizable: false,
        maximizable: false,
        minimizable: false,
        fullscreenable: false,
        autoHideMenuBar: true,
        show: true,
        title: "Prueba de impresión",

        webPreferences: {
          contextIsolation: true,
          nodeIntegration: false,
        },
      });

    const html = `
      <!DOCTYPE html>
      <html lang="es">
        <head>
          <meta charset="UTF-8">

          <style>
            @page {
              size: 80mm 200mm;
              margin: 4mm;
            }

          * {
              box-sizing: border-box;
            }

            html,
            body {
              width: 72mm;
              margin: 0;
              padding: 8px;
              font-family: Arial, sans-serif;
              color: #000000;
              text-align: center;
            }

            h1 {
              margin: 0 0 8px;
              font-size: 21px;
            }

            h2 {
              margin: 0 0 18px;
              font-size: 15px;
              font-weight: normal;
            }

            .separator {
              margin: 12px 0;
              border-top: 1px dashed #000000;
            }

            .result {
              margin: 14px 0;
              font-size: 18px;
              font-weight: bold;
            }

            .details {
              font-size: 12px;
              line-height: 1.6;
              text-align: left;
              word-break: break-word;
            }

            .footer {
              margin-top: 18px;
              font-size: 11px;
            }

            .acciones {
              margin-top: 20px;
              text-align: center;
            }

            .btn-imprimir {
              border: 0;
              border-radius: 6px;
              padding: 10px 18px;
              background: #008f4c;
              color: #ffffff;
              font-size: 14px;
              font-weight: bold;
              cursor: pointer;
            }

            .btn-imprimir:hover {
              background: #007a41;
            }

            @media print {
              .acciones {
                display: none !important;
              }
            }
          </style>
        </head>

        <body>
          <h1>ElyStock Desktop</h1>
          <h2>Prueba de impresión</h2>

          <div class="separator"></div>

          <div class="result">
            IMPRESIÓN CORRECTA
          </div>

          <div class="details">
            <strong>Impresora:</strong><br>
            ${this.escapeHtml(
              validation.printer?.name ??
                printerName,
            )}
            <br><br>

            <strong>Fecha:</strong><br>
            ${this.escapeHtml(
              new Date().toLocaleString(
                "es-MX",
              ),
            )}
          </div>

          <div class="separator"></div>

          <div class="footer">
            Si puedes leer este comprobante,
            la impresora está configurada correctamente.
          </div>

          <div class="acciones">
          <button
            type="button"
            class="btn-imprimir"
            onclick="window.print()"
          >
            Imprimir prueba
          </button>
        </div>
        </body>
      </html>
    `;

    const dataUrl =
      `data:text/html;charset=utf-8,${encodeURIComponent(
        html,
      )}`;

      try {
        await testWindow.loadURL(dataUrl);

        testWindow.show();
        testWindow.focus();

        logger.info(
          "PrinterService",
          `Página de prueba abierta para ${printerName}`,
        );

        return {
          success: true,
          message:
            "La página de prueba está lista. Presiona «Imprimir prueba».",
        };
      } catch (error) {
        if (!testWindow.isDestroyed()) {
          testWindow.destroy();
        }

        logger.error(
          "PrinterService",
          "No se pudo generar la página de prueba",
          error,
        );

        return {
          success: false,
          message:
            "No se pudo generar la página de prueba.",
        };
      }
  }

  private escapeHtml(
    value: string,
  ): string {
    return value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }
}