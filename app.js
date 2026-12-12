const byId = id => document.getElementById(id);
const fileInput = byId("file-input");
const dropzone = byId("dropzone");
const latSelect = byId("lat-column");
const lngSelect = byId("lng-column");
const convertButton = byId("convert-button");
const summary = byId("summary");
const feedback = byId("feedback");
const example = `name,latitude,longitude,category
Central Park,40.7829,-73.9654,Park
Times Square,40.7580,-73.9855,Landmark
Brooklyn Bridge,40.7061,-73.9969,Landmark
High Line,40.7480,-74.0048,Park`;
let current = null;
let request = 0;

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = "";
  let quoted = false;
  const source = text.replace(/^\uFEFF/, "");

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        value += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        value += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(value);
      value = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[i + 1] === "\n") i += 1;
      row.push(value);
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
      value = "";
    } else {
      value += char;
    }
  }

  row.push(value);
  if (row.some((cell) => cell.trim() !== "")) rows.push(row);
  if (quoted) throw new Error("This CSV has an unclosed quoted field.");
  if (rows.length < 2) throw new Error("Add a header row and at least one location.");

  const headers = rows[0].map((header, index) => header.trim() || `column_${index + 1}`);

  if (new Set(headers).size !== headers.length) throw new Error("Give each column a unique header.");
  if (headers.length < 2) throw new Error("Include latitude and longitude in separate comma-separated columns.");
  if (rows.some(row => row.length > headers.length)) throw new Error("A row contains more fields than the header. Check commas and quotes.");
  return { headers, rows: rows.slice(1) };
}

function preview({headers, rows}) {
  for (const [section, data, tag] of [["thead", [headers], "th"], ["tbody", rows.slice(0, 4), "td"]]) {
    const target = document.querySelector(section);
    target.replaceChildren();
    for (const row of data) {
      const tr = document.createElement("tr");
      for (let j = 0; j < Math.min(headers.length, 30); j++) {
        const cell = document.createElement(tag);
        cell.textContent = row[j] ?? "";
        tr.append(cell);
      }
      target.append(tr);
    }
  }
}

function fillSelect(select, aliases) {
  const headers = current.headers;
  const index = headers.findIndex(h => aliases.includes(h.toLowerCase().replace(/[ _-]/g, "")));
  select.replaceChildren(new Option("Select column", ""));
  const options = document.createDocumentFragment();
  headers.forEach((h, i) => options.append(new Option(h, i)));
  select.append(options);
  select.value = index < 0 ? "" : String(index);
  select.disabled = false;
}

function load(text, name) {
  current = { ...parseCsv(text), name };
  const { rows, headers } = current;
  fillSelect(latSelect, ["latitude", "lat", "y", "纬度"]);
  fillSelect(lngSelect, ["longitude", "long", "lng", "lon", "x", "经度"]);
  byId("file-title").textContent = name;
  byId("file-subtitle").textContent = "Drop or choose another CSV to replace";
  byId("sample-status").textContent = headers.length > 30 ? "Preview · first 30 columns" : "Preview";
  byId("count").textContent = rows.length.toLocaleString() + " rows · " + headers.length + " columns";
  preview(current);
  validate();
}

function coordinates(row) {
  const lat = row[latSelect.value]?.trim(), lng = row[lngSelect.value]?.trim();
  const decimal = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
  if (!lat || !lng || !decimal.test(lat) || !decimal.test(lng) || Math.abs(+lat)>90 || Math.abs(+lng)>180) return null;
  return [+lng,+lat];
}

function validate() {
  feedback.textContent = "";
  feedback.classList.remove("error");
  let error;
  if (!latSelect.value || !lngSelect.value) error = "Select both coordinate columns.";
  else if (latSelect.value === lngSelect.value) error = "Choose different columns for latitude and longitude.";
  let valid = 0;
  if (!error) {
    for (const row of current.rows) if (coordinates(row)) valid++;
    if (!valid) error = "No valid coordinates found. Check the columns and decimal degrees.";
  }
  const skipped = current.rows.length - valid;
  summary.textContent = error || valid.toLocaleString() + (valid === 1 ? " valid point" : " valid points") +
    (skipped ? " · " + skipped.toLocaleString() + " invalid " + (skipped === 1 ? "row" : "rows") + " will be skipped." : " · Ready to export");
  summary.classList.toggle("error", !!error);
  convertButton.disabled = !valid;
}

function download() {
  const {rows, headers, name} = current;
  const fields = headers.map((h,i) => [h,i]).filter(([,i]) => i !== +latSelect.value && i !== +lngSelect.value);
  const chunks = ['{"type":"FeatureCollection","features":['];
  let count = 0;
  rows.forEach((row,index) => {
    const point = coordinates(row);
    if (!point) return;
    const properties = Object.fromEntries(fields.map(([h,i]) => [h, row[i] ?? ""]));
    const feature = {type:"Feature", id:index+1, properties, geometry:{type:"Point",coordinates:point}};
    chunks.push((count++ ? "," : "") + JSON.stringify(feature));
  });
  chunks.push("]}");
  const url = URL.createObjectURL(new Blob(chunks, {type:"application/geo+json"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = name.replace(/\.csv$/i, "") + ".geojson";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  feedback.textContent = "Download started for " + link.download + ".";
}

async function readFile(file) {
  if (!file) return;
  const id = ++request;
  convertButton.disabled = true;
  latSelect.disabled = lngSelect.disabled = true;
  try {
    if (!/\.csv$/i.test(file.name) && file.type !== "text/csv") throw new Error("Choose a CSV file.");
    if (file.size > 10*1024*1024) throw new Error("Choose a CSV no larger than 10 MB.");
    const text = await file.text();
    if (id === request) load(text, file.name);
  } catch (e) {
    if (id !== request) return;
    if (current) {
      latSelect.disabled = lngSelect.disabled = false;
      validate();
    }
    feedback.classList.add("error");
    feedback.textContent = e.message + (current ? " The previous file is still selected." : "");
  }
}

preview(parseCsv(example));
fileInput.addEventListener("change", () => {
  readFile(fileInput.files[0]);
  fileInput.value = "";
});
latSelect.addEventListener("change", validate);
lngSelect.addEventListener("change", validate);
convertButton.addEventListener("click", download);
document.querySelectorAll(".sample").forEach(button => button.addEventListener("click", () => {
  request++;
  load(example, "sample-locations.csv");
  byId("converter").scrollIntoView();
}));
for (const event of ["dragenter", "dragover", "dragleave", "drop"]) {
  dropzone.addEventListener(event, e => {
    e.preventDefault();
    dropzone.classList.toggle("is-dragging", event === "dragenter" || event === "dragover");
    if (event === "drop") readFile(e.dataTransfer.files[0]);
  });
}

const menu = byId("menu");
const toggle = byId("toggle");
function menuOpen(value) {
  toggle.setAttribute("aria-expanded", String(value));
  menu.classList.toggle("open", value);
}
toggle.addEventListener("click", () => menuOpen(!menu.classList.contains("open")));
document.addEventListener("click", e => {
  if (!toggle.contains(e.target)) menuOpen(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && menu.classList.contains("open")) {
    menuOpen(false);
    toggle.focus();
  }
});
