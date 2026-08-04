const API_URL = "http://localhost:7002/udm";

async function getLatest(entity, id) {
  const res = await fetch(`${API_URL}/${entity}/${id}`);
  return res.json();
}

async function getVersions(entity, id) {
  const res = await fetch(`${API_URL}/${entity}/${id}/versions`);
  return res.json();
}

async function list(entity, query = {}) {
  const params = new URLSearchParams(query);
  const res = await fetch(`${API_URL}/${entity}${params.toString() ? `?${params.toString()}` : ""}`);
  return res.json();
}

async function search(query) {
  const res = await fetch(`${API_URL}/search?q=${encodeURIComponent(query)}`);
  return res.json();
}

// ── Graph Queries ─────────────────────────────────────────────────────────

async function getGraph() {
  const res = await fetch(`${API_URL}/graph`);
  return res.json();
}

async function getNeighbors(modelId) {
  const res = await fetch(`${API_URL}/graph/${modelId}/neighbors`);
  return res.json();
}

async function getPath(from, to) {
  const res = await fetch(`${API_URL}/graph/path?from=${from}&to=${to}`);
  return res.json();
}

async function getDependencies(modelId) {
  const res = await fetch(`${API_URL}/graph/${modelId}/dependencies`);
  return res.json();
}

export const udm = { getLatest, getVersions, list, search, getGraph, getNeighbors, getPath, getDependencies };
