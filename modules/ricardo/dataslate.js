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
  squad: { name: "player", plural: "Players", prefix: "" },
  enemy: { name: "enemy", plural: "Enemies", prefix: "" },
  boss: { name: "key enemy", plural: "Key enemies", prefix: "K" }
};
const dragThreshold = 5;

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
      aria-label="Remove ${type.name} marker ${marker.number}. Arrow keys move it."
    ><span>${type.prefix}${marker.number}</span></button>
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
  const locked = isLocked(currentZone);

  // Locked names are never written to the page, so they can't be read off the tabs.
  zoneTabs.innerHTML = dataslateZones.map((zone, index) => {
    const label = isLocked(zone) ? hiddenName : zone.tab;
    const description = isLocked(zone) ? ` aria-label="Unknown zone ${index}, locked"` : "";
    return `<button class="dataslate-control${zone === currentZone ? " active" : ""}${isLocked(zone) ? " zone-locked" : ""}" type="button" data-zone-index="${index}" aria-pressed="${zone === currentZone}"${description}>${label}</button>`;
  }).join("");

  document.querySelector("#mapHeading").textContent = locked ? hiddenName : currentZone.name;
  document.querySelector("#mapKicker").textContent = locked ? "Unidentified location // signal encrypted" : currentZone.kicker;
  battlemap.hidden = locked;
  markerTools.hidden = locked;
  document.querySelector("#mapReadout").hidden = locked;
  zoneLock.hidden = !locked;
  zoneCode.value = "";
  zoneError.textContent = "";
  updateSystemControls();

  if (locked) {
    document.querySelector("#mapLayout").innerHTML = "";
    markerLayer.innerHTML = "";
    return;
  }

  battlemap.dataset.zone = currentZone.id;
  document.querySelector("#layerReadout").textContent = `Layer: ${currentZone.layer}`;
  renderLayout(currentZone);
  renderMarkers();
}

function updateSystemControls() {
  const showingMap = !document.querySelector("#mapView").hidden;
  const locked = isLocked(currentZone);
  clearMarkersButton.hidden = !showingMap || locked;
  relockButton.hidden = !showingMap || locked || !currentZone.locked;
}

function clampPercent(value) {
  return Number(Math.min(99, Math.max(1, value)).toFixed(2));
}

function mapPosition(clientX, clientY) {
  const bounds = battlemap.getBoundingClientRect();
  return {
    x: clampPercent(((clientX - bounds.left) / bounds.width) * 100),
    y: clampPercent(((clientY - bounds.top) / bounds.height) * 100)
  };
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
  markerTools.querySelectorAll("[data-marker-type]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button === choice));
  });
});

battlemap.addEventListener("click", (event) => {
  // The click that ends a drag should neither remove nor place a marker.
  if (justDragged) {
    justDragged = false;
    return;
  }

  const markers = currentMarkers();
  const marker = event.target.closest(".squad-marker");
  if (marker) {
    markers.splice(Number(marker.dataset.markerIndex), 1);
  } else {
    markers.push({
      type: placingType,
      number: nextNumber(placingType),
      ...mapPosition(event.clientX, event.clientY)
    });
  }
  saveMarkers();
  renderMarkers();
});

battlemap.addEventListener("pointerdown", (event) => {
  if (drag) {
    return;
  }

  justDragged = false;
  const element = event.target.closest(".squad-marker");
  if (!element || event.button !== 0) {
    return;
  }

  // Remember where on the marker it was grabbed so it doesn't jump to the pointer.
  const bounds = element.getBoundingClientRect();
  drag = {
    element,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    offsetX: bounds.left + bounds.width / 2 - event.clientX,
    offsetY: bounds.top + bounds.height / 2 - event.clientY,
    moved: false
  };
  element.setPointerCapture(event.pointerId);
});

battlemap.addEventListener("pointermove", (event) => {
  if (!drag || event.pointerId !== drag.pointerId) {
    return;
  }

  if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < dragThreshold) {
    return;
  }

  drag.moved = true;
  drag.element.classList.add("dragging");
  moveMarker(drag.element, mapPosition(event.clientX + drag.offsetX, event.clientY + drag.offsetY));
});

function endDrag(event) {
  if (!drag || event.pointerId !== drag.pointerId) {
    return;
  }

  if (drag.moved) {
    justDragged = event.type === "pointerup";
    drag.element.classList.remove("dragging");
    saveMarkers();
  }
  drag = null;
}

battlemap.addEventListener("pointerup", endDrag);
battlemap.addEventListener("pointercancel", endDrag);

battlemap.addEventListener("keydown", (event) => {
  justDragged = false;
  const element = event.target.closest(".squad-marker");
  const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
  if (!element || !step) {
    return;
  }

  event.preventDefault();
  const marker = currentMarkers()[Number(element.dataset.markerIndex)];
  moveMarker(element, { x: clampPercent(marker.x + step[0]), y: clampPercent(marker.y + step[1]) });
  saveMarkers();
});

clearMarkersButton.addEventListener("click", () => {
  markersByZone[currentZone.id] = [];
  saveMarkers();
  renderMarkers();
});

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    const selectedView = button.dataset.view;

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
