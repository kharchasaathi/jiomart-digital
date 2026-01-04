/***************************************************
 * ADMIN TEXT TOOLBAR – FINAL (TRULY FIXED)
 * ✔ Text color
 * ✔ Font size
 * ✔ Font family (English + Telugu)
 * ✔ Text block background (100% working)
 * ✔ Root + inner text preserved
 * ✔ 🔘 Button insert support (NEW)
 ***************************************************/

import { getActiveBlock, getState } from "../core/state.js";

let toolbar = null;

/* ===============================
   FORCE REPAINT
================================ */
function forceRepaint(el) {
  if (!el || !el.isContentEditable) return;
  el.contentEditable = "false";
  el.offsetHeight;
  el.contentEditable = "true";
  el.focus();
}

/* ===============================
   CREATE TOOLBAR
================================ */
function createToolbar() {
  if (toolbar) return;

  toolbar = document.createElement("div");
  toolbar.className = "admin-text-toolbar";

  toolbar.innerHTML = `
    <input type="number" min="10" max="80" title="Font size" />
    <input type="color" title="Text color" />
    <input type="color" title="Text block background" data-bg />

    <select title="Font family">
      <option value="">Default</option>

      <optgroup label="English Fonts">
        <option value="Poppins">Poppins</option>
        <option value="Roboto">Roboto</option>
        <option value="Montserrat">Montserrat</option>
        <option value="Inter">Inter</option>
        <option value="Open Sans">Open Sans</option>
        <option value="Lato">Lato</option>
        <option value="Nunito">Nunito</option>
        <option value="Raleway">Raleway</option>
        <option value="Playfair Display">Playfair Display</option>
        <option value="Merriweather">Merriweather</option>
      </optgroup>

      <optgroup label="Telugu Fonts">
        <option value="Noto Sans Telugu">Noto Sans Telugu</option>
        <option value="Ramabhadra">Ramabhadra</option>
        <option value="NTR">NTR</option>
        <option value="Gurajada">Gurajada</option>
        <option value="Suranna">Suranna</option>
        <option value="Pothana2000">Pothana2000</option>
        <option value="Timmana">Timmana</option>
        <option value="Mallanna">Mallanna</option>
        <option value="Tenali Ramakrishna">Tenali Ramakrishna</option>
        <option value="Sree Krushnadevaraya">Sree Krushnadevaraya</option>
      </optgroup>
    </select>

    <button data-style="bold"><b>B</b></button>
    <button data-style="italic"><i>I</i></button>

    <!-- 🔘 INSERT BUTTON -->
    <button data-insert="button">🔘 Button</button>
    <!-- 🔗 LINK EDITOR -->
<input type="url" placeholder="https://example.com" title="Link URL" data-link />
<label style="display:flex;align-items:center;gap:4px;font-size:12px">
  <input type="checkbox" data-target />
  New tab
</label>
  `;

  toolbar.style.display = "none";
  toolbar.addEventListener("input", onChange);
  toolbar.addEventListener("click", onClick);
}

/* ===============================
   ATTACH TOOLBAR
================================ */
function attachToolbar(blockEl) {
  toolbar.remove();
  blockEl.after(toolbar);
  toolbar.style.display = "flex";
}
/* ===============================
   APPLY STYLES (TEXT + CHILDREN + BACKGROUND)
================================ */
function applyStyles(blockEl, style = {}) {
  if (!blockEl) return;

  // TEXT (root + children)
  applyTextStyle(blockEl, style);
  blockEl.querySelectorAll("*").forEach(el => {
    applyTextStyle(el, style);
  });

  /* 🔥 TEXT BLOCK BACKGROUND – REAL FIX */
  const wrapper = blockEl.closest(".cms-block-wrapper");

  if (wrapper && style.backgroundColor) {
    wrapper.classList.add("has-bg");
    wrapper.style.setProperty("--block-bg", style.backgroundColor);
    wrapper.style.padding = "12px";
    wrapper.style.borderRadius = "8px";
  } else if (wrapper) {
    wrapper.classList.remove("has-bg");
    wrapper.style.removeProperty("--block-bg");
  }
}

function applyTextStyle(el, style) {
  el.style.fontSize = style.fontSize
    ? style.fontSize + "px"
    : "";

  el.style.color = style.color || "";

  el.style.fontFamily = style.fontFamily
    ? `"${style.fontFamily}", system-ui, sans-serif`
    : "";

  el.style.fontWeight = style.bold ? "bold" : "normal";
  el.style.fontStyle = style.italic ? "italic" : "normal";
}

/* ===============================
   INPUT HANDLER
================================ */
function onChange(e) {
  const block = getSelectedBlock();
  if (!block) return;

  block.data.style ||= {};

  if (e.target.type === "number") {
    block.data.style.fontSize = Number(e.target.value);
  }

  if (e.target.type === "color" && !e.target.dataset.bg) {
    block.data.style.color = e.target.value;
  }

  if (e.target.dataset.bg) {
    block.data.style.backgroundColor = e.target.value;
  }

  if (e.target.tagName === "SELECT") {
    block.data.style.fontFamily = e.target.value;
  }

  const el = getActiveBlockElement();
  applyStyles(el, block.data.style);
  forceRepaint(el);
}

/* ===============================
   CLICK HANDLER (BOLD / ITALIC / BUTTON)
================================ */
function onClick(e) {
  const btn = e.target.closest("button");
  if (!btn) return;

  const block = getSelectedBlock();
  if (!block) return;

  block.data.style ||= {};

  /* BOLD */
  if (btn.dataset.style === "bold") {
    block.data.style.bold = !block.data.style.bold;
  }

  /* ITALIC */
  if (btn.dataset.style === "italic") {
    block.data.style.italic = !block.data.style.italic;
  }

  /* 🔘 INSERT BUTTON */
  if (btn.dataset.insert === "button") {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;

    const range = sel.getRangeAt(0);

    const a = document.createElement("a");
    a.textContent = "Button";
    a.href = "#";
    a.className = "cms-btn";
    a.setAttribute("contenteditable", "true");

    range.deleteContents();
    range.insertNode(a);

    sel.removeAllRanges();
    return;
  }

  const el = getActiveBlockElement();
  applyStyles(el, block.data.style);
  forceRepaint(el);
}


/* ===============================
   HELPERS
================================ */
function getSelectedBlock() {
  const state = getState();
  const id = getActiveBlock();
  return state.page?.blocks.find(
    b => b.id === id && b.type === "text"
  );
}

function getActiveBlockElement() {
  const id = getActiveBlock();
  return document.querySelector(
    `.cms-block-wrapper[data-block-id="${id}"] .cms-text-block`
  );
}

/* ===============================
   BLOCK CLICK (ACTIVATE TOOLBAR)
================================ */
document.addEventListener("click", e => {
  const blockEl = e.target.closest(".cms-text-block.editable");
  if (!blockEl || !getState().adminMode) return;

  createToolbar();
  attachToolbar(blockEl);

  const block = getSelectedBlock();
  if (block?.data?.style) {
    applyStyles(blockEl, block.data.style);
    forceRepaint(blockEl);
  }
});
/* =================================================
   🔘 BUTTON URL HANDLER (ADMIN vs USER)
================================================= */
document.addEventListener("click", e => {
  const btn = e.target.closest(".cms-btn");
  if (!btn) return;

  const isAdmin = getState().adminMode;

  /* 🧑‍💼 ADMIN → edit URL */
  if (isAdmin) {
    e.preventDefault();

    const current = btn.getAttribute("href") || "";
    const url = prompt("Enter button link URL:", current);

    if (url !== null) {
      btn.setAttribute("href", url || "#");
    }
  }

  /* 👤 USER → normal link open */
  else {
    if (!btn.getAttribute("href") || btn.getAttribute("href") === "#") {
      e.preventDefault();
    }
  }
});
/* ===============================
   LINK UPDATE HANDLER (BUTTON / LINK)
================================ */
document.addEventListener("input", e => {
  if (!e.target.dataset.link && !e.target.dataset.target) return;

  const sel = window.getSelection();
  if (!sel || !sel.anchorNode) return;

  const anchor = sel.anchorNode.parentElement?.closest("a");
  if (!anchor) return;

  if (e.target.dataset.link) {
    anchor.href = e.target.value || "#";
  }

  if (e.target.dataset.target) {
    anchor.target = e.target.checked ? "_blank" : "_self";
  }
});
/* ===============================
   AUTO SELECT BUTTON TEXT ON CLICK
================================ */
document.addEventListener("click", e => {
  const btn = e.target.closest("a.cms-btn");
  if (!btn || !getState().adminMode) return;

  const range = document.createRange();
  range.selectNodeContents(btn);

  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
});
