// ════════════════════════════════════════════════
// data.js — Connexion au backend Spring Boot REST API
// ════════════════════════════════════════════════

const API_BASE = "http://localhost:8081/api";

// Mapping des clés frontend → endpoints API
const API_ENDPOINTS = {
  dons:           "/dons",
  beneficiaires:  "/beneficiaires",
  livreurs:       "/livreurs",
  collectes:      "/collectes",
  missions:       "/missions",
  stocks:         "/stocks",
};

// ──── GET ALL ────
async function getData(cle) {
  const endpoint = API_ENDPOINTS[cle];
  if (!endpoint) { console.error("Clé inconnue:", cle); return []; }
  try {
    const res = await fetch(API_BASE + endpoint);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const json = await res.json();
    // L'API retourne { success, message, data }
    return json.data || [];
  } catch (err) {
    console.error("Erreur getData(" + cle + "):", err);
    return [];
  }
}

// ──── GET BY ID ────
async function getById(cle, id) {
  const endpoint = API_ENDPOINTS[cle];
  try {
    const res = await fetch(API_BASE + endpoint + "/" + id);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const json = await res.json();
    return json.data || null;
  } catch (err) {
    console.error("Erreur getById(" + cle + ", " + id + "):", err);
    return null;
  }
}

// ──── CREATE (POST) ────
async function createItem(cle, data) {
  const endpoint = API_ENDPOINTS[cle];
  try {
    const res = await fetch(API_BASE + endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const json = await res.json();
    return json.data || null;
  } catch (err) {
    console.error("Erreur createItem(" + cle + "):", err);
    alert("Erreur lors de la creation. Verifiez que le serveur est demarre.");
    return null;
  }
}

// ──── UPDATE (PUT) ────
async function updateItem(cle, id, data) {
  const endpoint = API_ENDPOINTS[cle];
  try {
    const res = await fetch(API_BASE + endpoint + "/" + id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const json = await res.json();
    return json.data || null;
  } catch (err) {
    console.error("Erreur updateItem(" + cle + ", " + id + "):", err);
    alert("Erreur lors de la mise a jour.");
    return null;
  }
}

// ──── DELETE ────
async function deleteItem(cle, id) {
  const endpoint = API_ENDPOINTS[cle];
  try {
    const res = await fetch(API_BASE + endpoint + "/" + id, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return true;
  } catch (err) {
    console.error("Erreur deleteItem(" + cle + ", " + id + "):", err);
    alert("Erreur lors de la suppression.");
    return false;
  }
}

// ──── PATCH (mise a jour partielle) ────
async function patchItem(cle, id, champ, valeur) {
  const endpoint = API_ENDPOINTS[cle];
  try {
    const res = await fetch(API_BASE + endpoint + "/" + id + "/" + champ + "?"+champ+"=" + encodeURIComponent(valeur), {
      method: "PATCH",
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const json = await res.json();
    return json.data || null;
  } catch (err) {
    console.error("Erreur patchItem:", err);
    return null;
  }
}