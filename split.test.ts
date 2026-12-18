import { splitState, assembleState, diffRows } from "../new/convex/lib/split.ts"
import assert from "node:assert/strict"
const s = { customers:[{id:"c1",name:"A"},{id:"c2",name:"B"}], catalog:[["ล้างแอร์",600]], day0:123, role:"owner", seen:{}, empty:[], dup:[{id:1},{id:1}] }
const rows = splitState(s)
assert.deepEqual(assembleState(rows), s)
const s2 = {...s, customers:[{id:"c2",name:"B2"},{id:"c3",name:"C"}]}
const d = diffRows(rows, splitState(s2))
assert.deepEqual(d.remove.map(r=>r.key), ["c1"]); assert.equal(d.upsert.length, 2)
assert.deepEqual(assembleState([...rows.filter(r=>!d.remove.includes(r) && !d.upsert.some(u=>u.coll===r.coll&&u.key===r.key)), ...d.upsert]), s2)
console.log("SPLIT OK", rows.length)
