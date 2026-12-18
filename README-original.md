# AI ADMIN PRO: pending code for items 1-6 (prepared Dec 16, 2026)
Blocked: Macaly free plan Cloud action limit used up (resets 2027-01-01 UTC). He decides Fri Dec 18 whether to upgrade to Starter.
Apply order: new/schema-additions.ts.txt -> new/convex/lib/*.ts -> new/convex/bot.ts -> new/convex/companies.ts ->
new/edits-backend.md + new/connect-draft.ts.txt -> new/src/components/botPanels.tsx -> new/edits-frontend.md.
Tests: node --experimental-strip-types test/brain.test.ts ; test/split.test.ts (both pass; imports point at ../new/...).
Not yet typechecked against the real project (needs Macaly sandbox). Estimate after unblock: 60-80 min.

v2 (Dec 17, 2026): fixed นะค่ะ→นะคะ (softEnd), pending+confirmed booking requests now block slots (freeSlots held), clash/no-time warnings, malformed time dropped, prompt rule vs customer [[ ]]. New test: test/fixes-v2.test.ts (passes).
