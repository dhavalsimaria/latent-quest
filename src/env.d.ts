declare namespace App {
  interface Locals {
    lesson?: {
      moduleKey: string;
      diagramIds: string[];
      data: import('./content/schema').ModuleData;
    };
  }
}
