/*
 * Split with friends: screens and behaviour.
 * Screens are chosen by the part of the link after "#":
 *   #/new              create a trip
 *   #/t/<trip>         trip home (balances + expenses)
 *   #/t/<trip>/add     add an expense
 *   #/t/<trip>/e/<id>  edit an expense
 *   #/t/<trip>/settle  settle up
 *   #/t/<trip>/who     "Who are you?"
 * <trip> is the trip's 22-character link code. Trips are saved online (see js/store.js).
 */
(function () {
  'use strict';

  var app = document.getElementById('app');
  var toastEl = document.getElementById('toast');
  var fmt = Money.formatRupees;
  var MAX_AMOUNT = 9999999; // ₹99,99,999
  var MAX_NAME = 40;

  // ---------- Small helpers ----------

  function esc(text) {
    return String(text)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function cleanName(text, max) {
    return String(text || '').replace(/\s+/g, ' ').trim().slice(0, max || MAX_NAME);
  }

  function sameName(a, b) {
    return a.toLowerCase() === b.toLowerCase();
  }

  function go(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  function shortDate(ms) {
    return new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }

  function plural(n, one, many) {
    return n + ' ' + (n === 1 ? one : many);
  }

  // The trip on screen, kept in memory so screens draw instantly.
  var current = null;
  // True while a save is on its way to the server, so a double tap can't save twice.
  var busy = false;

  function setBusy(on) {
    busy = on;
    document.body.classList.toggle('is-busy', on);
  }

  // Run a save; show its error as a toast or in the given error slot.
  function save(promise, onError) {
    setBusy(true);
    return promise.then(function (trip) {
      setBusy(false);
      if (trip) current = trip;
      return trip;
    }, function (err) {
      setBusy(false);
      if (err.notFound) { current = null; render(); return null; }
      if (onError) onError(err.message); else toast(err.message);
      return null;
    });
  }

  var toastTimer;
  function toast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 3200);
  }

  // ---------- Icons (simple line icons) ----------

  var ICON_PATHS = {
    back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    share: '<path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M12 3v12M7 8l5-5 5 5"/>',
    userPlus: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/>',
    stay: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10M10 20v-6h4v6"/>',
    food: '<path d="M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10"/>',
    travel: '<path d="M5 16V11l2-5h10l2 5v5M5 16h14M5 16v3M19 16v3"/><circle cx="8" cy="13" r=".6"/><circle cx="16" cy="13" r=".6"/>',
    fun: '<circle cx="12" cy="12" r="9"/><path d="M8 14a4 4 0 0 0 8 0M9 9h.01M15 9h.01"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    notFound: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M8.5 8.5l5 5M13.5 8.5l-5 5"/>',
    offline: '<path d="M2 8.8a15 15 0 0 1 4.2-2.6M9.5 5.2A15 15 0 0 1 22 8.8M5 12.5a10 10 0 0 1 3.5-2M12 10a10 10 0 0 1 7 2.5M8.5 16a5 5 0 0 1 7 0M3 3l18 18"/><circle cx="12" cy="20" r=".8"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'
  };

  function icon(name, size) {
    var s = size || 20;
    return '<svg class="icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      ICON_PATHS[name] + '</svg>';
  }

  // Pick an expense icon from the words in its description.
  function expenseIcon(description) {
    var d = description.toLowerCase();
    if (/hotel|villa|stay|room|hostel|airbnb|resort|homestay|rent(?!al)/.test(d)) return 'stay';
    if (/dinner|lunch|breakfast|food|cafe|café|restaurant|shack|chai|coffee|drinks?|beer|bar|snack|meal|pizza|biryani/.test(d)) return 'food';
    if (/cab|taxi|uber|ola|fuel|petrol|diesel|flight|train|bus|scooter|bike|auto|toll|parking|car/.test(d)) return 'travel';
    if (/ticket|entry|kayak|boat|trek|tour|show|club|party|game|activity|museum/.test(d)) return 'fun';
    return 'receipt';
  }

  // ---------- Avatars (initials in a coloured circle) ----------

  var AVATAR_TONES = ['tone-violet', 'tone-lime', 'tone-green', 'tone-sage', 'tone-rose'];

  function avatar(name, extraClass) {
    var hash = 0;
    for (var i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
    var initials = name.split(' ').filter(Boolean).slice(0, 2)
      .map(function (w) { return w[0]; }).join('').toUpperCase();
    return '<span class="avatar ' + AVATAR_TONES[hash % AVATAR_TONES.length] + ' ' + (extraClass || '') +
      '" aria-hidden="true">' + esc(initials || '?') + '</span>';
  }

  function topBar(opts) {
    return '<header class="topbar">' +
      (opts.back ? '<button class="icon-btn" data-action="back" data-to="' + esc(opts.back) + '" aria-label="Back">' + icon('back') + '</button>' : '<span class="icon-btn-space"></span>') +
      '<div class="topbar-title">' +
        (opts.title ? '<div class="topbar-heading">' + esc(opts.title) + '</div>' : '') +
        (opts.subtitle ? '<div class="topbar-sub">' + esc(opts.subtitle) + '</div>' : '') +
        (opts.label ? '<div class="eyebrow">' + esc(opts.label) + '</div>' : '') +
      '</div>' +
      '<span class="icon-btn-space"></span>' +
    '</header>';
  }

  function stickyButton(content, action, to) {
    return '<div class="cta-bar"><button class="btn-primary" data-action="' + action + '"' +
      (to ? ' data-to="' + esc(to) + '"' : '') + '>' + content + '</button></div>';
  }

  // =========================================================
  // Screen 1: Create a trip
  // =========================================================

  var draft = { name: '', friends: [], error: '' };

  function renderCreate() {
    var last = Store.lastTripId();
    app.innerHTML =
      topBar({ back: last ? '#/t/' + last : '', label: 'Split with friends' }) +
      '<section class="page">' +
        '<h1 class="display">Start a new trip</h1>' +
        '<p class="lede">Name your trip and add the friends splitting bills with you.</p>' +

        '<label class="field-label" for="trip-name">Trip name</label>' +
        '<input id="trip-name" class="input" type="text" maxlength="' + MAX_NAME + '" placeholder="e.g. Goa Escape \'26" autocomplete="off" value="' + esc(draft.name) + '">' +
        '<p class="hint">Currency is set to Indian Rupees (₹)</p>' +

        '<div class="section-head"><h2 class="title">Add friends</h2>' +
          '<span id="friend-count" class="chip chip-lime">' + plural(draft.friends.length, 'friend', 'friends') + '</span></div>' +
        '<form class="add-row" data-form="draft-friend">' +
          '<input id="friend-name" class="input" type="text" maxlength="' + MAX_NAME + '" placeholder="Add a friend\'s name" autocomplete="off" enterkeyhint="done" aria-label="Friend\'s name">' +
          '<button class="square-btn" type="submit" aria-label="Add friend">' + icon('userPlus') + '</button>' +
        '</form>' +
        '<div id="draft-friends"></div>' +
        '<p id="create-error" class="error-text" role="alert"></p>' +
      '</section>' +
      stickyButton('Create trip ' + icon('arrow', 18), 'create-trip');

    renderDraftFriends();
    document.getElementById('trip-name').addEventListener('input', function (e) {
      draft.name = e.target.value;
    });
    if (!draft.name) document.getElementById('trip-name').focus();
  }

  function renderDraftFriends() {
    var box = document.getElementById('draft-friends');
    document.getElementById('friend-count').textContent = plural(draft.friends.length, 'friend', 'friends');
    document.getElementById('create-error').textContent = draft.error;
    document.getElementById('friend-name').placeholder = draft.friends.length ? 'Add a friend\'s name' : 'Your name first';
    if (!draft.friends.length) {
      box.innerHTML = '<div class="well">Start with your own name, then add everyone else on the trip. You need at least 2 people.</div>';
      return;
    }
    box.innerHTML = '<ul class="list">' + draft.friends.map(function (name, i) {
      return '<li class="row">' + avatar(name) +
        '<div class="row-main"><div class="row-title">' + esc(name) + (i === 0 ? ' (You)' : '') + '</div>' +
        (i === 0 ? '<div class="row-sub">Trip creator</div>' : '') + '</div>' +
        '<button class="round-btn" data-action="remove-draft-friend" data-index="' + i + '" aria-label="Remove ' + esc(name) + '">' + icon('close', 18) + '</button>' +
      '</li>';
    }).join('') + '</ul>';
  }

  function addDraftFriend() {
    var input = document.getElementById('friend-name');
    var name = cleanName(input.value);
    draft.error = '';
    if (!name) {
      draft.error = 'Type a name first.';
    } else if (draft.friends.some(function (f) { return sameName(f, name); })) {
      draft.error = name + ' is already on the list.';
    } else {
      draft.friends.push(name);
      input.value = '';
    }
    renderDraftFriends();
    input.focus();
  }

  function createTrip() {
    // A name typed but not yet added counts too.
    var pending = cleanName(document.getElementById('friend-name').value);
    if (pending && !draft.friends.some(function (f) { return sameName(f, pending); })) {
      draft.friends.push(pending);
      document.getElementById('friend-name').value = '';
    }
    var name = cleanName(draft.name);
    draft.error = '';
    if (!name) draft.error = 'Give your trip a name.';
    else if (draft.friends.length < 2) draft.error = 'Add at least 2 friends to split with.';
    if (draft.error) {
      renderDraftFriends();
      if (!name) document.getElementById('trip-name').focus();
      return;
    }
    if (busy) return;
    save(Store.createTrip(name, draft.friends), function (message) {
      draft.error = message;
      renderDraftFriends();
    }).then(function (trip) {
      if (!trip) return;
      Store.setMe(trip.id, trip.friends[0].id); // the creator's own name comes first
      draft = { name: '', friends: [], error: '' };
      go('#/t/' + trip.id);
    });
  }

  // =========================================================
  // Screen 2: Trip home
  // =========================================================

  var homeError = '';

  // =========================================================
  // "Who are you?" — asked once per trip on each device
  // =========================================================

  // The friend id this device belongs to on this trip, or null.
  function meOf(trip) {
    var id = Store.getMe(trip.id);
    return trip.friends.some(function (f) { return f.id === id; }) ? id : null;
  }

  function nameWithYou(trip, friend) {
    return esc(friend.name) + (friend.id === meOf(trip) ? ' (You)' : '');
  }

  var whoError = '';

  function renderWho(trip) {
    var current = meOf(trip);
    app.innerHTML =
      topBar({ back: current ? '#/t/' + trip.id : '', label: 'Split with friends' }) +
      '<section class="page">' +
        '<h1 class="display">Who are you?</h1>' +
        '<p class="lede">Pick your name on <strong>' + esc(trip.name) + '</strong>. This phone will remember it, so we can show what you owe.</p>' +
        '<ul class="list who-list">' + trip.friends.map(function (f) {
          var on = f.id === current;
          return '<li><button class="row row-button' + (on ? ' is-me' : '') + '" data-action="pick-me" data-id="' + f.id + '">' +
            avatar(f.name) + '<span class="row-main"><span class="row-title">' + esc(f.name) + '</span>' +
            (on ? '<span class="row-sub">You, on this phone</span>' : '') + '</span>' +
            '<span class="tick">' + (on ? icon('check', 16) : '') + '</span></button></li>';
        }).join('') + '</ul>' +
        '<div class="field-label">Not on the list?</div>' +
        '<form class="add-row" data-form="add-me">' +
          '<input id="my-name" class="input" type="text" maxlength="' + MAX_NAME + '" placeholder="Your name" autocomplete="off" enterkeyhint="done" aria-label="Your name">' +
          '<button class="square-btn" type="submit" aria-label="Add me">' + icon('userPlus') + '</button>' +
        '</form>' +
        '<p class="error-text" role="alert">' + esc(whoError) + '</p>' +
      '</section>';
    whoError = '';
  }

  function pickMe(trip, id) {
    Store.setMe(trip.id, id);
    var f = trip.friends.filter(function (x) { return x.id === id; })[0];
    toast('Hi ' + f.name + '!');
    go('#/t/' + trip.id);
  }

  function addMe(trip) {
    var name = cleanName(document.getElementById('my-name').value);
    if (!name) { whoError = 'Type your name first.'; return render(); }
    var existing = trip.friends.filter(function (f) { return sameName(f.name, name); })[0];
    if (existing) return pickMe(trip, existing.id);
    if (busy) return;
    save(Store.addFriend(trip.id, name), function (message) {
      whoError = message;
      render();
    }).then(function (fresh) {
      if (!fresh) return;
      var me = fresh.friends.filter(function (f) { return sameName(f.name, name); })[0];
      if (me) pickMe(fresh, me.id);
    });
  }

  function myBalanceText(balances, meId) {
    var mine = balances.filter(function (b) { return b.id === meId; })[0];
    if (!mine || mine.balance === 0) return 'You\'re all square';
    return mine.balance > 0 ? 'You are owed ' + fmt(mine.balance) : 'You owe ' + fmt(-mine.balance);
  }

  function renderHome(trip) {
    var meId = meOf(trip);
    var balances = Money.computeBalances(trip);
    var payments = Money.settleUp(balances);
    var total = trip.expenses.reduce(function (sum, e) { return sum + e.amount; }, 0);
    var perPerson = trip.friends.length ? Math.round(total / trip.friends.length) : 0;
    var owing = balances.filter(function (b) { return b.balance < 0; }).length;
    var getting = balances.filter(function (b) { return b.balance > 0; }).length;
    var hasExpenses = trip.expenses.length > 0;

    var stack = '<div class="avatar-stack">' + trip.friends.slice(0, 4).map(function (f) {
      return avatar(f.name, 'avatar-sm');
    }).join('') + (trip.friends.length > 4 ? '<span class="avatar avatar-sm tone-more">+' + (trip.friends.length - 4) + '</span>' : '') + '</div>';

    var hero =
      '<div class="hero">' +
        '<div class="hero-top"><div>' +
          '<div class="eyebrow eyebrow-dark">Total trip spend</div>' +
          '<div class="hero-amount">' + fmt(total) + '</div>' +
          '<div class="hero-sub">' + (hasExpenses
            ? fmt(perPerson) + ' per person · ' + plural(trip.friends.length, 'friend', 'friends')
            : plural(trip.friends.length, 'friend', 'friends') + ' ready to split') + '</div>' +
        '</div>' + stack + '</div>' +
        (hasExpenses
          ? '<div class="hero-inner"><div><div class="hero-inner-label">Your net balance</div><div class="hero-inner-value">' +
              myBalanceText(balances, meId) + '</div></div>' +
              '<button class="btn-pill" data-action="nav" data-to="#/t/' + trip.id + '/settle">Settle up</button></div>'
          : '') +
      '</div>';

    // Your own row first, then everyone else in the order they were added.
    var ordered = balances.filter(function (b) { return b.id === meId; })
      .concat(balances.filter(function (b) { return b.id !== meId; }));

    var balanceRows = ordered.map(function (b) {
      var chip = b.balance > 0 ? '<span class="chip chip-success">Gets +' + fmt(b.balance) + '</span>'
        : b.balance < 0 ? '<span class="chip chip-error">Owes ' + fmt(b.balance) + '</span>'
        : '<span class="chip chip-muted">Settled</span>';
      var used = trip.expenses.some(function (e) { return e.paidBy === b.id || e.splitBetween.indexOf(b.id) !== -1; });
      return '<li class="card-row">' + avatar(b.name) +
        '<div class="row-main"><div class="row-title">' + nameWithYou(trip, b) + '</div><div class="row-sub">Paid ' + fmt(b.paid) + '</div></div>' +
        (used || trip.friends.length <= 2 || b.id === meId ? chip
          : '<button class="round-btn" data-action="remove-friend" data-id="' + b.id + '" aria-label="Remove ' + esc(b.name) + '">' + icon('close', 18) + '</button>') +
      '</li>';
    }).join('');

    var expenseRows = trip.expenses.slice().sort(function (a, b) { return b.createdAt - a.createdAt; }).map(function (e) {
      var payer = trip.friends.filter(function (f) { return f.id === e.paidBy; })[0];
      var shares = Money.splitEqually(e.amount, e.splitBetween);
      var values = Object.keys(shares).map(function (k) { return shares[k]; });
      var lo = Math.min.apply(null, values), hi = Math.max.apply(null, values);
      var each = lo === hi ? fmt(lo) + ' each' : fmt(lo) + '–' + fmt(hi).slice(1) + ' each';
      var kind = expenseIcon(e.description);
      return '<li><button class="row row-button" data-action="nav" data-to="#/t/' + trip.id + '/e/' + e.id + '">' +
        '<span class="tile ' + (kind === 'stay' ? 'tile-violet' : '') + '">' + icon(kind, 22) + '</span>' +
        '<span class="row-main"><span class="row-title">' + esc(e.description) + '</span>' +
        '<span class="row-sub">Paid by ' + (e.paidBy === meId ? 'you' : esc(payer ? payer.name : 'someone')) + ' · ' + shortDate(e.createdAt) + '</span></span>' +
        '<span class="row-end"><span class="amount">' + fmt(e.amount) + '</span><span class="row-sub">' + each + '</span></span>' +
      '</button></li>';
    }).join('');

    app.innerHTML =
      '<header class="home-head"><div><div class="eyebrow">Split with friends</div>' +
        '<h1 class="headline">' + esc(trip.name) + '</h1></div>' +
        '<button class="icon-btn" data-action="share" aria-label="Share trip link">' + icon('share') + '</button></header>' +
      '<section class="page">' + hero +

        '<div class="section-head"><h2 class="title">Balances</h2>' +
          (hasExpenses ? '<span class="meta">' + owing + ' owe · ' + getting + ' get back</span>' : '<span class="meta">' + plural(trip.friends.length, 'friend', 'friends') + '</span>') + '</div>' +
        '<ul class="stack">' + balanceRows + '</ul>' +
        '<form class="add-row add-row-tight" data-form="trip-friend">' +
          '<input id="new-friend" class="input" type="text" maxlength="' + MAX_NAME + '" placeholder="Add another friend" autocomplete="off" enterkeyhint="done" aria-label="Friend\'s name">' +
          '<button class="square-btn" type="submit" aria-label="Add friend">' + icon('userPlus') + '</button>' +
        '</form>' +
        '<p class="error-text" role="alert">' + esc(homeError) + '</p>' +

        (hasExpenses
          ? '<div class="section-head"><h2 class="title">Expenses</h2><span class="meta">' + plural(trip.expenses.length, 'expense', 'expenses') + '</span></div>' +
            '<ul class="list">' + expenseRows + '</ul>'
          : '<div class="empty-card"><span class="empty-icon">' + icon('receipt', 28) + '</span>' +
            '<h2 class="title">No expenses yet</h2>' +
            '<p class="muted">Log your first cab, hotel, or chai bill in rupees and everyone\'s balance updates automatically.</p></div>') +

        '<p class="foot-note">You\'re ' + esc(trip.friends.filter(function (f) { return f.id === meId; })[0].name) + ' on this phone. ' +
          '<button class="link-btn" data-action="nav" data-to="#/t/' + trip.id + '/who">Not you?</button></p>' +
        '<p class="foot-note foot-note-tight">Saved online: anyone with the link can see and edit this trip. <button class="link-btn" data-action="nav" data-to="#/new">Start another trip</button></p>' +
      '</section>' +
      stickyButton('<span class="plus-badge">' + icon('plus', 18) + '</span>' + (hasExpenses ? 'Add expense' : 'Add first expense'),
        'nav', '#/t/' + trip.id + '/add');
    homeError = '';
  }

  function addTripFriend(trip) {
    var input = document.getElementById('new-friend');
    var name = cleanName(input.value);
    if (!name) homeError = 'Type a name first.';
    else if (trip.friends.some(function (f) { return sameName(f.name, name); })) homeError = name + ' is already on this trip.';
    if (homeError || busy) return render();
    save(Store.addFriend(trip.id, name), function (message) {
      homeError = message;
      render();
    }).then(function (fresh) {
      if (!fresh) return;
      toast(name + ' added');
      render();
      var again = document.getElementById('new-friend');
      if (again) again.focus();
    });
  }

  function removeTripFriend(trip, id) {
    var used = trip.expenses.some(function (e) { return e.paidBy === id || e.splitBetween.indexOf(id) !== -1; });
    if (used || trip.friends.length <= 2 || busy) return;
    save(Store.removeFriend(trip.id, id)).then(function (fresh) {
      if (fresh) render();
    });
  }

  function shareTrip(trip) {
    var url = location.href;
    if (navigator.share) {
      navigator.share({ title: trip.name, text: 'Split expenses for ' + trip.name, url: url })
        .catch(function () { /* user closed the share sheet */ });
      return;
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(function () { toast('Link copied. Send it to your friends.'); },
        function () { toast(url); });
    } else {
      toast(url);
    }
  }

  // =========================================================
  // Screen 3: Add or edit an expense
  // =========================================================

  var form = null; // { tripId, expenseId, description, amount, paidBy, split: [], error, confirmDelete }

  function startForm(trip, expense) {
    form = {
      tripId: trip.id,
      expenseId: expense ? expense.id : null,
      description: expense ? expense.description : '',
      amount: expense ? String(expense.amount) : '',
      paidBy: expense ? expense.paidBy : meOf(trip), // new expenses start as "you paid"
      split: expense ? expense.splitBetween.slice() : trip.friends.map(function (f) { return f.id; }),
      error: '',
      confirmDelete: false
    };
  }

  function renderExpenseForm(trip, expenseId) {
    var expense = null;
    if (expenseId) {
      expense = trip.expenses.filter(function (e) { return e.id === expenseId; })[0];
      if (!expense) return go('#/t/' + trip.id);
    }
    if (!form || form.tripId !== trip.id || form.expenseId !== (expense ? expense.id : null)) startForm(trip, expense);

    app.innerHTML =
      topBar({ back: '#/t/' + trip.id, title: expense ? 'Edit expense' : 'Add expense', subtitle: trip.name }) +
      '<form class="page" data-form="expense" novalidate>' +
        '<label class="field-label" for="exp-desc">What for</label>' +
        '<input id="exp-desc" class="input" type="text" maxlength="60" placeholder="e.g. Sunset dinner" autocomplete="off" value="' + esc(form.description) + '">' +

        '<label class="field-label" for="exp-amount">Amount in rupees</label>' +
        '<div class="amount-field"><span class="amount-prefix">₹</span>' +
          '<input id="exp-amount" class="input input-amount" type="text" inputmode="numeric" pattern="[0-9]*" placeholder="0" autocomplete="off" value="' + esc(form.amount) + '"></div>' +
        '<p id="per-person" class="hint"></p>' +

        '<div class="field-label">Who paid</div>' +
        '<div class="payer-grid" role="radiogroup" aria-label="Who paid">' + trip.friends.map(function (f) {
          var on = form.paidBy === f.id;
          return '<button type="button" class="payer' + (on ? ' is-on' : '') + '" role="radio" aria-checked="' + on + '" data-action="pick-payer" data-id="' + f.id + '">' +
            avatar(f.name, 'avatar-xs') + '<span>' + esc(f.name) + '</span></button>';
        }).join('') + '</div>' +

        '<div class="section-head section-head-tight"><div class="field-label no-margin">Split between</div>' +
          '<button type="button" id="split-all" class="chip chip-button" data-action="split-all"></button></div>' +
        '<ul id="split-list" class="list"></ul>' +

        '<p id="form-error" class="error-text" role="alert"></p>' +
        (expense ? '<button type="button" class="btn-danger" data-action="delete-expense">' + icon('trash', 18) +
          '<span>' + (form.confirmDelete ? 'Tap again to delete' : 'Delete expense') + '</span></button>' : '') +
      '</form>' +
      stickyButton('<span id="save-label"></span>', 'save-expense');

    var desc = document.getElementById('exp-desc');
    var amount = document.getElementById('exp-amount');
    desc.addEventListener('input', function () { form.description = desc.value; });
    // Whole rupees only. Once a "." or "," is typed, digits after it (paise) are ignored
    // until something is deleted, so "12.50" stays ₹12 instead of becoming ₹1,250.
    amount.addEventListener('input', function () {
      var raw = amount.value;
      var digits;
      if (/[.,]/.test(raw)) {
        form.afterDot = true;
        digits = raw.split(/[.,]/)[0];
      } else if (form.afterDot && raw.length > form.amount.length) {
        digits = form.amount;
      } else {
        form.afterDot = false;
        digits = raw;
      }
      digits = digits.replace(/[^0-9]/g, '').replace(/^0+/, '').slice(0, 7);
      if (amount.value !== digits) amount.value = digits;
      form.amount = digits;
      updateSplit(trip);
    });
    amount.addEventListener('blur', function () { form.afterDot = false; });
    updateSplit(trip);
    if (!expense && !form.description) desc.focus();
  }

  // Refresh the parts of the form that depend on amount and who is splitting.
  function updateSplit(trip) {
    var amount = parseInt(form.amount, 10) || 0;
    var ordered = trip.friends.map(function (f) { return f.id; })
      .filter(function (id) { return form.split.indexOf(id) !== -1; });
    var shares = Money.splitEqually(amount, ordered);
    var n = ordered.length;

    document.getElementById('split-list').innerHTML = trip.friends.map(function (f) {
      var on = form.split.indexOf(f.id) !== -1;
      return '<li><button type="button" class="row row-button split-row' + (on ? ' is-on' : '') + '" role="checkbox" aria-checked="' + on + '" data-action="toggle-split" data-id="' + f.id + '">' +
        avatar(f.name) + '<span class="row-main"><span class="row-title">' + nameWithYou(trip, f) + '</span></span>' +
        '<span class="amount">' + (on && amount ? fmt(shares[f.id] || 0) : '') + '</span>' +
        '<span class="tick">' + (on ? icon('check', 16) : '') + '</span></button></li>';
    }).join('');

    var all = n === trip.friends.length;
    var allBtn = document.getElementById('split-all');
    allBtn.textContent = all ? 'All ' + n : 'Select all';
    allBtn.className = 'chip chip-button ' + (all ? 'chip-lime' : 'chip-muted');

    var hint = '';
    if (form.afterDot) {
      hint = 'Amounts are in whole rupees, so paise can\'t be added.';
    } else if (amount && n) {
      var values = ordered.map(function (id) { return shares[id]; });
      var lo = Math.min.apply(null, values), hi = Math.max.apply(null, values);
      hint = (lo === hi ? fmt(lo) : fmt(lo) + '–' + fmt(hi).slice(1)) + ' per person across ' + plural(n, 'friend', 'friends');
    } else if (!n) {
      hint = 'Pick at least one person to split with.';
    }
    document.getElementById('per-person').textContent = hint;
    document.getElementById('save-label').textContent = amount ? 'Save ' + fmt(amount) + ' expense' : 'Save expense';
    document.getElementById('form-error').textContent = form.error;
  }

  function saveExpense(trip) {
    var description = cleanName(form.description, 60);
    var amount = parseInt(form.amount, 10) || 0;
    var split = trip.friends.map(function (f) { return f.id; })
      .filter(function (id) { return form.split.indexOf(id) !== -1; });

    form.error = '';
    if (!description) form.error = 'Say what the expense was for.';
    else if (amount < 1) form.error = 'Enter an amount in whole rupees.';
    else if (amount > MAX_AMOUNT) form.error = 'That amount is too large.';
    else if (!form.paidBy) form.error = 'Choose who paid.';
    else if (!split.length) form.error = 'Pick at least one person to split with.';
    if (form.error) return updateSplit(trip);

    if (busy) return;
    var details = { description: description, amount: amount, paidBy: form.paidBy, splitBetween: split };
    var editing = !!form.expenseId;
    var request = editing ? Store.updateExpense(trip.id, form.expenseId, details) : Store.addExpense(trip.id, details);
    save(request, function (message) {
      form.error = message;
      updateSplit(trip);
    }).then(function (fresh) {
      if (!fresh) return;
      toast(editing ? 'Expense updated' : fmt(amount) + ' added');
      form = null;
      go('#/t/' + trip.id);
    });
  }

  function deleteExpense(trip) {
    if (!form.confirmDelete) {
      form.confirmDelete = true;
      render();
      return;
    }
    if (busy) return;
    save(Store.deleteExpense(trip.id, form.expenseId)).then(function (fresh) {
      if (!fresh) return;
      form = null;
      toast('Expense deleted');
      go('#/t/' + trip.id);
    });
  }

  // =========================================================
  // Screen 4: Settle up
  // =========================================================

  // Payments that involve you come first.
  function mineFirst(payments, meId) {
    var isMine = function (p) { return p.fromId === meId || p.toId === meId; };
    return payments.filter(isMine).concat(payments.filter(function (p) { return !isMine(p); }));
  }

  function renderSettle(trip) {
    var meId = meOf(trip);
    var payments = Money.settleUp(Money.computeBalances(trip));
    var total = payments.reduce(function (sum, p) { return sum + p.amount; }, 0);

    app.innerHTML =
      topBar({ back: '#/t/' + trip.id, title: 'Settle up', subtitle: trip.name }) +
      '<section class="page">' +
        '<div class="hero">' +
          '<div class="eyebrow eyebrow-dark">' + (payments.length
            ? plural(payments.length, 'transfer settles', 'transfers settle') + ' the trip'
            : 'All square') + '</div>' +
          '<div class="hero-amount">' + fmt(total) + '</div>' +
          '<div class="hero-sub">' + (payments.length
            ? 'Total amount left to square up across ' + plural(trip.friends.length, 'friend', 'friends')
            : 'Nobody owes anything right now.') + '</div>' +
        '</div>' +

        (payments.length
          ? '<div class="section-head"><h2 class="title">Who pays whom</h2><span class="meta">Fewest payments</span></div>' +
            '<ul class="stack">' + mineFirst(payments, meId).map(function (p) {
              var sub = p.fromId === meId ? 'You pay ' + esc(p.to)
                : p.toId === meId ? 'Pays you'
                : esc(p.from) + ' pays ' + esc(p.to);
              var mine = p.fromId === meId || p.toId === meId;
              return '<li class="card-row' + (mine ? ' is-mine' : '') + '">' +
                '<span class="pair">' + avatar(p.from) + avatar(p.to) + '</span>' +
                '<div class="row-main"><div class="row-title">' + (p.fromId === meId ? 'You' : esc(p.from)) + ' → ' + (p.toId === meId ? 'You' : esc(p.to)) + '</div>' +
                '<div class="row-sub">' + sub + '</div></div>' +
                '<span class="amount amount-lg">' + fmt(p.amount) + '</span>' +
              '</li>';
            }).join('') + '</ul>' +
            '<p class="foot-note">Pay each other by UPI or cash. Once these payments are made, everyone is even.</p>'
          : '<div class="empty-card"><span class="empty-icon empty-icon-green">' + icon('check', 28) + '</span>' +
            '<h2 class="title">Nothing to settle</h2>' +
            '<p class="muted">Add expenses and this list will show the simplest way to pay each other back.</p></div>') +
      '</section>';
  }

  // =========================================================
  // Trip not found
  // =========================================================

  function renderNotFound() {
    app.innerHTML =
      topBar({ back: '#/new', label: 'Split with friends' }) +
      '<section class="page">' +
        '<div class="empty-card">' +
          '<span class="empty-icon empty-icon-red">' + icon('notFound', 28) + '</span>' +
          '<h2 class="headline">Trip not found</h2>' +
          '<p class="muted">This trip link may be wrong, or the trip was made in the old version that saved trips on one phone only. Check the link with the person who shared it.</p>' +
          '<button class="btn-primary btn-block" data-action="nav" data-to="#/new">Create a new trip</button>' +
        '</div>' +
      '</section>';
  }

  function renderOffline(message) {
    app.innerHTML =
      topBar({ back: '', label: 'Split with friends' }) +
      '<section class="page">' +
        '<div class="empty-card">' +
          '<span class="empty-icon empty-icon-muted">' + icon('offline', 28) + '</span>' +
          '<h2 class="headline">No internet, try again</h2>' +
          '<p class="muted">' + esc(message || 'Check your mobile data or Wi-Fi connection to see the latest expenses.') + '</p>' +
          '<button class="btn-lime btn-block" data-action="retry">Try again</button>' +
        '</div>' +
      '</section>';
  }

  function renderLoading() {
    app.innerHTML =
      '<section class="page loading" aria-busy="true">' +
        '<div class="skeleton skeleton-title"></div>' +
        '<div class="skeleton skeleton-hero"></div>' +
        '<div class="skeleton skeleton-row"></div><div class="skeleton skeleton-row"></div><div class="skeleton skeleton-row"></div>' +
        '<span class="visually-hidden">Loading trip…</span>' +
      '</section>';
  }

  // ---------- Router ----------

  function currentRoute() {
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    return parts;
  }

  // Draw the screen for the current link. Trip screens use the trip in memory;
  // fetch it from the server first if we don't have it (or it's a different trip).
  function render() {
    var parts = currentRoute();

    if (parts[0] === 'new') return renderCreate();
    if (parts[0] !== 't' || !parts[1]) {
      var last = Store.lastTripId();
      return go(last ? '#/t/' + last : '#/new');
    }

    var code = parts[1].toLowerCase();
    if (!current || current.id !== code) return fetchTrip(code, true);
    drawTrip(parts, current);
  }

  var loadingCode = null;
  function fetchTrip(code, showLoading) {
    if (loadingCode === code) return;
    loadingCode = code;
    if (showLoading) renderLoading();
    Store.loadTrip(code).then(function (trip) {
      loadingCode = null;
      var parts = currentRoute();
      if (parts[1] && parts[1].toLowerCase() !== code) return; // the user moved on
      if (!trip) {
        current = null;
        Store.forgetTrip(code);
        return renderNotFound();
      }
      var changed = !current || JSON.stringify(current) !== JSON.stringify(trip);
      current = trip;
      // Don't redraw under someone who is typing in a form.
      if (showLoading || (changed && parts[2] !== 'add' && parts[2] !== 'e' && !document.activeElement.matches('input'))) {
        drawTrip(parts, trip);
      }
    }, function (err) {
      loadingCode = null;
      if (showLoading) renderOffline(err.message);
    });
  }

  // Get the latest from the server, e.g. when you come back to the app.
  function refresh() {
    var parts = currentRoute();
    if (parts[0] === 't' && parts[1] && current && !busy) fetchTrip(parts[1].toLowerCase(), false);
  }

  function drawTrip(parts, trip) {
    window.scrollTo(0, 0);
    document.title = trip.name + ' · Split with friends';

    // Ask "Who are you?" once per trip on this device, before anything else.
    if (parts[2] === 'who' || !meOf(trip)) return renderWho(trip);

    if (parts[2] === 'add') return renderExpenseForm(trip, null);
    if (parts[2] === 'e' && parts[3]) return renderExpenseForm(trip, parts[3]);
    if (parts[2] === 'settle') return renderSettle(trip);
    form = null;
    return renderHome(trip);
  }

  function currentTrip() {
    var parts = currentRoute();
    return parts[0] === 't' && current && parts[1] && current.id === parts[1].toLowerCase() ? current : null;
  }

  // ---------- Taps and form submits ----------

  app.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var action = el.getAttribute('data-action');
    var trip = currentTrip();

    switch (action) {
      case 'nav': return go(el.getAttribute('data-to'));
      case 'back': return go(el.getAttribute('data-to') || '#/');
      case 'retry': current = null; return render();
      case 'remove-draft-friend':
        draft.friends.splice(Number(el.getAttribute('data-index')), 1);
        draft.error = '';
        return renderDraftFriends();
      case 'create-trip': return createTrip();
      case 'share': return trip && shareTrip(trip);
      case 'remove-friend': return trip && removeTripFriend(trip, el.getAttribute('data-id'));
      case 'pick-me': return trip && pickMe(trip, el.getAttribute('data-id'));
      case 'pick-payer':
        form.paidBy = el.getAttribute('data-id');
        form.error = '';
        document.querySelectorAll('.payer').forEach(function (b) {
          var on = b === el;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-checked', String(on));
        });
        return updateSplit(trip);
      case 'toggle-split':
        var id = el.getAttribute('data-id');
        var at = form.split.indexOf(id);
        if (at === -1) form.split.push(id); else form.split.splice(at, 1);
        form.error = '';
        return updateSplit(trip);
      case 'split-all':
        form.split = form.split.length === trip.friends.length ? [] : trip.friends.map(function (f) { return f.id; });
        return updateSplit(trip);
      case 'save-expense': return trip && saveExpense(trip);
      case 'delete-expense': return trip && deleteExpense(trip);
    }
  });

  app.addEventListener('submit', function (e) {
    e.preventDefault();
    var which = e.target.getAttribute('data-form');
    if (which === 'draft-friend') return addDraftFriend();
    if (which === 'trip-friend') return addTripFriend(currentTrip());
    if (which === 'add-me') return addMe(currentTrip());
    if (which === 'expense') return saveExpense(currentTrip());
  });

  window.addEventListener('hashchange', function () {
    render();
    // Coming back to the trip page or Settle up: check for friends' new expenses.
    var parts = currentRoute();
    if (parts[0] === 't' && (!parts[2] || parts[2] === 'settle')) refresh();
  });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') refresh();
  });
  render();
})();
