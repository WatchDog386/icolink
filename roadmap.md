# PesaFlow Gateway — build roadmap

## Done
- Design system tokens in `src/styles.css`
- Shared UI: Shell (sidebar + topbar), StatCard, StatusPill, DataTable, PageHeader/SectionCard
- Merchant dashboard: overview, transactions, payments, refunds, payouts, settlements,
  payment links, customers, reports, developers/API keys, webhooks, settings, team
- Hosted checkout `/pay/$reference`

## In progress (requested 19 Sep)
- [ ] Re-skin to a Paystack-style visual language (navy/cyan palette, clean type, flat cards)
- [ ] Public marketing home page at `/`, dashboard moves to `/dashboard`
- [ ] Auth screens: login, register, forgot password
- [ ] Admin console: control room, merchants, KYC, transactions, payouts, reconciliation, audit logs
- [ ] Backend scaffold files (Laravel skeleton, docker-compose, infra, docs, CI)

## Deliberately out of scope for now
- No Lovable Cloud / Supabase connection — UI and file structure only
- No live API calls; all screens read from `src/lib/mock.ts`
