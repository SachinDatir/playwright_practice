import { expect, test } from "../../support/fixtures/authFixtures";
import { ProjectPage } from "../../support/pages/oneSelect/ProjectPage";
import { faker } from "@faker-js/faker";

test.describe("Verify my project section functionality", () => {
  let projectPage: ProjectPage;
  test.beforeEach(async ({ page }) => {
    projectPage = new ProjectPage(page);
  });

  test("Verify checkboxes of project section", async ({
    page,
    dashboardPage,
  }) => {
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(3000);

    await projectPage.projectSelection.openMyProjectSection();
    const projectCheckBox = page.getByRole("checkbox");
    await expect(projectCheckBox.first()).not.toBeChecked();
    await projectCheckBox.first().check();
    await expect(projectCheckBox.first()).toBeChecked();

    const count: number = await projectCheckBox.count();

    for (let i = 0; i < count; i++) {
      await expect(projectCheckBox.nth(i)).toBeChecked();
    }
  });

  test("Verify project creation flow", async ({
    page,
    dashboardPage,
    request,
    getAccessToken,
  }) => {
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(3000);

    await projectPage.projectSelection.openMyProjectSection();
    const projectCheckBox = page.getByRole("checkbox");
    await expect(projectCheckBox.first()).not.toBeChecked();
    await projectCheckBox.first().check();
    await expect(projectCheckBox.first()).toBeChecked();

    const count: number = await projectCheckBox.count();

    for (let i = 0; i < count; i++) {
      await expect(projectCheckBox.nth(i)).toBeChecked();
    }

    const project = projectPage.projectSelection.createRandomUser();
    const projectId = await projectPage.projectSelection.createProject(
      project.projectName,
    );
    const createdProject = page
      .locator("span")
      .filter({ hasText: project.projectName });
    await expect(createdProject).toBeVisible();
    await createdProject.click();
    await expect(page.locator(".expanded-header")).toBeVisible();
    await expect(
      page.getByRole("textbox", { name: "Search configuration" }),
    ).toBeVisible();
    console.log(projectId, ">>>>>>>>projectId");
    //   // delete the create project

    const url =
      "https://api.development.oneselect.global/v1/globals/deleteBulkProjects";

    const response = await request.delete(url, {
      headers: {
        Authorization: `Bearer ${getAccessToken}`,
      },
      data: [projectId],
    });

    const responseData = await response.json().catch(() => response.text());
    console.log("Delete Response:", responseData);
    expect(responseData.message).toBe("Projects deleted successfully");
    await page.getByPlaceholder("Search project").fill(project.projectName);
    await expect(page.locator("h6.empty-title")).toContainText(
      "No matching projects found",
    );
  });
});
