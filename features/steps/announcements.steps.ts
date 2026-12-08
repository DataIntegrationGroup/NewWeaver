import { Given, When, Then } from "@cucumber/cucumber"
import assert from "node:assert/strict"

import { ANNOUNCEMENTS, TAGS, type Announcement } from "@/content/announcements"
import {
  activeBanner,
  parseBody,
  parseLocalDate,
  plainText,
  sortAnnouncements,
  validateUpdatesSearch,
  unseenIds,
  type Block,
} from "@/lib/announcements"
import type { ClientWorld } from "./support/world"

type World = ClientWorld & { updates?: Announcement[]; blocks?: Block[]; seen?: string[] }

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function isValidDate(iso: string) {
  if (!ISO_DATE.test(iso)) return false
  const [y, m, d] = iso.split("-").map(Number)
  const date = parseLocalDate(iso)
  return date.getFullYear() === y && date.getMonth() + 1 === m && date.getDate() === d
}

function update(date: string, extra: Partial<Announcement> = {}): Announcement {
  return { id: `u-${date}-${Math.random()}`, date, tag: "fix", title: date, body: "x", ...extra }
}

/** Cucumber passes "\n" literally; turn it into real newlines. */
const unescape = (s: string) => s.replace(/\\n/g, "\n")

Then(
  "every published update has a unique id, a valid date, a known label, a title and a body",
  function () {
    const ids = new Set<string>()
    for (const a of ANNOUNCEMENTS) {
      assert.ok(a.id && !ids.has(a.id), `duplicate or empty id: ${a.id}`)
      ids.add(a.id)
      assert.ok(isValidDate(a.date), `${a.id}: bad date ${a.date}`)
      assert.ok(Object.hasOwn(TAGS, a.tag), `${a.id}: unknown label ${a.tag}`)
      assert.ok(a.title.trim(), `${a.id}: empty title`)
      assert.ok(a.body.trim(), `${a.id}: empty body`)
    }
  }
)

Then("every banner end date is a valid date on or after its update's date", function () {
  for (const a of ANNOUNCEMENTS) {
    if (!a.banner) continue
    assert.ok(isValidDate(a.banner.until), `${a.id}: bad banner date ${a.banner.until}`)
    assert.ok(a.banner.until >= a.date, `${a.id}: banner ends before the update`)
  }
})

Given(
  "updates dated {string}, {string} and {string}",
  function (this: World, a: string, b: string, c: string) {
    this.updates = [update(a), update(b), update(c)]
  }
)

Then(
  "they sort as {string}, {string}, {string}",
  function (this: World, a: string, b: string, c: string) {
    assert.deepEqual(sortAnnouncements(this.updates).map((u) => u.date), [a, b, c])
  }
)

When("the body {string} is parsed", function (this: World, body: string) {
  this.blocks = parseBody(unescape(body))
})

Then("it has blocks {string}", function (this: World, kinds: string) {
  assert.deepEqual(
    this.blocks!.map((b) => b.kind),
    kinds.split(",").map((k) => k.trim())
  )
})

Then("the list has {int} items", function (this: World, n: number) {
  const list = this.blocks!.find((b) => b.kind === "list")
  assert.ok(list && list.kind === "list")
  assert.equal(list.items.length, n)
})

function firstParagraph(world: World) {
  const p = world.blocks!.find((b) => b.kind === "paragraph")
  assert.ok(p && p.kind === "paragraph")
  return p.content
}

Then(
  "the first paragraph links {string} to {string}",
  function (this: World, text: string, href: string) {
    assert.ok(
      firstParagraph(this).some((i) => i.text === text && i.href === href),
      `no link "${text}" -> ${href}`
    )
  }
)

Then("its plain text is {string}", function (this: World, text: string) {
  assert.equal(plainText(firstParagraph(this)), text)
})

Then(
  "the tags param {string} validates to {string}",
  function (raw: string, tags: string) {
    assert.equal(validateUpdatesSearch({ tags: raw }).tags ?? "", tags)
  }
)

Given("an update with a banner until {string}", function (this: World, until: string) {
  this.updates = [update("2026-12-01", { banner: { until } })]
})

Given(
  "an update dated {string} with a banner until {string}",
  function (this: World, date: string, until: string) {
    this.updates = [...(this.updates ?? []), update(date, { banner: { until } })]
  }
)

Then("on {string} the banner is {word}", function (this: World, today: string, state: string) {
  const shown = activeBanner(this.updates, parseLocalDate(today))
  assert.equal(shown ? "shown" : "hidden", state)
})

Then(
  "on {string} the banner is the update dated {string}",
  function (this: World, today: string, date: string) {
    assert.equal(activeBanner(this.updates, parseLocalDate(today))?.date, date)
  }
)

Given(
  "updates {string} and {string} dated {string}",
  function (this: World, a: string, b: string, date: string) {
    this.updates = [update(date, { id: a }), update(date, { id: b })]
  }
)

Given("the visitor has seen {string}", function (this: World, id: string) {
  this.seen = [id]
})

Then("the unseen updates are {string}", function (this: World, ids: string) {
  assert.deepEqual(unseenIds(this.updates!, this.seen ?? []), ids.split(","))
})
