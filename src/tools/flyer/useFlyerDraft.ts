import { useEffect, useRef, useState } from "react";
import { useHydrated } from "@tanstack/react-router";
import { FLYER_BACKGROUNDS, FLYER_FORMATS, type FlyerContent } from "./model";

type FlyerDraft = FlyerContent & { formatId: string; backgroundId: string };

const storageKey = "tools.flyer.draft";
const emptyDraft: FlyerDraft = {
  formatId: "a4",
  backgroundId: "cream",
  title: ["", ""],
  place: "",
  schedule: "",
  highlight: "",
  note: "",
  contactLabel: "",
  contactPhone: "",
  qrUrl: "",
  qrLabel: "",
  signatureName: "",
  signatureRole: "",
};

function readDraft(): FlyerDraft {
  if (typeof window === "undefined") return emptyDraft;
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return emptyDraft;
    const draft = JSON.parse(saved);
    if (
      Array.isArray(draft?.title) &&
      draft.title.length === 2 &&
      draft.title.every((line: unknown) => typeof line === "string") &&
      Object.keys(emptyDraft).every((key) => key === "title" || typeof draft[key] === "string") &&
      FLYER_FORMATS.some(({ id }) => id === draft.formatId) &&
      FLYER_BACKGROUNDS.some(({ id }) => id === draft.backgroundId)
    ) {
      return {
        formatId: draft.formatId,
        backgroundId: draft.backgroundId,
        title: [draft.title[0], draft.title[1]],
        place: draft.place,
        schedule: draft.schedule,
        highlight: draft.highlight,
        note: draft.note,
        contactLabel: draft.contactLabel,
        contactPhone: draft.contactPhone,
        qrUrl: draft.qrUrl,
        qrLabel: draft.qrLabel,
        signatureName: draft.signatureName,
        signatureRole: draft.signatureRole,
      };
    }
  } catch {
    // Browsers can block local storage or hold an unreadable draft.
  }
  return emptyDraft;
}

export function useFlyerDraft() {
  const [draft, setDraft] = useState(readDraft);
  const hydrated = useHydrated();
  const pending = useRef<FlyerDraft | null>(null);

  function updateDraft(changes: Partial<FlyerDraft>) {
    const next = { ...draft, ...changes };
    pending.current = next;
    setDraft(next);
  }

  function saveDraft() {
    if (!pending.current) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(pending.current));
      pending.current = null;
    } catch {
      // Keep the editor usable when storage is blocked or full.
    }
  }

  useEffect(() => {
    window.addEventListener("pagehide", saveDraft);
    return () => {
      window.removeEventListener("pagehide", saveDraft);
      saveDraft();
    };
  }, []);

  return { draft: hydrated ? draft : emptyDraft, updateDraft, saveDraft };
}
