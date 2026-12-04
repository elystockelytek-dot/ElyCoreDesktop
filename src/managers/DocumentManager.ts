import {
  DocumentDefinition,
} from "../config/AppConfig";

import {
  DocumentWindow,
} from "../windows/DocumentWindow";

export class DocumentManager {
  private readonly documents:
    DocumentDefinition[];

  public constructor(
    private readonly documentWindow:
      DocumentWindow,
    documents: DocumentDefinition[],
  ) {
    this.documents =
      structuredClone(documents);
  }

  /**
   * Indica si ElyStock Desktop puede
   * administrar la URL recibida.
   */
  public canHandle(url: string): boolean {
    return this.findDocument(url) !== null;
  }

  /**
   * Identifica y abre el documento
   * correspondiente.
   */
  public async open(
    url: string,
    ): Promise<void> {
  const document =
    this.findDocument(url);

  if (!document) {
    throw new Error(
      `No existe un documento registrado para la URL: ${url}`,
    );
  }

  const preparedUrl =
    this.prepareDocumentUrl(url);

  await this.documentWindow.open({
    url: preparedUrl,
    title: document.title,
    loadingText:
      document.loadingText,
    width: document.window.width,
    initialHeight:
      document.window.initialHeight,
    minHeight:
      document.window.minHeight,
    maxHeight:
      document.window.maxHeight,
    resizable:
      document.window.resizable,
        });
    }

  /**
   * Busca la definición cuyo prefijo
   * coincida con la URL recibida.
   */
  private findDocument(
    url: string,
  ): DocumentDefinition | null {
    const document =
      this.documents.find(
        (definition) =>
          definition.urlPrefix.length > 0 &&
          url.startsWith(
            definition.urlPrefix,
          ),
      );

    return document ?? null;
  }

  /**
   * Elimina parámetros utilizados
   * únicamente para controlar la
   * navegación desde AppSheet.
   */
  private prepareDocumentUrl(
    url: string,
  ): string {
    const documentUrl = new URL(url);

    documentUrl.searchParams.delete(
      "electronPrint",
    );

    return documentUrl.toString();
  }
}