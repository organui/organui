import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { heartModel } from "@workspace/registry/heart"
import { kidneysModel } from "@workspace/registry/kidneys"
import { pancreasModel } from "@workspace/registry/pancreas"
import { stomachModel } from "@workspace/registry/stomach"
import { fixtureGlb } from "../../scripts/fixture-glb.js"

// Installed blocks: Next.js serves the pages the CLI installed, Vite a harness
// rendering the same components. Models are stand-in GLBs where the first
// structure is the box in the middle of every fitted view.
const errors: string[] = []
test.beforeEach(async ({ page }) => {
  errors.length = 0
  page.on("pageerror", (error) => errors.push(error.message))
  for (const model of [heartModel, kidneysModel, stomachModel, pancreasModel])
    await page.route(model.src, (route) =>
      route.fulfill({
        body: Buffer.from(fixtureGlb(model.structures.map(({ id }) => id))),
        contentType: "model/gltf-binary",
      })
    )
})
test.afterEach(() => expect(errors).toEqual([]))

const phone = (width = 0) => width < 1024

test("explorer-01 pairs the viewer with a panel or sheet", async ({ page }) => {
  await page.goto("/explorer")
  const viewer = page.getByRole("region", { name: "Interactive heart model" })
  await expect(viewer.getByRole("toolbar")).toBeVisible()
  const anatomy = page.getByRole("button", { name: "Anatomy", exact: true })
  await anatomy.click()
  if (phone(page.viewportSize()?.width))
    await expect(
      page.getByRole("dialog", { name: "Heart anatomy" })
    ).toBeVisible()
  await expect(page.getByRole("searchbox")).toBeFocused()
  await page.getByRole("button", { name: "Left atrium", exact: true }).click()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("tree")).toHaveCount(0)
  await expect(anatomy).toBeFocused()
  await expect(page.getByRole("status").last()).toContainText("Left atrium:")
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})

test("explorer-02 hides, isolates and shows structures", async ({ page }) => {
  await page.goto("/workspace")
  const viewer = page.getByRole("region", { name: "Interactive heart model" })
  await expect(viewer.getByRole("toolbar")).toBeVisible()
  if (phone(page.viewportSize()?.width)) {
    await expect(page.getByRole("complementary")).toHaveCount(0)
    await page.getByRole("button", { name: "Open anatomy" }).click()
    const sheet = page.getByRole("dialog", { name: "Heart anatomy" })
    await expect(sheet.getByRole("searchbox")).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(sheet).toHaveCount(0)
  } else {
    await expect(
      page
        .getByRole("complementary", { name: "Anatomy" })
        .getByRole("tree", { name: "Heart anatomy" })
    ).toBeVisible()
  }
  const title = page.locator('[data-slot="card-title"]')
  await expect(title).toHaveText("No structure selected")
  await viewer.click()
  await expect(title).toHaveText("Right atrium")
  const count = heartModel.structures.length
  await page.getByRole("button", { name: "Isolate" }).click()
  await expect(
    page.getByText(`${count} structures, ${count - 1} hidden`)
  ).toBeVisible()
  await page.getByRole("button", { name: "Hide", exact: true }).click()
  await expect(page.getByText(`${count} hidden`)).toBeVisible()
  await expect(
    page.getByRole("button", { name: "Show", exact: true })
  ).toBeVisible()
  const all = page.getByRole("button", { name: "Show all" })
  await all.click()
  await expect(all).toBeDisabled()
  await page.getByRole("button", { name: "Clear" }).click()
  await expect(title).toHaveText("No structure selected")
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})

test("explorer-03 switches organs and resets the selection", async ({
  page,
}) => {
  await page.goto("/organs")
  await expect(
    page
      .getByRole("region", { name: "Interactive heart model" })
      .getByRole("toolbar")
  ).toBeVisible()
  await page.getByRole("region", { name: "Interactive heart model" }).click()
  await expect(page.getByRole("status").last()).toContainText("Right atrium:")
  await page.getByRole("combobox", { name: "Organ" }).click()
  await page.getByRole("option", { name: "Kidneys" }).click()
  await expect(page.getByRole("heading", { name: "Kidneys" })).toBeVisible()
  const kidneys = page.getByRole("region", {
    name: "Interactive kidneys model",
  })
  await expect(kidneys.getByRole("toolbar")).toBeVisible()
  await expect(page.getByRole("status").last()).toHaveText(
    "Select a structure of the kidneys to learn about it."
  )
  await kidneys.click()
  await expect(page.getByRole("status").last()).toContainText(
    `${kidneysModel.structures[0]!.label}:`
  )
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})

test("dashboard-01 shows one patient and records doses", async ({ page }) => {
  await page.goto("/dashboard")
  await expect(page.getByRole("heading", { name: "Sam Okafor" })).toBeVisible()
  await expect(page.getByRole("region", { name: "Vital signs" })).toBeVisible()
  await expect(page.getByRole("table")).toContainText("Creatinine")
  await expect(
    page.getByRole("alert").filter({ hasText: "Major interaction" })
  ).toContainText("Enoxaparin and Ibuprofen")
  const dose = page.getByRole("button", {
    name: "Lisinopril at 08:00: To take",
  })
  await dose.click()
  await expect(
    page.getByRole("button", { name: "Lisinopril at 08:00: Taken" })
  ).toBeVisible()
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})

test("dashboard-02 shows one patient's record", async ({ page }) => {
  await page.goto("/record")
  await expect(
    page.getByRole("heading", { name: "Patient record", level: 1 })
  ).toBeVisible()
  const banner = page.getByRole("region", {
    name: "Patient: OKAFOR, Grace Adaeze (Mrs)",
  })
  await expect(banner).toContainText("Penicillin (Anaphylaxis)")
  await expect(page.getByText("NEWS2 0 · Low risk")).toBeVisible()
  await expect(page.getByRole("table", { name: "Problem list" })).toContainText(
    "Since 24-Oct-2026"
  )
  await expect(
    page.getByRole("table", { name: "Lab results this admission" })
  ).toContainText("C-reactive protein")
  await expect(page.getByRole("table", { name: "Problem list" })).toContainText(
    "SNOMED CT 44054006"
  )
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth
    )
  ).toBe(true)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})

// The templates: whole pages, each with its own landmarks and heading.
test("heart-clinic books a visit", async ({ page }) => {
  await page.goto("/heart-clinic")
  await expect(
    page.getByRole("heading", { name: "Your heart, in 75 minutes", level: 1 })
  ).toBeVisible()
  await page
    .getByRole("button", { name: "Wednesday 13 January, 14:00" })
    .click()
  await page.getByLabel("Your name").fill("Ada Example")
  await page.getByLabel("Phone").fill("020 7946 0000")
  await page
    .getByRole("button", { name: "Book Wednesday 13 January, 14:00" })
    .click()
  await expect(
    page.getByRole("status").filter({ hasText: "See you" })
  ).toHaveText("See you Wednesday 13 January at 14:00.")
  await expectCleanPage(page)
})

test("ward-board puts the sickest patient first", async ({ page }) => {
  await page.goto("/ward")
  await expect(
    page.getByRole("heading", { name: "See Ruth Amsel first", level: 1 })
  ).toBeVisible()
  const rows = page
    .getByRole("list", { name: "Patients by NEWS2 score" })
    .getByRole("button")
  await expect(rows.first()).toContainText("Ruth Amsel")
  await rows.filter({ hasText: "Elsa Lindqvist" }).click()
  const details = page.getByRole("region", {
    name: "Elsa Lindqvist",
    exact: true,
  })
  await expect(details).toContainText("Hip fracture")
  await expectCleanPage(page)
  // On a phone the details replace the list.
  if (phone(page.viewportSize()?.width)) {
    await page.getByRole("button", { name: "All patients" }).click()
    await expect(rows.filter({ hasText: "Elsa Lindqvist" })).toBeFocused()
  }
})

test("anatomy-lesson points its words at the heart", async ({ page }) => {
  await page.goto("/lesson")
  await expect(
    page.getByRole("heading", {
      name: "How blood moves through the heart",
      level: 1,
    })
  ).toBeVisible()
  const atrium = page.getByRole("button", { name: "right atrium", exact: true })
  await atrium.click()
  await expect(atrium).toHaveAttribute("aria-pressed", "true")
  const question = page.getByRole("region", {
    name: /takes blood to the lungs/,
  })
  await question.getByRole("button", { name: "Aortic arch" }).click()
  await expect(question).toContainText("That is the aortic arch.")
  await question.getByRole("button", { name: "Pulmonary trunk" }).click()
  await expect(question).toContainText("Yes, the pulmonary trunk.")
  await expectCleanPage(page)
})

test("symptom-check-in builds the patient's sentence", async ({ page }) => {
  await page.goto("/check-in")
  await page.getByRole("checkbox", { name: "Left knee", exact: true }).click()
  await page.getByRole("button", { name: "Next", exact: true }).click()
  await expect(
    page.getByRole("heading", { name: "How bad is it right now?" })
  ).toBeFocused()
  await page.getByRole("button", { name: "6", exact: true }).click()
  await page.getByRole("button", { name: "Last week" }).click()
  await page.getByRole("button", { name: "Stairs" }).click()
  await page.getByRole("button", { name: "Next", exact: true }).click()
  await expect(
    page.getByRole("heading", { name: "Ready for your visit" })
  ).toBeVisible()
  const sentence = page.getByRole("heading", { level: 1 })
  await expect(sentence).toContainText("left knee")
  await expect(sentence).toContainText("6 out of 10")
  await sentence.getByRole("button", { name: /6 out of 10/ }).click()
  await page.getByRole("button", { name: "4", exact: true }).click()
  await expect(sentence).toContainText("4 out of 10")
  await expectCleanPage(page)
})

async function expectCleanPage(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth
    )
  ).toBe(true)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
}
