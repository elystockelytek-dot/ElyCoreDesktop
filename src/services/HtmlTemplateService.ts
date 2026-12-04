import { readFileSync } from "node:fs";

export class HtmlTemplateService {
  public static render(
    templatePath: string,
    variables: Record<string, string>,
  ): string {
    let html = readFileSync(
      templatePath,
      "utf-8",
    );

    for (
      const [key, value]
      of Object.entries(variables)
    ) {
      html = html.replaceAll(
        `{{${key}}}`,
        value,
      );
    }

    return html;
  }
}