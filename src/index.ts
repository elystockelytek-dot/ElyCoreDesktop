import { app, BrowserWindow } from "electron";
import { Application } from "./Application";

if (require("electron-squirrel-startup")) {
  app.quit();
}

let application: Application | null = null;

const startApplication = (): void => {
  application = new Application();
  application.start();
};

app.whenReady().then(startApplication);

app.on("window-all-closed", () => {
  application?.stop();
  application = null;

  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    startApplication();
  }
});