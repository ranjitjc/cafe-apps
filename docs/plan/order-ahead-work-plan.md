# Kirk's Cafe order-ahead: work plan

Dec 3, 2026 · @Ranjit J.

The phone and tablet apps are designed and then built as two parallel streams. They share one order contract, one design system and one glossary, and in code they also share one orders package and one sync server. Nothing in either stream can start until the contract is agreed. The Chief of Staff runs the work through five phases with seven review checkpoints, and four of those checkpoints are yours to approve.

This is the Chief of Staff's plan before work starts, using the five specialist agents in cafe-apps: UX, Design Systems, UI, Build and QA. Build won't pick a tech stack on its own, so questions 11 to 13 settle the stack, the sync server and payments. All code reaches main through pull requests.

## Questions before work begins

Answer only the ones where the default is wrong. If you're happy with a default, leave it and it stands.

| # | Question | Why it matters | Default if you don't answer |
| --- | --- | --- | --- |
| 1 | How far should Build go? | It sets the last phase and Checkpoint 7 | Both apps running locally end to end, with a local sync server and a stubbed payment step. No deployment yet |
| 2 | When does the customer pay: in the app or at the counter? | It changes checkout, refunds on cancel and what the tablet shows as "paid" | Pay in the app when ordering |
| 3 | Pickup ASAP only, or can customers schedule a time? | Scheduled orders add a time picker and a "later" queue to the tablet | ASAP, plus a time later today |
| 4 | Which order statuses does the customer see? | This is the backbone both apps share | Received, Being made, Ready, Picked up, plus Cancelled |
| 5 | Can the barista reject an order or mark an item as out of stock? | This decides what the customer is asked to do mid-order | No rejects. The barista can mark an item unavailable and the customer picks a swap or a refund |
| 6 | Until when can the customer cancel? | Both apps need the same rule and the same wording | Until the barista starts making it |
| 7 | How does the customer hear the order is ready? | It sets the notification states on the phone | In-app status plus a push notification |
| 8 | Guest ordering or accounts? | Accounts add sign-in, saved favourites and order history | Guest with a first name, account optional |
| 9 | How many locations and counter tablets? | Several of either changes the queue and the store picker | One cafe, one tablet in landscape at the counter |
| 10 | Does Kirk's Cafe have a logo, colours or fonts? | Design Systems won't invent a brand | None yet, so start neutral and accessible and restyle later |
| 11 | Which tech stack for the two apps? | Build won't choose one itself. With one stack, both apps share the design-system code and the orders package | TypeScript and React web apps in one repo. The phone app is a mobile website, and the tablet app runs full screen in the tablet's browser |
| 12 | How do the apps sync, and where does the server run? | Live sync needs a server, and a hosted service needs an account and may cost money | A small Node server that pushes updates over WebSockets, run locally. Choose hosting later |
| 13 | Real payments now, or stubbed? | Real payments need a provider account such as Stripe | Stubbed: a pretend "paid" step, swapped for a real provider later |

## Who does what

Each agent keeps the role its definition gives it. For this feature, UX, UI and Build each run twice, side by side, once per device. Design Systems and QA each run once, across both devices.

| Agent | Owns for order-ahead | Writes to | Doesn't do |
| --- | --- | --- | --- |
| Chief of Staff | Your answers, the plan, every brief, routing questions and issues, and change control on the shared contract | Nothing (it has no write tools) | Design, copy, code or fixes |
| UX | The shared order contract, then a customer flow and a barista flow: users and goals, flows, state inventories, copy decks, one glossary | `docs/ux/order-ahead/` (contract, glossary), `docs/ux/order-ahead-phone/`, `docs/ux/order-ahead-tablet/` | Visual choices |
| Design Systems | A starter system sized for a phone in the hand and a tablet on the counter. Component specs for both features. One shared order-status component. Decides on UI's proposed additions | `docs/design-system/` (sole writer) | Screen layouts, flows, copy |
| UI | HTML previews of every screen in every state, one stream per device | `docs/ui/order-ahead-phone/`, `docs/ui/order-ahead-tablet/` | Editing the design system, rewriting copy |
| Build | First a shared foundation: project setup, the design system in code, an orders package built from the contract, and the sync server. Then the phone app and the tablet app, one stream each, with tests | `packages/design-system/`, `packages/orders/`, `apps/server/`, `apps/phone/`, `apps/tablet/`, `docs/build/`, always on a branch with a pull request | Redesigning, choosing the stack alone, pushing to main |
| QA | Verdicts at each checkpoint, including the cross-device sync check on designs and code, with every issue tagged to an owner | Nothing (read-only, reports in its reply) | Fixing anything, running code |

## How the two apps stay in sync

Both streams build from one written contract, `docs/ux/order-ahead/order-contract.md`. UX writes it first, and neither stream can add or rename anything in it on its own. It holds:

- **The order lifecycle:** every status, what moves an order from one to the next, and who triggers it (customer, barista or system).
- **A mirror table:** for every barista action, what the customer sees, and for every customer action, what the barista sees. No action on one side goes unseen on the other.
- **Shared exceptions:** item unavailable, customer cancels, order running late, order never picked up, and either device going offline. Each one is handled on both sides.
- **One glossary:** a single name for each status and item, and the same wording on both devices.
- **Order details both screens show:** the customer name, items and options, pickup time, payment state and order number.

Four rules keep it honest:

1. **Change control.** A stream that needs a change asks the Chief of Staff. UX updates the contract, and both streams get the new version before going on.
2. **One status component.** Design Systems specs a single order-status component that both UI streams must use, so a status looks and reads the same everywhere.
3. **One orders package in code.** Build turns the contract into `packages/orders/`: the statuses, the order details and the sync client. Both apps import it, and neither defines its own status list.
4. **A sync check at every gate.** QA compares the two sides against the contract at Checkpoints 2, 4 and 6. Then at Checkpoint 7 you watch an order move live from phone to tablet and back.

## Order of work
![alt text](work-plan.png)
&#91;embedded content: order-ahead work plan · 5 phases, 7 checkpoints\]

The phone and tablet run side by side three times: the UX flows (Phase 2), the UI designs (Phase 4) and the apps in code (Phase 5). Once the design-system specs pass Checkpoint 3, Build lays the shared foundation alongside UI: the project setup, the design system in code, the orders package and the sync server. Build makes the two apps only after you approve the previews, so code never chases a design that is still changing.

## Review checkpoints

No phase starts until the checkpoint before it passes. When QA gives "Fail" or "Pass with fixes", each issue goes back to the owner QA names, then QA checks those fixes again.

| # | After | Reviewed by | What's checked | Passes when | Your sign-off |
| --- | --- | --- | --- | --- | --- |
| 1 | The order contract | QA, then you | Lifecycle complete, no dead-end status, every exception handled on both sides, glossary consistent | QA passes and you approve | Yes |
| 2 | Both UX flows | QA, then you | Each flow against the UX checklist, plus a sync check: every contract status and exception appears in both state inventories with matching words | QA passes with no sync issues and you approve | Yes |
| 3 | Design system and component specs | QA | Tokens and contrast at AA, 44 px targets, both feature specs cover every state, one shared status component | QA passes | No |
| 4 | Both UI previews and the Build foundation | Design Systems, then QA | Designs: system use, every state, copy word for word, WCAG 2.2 AA, a status looks the same on both devices. Foundation code: tokens match `tokens.css`, components built as `components.md` says, the orders package matches the contract, tests reported passing | QA passes and no proposed additions are still waiting | No |
| 5 | Final previews | You | You open both `index.html` previews side by side and walk an order from phone to counter and back | You approve | Yes |
| 6 | Both apps in code | QA | Every screen and state matches its design, copy word for word, WCAG 2.2 AA in code, tests reported passing, both apps use the orders package, no secrets in the repo | QA passes | No |
| 7 | Working apps | You | You run both apps, place an order on the phone, move it through every status on the tablet and watch the phone follow | You approve and merge the pull requests | Yes |

## Gaps and risks

- **The stack isn't chosen yet.** Build won't write code until questions 11 to 13 are answered. If you don't reply, the defaults stand.
- **The streams drift apart, in design or in code.** This is the main risk with parallel work. The contract and its change control, the shared status component, the orders package and the sync checks at Checkpoints 2, 4 and 6 are there to catch it.
- **Two Build runs share code.** In Phase 5 each Build run writes only to its own app folder. Any change to a shared package goes back through the Chief of Staff as one foundation change.
- **Design Systems is a bottleneck.** Both UI streams send it questions and proposed additions. The Chief of Staff batches these so it answers both sides at once and doesn't approve two versions of one part.
- **QA can't run code.** It reviews by reading the code and Build's reported test results. Checkpoint 7 is the first time someone actually watches the two apps sync.
- **Phase 1 waits on your answers.** If you don't reply, the defaults stand, and anything that changes later costs a contract change.
