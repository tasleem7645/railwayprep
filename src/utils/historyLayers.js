import { useEffect, useRef } from 'react';

// Shared "history layer" for modals/drawers that live in React state.
//
// Problem this fixes (23 Dec 2026 audit): a modal opened from state is not
// in browser history, so phone/gesture back changes the page BEHIND the
// modal and the modal stays open — back looks broken.
//
// Model: opening a layer pushes one history entry (same URL) whose state
// carries the stack of open layer ids in `rpLayers`. Back pops that entry;
// the popstate handler closes every registered layer whose id is no longer
// in the entry state (top-most first, one step per back press). Forward
// re-enters the layer entry and reopens the layer when an onReopen is given.
//
// Closing from the UI (X button) flips `open` to false; the effect cleanup
// then consumes the layer entry with history.back() so no dead back-press
// is left behind — but only when that entry is still the current one. If
// the user already navigated to another page (entry buried under a page
// entry), nothing is consumed: back from that page returns to the layer
// entry and reopens the layer, which is the correct one-step-back result.

let nextLayerId = 1;
const layers = new Map(); // id -> { onClose, onReopen, open }
let listening = false;

function currentLayerIds(state) {
  return Array.isArray(state?.rpLayers) ? state.rpLayers : [];
}

function onPopState(event) {
  const present = new Set(currentLayerIds(event.state));
  // Close layers that vanished from the entry (back press), top-most first.
  const entries = [...layers.entries()].reverse();
  for (const [id, layer] of entries) {
    if (layer.open && !present.has(id)) {
      layer.open = false;
      try { layer.onClose?.(); } catch {}
    } else if (!layer.open && present.has(id)) {
      // Forward press re-entered this layer's entry.
      layer.open = true;
      try { layer.onReopen?.(); } catch {}
    }
  }
}

function ensureListener() {
  if (listening || typeof window === 'undefined') return;
  listening = true;
  window.addEventListener('popstate', onPopState);
}

export function useHistoryLayer(open, onClose, onReopen) {
  const idRef = useRef(null);
  if (idRef.current == null) idRef.current = nextLayerId++;
  const callbacksRef = useRef({ onClose, onReopen });
  callbacksRef.current = { onClose, onReopen };

  useEffect(() => {
    if (!open || typeof window === 'undefined') return undefined;
    ensureListener();
    const id = idRef.current;
    const existing = layers.get(id);
    if (existing) {
      // Reopened (e.g. forward press already pushed us back into the entry,
      // or the same layer toggled): refresh callbacks, do not push again
      // when the current entry already carries this layer.
      existing.onClose = () => callbacksRef.current.onClose?.();
      existing.onReopen = () => callbacksRef.current.onReopen?.();
      existing.open = true;
      if (!currentLayerIds(window.history.state).includes(id)) {
        const prev = window.history.state || {};
        window.history.pushState(
          { ...prev, rpLayers: [...currentLayerIds(prev), id] },
          '',
          window.location.href
        );
      }
    } else {
      const layer = {
        open: true,
        onClose: () => callbacksRef.current.onClose?.(),
        onReopen: () => callbacksRef.current.onReopen?.(),
      };
      layers.set(id, layer);
      const prev = window.history.state || {};
      window.history.pushState(
        { ...prev, rpLayers: [...currentLayerIds(prev), id] },
        '',
        window.location.href
      );
    }
    return () => {
      const layer = layers.get(id);
      if (!layer) return;
      if (layer.open) {
        // Closed from the UI while still registered open: consume our
        // entry if it is the current one so back does not dead-press.
        layer.open = false;
        if (currentLayerIds(window.history.state).includes(id)) {
          window.history.back();
        }
      }
      // Keep the registration so a forward press can reopen; it is tiny
      // and ids are unique per hook instance.
    };
  }, [open]);
}

// For layers whose open state is derived (e.g. testResult object) the same
// hook works with a boolean.
