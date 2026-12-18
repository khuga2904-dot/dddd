# Frontend edits to apply

## src/components/integrations.tsx
- import `{ AdminPlans, BookingRequests, BotSettingsForm, HandoffBar }` from './botPanels'.
- AiTab: render `<BotSettingsForm />` below the shop-info box.
- AdminTab: render `<AdminPlans />` at the end.
- InboxPanel: add two tabs at top of list: "แชท" | "คำขอจอง (n)". Bookings tab shows `<BookingRequests onOpenChat={(id)=>{setTab('chats'); setSel(id)}} />`.
  Sort: chats with needsHuman first. In each list row add `{c.needsHuman ? <span className="ix-badge warn">รอคน</span> : null}`.
- Thread: after `.ix-th-head` render `<HandoffBar conv={data.conversation} />`.
  Message meta for `m.kind && m.kind!=='text'` stays as text label (already "[รูปภาพ] ...").

## src/routes/index.tsx (Workspace header)
- `const alerts = useQuery(api.bot.alerts)`; header "แชทลูกค้า" badge = unread + alerts.needsHuman + alerts.bookings (show "!" style when needsHuman>0).
- New header button "แพ็กเกจ" → Overlay with `<PlanPanel />` (Overlay is in integrations.tsx: export it, or wrap PlanPanel in its own small overlay).
- New-chat notice: useEffect on (unreadTotal, alerts.latestAt): when it increases, set document.title = `(${n}) แชทใหม่ · AI ADMIN` and show a 5s toast "มีแชทใหม่/รอคนตอบ"; reset title when inbox opens. No outside notifications.

## CSS (find the stylesheet with .ix-overlay)
.ix-handoff{background:#fff7e6;border:1px solid #f0c36d;border-radius:10px;padding:8px 10px;margin:6px 10px}
.ix-badge.warn{background:#d9480f}
.ix-card{border:1px solid #e5e7eb;border-radius:10px;padding:10px;margin:8px 0}
.ix-card.confirmed{border-color:#2f9e44}.ix-card.declined{opacity:.6}
.ix-bar{height:10px;background:#eee;border-radius:6px;overflow:hidden}.ix-bar span{display:block;height:100%;background:#2f9e44}.ix-bar span.warn{background:#d9480f}
.ix-plans{padding-left:18px}.ix-plans li.on{font-weight:600}
.ix-chk{display:inline-flex;gap:4px;align-items:center;margin-right:8px}

## After apply
1. `.sandbox/check-errors --strict`
2. run internal `companies:_backfill` once (convex run) → check {done, skipped}
3. test on preview: bot settings save, plan panel shows trial 14 days, admin plans list, inbox tabs; simulate inbound via internal mutation `integrations:_storeInbound` + `connect:afterInbound` with no AI key → flag "บอทตอบไม่ได้" appears; sticker kind → no flag; "ขอคุยกับแอดมิน" → รอคน + botPaused.
4. preview_app, publish_app.
