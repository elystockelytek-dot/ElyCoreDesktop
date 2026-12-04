export interface ApplicationConfig {
  id: string;
  name: string;
  company: string;
  description?: string;
}

export interface BrandingConfig {
  logoPath: string;
  iconPath: string;
  splashPath: string;
  primaryColor: string;
  backgroundColor: string;

  splash: {
    subtitle: string;
    loadingText: string;
  };
}

export interface DocumentDefinition {
  id: string;

  title: string;

  loadingText: string;

  urlPrefix: string;

  type: "html" | "pdf";

  window: {
    width: number;
    initialHeight: number;
    minHeight: number;
    maxHeight: number;
    resizable: boolean;
  };
}

export interface AppConfig {
  application: ApplicationConfig;

  branding: BrandingConfig;

  appSheet: {
    appUrl: string;
  };

  zoomPercent: number;

  documents: DocumentDefinition[];

  scanner: {
    inputSelector: string;
    focusIntervalMs: number;
  };

  printer: {
    name: string;
    silent: boolean;
  };
}

export const DEFAULT_APP_CONFIG: AppConfig = {
    application: {
    id: "elystock",
    name: "ElyStock Desktop",
    company: "Elytek",
    description:
      "Punto de venta e inventario",
  },

  branding: {
    logoPath: "branding/elystock/logo.png",
    iconPath: "branding/elystock/icon.ico",
    splashPath: "splash.html",
    primaryColor: "#14407F",
    backgroundColor: "#FFFFFF",

    splash: {
      subtitle: "Punto de venta e inventario",
      loadingText: "Iniciando aplicación...",
    },
  },

  appSheet: {
    appUrl:
      "https://www.appsheet.com/start/da1fb156-a1af-4c5d-ad21-d448f5faba6b",
  },

  zoomPercent: 100,

  documents: [
    {
      id: "sale-ticket",
      title: "Ticket de Venta",
      loadingText: "Cargando ticket...",
      urlPrefix:
        "https://script.google.com/macros/s/AKfycbyNAOLluubwyg6tNNqwBXDdB2IUX0YUZOXo1AKPs1Kw94bzNatdQzT5YX9I9T9-5ey6/exec",
      type: "html",

      window: {
        width: 360,
        initialHeight: 500,
        minHeight: 320,
        maxHeight: 900,
        resizable: false,
      }
    },
    {
      id: "sale-note",
      title: "Nota de Venta",
      loadingText:
        "Cargando nota de venta...",
      urlPrefix:
        "https://script.google.com/macros/s/AKfycbwTcA55h1vUOJ3GNK3DgMfafYvzZOGtZGalQL1bUj6byn7g9Y3_BRvFXRXZX3NSplJB/exec",
      type: "html",

      window: {
        width: 900,
        initialHeight: 700,
        minHeight: 500,
        maxHeight: 950,
        resizable: true,
      }
    },
    {
      id: "sale-note-shipping",
      title: "Nota de Venta con Envío",
      loadingText:
        "Cargando nota de venta con envío...",
      urlPrefix:
        "https://script.google.com/macros/s/AKfycbzcJXJwkhJWokrgQVPnvSGoqUIAQzWuPaGuDDy6yREOqWf2JBpxL6NL4Noa1MJKvGDpYQ/exec",
      type: "html",

      window: {
      width: 900,
      initialHeight: 700,
      minHeight: 500,
      maxHeight: 950,
      resizable: true,
      },
    },

  ],

  scanner: {
    inputSelector:
      'input[aria-label="Codigo"]',
    focusIntervalMs: 300,
  },

  printer: {
    name: "",
    silent: false,
  },
};