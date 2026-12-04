import { app } from "electron";
import fs from "fs";
import path from "path";

type LogLevel = "DEBUG" | "INFO" | "WARN" | "ERROR";

class LoggerService {
  private readonly logDirectory: string;

  public constructor() {
    this.logDirectory = path.join(
      app.getPath("userData"),
      "logs",
    );

    fs.mkdirSync(this.logDirectory, {
      recursive: true,
    });
  }

  public debug(
    source: string,
    message: string,
  ): void {
    if (!app.isPackaged) {
      this.write("DEBUG", source, message);
    }
  }

  public info(
    source: string,
    message: string,
  ): void {
    this.write("INFO", source, message);
  }

  public warn(
    source: string,
    message: string,
  ): void {
    this.write("WARN", source, message);
  }

  public error(
    source: string,
    message: string,
    error?: unknown,
  ): void {
    const detail = this.formatError(error);

    const finalMessage = detail
      ? `${message} | ${detail}`
      : message;

    this.write(
      "ERROR",
      source,
      finalMessage,
    );
  }

  public getLogDirectory(): string {
    return this.logDirectory;
  }

  private write(
    level: LogLevel,
    source: string,
    message: string,
  ): void {
    try {
      const now = new Date();
      const timestamp = this.formatTimestamp(now);
      const fileName = `${this.formatDate(now)}.log`;
      const logPath = path.join(
        this.logDirectory,
        fileName,
      );

      const safeSource =
        source.trim() || "Unknown";

      const safeMessage = message
        .replace(/\r?\n/g, " ")
        .trim();

      const line =
        `${timestamp} | ` +
        `${level.padEnd(5)} | ` +
        `${safeSource.padEnd(20)} | ` +
        `${safeMessage}\n`;

      fs.appendFileSync(
        logPath,
        line,
        "utf8",
      );

      this.writeConsole(
        level,
        line.trim(),
      );
    } catch (error) {
      console.error(
        "LoggerService no pudo guardar el registro:",
        error,
      );
    }
  }

  private writeConsole(
    level: LogLevel,
    message: string,
  ): void {
    if (app.isPackaged) {
      return;
    }

    switch (level) {
      case "ERROR":
        console.error(message);
        break;

      case "WARN":
        console.warn(message);
        break;

      default:
        console.log(message);
        break;
    }
  }

  private formatError(
    error?: unknown,
  ): string {
    if (!error) {
      return "";
    }

    if (error instanceof Error) {
      return [
        error.name,
        error.message,
        error.stack,
      ]
        .filter(Boolean)
        .join(" | ");
    }

    if (typeof error === "string") {
      return error;
    }

    try {
      return JSON.stringify(error);
    } catch {
      return String(error);
    }
  }

  private formatTimestamp(
    date: Date,
  ): string {
    const milliseconds = String(
      date.getMilliseconds(),
    ).padStart(3, "0");

    return (
      `${this.formatDate(date)} ` +
      `${this.formatTime(date)}.` +
      milliseconds
    );
  }

  private formatDate(
    date: Date,
  ): string {
    const year = date.getFullYear();
    const month = String(
      date.getMonth() + 1,
    ).padStart(2, "0");
    const day = String(
      date.getDate(),
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  private formatTime(
    date: Date,
  ): string {
    const hours = String(
      date.getHours(),
    ).padStart(2, "0");
    const minutes = String(
      date.getMinutes(),
    ).padStart(2, "0");
    const seconds = String(
      date.getSeconds(),
    ).padStart(2, "0");

    return `${hours}:${minutes}:${seconds}`;
  }
}

export const logger = new LoggerService();