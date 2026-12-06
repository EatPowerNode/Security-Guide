/* Password generator for the signing-in chapter.
   Runs in the browser. It does not read or send the password. */
(function () {
  "use strict";

  var SETS = {
    lower: "abcdefghijklmnopqrstuvwxyz",
    upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    digits: "0123456789",
    symbols: "!@#$%^&*-_=+?"
  };
  var AMBIGUOUS = "0Ool1I";

  function byId(id) {
    return document.getElementById(id);
  }

  function checked(id) {
    var el = byId(id);
    return !!(el && el.checked);
  }

  function alphabet() {
    var raw = "";
    if (checked("pw-lower")) raw += SETS.lower;
    if (checked("pw-upper")) raw += SETS.upper;
    if (checked("pw-digits")) raw += SETS.digits;
    if (checked("pw-symbols")) raw += SETS.symbols;
    if (!checked("pw-skip")) return raw;
    return raw.split("").filter(function (ch) {
      return AMBIGUOUS.indexOf(ch) === -1;
    }).join("");
  }

  function lengthValue() {
    var el = byId("pw-length");
    var n = el ? Number(el.value) : 20;
    if (!isFinite(n)) return 20;
    return Math.max(12, Math.min(40, Math.round(n)));
  }

  /* Discard bytes past the last complete alphabet so every
     character has the same chance. A plain remainder would
     favor the characters at the front when 256 is not a
     multiple of the alphabet size. */
  function randomIndex(limit) {
    if (limit < 2 || limit > 256) {
      throw new Error("alphabet size out of range");
    }
    var span = Math.floor(256 / limit) * limit;
    var buf = new Uint8Array(32);
    while (true) {
      crypto.getRandomValues(buf);
      for (var i = 0; i < buf.length; i++) {
        if (buf[i] < span) return buf[i] % limit;
      }
    }
  }

  function generate(chars, length) {
    var out = "";
    for (var i = 0; i < length; i++) {
      out += chars.charAt(randomIndex(chars.length));
    }
    return out;
  }

  function bits(length, size) {
    if (size < 2) return 0;
    return length * Math.log2(size);
  }

  function formatBits(length, size) {
    if (size < 2) {
      return "Turn on enough character sets to give the generator two or more symbols.";
    }
    var n = bits(length, size);
    var shown = (Math.round(n * 10) / 10).toFixed(1);
    return length + " characters from an alphabet of " + size + ". About " + shown + " bits if every character is equally likely. Bits are the length times the base-2 logarithm of the alphabet size.";
  }

  function updateBits(clearPassword) {
    var lengthLabel = byId("pw-length-value");
    var length = lengthValue();
    if (lengthLabel) lengthLabel.textContent = String(length);
    var bitsLine = byId("pw-bits");
    if (bitsLine) bitsLine.textContent = formatBits(length, alphabet().length);
    if (!clearPassword) return;
    var out = byId("pw-output");
    var copy = byId("pw-copy");
    if (out) {
      out.textContent = "";
      out.setAttribute("data-ready", "no");
    }
    if (copy) copy.disabled = true;
  }

  function generatedPassword() {
    var out = byId("pw-output");
    if (!out || out.getAttribute("data-ready") !== "yes") return "";
    return out.textContent || "";
  }

  function onGenerate() {
    var out = byId("pw-output");
    var copy = byId("pw-copy");
    if (!out) return;
    var chars = alphabet();
    updateBits();
    if (chars.length < 2) {
      out.textContent = "";
      out.setAttribute("data-ready", "no");
      if (copy) copy.disabled = true;
      return;
    }
    if (!window.crypto || !crypto.getRandomValues) {
      out.textContent = "This browser has no crypto.getRandomValues, so this page will not invent a password.";
      out.setAttribute("data-ready", "no");
      if (copy) copy.disabled = true;
      return;
    }
    out.textContent = generate(chars, lengthValue());
    out.setAttribute("data-ready", "yes");
    if (copy) copy.disabled = false;
  }

  function selectOutput(node) {
    var range = document.createRange();
    range.selectNodeContents(node);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }

  function flash(copy, label) {
    var original = copy.getAttribute("data-label") || "Copy";
    copy.textContent = label;
    window.setTimeout(function () {
      copy.textContent = original;
    }, 1600);
  }

  function onCopy() {
    var out = byId("pw-output");
    var copy = byId("pw-copy");
    var text = generatedPassword();
    if (!out || !copy || !text) return;
    function fallback() {
      selectOutput(out);
      flash(copy, "Selected");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        flash(copy, "Copied");
      }, fallback);
      return;
    }
    fallback();
  }

  document.addEventListener("DOMContentLoaded", function () {
    var form = byId("password-generator");
    if (!form) return;
    ["pw-length", "pw-lower", "pw-upper", "pw-digits", "pw-symbols", "pw-skip"].forEach(function (id) {
      var el = byId(id);
      if (!el) return;
      el.addEventListener("input", function () { updateBits(true); });
      el.addEventListener("change", function () { updateBits(true); });
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      onGenerate();
    });
    var generate = byId("pw-generate");
    var copy = byId("pw-copy");
    if (generate) generate.addEventListener("click", onGenerate);
    if (copy) {
      copy.setAttribute("data-label", copy.textContent);
      copy.addEventListener("click", onCopy);
    }
    updateBits();
  });
})();
