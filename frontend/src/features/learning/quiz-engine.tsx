"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { submitQuiz } from "@/features/learning/actions";
import type {
  LearningQuiz,
  QuizAttemptSummary,
  QuizSubmissionResult,
} from "@/features/learning/learning-types";

const quizTypeNames = {
  quick_check: "Quick check",
  module_quiz: "Module quiz",
  spaced_repetition: "Spaced repetition",
} as const;

export function QuizEngine({
  quiz,
  initialHistory,
  courseSlug,
}: {
  quiz: LearningQuiz;
  initialHistory: QuizAttemptSummary[];
  courseSlug: string;
}) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submission, setSubmission] = useState<QuizSubmissionResult | null>(
    null,
  );
  const [history, setHistory] = useState(initialHistory);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const question = quiz.questions[questionIndex];
  const selectedCount = Object.keys(answers).length;

  function submit() {
    if (selectedCount !== quiz.questionCount || pending) return;
    setError("");
    startTransition(async () => {
      try {
        const result = await submitQuiz(quiz.slug, {
          clientMutationId: crypto.randomUUID(),
          answers: quiz.questions.map((item) => ({
            questionId: item.questionId,
            selectedKey: answers[item.questionId],
          })),
        });
        if (!result.ok) {
          setError(result.message);
          return;
        }
        setSubmission(result.submission);
        setHistory((current) =>
          [
            {
              id: result.submission.attemptId,
              score: result.submission.score,
              maxScore: result.submission.maxScore,
              scorePct: result.submission.scorePct,
              passed: result.submission.passed,
              xpAwarded: result.submission.xpAwarded,
              attemptedAt: result.submission.attemptedAt,
            },
            ...current.filter(
              (item) => item.id !== result.submission.attemptId,
            ),
          ].slice(0, 10),
        );
      } catch {
        setError(
          "The quiz could not be submitted. Your selected answers are still here; try again.",
        );
      }
    });
  }

  function retry() {
    setSubmission(null);
    setAnswers({});
    setQuestionIndex(0);
    setError("");
  }

  return (
    <div className="quiz-engine">
      <header className="quiz-engine-heading">
        <div>
          <p className="learning-eyebrow">
            {quizTypeNames[quiz.quizType].toUpperCase()}
          </p>
          <h2>{quiz.title}</h2>
          <p>
            {quiz.questionCount} questions · Pass mark {quiz.passingScorePct}% ·
            Up to {quiz.xpReward} XP
          </p>
        </div>
        <span className="quiz-sample-pill">Development quiz preview</span>
      </header>

      {!submission ? (
        <section className="learning-detail-panel quiz-question-panel">
          <div className="quiz-progress-row">
            <span>
              Question {questionIndex + 1} of {quiz.questionCount}
            </span>
            <span>{selectedCount} answered</span>
          </div>
          <div
            className="quiz-progress-track"
            role="progressbar"
            aria-label="Quiz progress"
            aria-valuemin={0}
            aria-valuemax={quiz.questionCount}
            aria-valuenow={questionIndex + 1}
          >
            <span
              style={{
                width: `${((questionIndex + 1) / quiz.questionCount) * 100}%`,
              }}
            />
          </div>
          <div className="quiz-question-nav" aria-label="Choose a question">
            {quiz.questions.map((item, index) => (
              <button
                type="button"
                key={item.questionId}
                className={index === questionIndex ? "is-current" : ""}
                aria-current={index === questionIndex ? "step" : undefined}
                aria-label={`Question ${index + 1}${answers[item.questionId] ? ", answered" : ", unanswered"}`}
                onClick={() => setQuestionIndex(index)}
              >
                {answers[item.questionId] ? (
                  <CheckCircle2 size={14} />
                ) : (
                  <Circle size={14} />
                )}
                {index + 1}
              </button>
            ))}
          </div>
          <fieldset className="quiz-options">
            <legend>{question.stem}</legend>
            {question.options.map((option) => (
              <label
                className={`quiz-option${answers[question.questionId] === option.key ? " is-selected" : ""}`}
                key={option.key}
              >
                <input
                  type="radio"
                  name={`answer-${question.questionId}`}
                  value={option.key}
                  checked={answers[question.questionId] === option.key}
                  onChange={() =>
                    setAnswers((current) => ({
                      ...current,
                      [question.questionId]: option.key,
                    }))
                  }
                />
                <span>{option.text}</span>
              </label>
            ))}
          </fieldset>
          {error && (
            <p className="quiz-error" role="alert">
              {error}
            </p>
          )}
          <div className="quiz-question-actions">
            <button
              type="button"
              className="learning-outline-button"
              disabled={questionIndex === 0}
              onClick={() =>
                setQuestionIndex((current) => Math.max(current - 1, 0))
              }
            >
              <ArrowLeft size={14} />
              Previous
            </button>
            {questionIndex < quiz.questionCount - 1 ? (
              <button
                type="button"
                className="ui-button ui-button-primary"
                onClick={() =>
                  setQuestionIndex((current) =>
                    Math.min(current + 1, quiz.questionCount - 1),
                  )
                }
              >
                Next question <ArrowRight size={14} />
              </button>
            ) : (
              <button
                type="button"
                className="ui-button ui-button-primary"
                disabled={selectedCount !== quiz.questionCount || pending}
                onClick={submit}
              >
                {pending ? "Evaluating…" : "Submit answers"}
                <ArrowRight size={14} />
              </button>
            )}
          </div>
          <p className="quiz-security-note">
            Answers are evaluated by the development server adapter. Score and
            pass status are not accepted from the browser.
          </p>
        </section>
      ) : (
        <section
          className="learning-detail-panel quiz-result-panel"
          aria-live="polite"
        >
          <div
            className={`quiz-result-mark${submission.passed ? " is-passed" : " is-failed"}`}
          >
            {submission.passed ? (
              <CheckCircle2 size={25} />
            ) : (
              <XCircle size={25} />
            )}
          </div>
          <p className="learning-eyebrow">QUIZ RESULT</p>
          <h2>
            {submission.passed
              ? "You passed this review."
              : "Keep practising these concepts."}
          </h2>
          <p className="quiz-score">
            {submission.score}/{submission.maxScore} correct ·{" "}
            {submission.scorePct}%
          </p>
          {submission.xpAwarded > 0 ? (
            <span className="quiz-xp-result">
              <Sparkles size={15} />
              {submission.xpAwarded} XP awarded
            </span>
          ) : (
            <p className="quiz-no-xp">
              No additional XP was awarded for this attempt.
            </p>
          )}
          <div className="quiz-review-list">
            {submission.review.map((item, index) => (
              <article
                className={`quiz-review-item${item.isCorrect ? " is-correct" : " is-incorrect"}`}
                key={item.questionId}
              >
                <h3>
                  {index + 1}. {item.stem}
                </h3>
                <p>
                  Your answer:{" "}
                  {
                    item.options.find(
                      (option) => option.key === item.selectedKey,
                    )?.text
                  }
                </p>
                {!item.isCorrect && (
                  <p>
                    Correct answer:{" "}
                    {
                      item.options.find(
                        (option) => option.key === item.correctOptionKey,
                      )?.text
                    }
                  </p>
                )}
                <p className="quiz-explanation">{item.explanation}</p>
              </article>
            ))}
          </div>
          <div className="quiz-question-actions">
            <button
              type="button"
              className="learning-outline-button"
              onClick={retry}
            >
              <RotateCcw size={14} />
              Retry quiz
            </button>
            <Link
              href={`/learn/courses/${courseSlug}`}
              className="ui-button ui-button-primary"
            >
              Return to course <ArrowRight size={14} />
            </Link>
          </div>
        </section>
      )}

      <section className="learning-detail-panel quiz-history-panel">
        <p className="learning-eyebrow">YOUR ATTEMPTS</p>
        <h3>Attempt history</h3>
        {history.length ? (
          <ol>
            {history.map((attempt) => (
              <li key={attempt.id}>
                <span>{new Date(attempt.attemptedAt).toLocaleString()}</span>
                <strong>
                  {attempt.score}/{attempt.maxScore} · {attempt.scorePct}%
                </strong>
                <em className={attempt.passed ? "is-passed" : "is-failed"}>
                  {attempt.passed ? "Passed" : "Try again"}
                </em>
                {attempt.xpAwarded > 0 && (
                  <small>+{attempt.xpAwarded} XP</small>
                )}
              </li>
            ))}
          </ol>
        ) : (
          <p>No attempts yet. Your result will appear here after submission.</p>
        )}
      </section>
    </div>
  );
}
