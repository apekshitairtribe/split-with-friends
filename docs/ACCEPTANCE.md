# Acceptance checks: Split with friends (Version 1)

The app must pass every check below on a phone-sized screen. Amounts are in whole rupees. Run the checks in order: checks 2 to 8 continue from the trip created in check 1, except check 4, which uses its own trip.

## 1. Empty trip
When I create a trip called "Goa" with friends Asha, Ravi and Meera (Asha first, so Asha is "you"), I should see the trip page straight away, without being asked "Who are you?". It should show a total of ₹0, "3 friends ready to split", "No expenses yet" and an "Add first expense" button. In Settle up, I should see "Nothing to settle".

## 2. The Goa example
When Asha pays ₹3,000 for the hotel and Ravi pays ₹600 for dinner, both split between all three, I should see in Settle up: **Meera pays Asha ₹1,200, Ravi pays Asha ₹600**. The trip page should show a total spend of ₹3,600 and "You are owed ₹1,800".

## 3. Split between only some friends
When Meera pays ₹400 for a cab split between only Ravi and Meera, the add-expense screen should show "₹200 per person across 2 friends", with no amount next to Asha. After saving, Settle up should show: **Meera pays Asha ₹1,000, Ravi pays Asha ₹800**.

## 4. The leftover rupee
When I create a new trip "Snacks" with Asha, Ravi and Meera, and Asha pays ₹100 split between all three, I should see "₹33–34 per person across 3 friends". The split list should show Asha ₹34, Ravi ₹33 and Meera ₹33, which adds up to exactly ₹100. Settle up should show: **Ravi pays Asha ₹33, Meera pays Asha ₹33**.

## 5. Whole rupees only
When I try to type "12.50" as an amount, I should not be able to enter paise. The amount should stay ₹12, never ₹1,250, and I should see a short note saying amounts are in whole rupees.

## 6. Who are you?
When I tap "Not you?" on the Goa trip and pick Ravi, I should see "Ravi (You)" at the top of Balances and "You owe ₹800" in the top card. In Settle up, Ravi's payment should come first and say "You pay Asha".

## 7. Saved after a refresh
When I reload the page, I should see the same Goa trip with the same expenses and balances. It should still remember that I am Ravi.

## 8. Delete an expense
When I open the cab expense and tap "Delete expense" twice, the cab should disappear from the list. Settle up should go back to: **Meera pays Asha ₹1,200, Ravi pays Asha ₹600**.
