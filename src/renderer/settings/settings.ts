import "./settings.css";

type SettingsPage =
  | "printer"
  | "documents"
  | "scanner"
  | "system"
  | "about";

interface PageMetadata {
  title: string;
  description: string;
}

const pageMetadata: Record<
  SettingsPage,
  PageMetadata
 > = {
  printer: {
    title: "Impresión",
    description:
      "Configura la impresora utilizada para tickets y documentos de venta.",
  },

  documents: {
    title: "Documentos",
    description:
      "Administra tickets, notas de venta y otros formatos disponibles.",
  },

  scanner: {
    title: "Escáner",
    description:
      "Configura el lector de códigos y el comportamiento del campo de captura.",
  },

  system: {
    title: "Sistema",
    description:
      "Consulta información técnica y herramientas de diagnóstico.",
  },

  about: {
    title: "Acerca de",
    description:
      "Información general de ElyStock Desktop.",
  },
};

const navigationItems =
  document.querySelectorAll<HTMLButtonElement>(
    ".navigation-item",
  );

const settingsPages =
  document.querySelectorAll<HTMLElement>(
    ".settings-page",
  );

const pageTitle =
  document.querySelector<HTMLElement>(
    "#page-title",
  );

const pageDescription =
  document.querySelector<HTMLElement>(
    "#page-description",
  );

function isSettingsPage(
  value: string,
): value is SettingsPage {
  return value in pageMetadata;
}

function openSettingsPage(
  page: SettingsPage,
): void {
  for (const navigationItem of Array.from(navigationItems)) {
    const itemPage =
      navigationItem.dataset.page;

    navigationItem.classList.toggle(
      "active",
      itemPage === page,
    );

    navigationItem.setAttribute(
      "aria-current",
      itemPage === page
        ? "page"
        : "false",
    );
  }

  for (const settingsPage of Array.from(settingsPages)) {
    const contentPage =
      settingsPage.dataset.pageContent;

    settingsPage.classList.toggle(
      "active",
      contentPage === page,
    );
  }

  const metadata = pageMetadata[page];

  if (pageTitle) {
    pageTitle.textContent = metadata.title;
  }

  if (pageDescription) {
    pageDescription.textContent =
      metadata.description;
  }
}

for (const navigationItem of Array.from(navigationItems)) {
  navigationItem.addEventListener(
    "click",
    () => {
      const page =
        navigationItem.dataset.page;

      if (!page || !isSettingsPage(page)) {
        return;
      }

      openSettingsPage(page);
    },
  );
}

interface PrinterInfo {
  name: string;
  displayName?: string;
  description?: string;
  status?: number;
  isDefault?: boolean;
}

interface PrinterSettings {
  name: string;
  silent: boolean;
}

type DocumentType =
  | "html"
  | "pdf";

interface DocumentWindowSettings {
  width: number;
  initialHeight: number;
  minHeight: number;
  maxHeight: number;
  resizable: boolean;
}

interface DocumentDefinition {
  id: string;
  title: string;
  loadingText: string;
  urlPrefix: string;
  type: DocumentType;
  window: DocumentWindowSettings;
}

interface ScannerSettings {
  inputSelector: string;
  focusIntervalMs: number;
}

interface SettingsConfig {
  printer: PrinterSettings;
  scanner: ScannerSettings;
  documents: DocumentDefinition[];
  zoomPercent: number;
}

const printerSelect =
  document.querySelector<HTMLSelectElement>(
    "#printer-select",
  );

const silentCheckbox =
  document.querySelector<HTMLInputElement>(
    "#silent-checkbox",
  );

const refreshButton =
  document.querySelector<HTMLButtonElement>(
    "#refresh-printers-button",
  );

const saveButton =
  document.querySelector<HTMLButtonElement>(
    "#save-button",
  );

const statusMessage =
  document.querySelector<HTMLDivElement>(
    "#global-message",
  );

const printerDescription =
  document.querySelector<HTMLElement>(
    "#printer-description",
  );

const testPrinterButton =
  document.querySelector<HTMLButtonElement>(
    "#test-printer-button",
  );

const cancelButton =
  document.querySelector<HTMLButtonElement>(
    "#cancel-button",
  );

const saveStatus =
  document.querySelector<HTMLElement>(
    "#save-status",
  );

const printerStatusText =
  document.querySelector<HTMLElement>(
    "#printer-status-text",
  );

const statusSummary =
  document.querySelector<HTMLElement>(
    ".status-summary",
  );

const statusIndicator =
  document.querySelector<HTMLElement>(
    ".status-indicator",
  );
  
const documentsList =
  document.querySelector<HTMLDivElement>(
    "#documents-list",
  );

const addDocumentButton =
  document.querySelector<HTMLButtonElement>(
    "#add-document-button",
  );

const documentModal =
  document.querySelector<HTMLDivElement>(
    "#document-modal",
  );

const documentForm =
  document.querySelector<HTMLFormElement>(
    "#document-form",
  );

const documentModalTitle =
  document.querySelector<HTMLElement>(
    "#document-modal-title",
  );

const documentModalCloseButton =
  document.querySelector<HTMLButtonElement>(
    "#document-modal-close-button",
  );

const documentModalCancelButton =
  document.querySelector<HTMLButtonElement>(
    "#document-modal-cancel-button",
  );

const documentModalSubmitButton =
  document.querySelector<HTMLButtonElement>(
    "#document-modal-submit-button",
  );

const documentTitleInput =
  document.querySelector<HTMLInputElement>(
    "#document-title",
  );

const documentIdInput =
  document.querySelector<HTMLInputElement>(
    "#document-id",
  );

const documentTypeSelect =
  document.querySelector<HTMLSelectElement>(
    "#document-type",
  );

const documentLoadingTextInput =
  document.querySelector<HTMLInputElement>(
    "#document-loading-text",
  );

const documentUrlPrefixInput =
  document.querySelector<HTMLInputElement>(
    "#document-url-prefix",
  );

const documentWidthInput =
  document.querySelector<HTMLInputElement>(
    "#document-width",
  );

const documentInitialHeightInput =
  document.querySelector<HTMLInputElement>(
    "#document-initial-height",
  );

const documentMinHeightInput =
  document.querySelector<HTMLInputElement>(
    "#document-min-height",
  );

const documentMaxHeightInput =
  document.querySelector<HTMLInputElement>(
    "#document-max-height",
  );

const documentResizableInput =
  document.querySelector<HTMLInputElement>(
    "#document-resizable",
  );

const documentFormMessage =
  document.querySelector<HTMLDivElement>(
    "#document-form-message",
  );

const scannerInputSelector =
  document.querySelector<HTMLInputElement>(
    "#scanner-input-selector",
  );

const scannerFocusInterval =
  document.querySelector<HTMLInputElement>(
    "#scanner-focus-interval",
  );

const scannerTestInput =
  document.querySelector<HTMLInputElement>(
    "#scanner-test",
  );

const zoomPercentInput =
  document.querySelector<HTMLInputElement>(
    "#zoom-percent",
  );

const zoomPercentValue =
  document.querySelector<HTMLElement>(
    "#zoom-percent-value",
  );

let currentConfig: SettingsConfig | null =
  null;

let editingDocumentId: string | null =
  null;

let installedPrinters: PrinterInfo[] = [];

let hasPendingChanges = false;
let isInitializing = true;

function getCurrentPrinterSettings():
  PrinterSettings | null {
  if (
    !printerSelect ||
    !silentCheckbox
  ) {
    return null;
  }

  return {
    name: printerSelect.value.trim(),
    silent: silentCheckbox.checked,
  };
}

function getCurrentScannerSettings():
  ScannerSettings | null {
  if (
    !scannerInputSelector ||
    !scannerFocusInterval
  ) {
    return null;
  }

  const focusIntervalMs =
    Number(scannerFocusInterval.value);

  if (
    !Number.isFinite(focusIntervalMs)
  ) {
    return null;
  }

  return {
    inputSelector:
      scannerInputSelector.value.trim(),

    focusIntervalMs,
  };
}

function settingsAreEqual(
  first: PrinterSettings,
  second: PrinterSettings,
): boolean {
  return (
    first.name === second.name &&
    first.silent === second.silent
  );
}

function scannerSettingsAreEqual(
  first: ScannerSettings,
  second: ScannerSettings,
): boolean {
  return (
    first.inputSelector ===
      second.inputSelector &&
    first.focusIntervalMs ===
      second.focusIntervalMs
  );
}

function updateDirtyState(): void {
  if (
    isInitializing ||
    !currentConfig
  ) {
    return;
  }

  const printerSettings =
    getCurrentPrinterSettings();

  const scannerSettings =
    getCurrentScannerSettings();

  if (
    !printerSettings ||
    !scannerSettings
  ) {
    return;
  }

  const printerChanged =
    !settingsAreEqual(
      printerSettings,
      currentConfig.printer,
    );

  const scannerChanged =
    !scannerSettingsAreEqual(
      scannerSettings,
      currentConfig.scanner,
    );

  const zoomChanged =
    Number(zoomPercentInput?.value ?? 100) !==
    (currentConfig.zoomPercent ?? 100);

  hasPendingChanges =
    printerChanged ||
    scannerChanged ||
    zoomChanged;

  if (saveButton) {
    saveButton.disabled =
      !hasPendingChanges;
  }

  if (saveStatus) {
    saveStatus.textContent =
      hasPendingChanges
        ? "● Hay cambios sin guardar"
        : "Sin cambios pendientes";

    saveStatus.classList.toggle(
      "pending",
      hasPendingChanges,
    );
  }
}

function updatePrinterStatus(
  state:
    | "neutral"
    | "success"
    | "error",
  title: string,
  message: string,
): void {
  if (printerStatusText) {
    printerStatusText.textContent = title;
  }

  if (statusIndicator) {
    statusIndicator.className =
      `status-indicator ${state}`;
  }

  const messageElement =
    statusSummary?.querySelector(
      "span:last-child",
    );

  if (messageElement) {
    messageElement.textContent =
      message;
  }
}

function showStatus(
  message: string,
  type: "success" | "error" | "info",
): void {
  if (!statusMessage) {
    return;
  }

  statusMessage.textContent = message;

  statusMessage.className =
    `global-message visible ${type}`;
}

function clearStatus(): void {
  if (!statusMessage) {
    return;
  }

  statusMessage.textContent = "";
  statusMessage.className =
    "global-message";
}

function setLoading(
  isLoading: boolean,
): void {
  if (printerSelect) {
    printerSelect.disabled =
      isLoading;
  }

  if (refreshButton) {
    refreshButton.disabled =
      isLoading;
  }

  if (testPrinterButton) {
    testPrinterButton.disabled =
      isLoading;
  }

  if (saveButton) {
    saveButton.disabled =
      isLoading ||
      !hasPendingChanges;
  }
}

function getPrinterLabel(
  printer: PrinterInfo,
): string {
  const label =
    printer.displayName?.trim() ||
    printer.name;

  if (printer.isDefault) {
    return `${label} (Predeterminada)`;
  }

  return label;
}

function updatePrinterDescription(): void {
  if (
    !printerSelect ||
    !printerDescription
  ) {
    return;
  }

  const selectedPrinter =
    installedPrinters.find(
      (printer) =>
        printer.name ===
        printerSelect.value,
    );

  if (!selectedPrinter) {
    printerDescription.textContent =
      "Selecciona una impresora.";
    return;
  }

  const description =
    selectedPrinter.description?.trim();

  printerDescription.textContent =
    description ||
    `Nombre del sistema: ${selectedPrinter.name}`;
}

function renderPrinters(
  selectedPrinterName: string,
): void {
  if (!printerSelect) {
    return;
  }

  printerSelect.innerHTML = "";

  if (installedPrinters.length === 0) {
    const option =
      document.createElement("option");

    option.value = "";
    option.textContent =
      "No se encontraron impresoras";

    printerSelect.appendChild(option);
    printerSelect.disabled = true;

    updatePrinterDescription();
    return;
  }

  for (const printer of installedPrinters) {
    const option =
      document.createElement("option");

    option.value = printer.name;
    option.textContent =
      getPrinterLabel(printer);

    printerSelect.appendChild(option);
  }

  const configuredPrinterExists =
    installedPrinters.some(
      (printer) =>
        printer.name === selectedPrinterName,
    );

  if (configuredPrinterExists) {
    printerSelect.value =
      selectedPrinterName;
  } else {
    const defaultPrinter =
      installedPrinters.find(
        (printer) => printer.isDefault,
      );

    printerSelect.value =
      defaultPrinter?.name ??
      installedPrinters[0].name;
  }

  updatePrinterDescription();
}

function restoreSavedSettings(): void {
  if (!currentConfig) {
    return;
  }

  if (silentCheckbox) {
    silentCheckbox.checked =
      currentConfig.printer.silent;
  }

  renderPrinters(
    currentConfig.printer.name,
  );

  clearStatus();

  hasPendingChanges = false;

  if (saveButton) {
    saveButton.disabled = true;
  }

  if (saveStatus) {
    saveStatus.textContent =
      "Sin cambios pendientes";

    saveStatus.classList.remove(
      "pending",
    );
  }

  void validateSelectedPrinter();
}

async function loadPrinters(
  selectedPrinterName: string,
): Promise<void> {
  setLoading(true);

  showStatus(
    "Buscando impresoras instaladas...",
    "info",
  );

  try {
    installedPrinters =
      await window.elyStockSettings
        .listPrinters();

    renderPrinters(selectedPrinterName);

    if (installedPrinters.length === 0) {
      showStatus(
        "Windows no devolvió impresoras instaladas.",
        "error",
      );
      return;
    }

    clearStatus();
  } catch (error) {
    console.error(
      "No fue posible obtener las impresoras:",
      error,
    );

    showStatus(
      "No fue posible obtener las impresoras instaladas.",
      "error",
    );
  } finally {
    setLoading(false);
  }
}

function getDocumentTypeLabel(
  type: DocumentType,
): string {
  switch (type) {
    case "html":
      return "HTML";

    case "pdf":
      return "PDF";
  }
}

function getDocumentIcon(
  type: DocumentType,
): string {
  switch (type) {
    case "html":
      return "🧾";

    case "pdf":
      return "📕";
  }
}

function createDocumentCard(
  documentDefinition: DocumentDefinition,
): HTMLElement {
  const card =
    document.createElement("article");

  card.className = "document-card";

  const header =
    document.createElement("div");

  header.className =
    "document-card-header";

  const identity =
    document.createElement("div");

  identity.className =
    "document-card-identity";

  const icon =
    document.createElement("div");

  icon.className =
    "document-card-icon";

  icon.textContent =
    getDocumentIcon(
      documentDefinition.type,
    );

  const titleContainer =
    document.createElement("div");

  titleContainer.className =
    "document-card-title";

  const title =
    document.createElement("h3");

  title.textContent =
    documentDefinition.title;

  const id =
    document.createElement("code");

  id.textContent =
    documentDefinition.id;

  titleContainer.append(
    title,
    id,
  );

  identity.append(
    icon,
    titleContainer,
  );

  const typeBadge =
    document.createElement("span");

  typeBadge.className =
    `document-type-badge document-type-${documentDefinition.type}`;

  typeBadge.textContent =
    getDocumentTypeLabel(
      documentDefinition.type,
    );

  header.append(
    identity,
    typeBadge,
  );

  const information =
    document.createElement("div");

  information.className =
    "document-information";

  information.append(
    createDocumentInformationRow(
      "Texto de carga",
      documentDefinition.loadingText,
    ),

    createDocumentInformationRow(
      "Prefijo URL",
      documentDefinition.urlPrefix ||
        "Sin URL configurada",
      true,
    ),

    createDocumentInformationRow(
      "Tamaño inicial",
      `${documentDefinition.window.width} × ${documentDefinition.window.initialHeight} px`,
    ),

    createDocumentInformationRow(
      "Altura permitida",
      `${documentDefinition.window.minHeight}–${documentDefinition.window.maxHeight} px`,
    ),

    createDocumentInformationRow(
      "Ventana ajustable",
      documentDefinition.window.resizable
        ? "Sí"
        : "No",
    ),
  );

  const footer =
    document.createElement("div");

  footer.className =
    "document-card-footer";

  const status =
    document.createElement("span");

  status.className =
    "document-configured-status";

  status.textContent =
    "● Configurado";

  const copyButton =
    document.createElement("button");

  copyButton.type = "button";

  copyButton.className =
    "button button-secondary document-copy-button";

  copyButton.textContent = "Copiar";

  copyButton.addEventListener(
    "click",
    () => {
      openCopyDocumentModal(
        documentDefinition.id,
      );
    },
  );

  const deleteButton =
    document.createElement("button");

  deleteButton.type = "button";

  deleteButton.className =
    "button button-danger document-delete-button";

  deleteButton.textContent = "Eliminar";

  deleteButton.addEventListener(
    "click",
    () => {
      deleteDocument(
        documentDefinition.id,
      );
    },
  );

  const editButton =
    document.createElement("button");

  editButton.type = "button";
  editButton.className =
    "button button-secondary document-edit-button";

  editButton.textContent = "Editar";

  editButton.addEventListener(
    "click",
    () => {
      openEditDocumentModal(
        documentDefinition.id,
      );
    },
  );

  const actions =
    document.createElement("div");

    actions.className =
        "document-card-actions";

    actions.append(
        copyButton,
        editButton,
        deleteButton,
    );

    footer.append(
        status,
        actions,
    );

  /*footer.append(
    status,
    copyButton,
    editButton,
    deleteButton,
  );*/

  card.append(
    header,
    information,
    footer,
  );

  return card;
}

function createDocumentInformationRow(
  labelText: string,
  valueText: string,
  isUrl = false,
): HTMLElement {
  const row =
    document.createElement("div");

  row.className =
    "document-information-row";

  const label =
    document.createElement("span");

  label.className =
    "document-information-label";

  label.textContent = labelText;

  const value =
    document.createElement("span");

  value.className =
    isUrl
      ? "document-information-value document-url"
      : "document-information-value";

  value.textContent = valueText;
  value.title = valueText;

  row.append(
    label,
    value,
  );

  return row;
}

function renderDocuments(
  documents: DocumentDefinition[],
): void {
  if (!documentsList) {
    return;
  }

  documentsList.innerHTML = "";

  if (documents.length === 0) {
    const emptyState =
      document.createElement("div");

    emptyState.className =
      "documents-empty-state";

    emptyState.innerHTML = `
      <div class="documents-empty-icon">
        📄
      </div>

      <strong>
        No hay documentos configurados
      </strong>

      <span>
        Agrega un documento para comenzar.
      </span>
    `;

    documentsList.appendChild(
      emptyState,
    );

    return;
  }

  for (
    const documentDefinition
    of documents
  ) {
    documentsList.appendChild(
      createDocumentCard(
        documentDefinition,
      ),
    );
  }
}

function resetDocumentForm(): void {
  editingDocumentId = null;
  documentForm?.reset();

  if (documentTypeSelect) {
    documentTypeSelect.value = "html";
  }

  if (documentWidthInput) {
    documentWidthInput.value = "360";
  }

  if (documentInitialHeightInput) {
    documentInitialHeightInput.value =
      "500";
  }

  if (documentMinHeightInput) {
    documentMinHeightInput.value =
      "320";
  }

  if (documentMaxHeightInput) {
    documentMaxHeightInput.value =
      "900";
  }

  if (documentResizableInput) {
    documentResizableInput.checked =
      false;
  }

  if (documentFormMessage) {
    documentFormMessage.textContent = "";

    documentFormMessage.classList.remove(
      "visible",
    );
  }

  documentIdInput?.classList.remove(
    "input-error",
  );
}

function openDocumentModal(): void {
  if (!documentModal) {
    return;
  }

  resetDocumentForm();

  if (documentModalTitle) {
    documentModalTitle.textContent =
      "Agregar documento";
  }

  if (documentModalSubmitButton) {
    documentModalSubmitButton.textContent =
      "Agregar documento";
  }

  document.body.classList.add(
    "modal-open",
  );

  documentModal.classList.add(
    "visible",
  );

  documentModal.setAttribute(
    "aria-hidden",
    "false",
  );

  window.setTimeout(
    () => {
      documentTitleInput?.focus();
    },
    0,
  );
}

function openEditDocumentModal(
  documentId: string,
): void {
  if (!currentConfig || !documentModal) {
    return;
  }

  const documentDefinition =
    currentConfig.documents.find(
      (document) =>
        document.id === documentId,
    );

  if (!documentDefinition) {
    return;
  }

  editingDocumentId =
    documentDefinition.id;

  documentTitleInput!.value =
    documentDefinition.title;

  documentIdInput!.value =
    documentDefinition.id;

  documentTypeSelect!.value =
    documentDefinition.type;

  documentLoadingTextInput!.value =
    documentDefinition.loadingText;

  documentUrlPrefixInput!.value =
    documentDefinition.urlPrefix;

  documentWidthInput!.value =
    documentDefinition.window.width.toString();

  documentInitialHeightInput!.value =
    documentDefinition.window.initialHeight.toString();

  documentMinHeightInput!.value =
    documentDefinition.window.minHeight.toString();

  documentMaxHeightInput!.value =
    documentDefinition.window.maxHeight.toString();

  documentResizableInput!.checked =
    documentDefinition.window.resizable;

  documentModalTitle!.textContent =
    "Editar documento";

  documentModalSubmitButton!.textContent =
    "Guardar cambios";

  document.body.classList.add("modal-open");

  documentModal.classList.add("visible");

  documentModal.setAttribute(
    "aria-hidden",
    "false",
  );
}

function openCopyDocumentModal(
  documentId: string,
): void {
  if (
    !currentConfig ||
    !documentModal
  ) {
    return;
  }

  const sourceDocument =
    currentConfig.documents.find(
      (documentDefinition) =>
        documentDefinition.id ===
        documentId,
    );

  if (!sourceDocument) {
    showStatus(
      "No fue posible encontrar el documento que se desea copiar.",
      "error",
    );

    return;
  }

  resetDocumentForm();

  /*
   * Es importante mantenerlo en null.
   * De esta forma el submit ejecutará
   * addDocument() y no updateDocument().
   */
  editingDocumentId = null;

  if (documentTitleInput) {
    documentTitleInput.value =
      `${sourceDocument.title} - Copia`;
  }

  if (documentIdInput) {
    documentIdInput.value =
      generateDocumentCopyId(
        sourceDocument.id,
      );
  }

  if (documentTypeSelect) {
    documentTypeSelect.value =
      sourceDocument.type;
  }

  if (documentLoadingTextInput) {
    documentLoadingTextInput.value =
      sourceDocument.loadingText;
  }

  if (documentUrlPrefixInput) {
    documentUrlPrefixInput.value =
      sourceDocument.urlPrefix;
  }

  if (documentWidthInput) {
    documentWidthInput.value =
      sourceDocument.window.width
        .toString();
  }

  if (documentInitialHeightInput) {
    documentInitialHeightInput.value =
      sourceDocument.window.initialHeight
        .toString();
  }

  if (documentMinHeightInput) {
    documentMinHeightInput.value =
      sourceDocument.window.minHeight
        .toString();
  }

  if (documentMaxHeightInput) {
    documentMaxHeightInput.value =
      sourceDocument.window.maxHeight
        .toString();
  }

  if (documentResizableInput) {
    documentResizableInput.checked =
      sourceDocument.window.resizable;
  }

  if (documentModalTitle) {
    documentModalTitle.textContent =
      "Copiar documento";
  }

  if (documentModalSubmitButton) {
    documentModalSubmitButton.textContent =
      "Crear copia";
  }

  document.body.classList.add(
    "modal-open",
  );

  documentModal.classList.add(
    "visible",
  );

  documentModal.setAttribute(
    "aria-hidden",
    "false",
  );

  window.setTimeout(
    () => {
      documentTitleInput?.focus();
      documentTitleInput?.select();
    },
    0,
  );
}

function closeDocumentModal(): void {
  if (!documentModal) {
    return;
  }

  document.body.classList.remove(
    "modal-open",
  );

  documentModal.classList.remove(
    "visible",
  );

  documentModal.setAttribute(
    "aria-hidden",
    "true",
  );
}

function addDocument(
  documentDefinition: DocumentDefinition,
): void {
  if (!currentConfig) {
    return;
  }

  currentConfig.documents.push(
    documentDefinition,
  );

  renderDocuments(
    currentConfig.documents,
  );

  hasPendingChanges = true;

  if (saveButton) {
    saveButton.disabled = false;
  }

  if (saveStatus) {
    saveStatus.textContent =
      "● Hay cambios sin guardar";

    saveStatus.classList.add(
      "pending",
    );
  }
}

function updateDocument(
  documentDefinition: DocumentDefinition,
  ): void {
  if (
    !currentConfig ||
    !editingDocumentId
  ) {
    return;
  }

  const index =
    currentConfig.documents.findIndex(
      (document) =>
        document.id ===
        editingDocumentId,
    );

  if (index < 0) {
    showStatus(
      "No fue posible encontrar el documento que se está editando.",
      "error",
    );

    return;
  }

  currentConfig.documents[index] = {
    ...documentDefinition,
    window: {
      ...documentDefinition.window,
    },
  };

  renderDocuments(
    currentConfig.documents,
  );

  hasPendingChanges = true;

  if (saveButton) {
    saveButton.disabled = false;
  }

  if (saveStatus) {
    saveStatus.textContent =
      "● Hay cambios sin guardar";

    saveStatus.classList.add(
      "pending",
    );
  }

  closeDocumentModal();
}

function deleteDocument(
  documentId: string,
): void {

  if (!currentConfig) {
    return;
  }

  const documentDefinition =
    currentConfig.documents.find(
      (document) =>
        document.id === documentId,
    );

  if (!documentDefinition) {
    return;
  }

  const confirmed =
    window.confirm(
      `¿Deseas eliminar el documento "${documentDefinition.title}"?\n\nEsta acción no se guardará hasta presionar "Guardar cambios".`,
    );

  if (!confirmed) {
    return;
  }

  currentConfig.documents =
    currentConfig.documents.filter(
      (document) =>
        document.id !== documentId,
    );

  renderDocuments(
    currentConfig.documents,
  );

  hasPendingChanges = true;

  if (saveButton) {
    saveButton.disabled = false;
  }

  if (saveStatus) {
    saveStatus.textContent =
      "● Hay cambios sin guardar";

    saveStatus.classList.add(
      "pending",
    );
  }

  showStatus(
    "Documento eliminado correctamente.",
    "success",
  );
}

function generateDocumentCopyId(
  originalId: string,
): string {
  if (!currentConfig) {
    return `${originalId}-copy`;
  }

  const baseId =
    `${originalId}-copy`;

  const existingIds =
    new Set(
      currentConfig.documents.map(
        (documentDefinition) =>
          documentDefinition.id
            .trim()
            .toLowerCase(),
      ),
    );

  if (
    !existingIds.has(
      baseId.toLowerCase(),
    )
  ) {
    return baseId;
  }

  let copyNumber = 2;

  while (
    existingIds.has(
      `${baseId}-${copyNumber}`
        .toLowerCase(),
    )
  ) {
    copyNumber += 1;
  }

  return `${baseId}-${copyNumber}`;
}

async function loadSettings(): Promise<void> {
  setLoading(true);

  try {
    currentConfig =
    await window.elyStockSettings
        .getConfig() as SettingsConfig;

    if (silentCheckbox) {
    silentCheckbox.checked =
        currentConfig.printer.silent;
    }

    if (zoomPercentInput) {
      const zoom =
        currentConfig.zoomPercent ?? 100;

      zoomPercentInput.value =
        zoom.toString();

      if (zoomPercentValue) {
        zoomPercentValue.textContent =
          `${zoom}%`;
      }
    }

    if (scannerInputSelector) {
      scannerInputSelector.value =
        currentConfig.scanner.inputSelector;
    }

    if (scannerFocusInterval) {
      scannerFocusInterval.value =
        currentConfig.scanner.focusIntervalMs.toString();
    }

    await loadPrinters(
        currentConfig.printer.name,
    );

    renderDocuments(
        currentConfig.documents,
    );

    isInitializing = true;
    hasPendingChanges = false;

    if (saveButton) {
      saveButton.disabled = true;
    }

    if (saveStatus) {
      saveStatus.textContent =
        "Sin cambios pendientes";

      saveStatus.classList.remove(
        "pending",
      );
    }
    
    await validateSelectedPrinter();
  } catch (error) {
    console.error(
      "No fue posible cargar la configuración:",
      error,
    );

    showStatus(
      "No fue posible cargar la configuración.",
      "error",
    );
  } finally {
        isInitializing = false;
        setLoading(false);
    }
}

async function saveSettings(): Promise<void> {
  const printerSettings =
    getCurrentPrinterSettings();

  if (!printerSettings?.name) {
    showStatus(
      "Selecciona una impresora antes de guardar.",
      "error",
    );

    return;
  }

  if (!currentConfig) {
    showStatus(
      "No hay una configuración cargada para guardar.",
      "error",
    );

    return;
  }

    const scannerSettings =
    getCurrentScannerSettings();

  if (!scannerSettings?.inputSelector) {
    showStatus(
      "Escribe el selector del campo del escáner.",
      "error",
    );

    return;
  }

  setLoading(true);

  showStatus(
    "Guardando configuración...",
    "info",
  );

  try {
    currentConfig.printer = {
      ...printerSettings,
    };

    currentConfig.scanner = {
      ...scannerSettings,
    };

    currentConfig.zoomPercent =
    Number(zoomPercentInput?.value ?? 100);

    currentConfig =
      await window.elyStockSettings.saveConfig(
        currentConfig,
      );

    hasPendingChanges = false;

    if (saveButton) {
      saveButton.disabled = true;
    }

    if (saveStatus) {
      saveStatus.textContent =
        "✓ Configuración guardada";

      saveStatus.classList.remove(
        "pending",
      );
    }

    showStatus(
      "La configuración se guardó correctamente.",
      "success",
    );

    await validateSelectedPrinter();
  } catch (error) {
    console.error(
      "No fue posible guardar la configuración:",
      error,
    );

    showStatus(
      error instanceof Error
        ? error.message
        : "No fue posible guardar la configuración.",
      "error",
    );
  } finally {
    setLoading(false);
    updateDirtyState();
  }
}

async function validateSelectedPrinter():
  Promise<boolean> {
  const settings =
    getCurrentPrinterSettings();

  if (!settings?.name) {
    updatePrinterStatus(
      "error",
      "Sin impresora",
      "Selecciona una impresora para continuar.",
    );

    return false;
  }

  updatePrinterStatus(
    "neutral",
    "Verificando...",
    "Comprobando la impresora en Windows.",
  );

  try {
    const result =
      await window.elyStockSettings
        .validatePrinter(
          settings.name,
        );

    if (!result.exists) {
      updatePrinterStatus(
        "error",
        "No disponible",
        "La impresora seleccionada no está disponible.",
      );

      return false;
    }

    const defaultText =
      result.printer?.isDefault
        ? " Es la impresora predeterminada de Windows."
        : "";

    updatePrinterStatus(
      "success",
      "Disponible",
      `La impresora está instalada y disponible.${defaultText}`,
    );

    return true;
  } catch (error) {
    console.error(
      "No fue posible validar la impresora:",
      error,
    );

    updatePrinterStatus(
      "error",
      "Error de validación",
      "No fue posible comprobar la impresora.",
    );

    return false;
  }
}

async function testPrinter():
  Promise<void> {
  const settings =
    getCurrentPrinterSettings();

  if (!settings?.name) {
    showStatus(
      "Selecciona una impresora antes de realizar la prueba.",
      "error",
    );

    return;
  }

  setLoading(true);

  showStatus(
    "Preparando página de prueba...",
    "info",
  );

  try {
    const available =
      await validateSelectedPrinter();

    if (!available) {
      showStatus(
        "La impresora seleccionada no está disponible.",
        "error",
      );

      return;
    }

    const result =
      await window.elyStockSettings
        .testPrinter(settings);

    if (!result.success) {
      updatePrinterStatus(
        "error",
        "Error de impresión",
        result.message,
      );

      showStatus(
        result.message,
        "error",
      );

      return;
    }

    updatePrinterStatus(
      "success",
      "Prueba enviada",
      result.message,
    );

    showStatus(
      result.message,
      "success",
    );
  } catch (error) {
    console.error(
      "No fue posible imprimir la prueba:",
      error,
    );

    updatePrinterStatus(
      "error",
      "Error de impresión",
      "No fue posible ejecutar la prueba.",
    );

    showStatus(
      "No fue posible imprimir la página de prueba.",
      "error",
    );
  } finally {
    setLoading(false);
    updateDirtyState();
  }
}

printerSelect?.addEventListener(
  "change",
  () => {
    updatePrinterDescription();
    updateDirtyState();

    void validateSelectedPrinter();
  },
);

silentCheckbox?.addEventListener(
  "change",
  () => {
    updateDirtyState();
  },
);

refreshButton?.addEventListener(
  "click",
  () => {
    const selectedPrinterName =
      printerSelect?.value ??
      currentConfig?.printer.name ??
      "";

    void loadPrinters(
      selectedPrinterName,
    ).then(() => {
      updateDirtyState();
      void validateSelectedPrinter();
    });
  },
);

testPrinterButton?.addEventListener(
  "click",
  () => {
    void testPrinter();
  },
);

cancelButton?.addEventListener(
  "click",
  () => {
    restoreSavedSettings();
  },
);

saveButton?.addEventListener(
  "click",
  () => {
    void saveSettings();
  },
);

addDocumentButton?.addEventListener(
  "click",
  () => {
    openDocumentModal();
  },
);

documentModalCloseButton?.addEventListener(
  "click",
  () => {
    closeDocumentModal();
  },
);

documentModalCancelButton?.addEventListener(
  "click",
  () => {
    closeDocumentModal();
  },
);

documentModal?.addEventListener(
  "click",
  (event) => {
    if (event.target === documentModal) {
      closeDocumentModal();
    }
  },
);

document.addEventListener(
  "keydown",
  (event) => {
    if (
      event.key === "Escape" &&
      documentModal?.classList.contains(
        "visible",
      )
    ) {
      closeDocumentModal();
    }
  },
);

documentIdInput?.addEventListener(
  "input",
  () => {
    if (documentFormMessage) {
      documentFormMessage.textContent = "";

      documentFormMessage.classList.remove(
        "visible",
      );
    }

    documentIdInput.classList.remove(
      "input-error",
    );
  },
);

documentForm?.addEventListener(
  "submit",
  (event) => {
    event.preventDefault();

    if (!documentForm.reportValidity()) {
      return;
    }

    const documentDefinition: DocumentDefinition = {
      title:
        documentTitleInput?.value.trim() ?? "",

      id:
        documentIdInput?.value.trim() ?? "",

      type:
        documentTypeSelect?.value as DocumentType,

      loadingText:
        documentLoadingTextInput?.value.trim() ?? "",

      urlPrefix:
        documentUrlPrefixInput?.value.trim() ?? "",

      window: {
        width:
          Number(documentWidthInput?.value),

        initialHeight:
          Number(
            documentInitialHeightInput?.value,
          ),

        minHeight:
          Number(documentMinHeightInput?.value),

        maxHeight:
          Number(documentMaxHeightInput?.value),

        resizable:
          documentResizableInput?.checked ?? false,
      },
    };

    const normalizedDocumentId =
      documentDefinition.id
        .trim()
        .toLowerCase();

    const normalizedEditingDocumentId =
      editingDocumentId
        ?.trim()
        .toLowerCase();

    const duplicatedDocument =
      currentConfig?.documents.some(
        (document) => {
          const existingDocumentId =
            document.id
              .trim()
              .toLowerCase();

          const isSameId =
            existingDocumentId ===
            normalizedDocumentId;

          const isDocumentBeingEdited =
            editingDocumentId !== null &&
            existingDocumentId ===
              normalizedEditingDocumentId;

          return (
            isSameId &&
            !isDocumentBeingEdited
          );
        },
      );

    if (duplicatedDocument) {
      if (documentFormMessage) {
        documentFormMessage.textContent =
          "Ya existe un documento con ese ID.";

        documentFormMessage.classList.add(
          "visible",
        );
      }

      documentIdInput?.classList.add(
        "input-error",
      );

      documentIdInput?.focus();

      return;
    }

    if (editingDocumentId) {
        updateDocument(documentDefinition);
    } else {
        addDocument(documentDefinition);
    }

    console.log(
      "Documento agregado:",
      documentDefinition,
    );

    closeDocumentModal();
  },
);

scannerInputSelector?.addEventListener(
  "input",
  () => {
    updateDirtyState();
  },
);

scannerFocusInterval?.addEventListener(
  "input",
  () => {
    updateDirtyState();
  },
);

zoomPercentInput?.addEventListener(
  "input",
  () => {
    const zoom = Number(
      zoomPercentInput.value,
    );

    if (zoomPercentValue) {
      zoomPercentValue.textContent =
        `${zoom}%`;
    }

    updateDirtyState();
  },
);

window.addEventListener(
  "DOMContentLoaded",
  () => {
    openSettingsPage("printer");
    void loadSettings();
  },
);