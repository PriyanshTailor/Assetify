"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Save,
  VideoOff,
} from "lucide-react";
import { saveLessonProgress } from "@/features/learning/actions";
import type { LearningLesson } from "@/features/learning/learning-types";

export function LessonStudyPanel({
  lesson,
  enrolled,
}: {
  lesson: LearningLesson;
  enrolled: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const positionRef = useRef(lesson.progress?.videoPositionSec ?? 0);
  const lastSavedPosition = useRef(lesson.progress?.videoPositionSec ?? 0);
  const savingRef = useRef(false);
  const saveQueue = useRef<{
    videoPositionSec: number;
    studyNotes: string;
    bookmarked: boolean;
  } | null>(null);
  const confirmedBookmark = useRef(lesson.progress?.bookmarked ?? false);
  const [notes, setNotes] = useState(lesson.progress?.studyNotes ?? "");
  const [bookmarked, setBookmarked] = useState(
    lesson.progress?.bookmarked ?? false,
  );
  const [savedVersion, setSavedVersion] = useState(
    lesson.progress?.version ?? 0,
  );
  const [status, setStatus] = useState("");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !lesson.videoUrl) return;
    const restore = () => {
      const max = Number.isFinite(video.duration)
        ? Math.max(video.duration - 1, 0)
        : 0;
      video.currentTime = Math.min(positionRef.current, max);
    };
    video.addEventListener("loadedmetadata", restore);
    return () => video.removeEventListener("loadedmetadata", restore);
  }, [lesson.videoUrl]);

  function save(snapshot?: {
    videoPositionSec?: number;
    notes?: string;
    bookmarked?: boolean;
  }) {
    if (!enrolled) return;
    const videoPositionSec = snapshot?.videoPositionSec ?? positionRef.current;
    const studyNotes = snapshot?.notes ?? notes;
    const nextBookmark = snapshot?.bookmarked ?? bookmarked;
    const request = {
      videoPositionSec,
      studyNotes,
      bookmarked: nextBookmark,
    };
    if (savingRef.current) {
      saveQueue.current = request;
      return;
    }
    savingRef.current = true;
    startTransition(async () => {
      try {
        const result = await saveLessonProgress(lesson.slug, request);
        if (result.ok) {
          setSavedVersion(result.progress.version);
          lastSavedPosition.current = result.progress.videoPositionSec;
          confirmedBookmark.current = result.progress.bookmarked;
          setBookmarked(result.progress.bookmarked);
          setStatus(`Saved · version ${result.progress.version}`);
        } else {
          if (snapshot?.bookmarked !== undefined)
            setBookmarked(confirmedBookmark.current);
          setStatus(result.message);
        }
      } catch {
        if (snapshot?.bookmarked !== undefined)
          setBookmarked(confirmedBookmark.current);
        setStatus("Could not save this update. Try again.");
      } finally {
        savingRef.current = false;
        const queued = saveQueue.current;
        saveQueue.current = null;
        if (queued) {
          window.setTimeout(() => {
            save({
              videoPositionSec: queued.videoPositionSec,
              notes: queued.studyNotes,
              bookmarked: queued.bookmarked,
            });
          }, 0);
        }
      }
    });
  }

  useEffect(() => {
    if (!enrolled || notes === (lesson.progress?.studyNotes ?? "")) return;
    const timeout = window.setTimeout(() => save({ notes }), 700);
    return () => window.clearTimeout(timeout);
    // The debounce follows note edits; server responses do not change the draft.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notes, enrolled]);

  const videoLesson =
    lesson.lessonType === "video" || lesson.lessonType === "video_reading";
  const readingLesson =
    lesson.lessonType === "reading" || lesson.lessonType === "video_reading";

  return (
    <div className="lesson-study-content">
      <section className="learning-detail-panel lesson-objectives-panel">
        <div className="lesson-reading-heading">
          <div>
            <p className="learning-eyebrow">LESSON OBJECTIVES</p>
            <h3>What you’ll work through</h3>
          </div>
          {enrolled && (
            <button
              type="button"
              className="lesson-bookmark-button"
              aria-pressed={bookmarked}
              disabled={pending}
              onClick={() => save({ bookmarked: !bookmarked })}
            >
              {bookmarked ? (
                <BookmarkCheck size={16} />
              ) : (
                <Bookmark size={16} />
              )}
              {bookmarked ? "Bookmarked" : "Bookmark lesson"}
            </button>
          )}
        </div>
        <ul className="learning-objectives">
          {lesson.objectives.map((objective) => (
            <li key={objective}>
              <CheckCircle2 size={16} />
              {objective}
            </li>
          ))}
        </ul>
      </section>

      {videoLesson && (
        <section className="lesson-player-video" aria-label="Lesson video">
          {lesson.videoUrl ? (
            <video
              ref={videoRef}
              controls
              preload="metadata"
              playsInline
              onTimeUpdate={(event) => {
                const current = Math.floor(event.currentTarget.currentTime);
                positionRef.current = current;
                if (
                  enrolled &&
                  Math.abs(current - lastSavedPosition.current) >= 10
                ) {
                  save({ videoPositionSec: current });
                }
              }}
              onPause={(event) => {
                const current = Math.floor(event.currentTarget.currentTime);
                positionRef.current = current;
                if (enrolled) save({ videoPositionSec: current });
              }}
              onSeeked={(event) => {
                const current = Math.floor(event.currentTarget.currentTime);
                positionRef.current = current;
                if (enrolled) save({ videoPositionSec: current });
              }}
              aria-label={`${lesson.title} video`}
            >
              <source src={lesson.videoUrl} />
              Your browser does not support the video element.
            </video>
          ) : (
            <div className="lesson-video-unavailable" role="status">
              <VideoOff size={25} />
              <strong>Video source not connected</strong>
              <span>
                The video player will use the published lesson source when one
                is configured.
              </span>
              {lesson.videoDurationSec && (
                <small>
                  Video duration: {Math.ceil(lesson.videoDurationSec / 60)}{" "}
                  minutes
                </small>
              )}
            </div>
          )}
          {enrolled && (
            <span className="lesson-video-resume">
              <Clock3 size={13} />
              Resume position:{" "}
              {Math.floor((lesson.progress?.videoPositionSec ?? 0) / 60)}:
              {String((lesson.progress?.videoPositionSec ?? 0) % 60).padStart(
                2,
                "0",
              )}
            </span>
          )}
        </section>
      )}

      {readingLesson && (
        <section className="learning-detail-panel lesson-reading-panel">
          <div className="lesson-reading-heading">
            <div>
              <p className="learning-eyebrow">READING</p>
              <h3>{lesson.title}</h3>
            </div>
          </div>
          <p>
            {lesson.bodyMarkdown ??
              "Lesson reading content will appear here when the published content service is connected."}
          </p>
          {lesson.takeaways.length > 0 && (
            <div className="lesson-takeaways">
              <h4>Key takeaways</h4>
              <ul>
                {lesson.takeaways.map((takeaway) => (
                  <li key={takeaway}>
                    <CheckCircle2 size={15} />
                    {takeaway}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {!readingLesson && lesson.takeaways.length > 0 && (
        <section className="learning-detail-panel lesson-takeaways">
          <h4>Key takeaways</h4>
          <ul>
            {lesson.takeaways.map((takeaway) => (
              <li key={takeaway}>
                <CheckCircle2 size={15} />
                {takeaway}
              </li>
            ))}
          </ul>
        </section>
      )}

      {lesson.conceptReferences.length > 0 && (
        <section className="learning-detail-panel lesson-reference-panel">
          <p className="learning-eyebrow">CONCEPT REFERENCES</p>
          <h3>Concepts in this lesson</h3>
          <ul>
            {lesson.conceptReferences.map((concept) => (
              <li key={concept.code}>
                <strong>{concept.name}</strong>
                {concept.description && <span>{concept.description}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
      {lesson.statutoryReferences.length > 0 && (
        <section className="learning-detail-panel lesson-reference-panel">
          <p className="learning-eyebrow">STATUTORY REFERENCES</p>
          <h3>Sources to review</h3>
          <ul>
            {lesson.statutoryReferences.map((reference) => (
              <li key={reference.label}>
                <strong>{reference.label}</strong>
                {reference.url && (
                  <a
                    href={reference.url}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    Open source <ExternalLink size={13} />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="learning-detail-panel lesson-notes-panel">
        <div className="lesson-reading-heading">
          <div>
            <p className="learning-eyebrow">PRIVATE STUDY NOTES</p>
            <h3>Your notes</h3>
          </div>
          <span aria-live="polite">
            {pending
              ? "Saving…"
              : status ||
                (savedVersion
                  ? `Saved · version ${savedVersion}`
                  : "Not saved yet")}
          </span>
        </div>
        <label>
          <span className="sr-only">Personal study notes</span>
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            maxLength={5000}
            disabled={!enrolled}
            placeholder={
              enrolled
                ? "Write a note to help you remember this lesson…"
                : "Enrol in this course to save private notes."
            }
          />
        </label>
        {enrolled && (
          <div className="lesson-notes-footer">
            <small>
              {notes.length}/5000 characters · Saved to your lesson progress
            </small>
            <button
              type="button"
              className="learning-outline-button"
              disabled={pending}
              onClick={() => save()}
            >
              <Save size={14} />
              Save note
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
