/* AFJ: Write to your MP about Bahrain.
   Finds the supporter's MP from their postcode (UK Parliament Members API),
   fills in the letter and sends it through AFJ's mailer, or opens their own email. */
(function () {
  "use strict";
  var form = document.getElementById("bh-form");
  if (!form) return;
  var CAMPAIGN = "bahrain-mp";
  var SUBJECT = "Urgent concerns about the UK's relationship with Bahrain";
  var API = "https://members-api.parliament.uk/api";
  var $ = function (id) { return document.getElementById(id); };
  var pcEl = $("b-postcode"), nameEl = $("b-name"), emailEl = $("b-email"), bodyEl = $("b-body"), subjEl = $("b-subject");
  var mpBox = $("b-mp"), toEl = $("b-to"), err = $("b-error"), gmail = $("b-gmail"), sendBtn = form.querySelector(".af-send");
  var AUTO = window.AFJ_SEND && AFJ_SEND.enabled();
  var mp = null, edited = false, lookupFor = "", timer = null;

  function normPC(v) {
    var s = String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    return s.length > 3 ? s.slice(0, -3) + " " + s.slice(-3) : s;
  }
  function validPC(v) { return /^[A-Z]{1,2}[0-9][A-Z0-9]? ?[0-9][A-Z]{2}$/.test(normPC(v)); }

  function letter() {
    var mpName = mp && mp.name ? mp.name : "[MP's name]";
    var pc = validPC(pcEl.value) ? normPC(pcEl.value) : "[postcode]";
    var area = mp && mp.constituency ? mp.constituency + ", " + pc : "[your town/area], " + pc;
    var name = nameEl.value.trim() || "[Your name]";
    return "Dear " + mpName + ",\n\n" +
      "I am writing to you as your constituent in " + area + " to ask you to raise urgent concerns about the UK's relationship with Bahrain.\n\n" +
      "On 16 November 2026, Bahrain's High Criminal Court convicted 69 people, 60 of them Shia religious scholars, in a single mass trial. 64 were sentenced to life in prison and none were acquitted. 13 were tried in absentia, including Ayatollah Sheikh Isa Qassim, Bahrain's most senior Shia scholar. The charges relate largely to religious activity: teaching, paying charitable alms, and contact with scholars abroad. This adds to the regime's long list of human rights abuses, which have already cost many lives.\n\n" +
      "The Bahrain Institute for Rights and Democracy (BIRD) reports that defendants were held in secret, blindfolded, deprived of sleep, threatened with sexual violence and made to sign statements they could not read. Eight UN experts have raised the alarm about this trial.\n\n" +
      "Given the UK's close and historic relationship with the Bahraini regime, this is not a distant issue. British public money supports the very institutions accused of these abuses. Through the Gulf Strategy Fund, the UK has funded Bahrain's Ministry of Interior, its Ombudsman and its Special Investigation Unit, bodies that are meant to investigate torture but have been implicated in covering it up. The UK also maintains a permanent naval base in Bahrain and in 2025 signed a new defence agreement and a £2 billion investment partnership with its government.\n\n" +
      "I believe the British public deserve to know the extent of their government's complicity in this repression. Members of the community have protested outside the Bahraini Embassy in London to raise awareness, yet so far the government has said only that it is \"aware of concerns\". That is not good enough.\n\n" +
      "I would be grateful if you could:\n\n" +
      "1. Write to the Foreign Secretary asking the UK to publicly condemn this trial and call for the release of those convicted on the basis of their religious activity and Shia Muslim identity.\n" +
      "2. Ask the government to suspend Gulf Strategy Fund support to Bahrain's security bodies until there is an independent review of its human rights impact.\n" +
      "3. Press for Magnitsky-style sanctions against Bahraini officials responsible for torture.\n" +
      "4. Table or support a written parliamentary question on what assessment the government has made of torture allegations in this case.\n\n" +
      "I would appreciate a reply setting out what action you will take.\n\n" +
      "Kind regards,\n\n" + name + "\n" + pc;
  }

  function refresh(force) {
    if (!edited || force) { bodyEl.value = letter(); edited = false; }
    if (!subjEl.value) subjEl.value = SUBJECT;
    toEl.textContent = mp && mp.name ? mp.name + (mp.email ? " <" + mp.email + ">" : "") : "your MP (enter your postcode)";
    var to = mp && mp.email ? mp.email : "";
    gmail.href = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(to) + "&su=" + encodeURIComponent(subjEl.value) + "&body=" + encodeURIComponent(bodyEl.value);
  }

  function showMP(msg, ok) {
    mpBox.hidden = false; mpBox.innerHTML = msg; mpBox.classList.toggle("is-ok", !!ok);
  }

  function getJSON(url) {
    return fetch(url, { headers: { "Accept": "application/json" } }).then(function (r) { if (!r.ok) throw 0; return r.json(); });
  }
  // 1) AFJ's mailer (server-side lookup)  2) the Parliament API directly from the browser
  function lookupViaMailer(pc) {
    if (!AUTO || !AFJ_SEND.url) return Promise.reject();
    return getJSON(AFJ_SEND.url + "?action=mp&postcode=" + encodeURIComponent(pc)).then(function (j) {
      if (j && j.ok && j.name) return j; throw 0;
    });
  }
  function lookupDirect(pc) {
    return getJSON(API + "/Members/Search?Location=" + encodeURIComponent(pc) + "&House=1&IsCurrentMember=true&skip=0&take=1").then(function (j) {
      var v = j && j.items && j.items[0] && j.items[0].value;
      if (!v) throw "none";
      var m = { name: v.nameDisplayAs, constituency: v.latestHouseMembership && v.latestHouseMembership.membershipFrom, id: v.id };
      return getJSON(API + "/Members/" + v.id + "/Contact").then(function (c) {
        (c && c.value || []).some(function (x) { if (x.email && /@parliament\.uk$/i.test(x.email.trim())) { m.email = x.email.trim(); return true; } });
        return m;
      }, function () { return m; });
    });
  }
  function lookup() {
    var pc = normPC(pcEl.value);
    if (!validPC(pc) || pc === lookupFor) return;
    lookupFor = pc; mp = null;
    showMP("Finding your MP&hellip;");
    lookupViaMailer(pc).catch(function () { return lookupDirect(pc); }).then(function (m) {
      if (pc !== lookupFor) return;
      mp = m;
      showMP("Your MP is <strong>" + esc(m.name) + "</strong>" + (m.constituency ? ", MP for " + esc(m.constituency) : "") + ".", true);
      refresh();
    }, function (e) {
      if (pc !== lookupFor) return;
      showMP(e === "none"
        ? "We couldn&rsquo;t find an MP for that postcode. Please check it, or <a href=\"https://members.parliament.uk/members/commons\" target=\"_blank\" rel=\"noopener\">find your MP here</a>."
        : "We couldn&rsquo;t look up your MP just now. <a href=\"https://members.parliament.uk/members/commons\" target=\"_blank\" rel=\"noopener\">Find your MP here</a> and add their name and email to your letter.");
      refresh();
    });
  }
  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function fail(msg, el) { err.textContent = msg; err.hidden = false; if (el) el.focus(); return false; }
  function valid(needEmail) {
    if (!validPC(pcEl.value)) return fail("Please enter your full UK postcode so we can find your MP.", pcEl);
    if (!nameEl.value.trim()) return fail("Please add your name so the letter can be signed.", nameEl);
    if (needEmail && !AFJ_SEND.validEmail(emailEl.value.trim())) return fail("Please add your email address so your MP can reply to you.", emailEl);
    err.hidden = true; return true;
  }
  function openMail() {
    window.location.href = "mailto:" + (mp && mp.email ? mp.email : "") + "?subject=" + encodeURIComponent(subjEl.value) + "&body=" + encodeURIComponent(bodyEl.value);
  }
  function thanks(msg) {
    var t = $("b-thanks"); if (msg) $("b-thanks-msg").textContent = msg;
    t.hidden = false; t.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  pcEl.addEventListener("input", function () {
    clearTimeout(timer); timer = setTimeout(lookup, 450);
    if (edited) { bodyEl.value = bodyEl.value.replace(/\n[A-Z0-9 \[\]a-z]*$/, "\n" + (validPC(pcEl.value) ? normPC(pcEl.value) : "[postcode]")); }
    refresh();
  });
  pcEl.addEventListener("blur", function () { if (validPC(pcEl.value)) { pcEl.value = normPC(pcEl.value); lookup(); } });
  nameEl.addEventListener("input", function () {
    if (edited) {
      var i = bodyEl.value.lastIndexOf("Kind regards,");
      if (i > -1) bodyEl.value = bodyEl.value.slice(0, i) + "Kind regards,\n\n" + (nameEl.value.trim() || "[Your name]") + "\n" + (validPC(pcEl.value) ? normPC(pcEl.value) : "[postcode]");
    }
    refresh();
  });
  bodyEl.addEventListener("input", function () { edited = true; refresh(); });
  subjEl.addEventListener("input", function () { refresh(); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!AUTO) { if (!valid()) return; openMail(); setTimeout(thanks, 600); return; }
    if (!valid(true)) return;
    if (/\[MP's name\]|\[Your name\]|\[postcode\]/.test(bodyEl.value)) return fail("Please fill in the parts of the letter in [square brackets] first.");
    sendBtn.disabled = true; sendBtn.textContent = "Sending…";
    AFJ_SEND.send(CAMPAIGN, {
      name: nameEl.value.trim(), email: emailEl.value.trim(), postcode: normPC(pcEl.value), subject: subjEl.value, body: bodyEl.value,
      website: form.querySelector('[name="website"]').value
    }).then(function (res) {
      sendBtn.disabled = false; sendBtn.textContent = "Send my email";
      if (res.ok) {
        if (res.count) AFJ_SEND.show($("b-count"), res.count);
        thanks("Your letter has been sent to " + (res.mp || (mp && mp.name) || "your MP") + ". Thank you! Now multiply it: send this page to five friends.");
      } else if (res.error === "no-mp") {
        fail("We couldn\u2019t find an MP for that postcode. Please check it, or use \u201cSend with Gmail\u201d and add your MP\u2019s email.", pcEl);
      } else if (AFJ_SEND.MESSAGES[res.error]) {
        fail(AFJ_SEND.MESSAGES[res.error], res.error === "email" ? emailEl : null);
      } else {
        fail("We couldn\u2019t send it automatically just now, so your email app is opening with the letter ready \u2014 just tap send.");
        openMail(); setTimeout(thanks, 600);
      }
    });
  });
  if (AUTO) AFJ_SEND.count(CAMPAIGN, $("b-count"));
  gmail.addEventListener("click", function (e) { if (!valid()) { e.preventDefault(); return; } setTimeout(thanks, 600); });
  $("b-copy").addEventListener("click", function () {
    if (!valid()) return;
    var text = "To: " + (mp && mp.email ? mp.email : "[your MP's email]") + "\nSubject: " + subjEl.value + "\n\n" + bodyEl.value, btn = this;
    function done() { btn.textContent = "Copied!"; setTimeout(function () { btn.textContent = "Copy letter"; }, 2000); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { bodyEl.select(); });
    else { bodyEl.select(); try { document.execCommand("copy"); done(); } catch (x) {} }
  });
  $("b-share").addEventListener("click", function () {
    var d = { title: document.title, text: "Write to your MP about Bahrain's mass trial of Shia scholars.", url: location.href.split("#")[0] };
    if (navigator.share) navigator.share(d).catch(function () {});
    else if (navigator.clipboard) { navigator.clipboard.writeText(d.url); this.textContent = "Link copied!"; }
  });
  refresh(true);
})();
