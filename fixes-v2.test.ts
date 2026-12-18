// v2 fixes (17 Dec 2026): polite endings and booking requests that hold a slot.
import { buildSystemData, buildSystemPrompt, freeSlots, mediaReply, parseControlTags, softEnd, bkkMidnight } from "../new/convex/lib/botBrain.ts"
import assert from "node:assert/strict"
const now = Date.parse("2026-12-16T03:00:00Z") // 10:00 Bangkok Wed
const day0 = bkkMidnight(now)
// 1) no "นะค่ะ" / "ไหมค่ะ" anywhere the code writes text itself
for (const k of ["sticker", "location", "audio", "image", "file"] as const) {
  const t = mediaReply(k).text
  assert(!t.includes("นะค่ะ") && !t.includes("ไหมค่ะ") && !t.includes("อะไรค่ะ"), t)
  assert(!mediaReply(k, "ครับ").text.includes("ค่ะ"))
}
assert.equal(softEnd("ค่ะ"), "คะ"); assert.equal(softEnd("ครับ"), "ครับ"); assert.equal(softEnd(), "คะ")
const p = buildSystemPrompt({ settings: {}, systemData: "", nowMs: now })
assert(!p.includes("ตอบกลับนะค่ะ") && p.includes("ตอบกลับนะคะ") && p.includes('ห้ามเขียน "นะค่ะ"'))
// 2) one person, one pending request at 11:00 tomorrow -> 11:00 no longer offered
const one = { day0, techs: ["p4"], appts: [] }
const before = freeSlots(one as any, now, {})
assert(before[1].hours.includes(11))
const after = freeSlots(one as any, now, {}, 7, [{ date: before[1].iso, time: "11:00" }])
assert(!after[1].hours.includes(11) && after[1].hours.includes(10))
// two people: one request leaves the hour open, two requests close it
const two = { day0, techs: ["p4", "p5"], appts: [] }
assert(freeSlots(two as any, now, {}, 7, [{ date: before[1].iso, time: "11:00" }])[1].hours.includes(11))
assert(!freeSlots(two as any, now, {}, 7, [{ date: before[1].iso, time: "11:00" }, { date: before[1].iso, time: "11:30" }])[1].hours.includes(11))
// system data passes the held list through
const sd = buildSystemData(JSON.stringify(one), now, {}, [{ date: before[1].iso, time: "11:00" }])
const line = sd.split("\n").find((l) => l.includes(before[1].iso))!
assert(!line.includes(" 11:00") && line.includes("10:00"), line)
// 3) malformed booking time is dropped, date still kept for staff
const r = parseControlTags('ok [[BOOKING: {"service":"ล้างแอร์","date":"2026-12-17","time":"บ่าย","name":"เอ","address":"บางนา"}]]')
assert.equal(r.booking?.time, ""); assert.equal(r.booking?.date, "2026-12-17")
console.log("FIXES V2 OK")
