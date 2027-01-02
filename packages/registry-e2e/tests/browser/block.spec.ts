import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { brainModel } from "@workspace/registry/brain"
import { gallbladderModel } from "@workspace/registry/gallbladder"
import { heartModel } from "@workspace/registry/heart"
import { intestinesModel } from "@workspace/registry/intestines"
import { kidneysModel } from "@workspace/registry/kidneys"
import { lungsModel } from "@workspace/registry/lungs"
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
  for (const model of [
    brainModel,
    gallbladderModel,
    heartModel,
    intestinesModel,
    kidneysModel,
    lungsModel,
    pancreasModel,
    stomachModel,
  ])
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

test("lung-study tells people if they can join", async ({ page }) => {
  await page.goto("/study")
  await expect(
    page.getByRole("heading", { name: "Lend us your lungs", level: 1 })
  ).toBeVisible()
  const join = page.getByRole("region", { name: "Can I join?" })
  const answer = (question: RegExp, name: string) =>
    join.getByRole("group", { name: question }).getByRole("button", { name })
  await answer(/18 and 65/, "yes").click()
  await answer(/smoke or vape/, "yes").click()
  await expect(join.getByRole("status")).toContainText("we can't include you")
  await answer(/smoke or vape/, "no").click()
  await answer(/chest infection/, "no").click()
  await join.getByLabel("Email").fill("ada@example.com")
  await join.getByRole("button", { name: "Join the study" }).click()
  await expect(join.getByRole("status")).toContainText("Thank you.")
  await expectCleanPage(page)
})

test("operating-rooms carries a delay down the day", async ({ page }) => {
  await page.goto("/operating-rooms")
  await expect(
    page.getByRole("heading", { name: "Room 2 is 70 minutes late", level: 1 })
  ).toBeVisible()
  // Planned for 11:30, it waits for the room before it.
  const next = page.getByRole("button", { name: /^Gallbladder/ })
  await expect(next).toContainText("12:30 +60 min")
  await next.click()
  const details = page.getByRole("region", { name: "Gallbladder", exact: true })
  await expect(details).toContainText("12:30 to 14:00")
  await expect(details).toBeInViewport()
  await expectCleanPage(page)
})

test("anatomy-quiz keeps score", async ({ page }) => {
  await page.goto("/quiz")
  const question = page.getByRole("heading", { name: "What is this?" })
  await expect(question).toBeVisible()
  const answers = [
    "Frontal lobe",
    "Cerebellum",
    "Frontal lobe",
    "Pons",
    "Occipital lobe",
    "Medulla",
    "Parietal lobe",
    "Lateral ventricle",
  ]
  for (const [index, name] of answers.entries()) {
    await page.getByRole("button", { name }).click()
    if (index === 2)
      await expect(
        page.getByRole("status").filter({ hasText: "No, the temporal lobe." })
      ).toBeVisible()
    const next = page.getByRole("button", {
      name: index === answers.length - 1 ? "Finish" : "Next",
      exact: true,
    })
    await expect(next).toBeFocused()
    await next.click()
  }
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("7 of 8")
  await page.getByRole("button", { name: "Temporal lobe missed" }).click()
  await expectCleanPage(page)
  await page.getByRole("button", { name: "Start again" }).click()
  await expect(question).toBeFocused()
  // The number keys answer too.
  await page.keyboard.press("2")
  await expect(
    page.getByRole("status").filter({ hasText: "Yes." })
  ).toBeVisible()
})

test("medicines-today asks about one dose at a time", async ({ page }) => {
  await page.goto("/medicines")
  const heading = page.getByRole("heading", { level: 1 })
  await expect(heading).toHaveText("Did you take ramipril at 13:00?")
  await page.getByRole("button", { name: "No, I missed it" }).click()
  await expect(heading).toHaveText("Next, metformin at 18:30")
  await expect(heading).toBeFocused()
  await page.getByRole("button", { name: "I've taken it" }).click()
  await page.getByRole("button", { name: "I've taken it" }).click()
  await expect(heading).toHaveText("That's everything for today")
  await page
    .getByRole("button", { name: "Ramipril at 13:00: missed. Undo" })
    .click()
  await expect(heading).toHaveText("Did you take ramipril at 13:00?")
  await expectCleanPage(page)
})

test("take-apart lays every piece out to pick up", async ({ page }) => {
  // Filling the screen with 3D is slow where there is no graphics card.
  test.slow()
  const pieces = [
    { label: "Heart", kind: "organ", side: null },
    { label: "Left femur", kind: "bone", side: "left" },
    { label: "Right femur", kind: "bone", side: "right" },
    { label: "Left deltoid", kind: "muscle", side: "left" },
    { label: "Right deltoid", kind: "muscle", side: "right" },
  ]
  await page.route("https://organui.com/models/body.glb", (route) =>
    route.fulfill({
      body: Buffer.from(
        fixtureGlb(
          pieces.map(({ label }) => label),
          pieces
        )
      ),
      contentType: "model/gltf-binary",
    })
  )
  await page.goto("/take-apart")
  await expect(page.getByText("Scroll to begin. Drag to turn.")).toBeVisible({
    timeout: 20_000,
  })
  const laid = page.getByRole("heading", { name: "One body, 5 pieces" })
  await laid.evaluate((heading) =>
    heading.closest("section")!.scrollIntoView({ block: "center" })
  )
  const pick = page.getByRole("button", { name: "Pick one for me" })
  await pick.click()
  const back = page.getByRole("button", { name: "Put it back" })
  await expect(back).toBeFocused()
  await expect(
    page.getByRole("status").filter({ hasText: /^(Heart|Left|Right)/ })
  ).toBeVisible()
  await expectCleanPage(page)
  await page.keyboard.press("Escape")
  await expect(pick).toBeFocused()
  await page.getByRole("button", { name: "Take it apart again" }).click()
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport()
})

async function expectCleanPage(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth
    )
  ).toBe(true)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
}
