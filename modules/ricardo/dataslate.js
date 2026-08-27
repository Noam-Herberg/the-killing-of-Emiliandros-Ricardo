const storageKeys = {
  markers: "ricardoDataslate:markers",
  notes: "ricardoDataslate:notes"
};

const app = document.querySelector("#dataslateApp");
const battlemap = document.querySelector("#battlemap");
const markerLayer = document.querySelector("#mapMarkers");
const markerReadout = document.querySelector("#markerReadout");
const notesInput = document.querySelector("#playerNotes");
const notesStatus = document.querySelector("#notesStatus");
const clearMarkersButton = document.querySelector("#clearMarkers");

function readMarkers() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKeys.markers) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

let markers = readMarkers();

function renderMarkers() {
  markerLayer.innerHTML = markers.map((marker, index) => `
    <button
      class="squad-marker"
      type="button"
      style="left: ${marker.x}%; top: ${marker.y}%"
      data-marker-index="${index}"
      aria-label="Remove squad marker ${index + 1}"
    >${index + 1}</button>
  `).join("");

  markerReadout.textContent = `Squad markers: ${markers.length}`;
  localStorage.setItem(storageKeys.markers, JSON.stringify(markers));
}

battlemap.addEventListener("click", (event) => {
  if (event.target.closest(".squad-marker")) {
    return;
  }

  const bounds = battlemap.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * 100;
  const y = ((event.clientY - bounds.top) / bounds.height) * 100;
  markers.push({ x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) });
  renderMarkers();
});

markerLayer.addEventListener("click", (event) => {
  const marker = event.target.closest(".squad-marker");
  if (!marker) {
    return;
  }

  event.stopPropagation();
  markers.splice(Number(marker.dataset.markerIndex), 1);
  renderMarkers();
});

clearMarkersButton.addEventListener("click", () => {
  markers = [];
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

    clearMarkersButton.hidden = selectedView !== "map";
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
renderMarkers();
