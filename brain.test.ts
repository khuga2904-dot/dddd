import { buildSystemData, buildSystemPrompt, parseControlTags, wantsHuman, mediaReply, freeSlots, bkkMidnight } from "../new/convex/lib/botBrain.ts"
import { newTrial, canUseAction, recordAction, usageSummary, rollPeriod } from "../new/convex/lib/plans.ts"
import assert from "node:assert/strict"
const now = Date.parse("2026-12-16T03:00:00Z") // 10:00 Bangkok Wed
const day0 = bkkMidnight(now)
const state = { day0, techs:["p4","p5"], appts:[{day:1,at:9,h:3,tech:"p4"},{day:1,at:9,h:2,tech:"p5"}],
  catalog:[["ล้างแอร์",600],["ติดตั้งแอร์",4000]],
  docs:[{t:"ราคาบริการ",cat:"ราคา",body:["ล้างแอร์ 600/เครื่อง"]},{t:"วันลาพนักงาน",cat:"บุคคล",body:["ลับ"]}] }
const sd = buildSystemData(JSON.stringify(state), now, {})
assert(sd.includes("ล้างแอร์: 600 บาท")); assert(!sd.includes("ลับ")); assert(sd.includes("วันพุธที่ 16/12"))
const slots = freeSlots(state as any, now, {})
assert.equal(slots[0].iso, "2026-12-16"); assert.equal(slots[0].hours[0], 12)
assert.deepEqual(slots[1].hours.slice(0,2), [8,11])
assert(!slots.some(s=>s.label.includes("อาทิตย์")))
const p = buildSystemPrompt({settings:{shopName:"ร้านแอร์ดี",ending:"ครับ"},systemData:sd,nowMs:now})
assert(p.includes("ร้านแอร์ดี") && p.includes('"ครับ"') && p.includes("[[HANDOFF"))
const r = parseControlTags('สรุปนะครับ\n[[BOOKING: {"service":"ล้างแอร์","date":"2026-12-17","time":"11:00","name":"เอ","address":"บางนา"}]]\n[[HANDOFF: พร้อมจอง | ลูกค้าจองล้างแอร์]]')
assert.equal(r.clean, "สรุปนะครับ"); assert.equal(r.booking?.time, "11:00"); assert.equal(r.handoff?.reason, "พร้อมจอง")
assert.equal(parseControlTags("hi [[BOOKING: {bad]]").booking, undefined)
assert(wantsHuman("ขอคุยกับแอดมินหน่อย")); assert(!wantsHuman("ล้างแอร์ราคาเท่าไร"))
assert.equal(mediaReply("sticker").needsHuman, false); assert.equal(mediaReply("audio","ครับ").needsHuman, true)
let s = newTrial(now)
for (let i=0;i<479;i++) s = recordAction(s, now, false).sub
let x = recordAction(s, now, false); assert.equal(x.alert80, true); s = x.sub
assert.equal(recordAction(s, now, false).alert80, false)
s = {...s, usedActions:600}; assert.equal(canUseAction(s, now).ok, false)
assert.equal(canUseAction(newTrial(now), now + 15*86400000).ok, false)
let paid = {...s, plan:"starter" as const, allowOverage:true, spendCapBaht:1}
assert.deepEqual(canUseAction(paid, now), {ok:true, overage:true})
paid = {...paid, overageActions:2}; assert.equal(canUseAction(paid, now).ok, false)
assert.equal(rollPeriod(paid, Date.parse("2027-01-01T00:00:00Z")).usedActions, 0)
console.log(usageSummary(s, now)); console.log("ALL OK"); console.log(sd)
