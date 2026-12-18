# Backend edits to apply (exact old → new). Each = one edit_file call.

## convex/http.ts
1. describe(): keep. Add helper after it:
```ts
const KINDS = new Set(["image", "sticker", "audio", "video", "file", "location"])
function kindOf(t: unknown): "text" | "image" | "sticker" | "audio" | "video" | "file" | "location" {
  return typeof t === "string" && KINDS.has(t) ? (t as never) : "text"
}
```
2. LINE _storeInbound call: add
```ts
        kind: kindOf(ev.message?.type),
        mediaRef: ev.message?.type === "image" && ev.message?.id ? String(ev.message.id) : undefined,
```
3. FB: compute `const att = Array.isArray(m.attachments) ? m.attachments[0] : undefined` and pass
```ts
            kind: m.text ? "text" : kindOf(att?.type),
            mediaRef: att?.type === "image" && typeof att?.payload?.url === "string" ? String(att.payload.url).slice(0, 2000) : undefined,
```

## convex/integrations.ts
- _storeInbound args add `kind: v.optional(<kind union>)`, `mediaRef: v.optional(v.string())`; message insert adds `kind: a.kind ?? "text", mediaRef: a.mediaRef`; return also `messageId`.
- listConversations map adds `needsHuman: c.needsHuman ?? false, handoffReason: c.handoffReason ?? null, handoffSummary: c.handoffSummary ?? null, botPaused: c.botPaused ?? false`.
- listMessages conversation adds same 4 fields; message map adds `kind: m.kind ?? "text"`.
- (optional) removeChannel untouched.

## convex/connect.ts
- imports: add `import { buildSystemData, buildSystemPrompt, mediaReply, parseControlTags, softEnd, wantsHuman } from "./lib/botBrain"` and `import type { BotSettings, MediaKind } from "./lib/botBrain"`.
- add `async function useAction(ctx, userId)`:
```ts
async function useAction(ctx: ActionCtx, userId: Id<"users">) {
  const r = await ctx.runMutation(internal.bot._useAiAction, { userId })
  if (!r.ok) throw new AiError(r.reason)
}
```
- testAi: call `await useAction(ctx, userId)` inside try before callAi. askAi: same (catch returns fail(errText(e))).
- Replace draftFor with version in connect-draft.ts.txt (returns {text, handoff?, booking?}).
- draftReply: `return { ok: true, text: (await draftFor(ctx, userId, conv)).text }` — the draft shown to staff already has tags stripped; staff decides.
- Replace afterInbound tail (from `if (!ch.autoReply) return`) with block in connect-draft.ts.txt.
