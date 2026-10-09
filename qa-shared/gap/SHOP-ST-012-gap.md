# SHOP-ST-012 Order History: UI gap

Shared folder: `../ShopNest/qa-shared`. Criteria: explicit (AC1-AC4). Missing records: UI (none exist for this story; the 4 existing scenarios are Login and Contact, unrelated).

```
            /\
           /UI\          0 existing | proves 0 of 4 criteria | 0 needed + 2 recommended UI test cases
          /----\
         / API  \        24 real HTTP | proves 1 of 4 criteria
        /--------\
       /   UNIT   \      96 tests (40 plain, 32 faked server, 24 real HTTP) | proves 4 of 4 criteria
      /------------\
```

## Criteria

| ID | Criterion | Type | Covered by | Proved by | UI risk |
|---|---|---|---|---|---|
| AC1 | Logged-in order appears at top of /orders with ID, date, total | on screen | Unit | U1, U2, A1 (list only) | Yes |
| AC2 | Order detail shows all items, matches confirmation total | on screen | Unit | U3, U4, U5 | Yes |
| AC3 | Guest checkout never appears in any order history | rule | API | A2, U6 | - |
| AC4 | /orders with no orders shows empty state, not error | on screen | Unit | U7, A3 (data only) | Yes |

### Tests used

| Label | Layer | Test |
|---|---|---|
| U1 | Unit (faked server) | shows a loading state then orders in API order with id, date, count and total (AC1) |
| U2 | Unit (real HTTP) | lists orders newest-first with summary fields (AC1) |
| U3 | Unit (faked server) | opens the order detail when a row is clicked (AC2) |
| U4 | Unit (faked server) | shows all line items, discount and total (AC2) |
| U5 | Unit (real HTTP) | detail total matches the checkout confirmation (AC2) |
| U6 | Unit (real HTTP) | does not persist guest checkouts (AC3) |
| U7 | Unit (faked server) | shows an empty state, not an error, when there are no orders (AC4) |
| A1 | API | GET /orders lists the user's order after a checkout |
| A2 | API | POST /cart/{sessionId}/checkout succeeds for a guest but does not store the order |
| A3 | API | GET /orders returns an empty list for a user with no orders |

Note: A1 and A3 prove the data only, never what the screen shows, so they do not count for AC1/AC4. U5 proves the totals match at server level, not between the two screens. Not sure U3/U4 cover the "matches the Order Confirmation screen" half of AC2 (they never open the confirmation screen).

## Suggested UI test cases

**Needed:** none. Every criterion is proved below the UI.

**Recommended** (on-screen criteria backed only by faked-server component tests, so the real screens never run end to end):

1. **Placed order shows in history and matches its confirmation** (AC1, AC2). Why: AC1 and AC2 are backed only by faked-server component tests.
   Flow: log in as a registered user; add items to the cart; check out and note the order ID, items and total on the confirmation screen; open /orders; open the order from the list.
   Check: AC1 the new order is first row with the same ID, a date and the same total; AC2 detail lists all line items and its total equals the confirmation total.
2. **Empty order history for a new user** (AC4). Why: AC4 is backed only by a faked-server component test. A different starting condition (an account with no orders) so it cannot share test 1.
   Flow: log in as a user with no orders; open /orders.
   Check: AC4 an empty-state message is shown and no error appears.

## Missing below the UI

None.
