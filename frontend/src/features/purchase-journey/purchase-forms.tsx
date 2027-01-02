"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pause, Play, Check, LoaderCircle } from "lucide-react";
import { assetClassLabels, purchaseAssetClasses, journeyStages, type JourneyStatus } from "./purchase-types";
import { completePurchaseTaskAction, createJourneyAction, createPurchaseTaskAction, updateJourneyStatusAction, updatePurchaseTaskNotesAction } from "./actions";

export function NewJourneyForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  return <form className="purchase-form" action={(form) => startTransition(async () => {
    setError("");
    const result = await createJourneyAction({ title: form.get("title"), assetClass: form.get("assetClass"), dueDate: form.get("dueDate"), dealCheckId: form.get("dealCheckId") });
    if (result.ok) router.push(`/purchase-journey/${result.id}`); else setError(result.message);
  })}>
    <label>Journey name<input name="title" required minLength={3} maxLength={100} placeholder="e.g. First home purchase" /></label>
    <label>Asset class<select name="assetClass" defaultValue="real_estate">{purchaseAssetClasses.map((value) => <option key={value} value={value}>{assetClassLabels[value]}</option>)}</select></label>
    <label>Target date <span className="purchase-optional">(optional)</span><input type="date" name="dueDate" /></label>
    <label>Linked Deal Check ID <span className="purchase-optional">(optional)</span><input name="dealCheckId" maxLength={80} placeholder="Paste an existing report ID" /></label>
    <p className="purchase-form-hint">Six guided stages will be ready for you to add tasks and dates. Journey data is stored in this development session only.</p>
    {error && <p className="purchase-error" role="alert">{error}</p>}
    <button className="purchase-primary" disabled={pending}>{pending ? <LoaderCircle size={17} className="purchase-spin" /> : <Plus size={17} />} Create journey</button>
  </form>;
}

export function JourneyStatusButton({ id, status, canManage = true }: { id: string; status: JourneyStatus; canManage?: boolean }) {
  const [pending, startTransition] = useTransition();
  const next = status === "paused" ? "active" : "paused";
  return <button className="purchase-secondary" disabled={!canManage || pending || status === "completed" || status === "cancelled"} onClick={() => startTransition(() => void updateJourneyStatusAction(id, next))}>
    {status === "paused" ? <Play size={15} /> : <Pause size={15} />}{status === "paused" ? "Resume" : "Pause journey"}
  </button>;
}

export function AddTaskForm({ journeyId, currentStage, disabled }: { journeyId: string; currentStage: number; disabled: boolean }) {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  return <form className="purchase-add-task" action={(form) => startTransition(async () => {
    setError("");
    const result = await createPurchaseTaskAction({ journeyId, stageNumber: form.get("stageNumber"), title: form.get("title"), description: form.get("description"), dueDate: form.get("dueDate"), reminder: form.get("reminder") });
    if (!result.ok) setError(result.message);
  })}>
    <h3><Plus size={16} /> Add a task</h3>
    <fieldset disabled={disabled || pending}>
      <label>Stage<select name="stageNumber" defaultValue={String(currentStage)}>{journeyStages.map((stage) => <option key={stage.number} value={stage.number}>{stage.number}. {stage.title}</option>)}</select></label>
      <label>Task<input name="title" required minLength={2} maxLength={100} placeholder="What needs to be done?" /></label>
      <label>Due date<input name="dueDate" type="date" /></label>
      <label>Reminder<select name="reminder"><option value="none">No reminder</option><option value="daily">Daily</option><option value="weekly">Weekly</option></select></label>
      <label className="purchase-wide">Description<textarea name="description" maxLength={500} rows={2} /></label>
      <button className="purchase-primary" type="submit"><Plus size={16} /> Add task</button>
    </fieldset>
    {error && <p className="purchase-error" role="alert">{error}</p>}
  </form>;
}

export function TaskControls({ journeyId, taskId, completed, notes, disabled }: { journeyId: string; taskId: string; completed: boolean; notes: string; disabled: boolean }) {
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  return <div className="purchase-task-controls">
    <button className={completed ? "purchase-task-done" : "purchase-task-toggle"} disabled={disabled || pending} onClick={() => startTransition(() => void completePurchaseTaskAction(journeyId, taskId))}>
      <Check size={15} /> {completed ? "Completed · reopen" : "Mark complete"}
    </button>
    <form action={(form) => startTransition(async () => {
      const result = await updatePurchaseTaskNotesAction(journeyId, taskId, String(form.get("notes") ?? ""));
      setSaved(result.ok);
    })}>
      <label className="sr-only" htmlFor={`task-notes-${taskId}`}>Private task notes</label>
      <textarea id={`task-notes-${taskId}`} name="notes" maxLength={2000} defaultValue={notes} placeholder="Private notes for this task" rows={2} disabled={disabled} />
      <button className="purchase-text-button" disabled={disabled || pending}>{pending ? "Saving…" : saved ? "Saved" : "Save notes"}</button>
    </form>
  </div>;
}
