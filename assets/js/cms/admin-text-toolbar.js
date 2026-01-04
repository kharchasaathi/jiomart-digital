/***************************************************
 * ADMIN TEXT TOOLBAR – CLEAN (STEP 1 FINAL)
 * ✔ Text color
 * ✔ Font size
 * ✔ Font family
 * ✔ Bold / Italic
 * ✔ 🔘 Button insert
 * ✔ 🔗 Button link editor
 * ✖ Text block background REMOVED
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
      </optgroup>

      <optgroup label="Telugu Fonts">
        <option value="Noto Sans Telugu">Noto Sans Telugu</option>
        <option value="Ramabhadra">Ramabhadra</option>
        <option value="Gurajada">Gurajada</option>
      </optgroup>
    </select>

    <button data-style="bold"><b>B</b></button>
    <button data-style="italic"><i>I</i></button>

    <button data-insert="button">🔘 Button</button>

    <input type="url" placeholder="https://example.com" data-link />
    <label style="font-size:12px">
      <input type="checkbox" data-target /> New tab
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
   APPLY TEXT STYLE
================================ */
function applyTextStyle(el, style = {}) {
  if (!el) return;

  const apply = target => {
    target.style.fontSize = style.fontSize ? style.fontSize + "px" : "";
    target.style.color = style.color || "";
    target.style.fontFamily = style.fontFamily
      ? `"${style.fontFamily}", system-ui, sans-serif`
      : "";
    target.style.fontWeight = style.bold ? "bold" : "normal";
    target.style.fontStyle = style.italic ? "italic" : "normal";
  };

  // root
  apply(el);

  // children (🔥 THIS WAS MISSING)
  el.querySelectorAll("*").forEach(child => apply(child));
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

  if (e.target.type === "color") {
    block.data.style.color = e.target.value;
  }

  if (e.target.tagName === "SELECT") {
    block.data.style.fontFamily = e.target.value;
  }

  const el = getActiveBlockElement();
  applyTextStyle(el, block.data.style);
  forceRepaint(el);
}

/* ===============================
   CLICK HANDLER
================================ */
function onClick(e) {
  const btn = e.target.closest("button");
  if (!btn) return;

  const block = getSelectedBlock();
  if (!block) return;

  block.data.style ||= {};

  if (btn.dataset.style === "bold") {
    block.data.style.bold = !block.data.style.bold;
  }

  if (btn.dataset.style === "italic") {
    block.data.style.italic = !block.data.style.italic;
  }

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
  applyTextStyle(el, block.data.style);
  forceRepaint(el);
}

/* ===============================
   HELPERS
================================ */
function getSelectedBlock() {
  const state = getState();
  const id = getActiveBlock();
  return state.page?.blocks.find(b => b.id === id && b.type === "text");
}

function getActiveBlockElement() {
  const id = getActiveBlock();
  return document.querySelector(
    `.cms-block-wrapper[data-block-id="${id}"] .cms-text-block`
  );
}

/* ===============================
   ACTIVATE TOOLBAR
================================ */
document.addEventListener("click", e => {
  const blockEl = e.target.closest(".cms-text-block.editable");
  if (!blockEl || !getState().adminMode) return;

  createToolbar();
  attachToolbar(blockEl);

  const block = getSelectedBlock();
  if (block?.data?.style) {
    applyTextStyle(blockEl, block.data.style);
    forceRepaint(blockEl);
  }
});

/* ===============================
   BUTTON LINK HANDLER
================================ */
document.addEventListener("input", e => {
  if (!e.target.dataset.link && !e.target.dataset.target) return;

  const sel = window.getSelection();
  const anchor = sel?.anchorNode?.parentElement?.closest("a");
  if (!anchor) return;

  if (e.target.dataset.link) {
    anchor.href = e.target.value || "#";
  }

  if (e.target.dataset.target) {
    anchor.target = e.target.checked ? "_blank" : "_self";
  }
});

/* ===============================
   AUTO SELECT BUTTON TEXT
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
