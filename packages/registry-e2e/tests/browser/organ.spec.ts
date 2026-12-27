import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

// Installed heart component, loading the stand-in GLB written by the consumer
// script: the right atrium is the box in the middle of the anterior view.
test.beforeEach(async ({ page }) => {
  await page.goto("/organ")
  await expect(
    page.getByRole("toolbar", { name: "View controls" })
  ).toBeVisible()
})

test("picks, views and keyboard rotation report through callbacks", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  const viewer = page.getByRole("region", { name: "Interactive heart model" })
  const selected = page.getByLabel("Selected", { exact: true })
  const view = page.getByLabel("View", { exact: true }).last()
  await expect(selected).toHaveText("none")
  await viewer.click()
  await expect(selected).toHaveText("right-atrium")
  const menu = page.getByRole("combobox", { name: "View" })
  await menu.click()
  await page.getByRole("option", { name: "Posterior" }).click()
  await expect(view).toHaveText("Posterior")
  await expect(menu).toContainText("Posterior")
  await page.getByRole("button", { name: "Left lateral" }).click()
  await expect(view).toHaveText("Left lateral")
  await viewer.focus()
  await page.keyboard.press("ArrowRight")
  await expect(view).toHaveText("custom")
  await expect(menu).toContainText("Custom view")
  const zoomIn = page.getByRole("button", { name: "Zoom in" })
  await zoomIn.click()
  await expect(view).toHaveText("custom")
  await page.getByRole("button", { name: "Reset view" }).click()
  await expect(view).toHaveText("Anterior")
  // The view menu also works from the keyboard.
  await menu.focus()
  await page.keyboard.press("Enter")
  await page.getByRole("option", { name: "Left lateral" }).press("Enter")
  await expect(view).toHaveText("Left lateral")
  await expect(menu).toBeFocused()
  expect(errors).toEqual([])
})

test("a view requested before first layout is pickable when shown", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  const viewer = page.locator('[data-slot="organ-viewer"]')
  // Simulate a closed tab before the model loads and the camera is created.
  await page.route("**/heart.glb", async (route) => {
    await viewer.evaluate((el) => {
      el.style.display = "none"
    })
    await route.continue()
  })
  await page.reload()
  await expect(
    viewer.getByRole("toolbar", { includeHidden: true })
  ).toBeAttached()
  await expect(viewer).toBeHidden()
  await page.getByRole("button", { name: "Left lateral" }).click()
  await expect(page.getByLabel("View", { exact: true }).last()).toHaveText(
    "Left lateral"
  )
  await viewer.evaluate((el) => {
    el.style.display = ""
  })
  // In the lateral view the fixture's right coronary artery is in front of
  // the right atrium. Picking checks the camera as well as the view label.
  await viewer.click()
  const selected = page.getByLabel("Selected", { exact: true })
  await expect(selected).toHaveText("right-coronary")
  await viewer.getByRole("button", { name: "Reset view" }).click()
  await viewer.click()
  await expect(selected).toHaveText("right-atrium")
})

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`an offscreen panel selection opens a regional view (${reducedMotion})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion })
    const viewer = page.getByRole("region", { name: "Interactive heart model" })
    const menu = viewer.getByRole("combobox", { name: "View" })
    const select = page.getByRole("button", { name: "Select left atrium" })
    const selected = page.getByLabel("Selected", { exact: true })

    // The left atrium is already on screen in the opening view.
    await select.click()
    await expect(selected).toHaveText("left-atrium")
    await expect(menu).toContainText("Anterior")
    await viewer.click()
    await expect(selected).toHaveText("right-atrium")

    // The coronary close-up puts the fixture's left atrium above the frame.
    await menu.click()
    await page.getByRole("option", { name: "Coronary arteries" }).click()
    await expect(menu).toContainText("Coronary arteries")
    await select.click()
    await expect(selected).toHaveText("left-atrium")
    await expect(menu).toContainText("Chambers")
  })
}

test("hidden structures cannot be picked and the credit links its licence", async ({
  page,
}) => {
  const viewer = page.getByRole("region", { name: "Interactive heart model" })
  await page.getByRole("button", { name: "Hide right atrium" }).click()
  await viewer.click()
  await expect(page.getByLabel("Selected", { exact: true })).toHaveText("none")
  await viewer.getByRole("button", { name: "Model credit" }).click()
  await expect(
    page
      .getByRole("dialog", { name: "Model credit" })
      .getByRole("link", { name: "CC BY 4.0" })
  ).toHaveAttribute(
    "href",
    "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html"
  )
  const result = await new AxeBuilder({ page }).analyze()
  expect(result.violations).toEqual([])
})

test("camera motion clears the label under a stationary mouse", async ({
  page,
}) => {
  const viewer = page.getByRole("region", { name: "Interactive heart model" })
  const canvas = viewer.locator("canvas")
  const label = viewer.locator('[data-slot="organ-viewer-hover-label"]')
  await viewer.focus()
  await canvas.hover()
  await expect(label).toHaveText("Right atrium")
  await page.mouse.wheel(0, -100)
  await expect(label).toHaveCount(0)

  await page.mouse.move(0, 0)
  await canvas.hover()
  await expect(label).toHaveText("Right atrium")
  await page.keyboard.press("ArrowRight")
  await expect(label).toHaveCount(0)
})

test("hover labels and the toolbar fit in a narrow viewer with a long view name", async ({
  page,
}) => {
  await page.setViewportSize({ width: 252, height: 760 })
  const viewer = page.getByRole("region", { name: "Interactive heart model" })
  await viewer.locator("canvas").hover()
  const label = viewer.locator('[data-slot="organ-viewer-hover-label"]')
  await expect(label).toHaveText("Right atrium")
  await expect(label).toBeInViewport({ ratio: 1 })

  const menu = viewer.getByRole("combobox", { name: "View" })
  const value = menu.locator('[data-slot="select-value"]')
  await expect(value).toHaveText("Anterior")
  const fits = await value.evaluate((el) => el.scrollWidth <= el.clientWidth)
  expect(fits).toBe(true)
  await menu.click()
  await page.getByRole("option", { name: "Coronary arteries" }).click()
  await expect(menu).toContainText("Coronary arteries")
  await expect(menu).toBeInViewport({ ratio: 1 })
  await expect(viewer.getByRole("toolbar")).toBeInViewport({ ratio: 1 })
  await expect(
    viewer.getByRole("button", { name: "Reset view" })
  ).toBeInViewport({ ratio: 1 })
})
