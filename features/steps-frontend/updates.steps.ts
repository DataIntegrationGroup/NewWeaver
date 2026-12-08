import { Given, When, Then } from "@cucumber/cucumber"
import assert from "node:assert/strict"

import type { BrowserWorld } from "./support/world"

async function content() {
  const { ANNOUNCEMENTS, TAGS } = await import("@/content/announcements")
  const { sortAnnouncements, activeBanner, parseLocalDate } = await import("@/lib/announcements")
  return { all: sortAnnouncements(ANNOUNCEMENTS), TAGS, activeBanner, parseLocalDate, ANNOUNCEMENTS }
}

/** Fix the browser clock before the first page load; the banner window depends on it. */
async function setToday(world: BrowserWorld, date: Date) {
  await world.context.clock.setFixedTime(date)
}

Given("the user opens the What's new page", async function (this: BrowserWorld) {
  await this.goto("/updates")
  await this.page.getByTestId("updates-page").waitFor()
})

When("the user reloads this page", async function (this: BrowserWorld) {
  await this.page.reload()
  await this.page.getByTestId("updates-menu").waitFor()
})

When("the user opens the What's new menu", async function (this: BrowserWorld) {
  await this.page.getByTestId("updates-menu").click()
  await this.page.getByTestId("updates-popover").waitFor()
})

Then("the menu lists the newest updates, at most 3", async function (this: BrowserWorld) {
  const { all } = await content()
  const text = (await this.page.getByTestId("updates-popover").textContent()) ?? ""
  for (const a of all.slice(0, 3)) assert.ok(text.includes(a.title), `missing ${a.title}`)
  for (const a of all.slice(3)) assert.ok(!text.includes(a.title), `unexpected ${a.title}`)
})

When("the user follows {string}", async function (this: BrowserWorld, label: string) {
  await this.page.getByRole("link", { name: label }).click()
})

Then("the What's new page is shown", async function (this: BrowserWorld) {
  await this.page.getByTestId("updates-page").waitFor()
})

Then("the What's new button shows an unread marker", async function (this: BrowserWorld) {
  await this.page.getByTestId("updates-unread").waitFor()
})

Then("the What's new button shows no unread marker", async function (this: BrowserWorld) {
  await this.page.getByTestId("updates-unread").waitFor({ state: "detached" })
})

Then(
  "the page lists every published update, newest first",
  async function (this: BrowserWorld) {
    const { all } = await content()
    const entries = this.page.getByTestId("update-entry")
    await this.page.waitForFunction(
      (n) => document.querySelectorAll('[data-testid="update-entry"]').length === n,
      all.length
    )
    assert.deepEqual(await entries.evaluateAll((els) => els.map((e) => e.id)), all.map((a) => a.id))
  }
)

Then("each update shows its date, label, title and body", async function (this: BrowserWorld) {
  const { all, TAGS } = await content()
  for (const a of all) {
    const entry = this.page.locator(`[data-testid="update-entry"][id="${a.id}"]`)
    assert.equal(await entry.locator("time").getAttribute("datetime"), a.date)
    assert.equal((await entry.getByTestId("update-tag").textContent())?.trim(), TAGS[a.tag].label)
    assert.equal((await entry.locator("h2").textContent())?.trim(), a.title)
    assert.ok(((await entry.locator("article").textContent()) ?? "").length > a.title.length)
  }
})

When("the user checks the label of the newest update", async function (this: BrowserWorld) {
  const { all } = await content()
  this.lastTag = all[0].tag
  await this.page.getByTestId(`updates-tag-${all[0].tag}`).getByRole("checkbox").click()
})

Then("the URL has that label in {string}", async function (this: BrowserWorld, key: string) {
  await this.page.waitForFunction(
    ([k, v]) => new URL(location.href).searchParams.get(k) === v,
    [key, this.lastTag] as const
  )
})

Then("only updates with that label are listed", async function (this: BrowserWorld) {
  const { all, TAGS } = await content()
  const expected = all.filter((a) => a.tag === this.lastTag)
  const tags = await this.page
    .getByTestId("update-entry")
    .getByTestId("update-tag")
    .allTextContents()
  assert.equal(tags.length, expected.length)
  for (const t of tags) assert.equal(t.trim(), TAGS[this.lastTag as keyof typeof TAGS].label)
})

When("the user clears the label filter", async function (this: BrowserWorld) {
  await this.page.getByTestId("updates-page").getByRole("button", { name: "Clear" }).click()
})

Given("today is within the newest banner's window", async function (this: BrowserWorld) {
  const { activeBanner, parseLocalDate, ANNOUNCEMENTS } = await content()
  const withBanner = ANNOUNCEMENTS.filter((a) => a.banner).sort((a, b) =>
    b.date.localeCompare(a.date)
  )
  assert.ok(withBanner.length, "no published update has a banner")
  const today = parseLocalDate(withBanner[0].date)
  this.bannerId = activeBanner(ANNOUNCEMENTS, today)?.id
  await setToday(this, today)
})

Given("today is after every banner window", async function (this: BrowserWorld) {
  const { parseLocalDate, ANNOUNCEMENTS } = await content()
  const last = ANNOUNCEMENTS.map((a) => a.banner?.until ?? a.date).sort().at(-1)!
  const day = parseLocalDate(last)
  day.setDate(day.getDate() + 1)
  await setToday(this, day)
})

Then("the announcement banner shows that update's title", async function (this: BrowserWorld) {
  const { ANNOUNCEMENTS } = await content()
  const entry = ANNOUNCEMENTS.find((a) => a.id === this.bannerId)!
  const text = await this.page.getByTestId("announcement-banner").textContent()
  assert.ok(text?.includes(entry.title))
})

When("the user follows the banner's {string} link", async function (this: BrowserWorld, label: string) {
  await this.page.getByTestId("announcement-banner").getByRole("link", { name: label }).click()
})

When("the user dismisses the announcement banner", async function (this: BrowserWorld) {
  await this.page.getByTestId("announcement-dismiss").click()
  await this.page.getByTestId("announcement-banner").waitFor({ state: "detached" })
})

Then("no announcement banner is shown", async function (this: BrowserWorld) {
  await this.page.getByTestId("updates-menu").waitFor()
  assert.equal(await this.page.getByTestId("announcement-banner").count(), 0)
})

Given(
  "the user opens What's new filtered to a label with no updates",
  async function (this: BrowserWorld) {
    const { all, TAGS } = await content()
    const unused = Object.keys(TAGS).find((t) => !all.some((a) => a.tag === t))
    assert.ok(unused, "every label has an update; this scenario needs an unused one")
    await this.goto(`/updates?tags=${unused}`)
    await this.page.getByTestId("updates-page").waitFor()
  }
)

Then("the page says no updates match", async function (this: BrowserWorld) {
  await this.page.getByTestId("updates-empty").waitFor()
  assert.equal(await this.page.getByTestId("update-entry").count(), 0)
})

When("the user chooses to show all updates", async function (this: BrowserWorld) {
  await this.page.getByRole("button", { name: "Show all updates" }).click()
})
