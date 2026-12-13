/*
 * Where trips are saved.
 * Version 2: online in Supabase, through the database "doors" (functions).
 * Every door except createTrip needs the trip's link code, which is the trip id in the app.
 * "Who are you?" and the last trip you opened stay on this device (localStorage).
 */
(function () {
  'use strict';

  var LAST_KEY = 'split-with-friends:last-trip';
  var ME_KEY = 'split-with-friends:me';

  // ---------- Talking to the database ----------

  function friendlyError(message, extra) {
    var err = new Error(message);
    Object.keys(extra || {}).forEach(function (k) { err[k] = extra[k]; });
    return err;
  }

  // Call one door, e.g. callDoor('get_trip', { p_code: 'abc' }).
  function callDoor(name, args) {
    return fetch(CONFIG.supabaseUrl + '/rest/v1/rpc/' + name, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: CONFIG.supabaseKey
      },
      body: JSON.stringify(args)
    }).catch(function () {
      throw friendlyError('No internet. Check your connection and try again.', { offline: true });
    }).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (body) {
        if (res.ok) return body;
        var message = (body && body.message) || 'Something went wrong. Please try again.';
        if (body && body.code === 'P0002') throw friendlyError(message, { notFound: true });
        if (res.status >= 500) throw friendlyError('The server had a problem. Please try again.', { offline: true });
        throw friendlyError(message);
      });
    });
  }

  // Turn the database's bundle into the shape the screens use.
  function toTrip(data) {
    if (!data) return null;
    return {
      id: data.code,
      name: data.name,
      createdAt: Date.parse(data.createdAt),
      friends: data.friends || [],
      expenses: (data.expenses || []).map(function (e) {
        return {
          id: e.id,
          description: e.description,
          amount: e.amount,
          paidBy: e.paidBy,
          splitBetween: e.splitBetween || [],
          createdAt: Date.parse(e.createdAt)
        };
      })
    };
  }

  function remembered(trip) {
    if (trip) localStorage.setItem(LAST_KEY, trip.id);
    return trip;
  }

  // ---------- Doors the screens use (all return the whole, fresh trip) ----------

  function loadTrip(code) {
    return callDoor('get_trip', { p_code: code }).then(toTrip).then(remembered).catch(function (err) {
      if (err.notFound) return null;
      throw err;
    });
  }

  function createTrip(name, friendNames) {
    return callDoor('create_trip', { p_name: name, p_friend_names: friendNames }).then(toTrip).then(remembered);
  }

  function addFriend(code, name) {
    return callDoor('add_friend', { p_code: code, p_name: name }).then(toTrip);
  }

  function removeFriend(code, friendId) {
    return callDoor('remove_friend', { p_code: code, p_friend_id: friendId }).then(toTrip);
  }

  function addExpense(code, e) {
    return callDoor('add_expense', {
      p_code: code, p_description: e.description, p_amount: e.amount, p_paid_by: e.paidBy, p_split: e.splitBetween
    }).then(toTrip);
  }

  function updateExpense(code, expenseId, e) {
    return callDoor('update_expense', {
      p_code: code, p_expense_id: expenseId, p_description: e.description, p_amount: e.amount,
      p_paid_by: e.paidBy, p_split: e.splitBetween
    }).then(toTrip);
  }

  function deleteExpense(code, expenseId) {
    return callDoor('delete_expense', { p_code: code, p_expense_id: expenseId }).then(toTrip);
  }

  // ---------- Kept on this device only ----------

  function lastTripId() {
    return localStorage.getItem(LAST_KEY);
  }

  function forgetTrip(code) {
    if (localStorage.getItem(LAST_KEY) === code) localStorage.removeItem(LAST_KEY);
  }

  function readMe() {
    try {
      return JSON.parse(localStorage.getItem(ME_KEY)) || {};
    } catch (err) {
      return {};
    }
  }

  // "Who am I?" for each trip: { tripCode: friendId }.
  function getMe(code) {
    return readMe()[code] || null;
  }

  function setMe(code, friendId) {
    var me = readMe();
    if (friendId) me[code] = friendId;
    else delete me[code];
    localStorage.setItem(ME_KEY, JSON.stringify(me));
  }

  window.Store = {
    loadTrip: loadTrip,
    createTrip: createTrip,
    addFriend: addFriend,
    removeFriend: removeFriend,
    addExpense: addExpense,
    updateExpense: updateExpense,
    deleteExpense: deleteExpense,
    lastTripId: lastTripId,
    forgetTrip: forgetTrip,
    getMe: getMe,
    setMe: setMe
  };
})();
