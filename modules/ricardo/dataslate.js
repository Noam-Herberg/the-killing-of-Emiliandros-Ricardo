const storageKeys = {
  markers: "ricardoDataslate:markers",
  zoneMarkers: "ricardoDataslate:zoneMarkers",
  unlocked: "ricardoDataslate:unlockedZones",
  notes: "ricardoDataslate:notes"
};

const app = document.querySelector("#dataslateApp");
const battlemap = document.querySelector("#battlemap");
const markerLayer = document.querySelector("#mapMarkers");
const markerReadout = document.querySelector("#markerReadout");
const notesInput = document.querySelector("#playerNotes");
const notesStatus = document.querySelector("#notesStatus");
const clearMarkersButton = document.querySelector("#clearMarkers");

const relockButton = document.querySelector("#relockZone");
const zoneTabs = document.querySelector("#zoneTabs");
const zoneLock = document.querySelector("#zoneLock");
const zoneCode = document.querySelector("#zoneCode");
const zoneError = document.querySelector("#zoneError");
const markerTools = document.querySelector("#markerTools");

// Same code as the GM notes and NPC stats pages.
const gmCode = "Ricardo";
const hiddenName = "??????";
const markerTypes = {
  squad: { name: "player", plural: "Players" },
  enemy: { name: "enemy", plural: "Enemies" },
  boss: { name: "key enemy", plural: "Key enemies", icon: '<svg aria-hidden="true"><use href="#skull"/></svg>' }
};
const dragThreshold = 5;
const columns = gridColumns;
const rows = gridRows;
const ruler = document.querySelector("#rangeLine");
const rangeLabel = document.querySelector("#rangeLabel");
const rangeStatus = document.querySelector("#rangeStatus");
let anchor = null;

battlemap.style.setProperty("--cols", columns);
battlemap.style.setProperty("--rows", rows);
for (const [axis, size] of [["left", columns], ["top", rows]]) {
  for (let n = 5; n < size; n += 5) {
    const tick = document.createElement("span");
    tick.className = "map-coordinate";
    tick.style[axis] = n * 100 / size + "%";
    tick.textContent = n;
    document.querySelector("#gridTicks").append(tick);
  }
}

const zoneNumber = index => String(index + 1).padStart(2, "0");
const mapKey = document.querySelector("#mapKey");
const keyForm = document.querySelector("#keyForm");
const keyCode = document.querySelector("#keyCode");
const keyList = document.querySelector("#keyList");
const keyError = document.querySelector("#keyError");
document.querySelector("#showKey").onclick = () => mapKey.showModal();
document.querySelector("#closeKey").onclick = () => mapKey.close();
mapKey.addEventListener("close", () => {
  keyList.replaceChildren();
  keyCode.value = "";
  keyError.textContent = "";
  keyForm.hidden = false;
});
keyForm.addEventListener("submit", event => {
  event.preventDefault();
  if (keyCode.value.trim() !== gmCode) {
    keyError.textContent = "Code rejected.";
    keyCode.select();
    return;
  }
  keyCode.value = "";
  keyForm.hidden = true;
  keyList.replaceChildren(...dataslateZones.map((zone, index) => {
    const item = document.createElement("li");
    item.textContent = zoneNumber(index) + " · " + zone.name;
    return item;
  }));
  document.querySelector("#closeKey").focus();
});

function readStored(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function readMarkers() {
  const saved = readStored(storageKeys.zoneMarkers, null);
  if (saved && typeof saved === "object" && !Array.isArray(saved)) {
    return saved;
  }

  // Bring across markers placed before the dataslate had more than one zone.
  const original = readStored(storageKeys.markers, []);
  return {
    drusus: (Array.isArray(original) ? original : []).map((marker, index) => ({
      type: "squad",
      number: index + 1,
      x: marker.x,
      y: marker.y
    }))
  };
}

const savedUnlocks = readStored(storageKeys.unlocked, []);
const unlockedZones = new Set(Array.isArray(savedUnlocks) ? savedUnlocks : []);
const markersByZone = readMarkers();
let currentZone = dataslateZones[0];
let placingType = "squad";
let drag = null;
let justDragged = false;

function isLocked(zone) {
  return Boolean(zone.locked) && !unlockedZones.has(zone.id);
}

function currentMarkers() {
  markersByZone[currentZone.id] ??= [];
  return markersByZone[currentZone.id];
}

function saveMarkers() {
  localStorage.setItem(storageKeys.zoneMarkers, JSON.stringify(markersByZone));
}

function saveUnlocks() {
  localStorage.setItem(storageKeys.unlocked, JSON.stringify([...unlockedZones]));
}

function renderMarkers() {
  const markers = currentMarkers();
  markerLayer.innerHTML = markers.map((marker, index) => {
    const type = markerTypes[marker.type];
    return `
    <button
      class="squad-marker marker-${marker.type}"
      type="button"
      style="left: ${marker.x}%; top: ${marker.y}%"
      data-marker-index="${index}"
      aria-label="${type.name} ${marker.number}. ${placingType === 'ruler' ? 'Measure range' : 'Activate to remove. Arrow keys move.'}"
    >${type.icon || ""}<span>${marker.number}</span></button>
  `;
  }).join("");

  markerReadout.textContent = Object.entries(markerTypes)
    .map(([id, type]) => `${type.plural}: ${markers.filter((marker) => marker.type === id).length}`)
    .join(" // ");
}

function terrainShape(item) {
  const className = `terrain-${item.kind}${item.tone ? ` tone-${item.tone}` : ""}`;
  if (item.rect) {
    const [x, y, width, height] = item.rect;
    return `<rect class="${className}" x="${x}" y="${y}" width="${width}" height="${height}" />`;
  }
  if (item.ellipse) {
    const [cx, cy, rx, ry] = item.ellipse;
    return `<ellipse class="${className}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" />`;
  }
  if (item.line) {
    const [x1, y1, x2, y2] = item.line;
    return `<line class="${className}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`;
  }
  return item.poly ? `<polygon class="${className}" points="${item.poly}" />` : "";
}

function terrainCentre(item) {
  if (item.at) {
    return item.at;
  }
  if (item.rect) {
    return [item.rect[0] + item.rect[2] / 2, item.rect[1] + item.rect[3] / 2];
  }
  if (item.ellipse) {
    return item.ellipse;
  }
  const points = item.poly.split(" ").map((point) => point.split(",").map(Number));
  return [0, 1].map((axis) => {
    const values = points.map((point) => point[axis]);
    return (Math.min(...values) + Math.max(...values)) / 2;
  });
}

function renderLayout(zone) {
  const labels = zone.terrain.filter((item) => item.label).map((item) => {
    const [x, y] = terrainCentre(item);
    return `<span class="zone-label${item.kind === "exit" ? " exit-label" : ""}" style="left: ${x}%; top: ${y}%">${item.label}</span>`;
  }).join("");

  const objective = zone.objective ? `
    <div class="map-objective" style="left: ${zone.objective.x}%; top: ${zone.objective.y}%">
      <span class="objective-pulse" aria-hidden="true"></span>
      <strong>Primary</strong>
      <span>${zone.objective.label}</span>
    </div>
  ` : "";

  document.querySelector("#mapLayout").innerHTML = `
    <svg class="zone-shapes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      ${zone.terrain.map(terrainShape).join("")}
    </svg>
    ${labels}
    ${objective}
  `;
}

function renderZone() {
  clearRange();
  drag = null;
  justDragged = false;
  const locked = isLocked(currentZone);

  // Only the private GM key lists the names of sealed locations.
  zoneTabs.innerHTML = dataslateZones.map((zone, index) => {
    const label = zoneNumber(index) + " · " + (isLocked(zone) ? "Sealed" : zone.tab);
    return `<button class="dataslate-control${zone === currentZone ? " active" : ""}${isLocked(zone) ? " zone-locked" : ""}" type="button" data-zone-index="${index}" aria-pressed="${zone === currentZone}">${label}</button>`;
  }).join("");

  document.querySelector("#mapHeading").textContent = locked ? hiddenName : currentZone.name;
  document.querySelector("#mapKicker").textContent = locked ? "Unidentified location // signal encrypted" : currentZone.kicker;
  document.querySelector("#mapSurface").hidden = locked;
  markerTools.hidden = locked;
  document.querySelector("#mapReadout").hidden = locked;
  zoneLock.hidden = !locked;
  zoneCode.value = "";
  zoneError.textContent = "";
  updateSystemControls();

  if (locked) {
    delete battlemap.dataset.zone;
    document.querySelector("#mapLayout").innerHTML = "";
    markerLayer.innerHTML = "";
    return;
  }

  battlemap.dataset.zone = currentZone.id;
  document.querySelector("#layerReadout").textContent = `Layer: ${currentZone.layer}`;
  renderLayout(currentZone);
  snapSavedMarkers();
  renderMarkers();
}

function updateSystemControls() {
  const showingMap = !document.querySelector("#mapView").hidden;
  const locked = isLocked(currentZone);
  clearMarkersButton.hidden = !showingMap || locked;
  relockButton.hidden = !showingMap || locked || !currentZone.locked;
}

function snap(x, y) {
  const centre = (percent, size) =>
    (Math.max(0, Math.min(size - 1, Math.floor(percent * size / 100))) + 0.5) * 100 / size;
  return { x: centre(x, columns), y: centre(y, rows) };
}

// Old freeform saves can have several markers inside a single new square.
// Keep the first in place and snap the others to the nearest open square.
function snapSavedMarkers() {
  const taken = new Set();
  const key = point => point.y * 100 + point.x;
  const duplicates = [];
  for (const marker of currentMarkers()) {
    const point = snap(marker.x, marker.y);
    if (taken.has(key(point))) {
      duplicates.push(marker);
    } else {
      Object.assign(marker, point);
      taken.add(key(point));
    }
  }
  for (const marker of duplicates) {
    let best = Infinity;
    let target = snap(marker.x, marker.y);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const point = { x: (col + .5) * 100 / columns, y: (row + .5) * 100 / rows };
        const distance = metresBetween(point, marker);
        if (distance < best && !taken.has(key(point))) {
          best = distance;
          target = point;
        }
      }
    }
    Object.assign(marker, target);
    taken.add(key(target));
  }
}

function mapPosition(clientX, clientY) {
  const bounds = battlemap.getBoundingClientRect();
  return snap((clientX - bounds.left) * 100 / bounds.width, (clientY - bounds.top) * 100 / bounds.height);
}

function clearRange() {
  anchor = null;
  ruler.setAttribute("hidden", "");
  rangeLabel.hidden = true;
  rangeStatus.textContent = "";
}

function metresBetween(a, b) {
  return Math.hypot((b.x - a.x) * columns / 100, (b.y - a.y) * rows / 100);
}

function showRange(a, b, mode) {
  const distance = Number(metresBetween(a, b).toFixed(1)) + " m";
  const [line, start, end] = ruler.children;
  for (const axis of ["x", "y"]) {
    line.setAttribute(axis + "1", a[axis] + "%");
    line.setAttribute(axis + "2", b[axis] + "%");
    start.setAttribute("c" + axis, a[axis] + "%");
    end.setAttribute("c" + axis, b[axis] + "%");
  }
  ruler.removeAttribute("hidden");
  rangeLabel.hidden = false;
  rangeLabel.style.left = Math.max(5, Math.min(95, (a.x + b.x) / 2)) + "%";
  rangeLabel.style.top = Math.max(8, (a.y + b.y) / 2) + "%";
  rangeLabel.textContent = distance;
  rangeStatus.textContent = mode + " · " + distance;
}

function measure(point) {
  if (anchor) {
    showRange(anchor, point, "Range");
    anchor = null;
  } else {
    anchor = point;
    showRange(point, point, "Select target");
  }
}

// Numbers stay with their marker when others are removed; new markers fill the lowest gap.
function nextNumber(type) {
  const used = new Set(currentMarkers().filter((marker) => marker.type === type).map((marker) => marker.number));
  let number = 1;
  while (used.has(number)) {
    number += 1;
  }
  return number;
}

function moveMarker(element, position) {
  Object.assign(currentMarkers()[Number(element.dataset.markerIndex)], position);
  element.style.left = `${position.x}%`;
  element.style.top = `${position.y}%`;
}

function occupied(point, except) {
  return currentMarkers().some(m => m !== except && m.x === point.x && m.y === point.y);
}

zoneTabs.addEventListener("click", (event) => {
  const tab = event.target.closest("[data-zone-index]");
  if (!tab) {
    return;
  }

  const index = Number(tab.dataset.zoneIndex);
  currentZone = dataslateZones[index];
  renderZone();
  if (isLocked(currentZone)) {
    zoneCode.focus();
  } else {
    zoneTabs.children[index].focus();
  }
});

zoneLock.addEventListener("submit", (event) => {
  event.preventDefault();
  if (zoneCode.value.trim() !== gmCode) {
    zoneError.textContent = "Code rejected.";
    zoneCode.select();
    return;
  }

  unlockedZones.add(currentZone.id);
  saveUnlocks();
  renderZone();
});

relockButton.addEventListener("click", () => {
  unlockedZones.delete(currentZone.id);
  saveUnlocks();
  renderZone();
});

markerTools.addEventListener("click", (event) => {
  const choice = event.target.closest("[data-marker-type]");
  if (!choice) {
    return;
  }

  placingType = choice.dataset.markerType;
  clearRange();
  battlemap.classList.toggle("measuring", placingType === "ruler");
  document.querySelector("#toolHint").textContent = placingType === "ruler"
    ? "Drag or tap two squares or tokens. Esc clears the ruler."
    : "Tap to place or remove. Drag or use arrow keys to move.";
  renderMarkers();
  markerTools.querySelectorAll("[data-marker-type]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button === choice));
  });
});

battlemap.addEventListener("click", (event) => {
  // The click that ends a drag should neither remove nor place a marker.
  if (justDragged && event.detail) {
    justDragged = false;
    return;
  }

  const markers = currentMarkers();
  const marker = event.target.closest(".squad-marker");
  if (placingType === "ruler") {
    measure(marker ? markers[Number(marker.dataset.markerIndex)] : mapPosition(event.clientX, event.clientY));
    return;
  }
  clearRange();
  if (marker) {
    markers.splice(Number(marker.dataset.markerIndex), 1);
  } else {
    const point = mapPosition(event.clientX, event.clientY);
    if (occupied(point)) return;
    markers.push({
      type: placingType,
      number: nextNumber(placingType),
      ...point
    });
  }
  saveMarkers();
  renderMarkers();
});

battlemap.addEventListener("pointerdown", (event) => {
  if (drag || event.button !== 0 || !event.isPrimary) {
    return;
  }

  justDragged = false;
  const element = event.target.closest(".squad-marker");
  const measuring = placingType === "ruler";
  // On small screens allow a swipe between the first and second tap.
  if (measuring && event.pointerType === "touch" && battlemap.clientWidth > battlemap.parentElement.clientWidth) return;
  if (!element && !measuring) return;

  // Remember where on the marker it was grabbed so it doesn't jump to the pointer.
  const bounds = element?.getBoundingClientRect();
  const marker = element && currentMarkers()[Number(element.dataset.markerIndex)];
  drag = {
    element,
    measuring,
    marker,
    origin: marker ? { x: marker.x, y: marker.y } : mapPosition(event.clientX, event.clientY),
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    offsetX: bounds ? bounds.left + bounds.width / 2 - event.clientX : 0,
    offsetY: bounds ? bounds.top + bounds.height / 2 - event.clientY : 0,
    moved: false
  };
  (element || battlemap).setPointerCapture(event.pointerId);
});

battlemap.addEventListener("pointermove", (event) => {
  if (anchor && !drag && event.pointerType !== "touch") showRange(anchor, mapPosition(event.clientX, event.clientY), "Range");
  if (!drag || event.pointerId !== drag.pointerId) {
    return;
  }

  if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < dragThreshold) {
    return;
  }

  drag.moved = true;
  if (drag.measuring) {
    showRange(anchor || drag.origin, mapPosition(event.clientX, event.clientY), "Range");
    return;
  }
  drag.element.classList.add("dragging");
  const point = mapPosition(event.clientX + drag.offsetX, event.clientY + drag.offsetY);
  moveMarker(drag.element, point);
  showRange(drag.origin, point, "Move");
  if (occupied(point, drag.marker)) rangeStatus.textContent = "Square occupied";
});

function endDrag(event) {
  if (!drag || event.pointerId !== drag.pointerId) {
    return;
  }

  if (drag.moved) {
    justDragged = event.type === "pointerup";
    if (drag.measuring) {
      anchor = null;
      if (!justDragged) clearRange();
    } else {
      drag.element.classList.remove("dragging");
      clearRange();
      if (!justDragged || occupied(drag.marker, drag.marker)) {
        moveMarker(drag.element, drag.origin);
      } else {
        saveMarkers();
      }
    }
  }
  drag = null;
}

battlemap.addEventListener("pointerup", endDrag);
battlemap.addEventListener("pointercancel", endDrag);
document.addEventListener("keydown", event => {
  if (event.key === "Escape") clearRange();
});

battlemap.addEventListener("keydown", (event) => {
  justDragged = false;
  const element = event.target.closest(".squad-marker");
  const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
  if (!element || !step || placingType === "ruler" || drag) {
    return;
  }

  event.preventDefault();
  const marker = currentMarkers()[Number(element.dataset.markerIndex)];
  const point = snap(marker.x + step[0] * 100 / columns, marker.y + step[1] * 100 / rows);
  if (occupied(point, marker)) return;
  clearRange();
  moveMarker(element, point);
  saveMarkers();
});

clearMarkersButton.addEventListener("click", () => {
  clearRange();
  markersByZone[currentZone.id] = [];
  saveMarkers();
  renderMarkers();
});

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    const selectedView = button.dataset.view;
    clearRange();

    document.querySelectorAll("[data-view]").forEach((control) => {
      const isActive = control === button;
      control.classList.toggle("active", isActive);
      control.setAttribute("aria-pressed", String(isActive));
    });

    document.querySelectorAll("[data-panel]").forEach((panel) => {
      const isActive = panel.dataset.panel === selectedView;
      panel.classList.toggle("active", isActive);
      panel.hidden = !isActive;
    });

    updateSystemControls();
  });
});

notesInput.value = localStorage.getItem(storageKeys.notes) || "";
notesInput.addEventListener("input", () => {
  localStorage.setItem(storageKeys.notes, notesInput.value);
  notesStatus.textContent = "Transmission saved locally";
});

document.querySelector("#clearNotes").addEventListener("click", () => {
  notesInput.value = "";
  localStorage.removeItem(storageKeys.notes);
  notesStatus.textContent = "Transmission cleared";
  notesInput.focus();
});

document.querySelector("#fullscreenDataslate").addEventListener("click", async () => {
  if (document.fullscreenElement) {
    await document.exitFullscreen();
    return;
  }

  if (app.requestFullscreen) {
    await app.requestFullscreen();
  }
});

function updateClock() {
  document.querySelector("#dataslateClock").textContent = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(new Date());
}

updateClock();
setInterval(updateClock, 1000);
renderZone();
