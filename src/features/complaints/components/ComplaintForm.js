"use client";

import { useActionState, useEffect, useState, startTransition } from "react";
import { z } from "zod";
import Field from "@/components/ui/Field";
import Button from "@/components/ui/Button";
import { complaintSchema } from "../schemas";
import { createComplaint } from "../actions";
import { useDraftStore } from "../store/draftStore";
import { useGeolocation } from "../hooks/useGeolocation";
import ImageDropzone from "./ImageDropzone";
import LivePreview from "./LivePreview";

function Counter({ value, max }) {
  const near = value > max * 0.9;
  return <span className={`text-xs ${near ? "text-amber-600" : "text-slate-400"}`}>{value}/{max}</span>;
}

export default function ComplaintForm() {
  const [state, formAction, pending] = useActionState(createComplaint, { ok: false });
  const [clientErrors, setClientErrors] = useState({});
  const [file, setFile] = useState(null);

  // Controlled text fields backed by the Zustand draft store.
  const draft = useDraftStore((s) => s.draft);
  const setField = useDraftStore((s) => s.setField);
  const setLocation = useDraftStore((s) => s.setLocation);
  const resetDraft = useDraftStore((s) => s.reset);
  const geo = useGeolocation();

  // Load the saved draft once on the client.
  useEffect(() => {
    useDraftStore.persist.rehydrate();
  }, []);

  // When the browser returns coordinates, copy them into the draft.
  useEffect(() => {
    if (geo.coords) setLocation(geo.coords.latitude.toFixed(6), geo.coords.longitude.toFixed(6));
  }, [geo.coords, setLocation]);

  function onChange(e) {
    setField(e.target.name, e.target.value);
    // Clear a field's error as soon as the user edits it.
    if (clientErrors[e.target.name]) setClientErrors(({ [e.target.name]: _, ...rest }) => rest);
  }

  function onFile(next) {
    setFile(next);
    if (clientErrors.image) setClientErrors(({ image: _, ...rest }) => rest);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (file) formData.set("image", file); // dropped files aren't in the <input>
    const result = complaintSchema.safeParse({ ...draft, image: formData.get("image") });
    if (!result.success) {
      setClientErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setClientErrors({});
    startTransition(() => formAction(formData));
  }

  const errors = { ...state.errors, ...clientErrors };

  // Derived progress (no extra state): which sections are filled in?
  const steps = [
    ["Title", draft.title.trim().length >= 5],
    ["Description", draft.description.trim().length >= 20],
    ["Location", Boolean(draft.latitude && draft.longitude)],
    ["Photo", Boolean(file)],
  ];
  const done = steps.filter(([, ok]) => ok).length;
  const hasDraft = draft.title || draft.description;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={handleSubmit} noValidate aria-busy={pending}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
        {/* Progress indicator */}
        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600">{done} of {steps.length} sections complete</span>
            {hasDraft && (
              <button type="button" onClick={() => { resetDraft(); onFile(null); setClientErrors({}); }}
                className="text-slate-400 hover:text-red-600">
                Clear draft
              </button>
            )}
          </div>
          <div className="h-1.5 rounded-full bg-slate-100" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={done} aria-label="Form completion">
            <div className="h-1.5 rounded-full bg-green-600 transition-all duration-500" style={{ width: `${(done / steps.length) * 100}%` }} />
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
            {steps.map(([label, ok]) => (
              <li key={label} className={`transition-colors ${ok ? "text-green-700" : "text-slate-400"}`}>
                {ok ? "✓" : "○"} {label}
              </li>
            ))}
          </ul>
        </div>

        {state.message && (
          <p role="alert" className="animate-fade-in rounded-md bg-red-50 p-3 text-sm text-red-700">{state.message}</p>
        )}

        <Field label="Title" name="title" value={draft.title} onChange={onChange} error={errors.title}
          placeholder="e.g. Large pothole near bus stop" maxLength={100} required
          counter={<Counter value={draft.title.length} max={100} />} />

        <Field as="textarea" rows={5} label="Description" name="description" value={draft.description}
          onChange={onChange} error={errors.description} maxLength={1000} required
          placeholder="What is the problem, where exactly, and since when?"
          counter={<Counter value={draft.description.length} max={1000} />}
          hint="Tip: words like “danger” or “accident” raise the priority." />

        <fieldset className="rounded-lg border border-slate-200 p-4">
          <legend className="px-1 text-sm font-medium text-slate-700">Location</legend>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <Button type="button" variant="secondary" onClick={geo.request} disabled={geo.loading}>
              <span aria-hidden="true" className={geo.loading ? "animate-pulse" : ""}>📍</span>
              {geo.loading ? "Locating…" : "Use my current location"}
            </Button>
            {geo.coords && <span className="animate-fade-in text-xs text-green-700">✓ Location captured</span>}
            {geo.error && <span className="text-xs text-red-600">{geo.error} – enter coordinates manually.</span>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Latitude" name="latitude" inputMode="decimal" value={draft.latitude} onChange={onChange} error={errors.latitude} placeholder="28.6139" />
            <Field label="Longitude" name="longitude" inputMode="decimal" value={draft.longitude} onChange={onChange} error={errors.longitude} placeholder="77.2090" />
          </div>
          <Field className="mt-4" label="Address / landmark (optional)" name="address" value={draft.address} onChange={onChange} error={errors.address} />
          {draft.latitude && draft.longitude && (
            <a className="mt-2 inline-block text-xs text-blue-700 underline" target="_blank" rel="noreferrer"
              href={`https://www.openstreetmap.org/?mlat=${draft.latitude}&mlon=${draft.longitude}#map=17/${draft.latitude}/${draft.longitude}`}>
              Verify on map ↗
            </a>
          )}
        </fieldset>

        <ImageDropzone file={file} onChange={onFile} error={errors.image} />

        <Button type="submit" disabled={pending} className="w-full sm:w-auto">
          {pending && <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          {pending ? "Analysing photo & submitting…" : "Submit complaint"}
        </Button>
      </form>

      <div className="lg:sticky lg:top-20 lg:self-start">
        <LivePreview text={`${draft.title} ${draft.description}`} />
      </div>
    </div>
  );
}
