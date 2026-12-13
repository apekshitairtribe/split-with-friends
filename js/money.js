/*
 * Money maths for Split with friends.
 * All amounts are whole rupees (integers). No paise.
 */
(function () {
  'use strict';

  // Format a whole-rupee amount the Indian way: 48650 -> "₹48,650".
  function formatRupees(amount) {
    var sign = amount < 0 ? '-' : '';
    return sign + '₹' + Math.abs(Math.round(amount)).toLocaleString('en-IN');
  }

  // Split an amount equally between people, in whole rupees.
  // Leftover rupees go one each to the first people in the list,
  // so the shares always add up to exactly the amount.
  // splitEqually(100, ['a','b','c']) -> { a: 34, b: 33, c: 33 }
  function splitEqually(amount, personIds) {
    var shares = {};
    var count = personIds.length;
    if (!count) return shares;
    var base = Math.floor(amount / count);
    var leftover = amount - base * count;
    personIds.forEach(function (id, i) {
      shares[id] = base + (i < leftover ? 1 : 0);
    });
    return shares;
  }

  // For each friend: how much they paid, their share of costs, and their balance.
  // Balance > 0 means they get money back; < 0 means they owe.
  function computeBalances(trip) {
    var rows = {};
    trip.friends.forEach(function (f) {
      rows[f.id] = { id: f.id, name: f.name, paid: 0, share: 0, balance: 0 };
    });

    trip.expenses.forEach(function (e) {
      // Keep the split order the same as the friends list, so the extra
      // rupees always land on the same people.
      var people = trip.friends
        .map(function (f) { return f.id; })
        .filter(function (id) { return e.splitBetween.indexOf(id) !== -1; });
      if (rows[e.paidBy]) rows[e.paidBy].paid += e.amount;
      var shares = splitEqually(e.amount, people);
      Object.keys(shares).forEach(function (id) {
        if (rows[id]) rows[id].share += shares[id];
      });
    });

    return trip.friends.map(function (f) {
      var r = rows[f.id];
      r.balance = r.paid - r.share;
      return r;
    });
  }

  // The simplest "who pays whom" list.
  // Repeatedly match the person who owes the most with the person owed the most.
  // This settles everyone in at most (number of people - 1) payments.
  function settleUp(balances) {
    var owes = [];
    var gets = [];
    balances.forEach(function (b) {
      if (b.balance < 0) owes.push({ id: b.id, name: b.name, left: -b.balance });
      if (b.balance > 0) gets.push({ id: b.id, name: b.name, left: b.balance });
    });

    var payments = [];
    while (owes.length && gets.length) {
      owes.sort(function (a, b) { return b.left - a.left; });
      gets.sort(function (a, b) { return b.left - a.left; });
      var from = owes[0];
      var to = gets[0];
      var amount = Math.min(from.left, to.left);
      payments.push({ fromId: from.id, from: from.name, toId: to.id, to: to.name, amount: amount });
      from.left -= amount;
      to.left -= amount;
      if (from.left === 0) owes.shift();
      if (to.left === 0) gets.shift();
    }
    return payments;
  }

  window.Money = {
    formatRupees: formatRupees,
    splitEqually: splitEqually,
    computeBalances: computeBalances,
    settleUp: settleUp
  };
})();
