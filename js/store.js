/*
 * Where trips are saved.
 * Version 1: in this browser only (localStorage).
 * Version 2 will replace the inside of these functions with an online store;
 * the rest of the app only talks to Store, so it won't need to change much.
 */
(function () {
  'use strict';

  var KEY = 'split-with-friends:trips';
  var LAST_KEY = 'split-with-friends:last-trip';

  function readAll() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch (err) {
      return {};
    }
  }

  function writeAll(trips) {
    localStorage.setItem(KEY, JSON.stringify(trips));
  }

  // Short random id that is hard to guess, e.g. "k3f9x2qa7m".
  function newId(length) {
    var chars = 'abcdefghijkmnpqrstuvwxyz23456789';
    var out = '';
    var bytes = new Uint8Array(length || 10);
    crypto.getRandomValues(bytes);
    for (var i = 0; i < bytes.length; i++) out += chars[bytes[i] % chars.length];
    return out;
  }

  function getTrip(id) {
    return readAll()[id] || null;
  }

  function saveTrip(trip) {
    var trips = readAll();
    trip.updatedAt = Date.now();
    trips[trip.id] = trip;
    writeAll(trips);
    localStorage.setItem(LAST_KEY, trip.id);
    return trip;
  }

  function createTrip(name, friendNames) {
    var trip = {
      id: newId(10),
      name: name,
      createdAt: Date.now(),
      friends: friendNames.map(function (n) { return { id: newId(6), name: n }; }),
      expenses: []
    };
    return saveTrip(trip);
  }

  function lastTripId() {
    var id = localStorage.getItem(LAST_KEY);
    return id && getTrip(id) ? id : null;
  }

  function rememberTrip(id) {
    localStorage.setItem(LAST_KEY, id);
  }

  // "Who am I?" for each trip, remembered on this device only (no login).
  // Stored as { tripId: friendId }. Stays on this device even in Version 2.
  var ME_KEY = 'split-with-friends:me';

  function readMe() {
    try {
      return JSON.parse(localStorage.getItem(ME_KEY)) || {};
    } catch (err) {
      return {};
    }
  }

  function getMe(tripId) {
    return readMe()[tripId] || null;
  }

  function setMe(tripId, friendId) {
    var me = readMe();
    if (friendId) me[tripId] = friendId;
    else delete me[tripId];
    localStorage.setItem(ME_KEY, JSON.stringify(me));
  }

  window.Store = {
    newId: newId,
    getTrip: getTrip,
    saveTrip: saveTrip,
    createTrip: createTrip,
    lastTripId: lastTripId,
    rememberTrip: rememberTrip,
    getMe: getMe,
    setMe: setMe
  };
})();
