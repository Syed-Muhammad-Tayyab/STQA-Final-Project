# Bugs in the With Bugs version

Written by `npm run verify` from `bugs.json` and the latest test run.

## WB-01: Age 18 is rejected

| | |
|---|---|
| **Severity** | High |
| **Try it** | Create an account with age 18 |
| **Expected** | Welcome, Test User. |
| **Actual** | Age must be a whole number from 18 to 60. |
| **Where** | `with-bugs/js/app.js`, `validateAge` |
| **Wrong code** | `n > MIN_AGE` |
| **Correct code** | `n >= MIN_AGE` |
| **Found by** | Boundary value analysis: age boundary 18 gives true; TC-09 |

<img src="results/screenshots/with-bugs/TC-09.jpg" width="720" alt="WB-01 in the With Bugs version"/>

## WB-02: Members lose their 5% when they use a coupon

| | |
|---|---|
| **Severity** | High |
| **Try it** | Add 2 Loaded Dogs, apply CRAVE10 and tick member |
| **Expected** | Rs. 1,200 / Rs. 180 / Rs. 1,020 |
| **Actual** | Rs. 1,200 / Rs. 120 / Rs. 1,080 |
| **Where** | `with-bugs/js/app.js`, `calculateDiscount` |
| **Wrong code** | `else if (isMember)` |
| **Correct code** | `if (isMember)` |
| **Found by** | Decision table: R1: subtotal 1200, coupon CRAVE10, member true; TC-12 |

<img src="results/screenshots/with-bugs/TC-12.jpg" width="720" alt="WB-02 in the With Bugs version"/>

## WB-03: An empty bag can be ordered

| | |
|---|---|
| **Severity** | High |
| **Try it** | Log in and press Place order with an empty bag |
| **Expected** | Your bag is empty. Add food first. |
| **Actual** | Order placed for Rs. 0 |
| **Where** | `with-bugs/js/app.js`, `canPlaceOrder` |
| **Wrong code** | `cartCount < 0` |
| **Correct code** | `cartCount <= 0` |
| **Found by** | Basis path testing: P2: logged in true with 0 items gives EMPTY_CART; TC-11 |

<img src="results/screenshots/with-bugs/TC-11.jpg" width="720" alt="WB-03 in the With Bugs version"/>

## WB-04: A delivered order can be cancelled

| | |
|---|---|
| **Severity** | Medium |
| **Try it** | Place an order, then confirm, ship and deliver it |
| **Expected** | Delivered, no actions left |
| **Actual** | Delivered, "Cancel order" offered |
| **Where** | `with-bugs/js/app.js`, `getOrderStatusTransition` |
| **Wrong code** | `Delivered: { cancel: "Cancelled" }` |
| **Correct code** | `Delivered: {}` |
| **Found by** | State transition testing: Delivered + cancel gives Invalid; TC-24 |

<img src="results/screenshots/with-bugs/TC-24.jpg" width="720" alt="WB-04 in the With Bugs version"/>

## WB-05: The Subscribe button cannot be clicked

| | |
|---|---|
| **Severity** | Medium |
| **Try it** | Click Subscribe in the footer |
| **Expected** | Please enter a valid email address. (abc@ kept) |
| **Actual** | Nothing happened |
| **Where** | `with-bugs/css/style.css`, `.ghost` |
| **Wrong code** | `pointer-events rule is missing` |
| **Correct code** | `.ghost { pointer-events: none; }` |
| **Found by** | Browser testing: TC-27 |

<img src="results/screenshots/with-bugs/TC-27.jpg" width="720" alt="WB-05 in the With Bugs version"/>
