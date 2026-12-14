import { Page } from "@playwright/test";
import { OcsComponent } from "../../components/onsComponent/OcsComponent";
export class OcsPage {
  readonly ocsComponent: OcsComponent;
  constructor(readonly page: Page) {
    this.ocsComponent = new OcsComponent(page);
  }
}
