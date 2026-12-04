import { app } from "electron";
import fs from "fs";
import path from "path";

import {
  AppConfig,
  DEFAULT_APP_CONFIG,
  DocumentDefinition,
} from "../config/AppConfig";

export class ConfigService {
  private readonly configPath: string;
  private config: AppConfig;

  public constructor() {
    this.configPath = path.join(
      app.getPath("userData"),
      "config.json",
    );

    this.config = this.load();
  }

  public getConfig(): AppConfig {
    return structuredClone(this.config);
  }

  public saveConfig(
    config: AppConfig,
  ): AppConfig {
    this.validate(config);

    this.config = structuredClone(config);

    this.save();

    return this.getConfig();
  }

  public getConfigPath(): string {
    return this.configPath;
  }

  public update(
    changes: Partial<AppConfig>,
  ): AppConfig {
    this.config = this.mergeConfig(
      this.config,
      changes,
    );

    this.validate(this.config);
    this.save();

    return this.getConfig();
  }

  public reset(): AppConfig {
    this.config = structuredClone(
      DEFAULT_APP_CONFIG,
    );

    this.validate(this.config);
    this.save();

    return this.getConfig();
  }

  private load(): AppConfig {
    try {
      if (!fs.existsSync(this.configPath)) {
        const initialConfig =
          structuredClone(
            DEFAULT_APP_CONFIG,
          );

        this.validate(initialConfig);
        this.writeFile(initialConfig);

        return initialConfig;
      }

      const fileContent = fs.readFileSync(
        this.configPath,
        "utf8",
      );

      const parsedConfig: unknown =
        JSON.parse(fileContent);

      const migratedConfig =
        this.migrateConfig(parsedConfig);

      const mergedConfig =
        this.mergeConfig(
          DEFAULT_APP_CONFIG,
          migratedConfig,
        );

      this.validate(mergedConfig);

      /*
       * Guarda la configuración migrada para
       * que config.json quede actualizado al
       * formato nuevo.
       */
      this.writeFile(mergedConfig);

      return mergedConfig;
    } catch (error) {
      console.error(
        "No se pudo cargar config.json. Se usarán los valores predeterminados:",
        error,
      );

      const defaultConfig =
        structuredClone(
          DEFAULT_APP_CONFIG,
        );

      this.validate(defaultConfig);
      this.writeFile(defaultConfig);

      return defaultConfig;
    }
  }

  private save(): void {
    this.writeFile(this.config);
  }

  private writeFile(
    config: AppConfig,
  ): void {
    const directory = path.dirname(
      this.configPath,
    );

    fs.mkdirSync(directory, {
      recursive: true,
    });

    fs.writeFileSync(
      this.configPath,
      JSON.stringify(config, null, 2),
      "utf8",
    );
  }

  private mergeConfig(
    base: AppConfig,
    changes: Partial<AppConfig>,
  ): AppConfig {
    return {
      application: {
        ...base.application,
        ...changes.application,
      },

      branding: {
        ...base.branding,
        ...changes.branding,

        splash: {
          ...base.branding.splash,
          ...changes.branding?.splash,
        },
      },

      appSheet: {
        ...base.appSheet,
        ...changes.appSheet,
      },

      zoomPercent:
      changes.zoomPercent ?? base.zoomPercent,

      documents:
        changes.documents
          ? structuredClone(changes.documents)
          : structuredClone(base.documents),

      scanner: {
        ...base.scanner,
        ...changes.scanner,
      },

      printer: {
        ...base.printer,
        ...changes.printer,
      },
    };
  }

  /**
   * Convierte cualquier configuración anterior
   * al formato actual.
   */
  private migrateConfig(
    value: unknown,
  ): Partial<AppConfig> {
    if (!this.isRecord(value)) {
      return {};
    }

    const migratedConfig:
      Partial<AppConfig> = {};

    // ===== NUEVO =====
    if (this.isRecord(value.application)) {
      migratedConfig.application = {
        id:
          typeof value.application.id === "string"
            ? value.application.id
            : DEFAULT_APP_CONFIG.application.id,

        name:
          typeof value.application.name === "string"
            ? value.application.name
            : DEFAULT_APP_CONFIG.application.name,

        company:
          typeof value.application.company === "string"
            ? value.application.company
            : DEFAULT_APP_CONFIG.application.company,

        description:
          typeof value.application.description === "string"
            ? value.application.description
            : DEFAULT_APP_CONFIG.application.description,
        
        /*splashPath:
          typeof value.branding.splashPath === "string"
            ? value.branding.splashPath
            : DEFAULT_APP_CONFIG.branding.splashPath,*/
      };
    }

    // ===== NUEVO =====
    if (this.isRecord(value.branding)) {
      migratedConfig.branding = {
        logoPath:
          typeof value.branding.logoPath === "string"
            ? value.branding.logoPath
            : DEFAULT_APP_CONFIG.branding.logoPath,

        iconPath:
          typeof value.branding.iconPath === "string"
            ? value.branding.iconPath
            : DEFAULT_APP_CONFIG.branding.iconPath,

        splashPath:
          typeof value.branding.splashPath === "string"
            ? value.branding.splashPath
            : DEFAULT_APP_CONFIG.branding.splashPath,

        primaryColor:
          typeof value.branding.primaryColor === "string"
            ? value.branding.primaryColor
            : DEFAULT_APP_CONFIG.branding.primaryColor,

        backgroundColor:
          typeof value.branding.backgroundColor === "string"
            ? value.branding.backgroundColor
            : DEFAULT_APP_CONFIG.branding.backgroundColor,

        splash: {
          subtitle:
            this.isRecord(value.branding.splash) &&
            typeof value.branding.splash.subtitle === "string"
              ? value.branding.splash.subtitle
              : DEFAULT_APP_CONFIG.branding.splash.subtitle,

          loadingText:
            this.isRecord(value.branding.splash) &&
            typeof value.branding.splash.loadingText === "string"
              ? value.branding.splash.loadingText
              : DEFAULT_APP_CONFIG.branding.splash.loadingText,
        },
      };
    }
    if (this.isRecord(value.appSheet)) {
      migratedConfig.appSheet = {
        appUrl:
          typeof value.appSheet.appUrl ===
          "string"
            ? value.appSheet.appUrl
            : DEFAULT_APP_CONFIG
                .appSheet.appUrl,
      };
    }

    migratedConfig.zoomPercent =
    typeof value.zoomPercent === "number"
    ? value.zoomPercent
    : DEFAULT_APP_CONFIG.zoomPercent;

    if (this.isRecord(value.scanner)) {
      migratedConfig.scanner = {
        inputSelector:
          typeof value.scanner
            .inputSelector === "string"
            ? value.scanner.inputSelector
            : DEFAULT_APP_CONFIG
                .scanner.inputSelector,

        focusIntervalMs:
          typeof value.scanner
            .focusIntervalMs === "number"
            ? value.scanner.focusIntervalMs
            : DEFAULT_APP_CONFIG
                .scanner.focusIntervalMs,
      };
    }

    if (this.isRecord(value.printer)) {
      migratedConfig.printer = {
        name:
          typeof value.printer.name ===
          "string"
            ? value.printer.name
            : DEFAULT_APP_CONFIG
                .printer.name,

        silent:
          typeof value.printer.silent ===
          "boolean"
            ? value.printer.silent
            : DEFAULT_APP_CONFIG
                .printer.silent,
      };
    }

    migratedConfig.documents =
      this.migrateDocuments(
        value.documents,
      );

    return migratedConfig;
  }

  /**
   * Migra documentos desde:
   *
   * 1. Formato antiguo:
   *    documents: {
   *      ticketUrlPrefix,
   *      ticketWindowWidth,
   *      noteUrlPrefix,
   *      noteWindowWidth
   *    }
   *
   * 2. Formato plano:
   *    documents: [
   *      {
   *        width,
   *        initialHeight,
   *        minHeight,
   *        maxHeight
   *      }
   *    ]
   *
   * 3. Formato nuevo:
   *    documents: [
   *      {
   *        window: {
   *          width,
   *          initialHeight,
   *          minHeight,
   *          maxHeight,
   *          resizable,
   *          maximizable
   *        }
   *      }
   *    ]
   */
  private migrateDocuments(
    value: unknown,
  ): DocumentDefinition[] {
    if (Array.isArray(value)) {
      return value
        .map((document) =>
          this.migrateDocument(
            document,
          ),
        )
        .filter(
          (
            document,
          ): document is DocumentDefinition =>
            document !== null,
        );
    }

    if (this.isRecord(value)) {
      return this.migrateLegacyDocuments(
        value,
      );
    }

    return structuredClone(
      DEFAULT_APP_CONFIG.documents,
    );
  }

  /**
   * Migra un documento del arreglo.
   */
  private migrateDocument(
    value: unknown,
  ): DocumentDefinition | null {
    if (!this.isRecord(value)) {
      return null;
    }

    const id =
      typeof value.id === "string"
        ? value.id
        : "";

    const defaultDocument =
      DEFAULT_APP_CONFIG.documents.find(
        (document) =>
          document.id === id,
      );

    const fallback =
      defaultDocument ??
      DEFAULT_APP_CONFIG.documents[0];

    if (!fallback) {
      return null;
    }

    const windowConfig =
      this.isRecord(value.window)
        ? value.window
        : value;

    return {
  id:
    typeof value.id === "string"
      ? value.id
      : fallback.id,

  title:
    typeof value.title === "string"
      ? value.title
      : fallback.title,

  loadingText:
    typeof value.loadingText ===
    "string"
      ? value.loadingText
      : fallback.loadingText,

  urlPrefix:
    typeof value.urlPrefix ===
    "string"
      ? value.urlPrefix
      : fallback.urlPrefix,

  type:
    value.type === "html" ||
    value.type === "pdf"
      ? value.type
      : fallback.type,

  window: {
    width:
      typeof windowConfig.width ===
      "number"
        ? windowConfig.width
        : fallback.window.width,

    initialHeight:
      typeof windowConfig
        .initialHeight === "number"
        ? windowConfig.initialHeight
        : fallback.window
            .initialHeight,

    minHeight:
      typeof windowConfig.minHeight ===
      "number"
        ? windowConfig.minHeight
        : fallback.window.minHeight,

    maxHeight:
      typeof windowConfig.maxHeight ===
      "number"
        ? windowConfig.maxHeight
        : fallback.window.maxHeight,

    resizable:
      typeof windowConfig.resizable ===
      "boolean"
        ? windowConfig.resizable
        : fallback.window.resizable,
      },
    };
  }

  /**
   * Migra el formato original que tenía
   * propiedades específicas para ticket y nota.
   */
  private migrateLegacyDocuments(
    legacyDocuments:
      Record<string, unknown>,
  ): DocumentDefinition[] {
    const documents =
      structuredClone(
        DEFAULT_APP_CONFIG.documents,
      );

    const ticket =
      documents.find(
        (document) =>
          document.id === "sale-ticket",
      );

    const note =
      documents.find(
        (document) =>
          document.id === "sale-note",
      );

    if (
      ticket &&
      typeof legacyDocuments
        .ticketUrlPrefix === "string"
    ) {
      ticket.urlPrefix =
        legacyDocuments.ticketUrlPrefix;
    }

    if (
      ticket &&
      typeof legacyDocuments
        .ticketWindowWidth === "number"
    ) {
      ticket.window.width =
        legacyDocuments.ticketWindowWidth;
    }

    if (
      note &&
      typeof legacyDocuments
        .noteUrlPrefix === "string"
    ) {
      note.urlPrefix =
        legacyDocuments.noteUrlPrefix;
    }

    if (
      note &&
      typeof legacyDocuments
        .noteWindowWidth === "number"
    ) {
      note.window.width =
        legacyDocuments.noteWindowWidth;
    }

    return documents;
  }

  private validate(
    config: AppConfig,
  ): void {
    if (
      !this.isValidUrl(
        config.appSheet.appUrl,
      )
    ) {
      throw new Error(
        "La URL de AppSheet no es válida.",
      );
    }

    if (
      !Number.isFinite(config.zoomPercent) ||
      config.zoomPercent < 50 ||
      config.zoomPercent > 150
    ) {
      throw new Error(
        "El zoom debe estar entre 50% y 150%.",
      );
    }

    if (
      !Array.isArray(
        config.documents,
      ) ||
      config.documents.length === 0
    ) {
      throw new Error(
        "Debe existir al menos un documento configurado.",
      );
    }

    const documentIds =
      new Set<string>();

    for (
      const document
      of config.documents
    ) {
      const documentId =
        document.id.trim();

      if (!documentId) {
        throw new Error(
          "Todos los documentos deben tener un id.",
        );
      }

      if (
        documentIds.has(
          documentId,
        )
      ) {
        throw new Error(
          `El id de documento está repetido: ${documentId}`,
        );
      }

      documentIds.add(documentId);

      if (!document.title.trim()) {
        throw new Error(
          `El documento ${documentId} no tiene título.`,
        );
      }

      if (
        !document.loadingText.trim()
      ) {
        throw new Error(
          `El documento ${documentId} no tiene texto de carga.`,
        );
      }

      if (
        document.urlPrefix.trim() &&
        !this.isValidUrl(
          document.urlPrefix,
        )
      ) {
        throw new Error(
          `La URL del documento ${documentId} no es válida.`,
        );
      }

      if (
        !document.window ||
        typeof document.window !==
          "object"
      ) {
        throw new Error(
          `El documento ${documentId} no tiene configuración de ventana.`,
        );
      }

      this.validateDocumentSize(
        documentId,
        "window.width",
        document.window.width,
        240,
        1200,
      );

      this.validateDocumentSize(
        documentId,
        "window.initialHeight",
        document.window
          .initialHeight,
        300,
        1200,
      );

      this.validateDocumentSize(
        documentId,
        "window.minHeight",
        document.window.minHeight,
        200,
        1200,
      );

      this.validateDocumentSize(
        documentId,
        "window.maxHeight",
        document.window.maxHeight,
        300,
        1600,
      );

      if (
        document.window.minHeight >
        document.window.maxHeight
      ) {
        throw new Error(
          `window.minHeight no puede ser mayor que window.maxHeight en ${documentId}.`,
        );
      }

      if (
        document.window
          .initialHeight <
          document.window.minHeight ||
        document.window
          .initialHeight >
          document.window.maxHeight
      ) {
        throw new Error(
          `window.initialHeight debe estar entre window.minHeight y window.maxHeight en ${documentId}.`,
        );
      }

      if (
        typeof document.window
          .resizable !== "boolean"
      ) {
        throw new Error(
          `window.resizable debe ser boolean en ${documentId}.`,
        );
      }

    }

    if (
      !Number.isFinite(
        config.scanner.focusIntervalMs,
      ) ||
      config.scanner
        .focusIntervalMs < 100 ||
      config.scanner
        .focusIntervalMs > 5000
    ) {
      throw new Error(
        "focusIntervalMs debe estar entre 100 y 5000.",
      );
    }

    if (
      !config.scanner
        .inputSelector.trim()
    ) {
      throw new Error(
        "El selector del lector no puede estar vacío.",
      );
    }

    if (
      typeof config.printer.name !==
      "string"
    ) {
      throw new Error(
        "El nombre de la impresora debe ser texto.",
      );
    }

    if (
      typeof config.printer.silent !==
      "boolean"
    ) {
      throw new Error(
        "La propiedad printer.silent debe ser booleana.",
      );
    }
  }

  private validateDocumentSize(
    documentId: string,
    property: string,
    value: number,
    minimum: number,
    maximum: number,
  ): void {
    if (
      !Number.isFinite(value) ||
      value < minimum ||
      value > maximum
    ) {
      throw new Error(
        `${property} del documento ${documentId} debe estar entre ${minimum} y ${maximum}.`,
      );
    }
  }

  private isRecord(
    value: unknown,
  ): value is Record<string, unknown> {
    return (
      typeof value === "object" &&
      value !== null &&
      !Array.isArray(value)
    );
  }

  private isValidUrl(
    value: string,
  ): boolean {
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  }
}