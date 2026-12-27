import { Router } from "express";
import { z } from "zod";
import { getDb, toObjectId, toDecimal } from "../config/db.js";
import { requireAuth, optionalAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { awardXp } from "../services/xp.service.js";
import { AppError, asyncHandler, sendSuccess, serializeDoc } from "../utils/response.js";

const router = Router();

router.get(
  "/courses",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const filter = { status: "published" };
    if (req.query.assetClass) filter.assetClass = req.query.assetClass;
    if (req.query.level) filter.level = req.query.level;
    if (req.query.format) filter.format = req.query.format;
    if (req.query.q) filter.title = { $regex: String(req.query.q), $options: "i" };
    const courses = await getDb().collection("courses").find(filter).sort({ createdAt: -1 }).toArray();
    return sendSuccess(res, serializeDoc(courses));
  })
);

router.get(
  "/courses/:slug",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const db = getDb();
    const course = await db.collection("courses").findOne({ slug: req.params.slug, status: "published" });
    if (!course) throw new AppError(404, "COURSE_NOT_FOUND", "Course not found.");
    const lessons = await db.collection("lessons").find({ courseId: course._id, status: "published" }).sort({ sortOrder: 1 }).toArray();
    let enrollment = null;
    if (req.user) {
      enrollment = await db.collection("enrollments").findOne({ userId: req.user._id, courseId: course._id });
    }
    return sendSuccess(res, { course: serializeDoc(course), lessons: serializeDoc(lessons), enrollment: serializeDoc(enrollment) });
  })
);

router.post(
  "/courses/:slug/enroll",
  requireAuth,
  asyncHandler(async (req, res) => {
    const db = getDb();
    const course = await db.collection("courses").findOne({ slug: req.params.slug, status: "published" });
    if (!course) throw new AppError(404, "COURSE_NOT_FOUND", "Course not found.");
    const now = new Date();
    const doc = {
      userId: req.user._id,
      courseId: course._id,
      status: "in_progress",
      completedLessonsCount: 0,
      totalLessonsCount: course.lessonCount || 0,
      progressPct: toDecimal(0),
      lastLessonId: null,
      startedAt: now,
      completedAt: null,
      updatedAt: now
    };
    await db.collection("enrollments").updateOne({ userId: req.user._id, courseId: course._id }, { $setOnInsert: doc }, { upsert: true });
    const saved = await db.collection("enrollments").findOne({ userId: req.user._id, courseId: course._id });
    return sendSuccess(res, serializeDoc(saved), 201);
  })
);

router.get(
  "/lessons/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid lesson ID.");
    const db = getDb();
    const lesson = await db.collection("lessons").findOne({ _id: id });
    if (!lesson) throw new AppError(404, "LESSON_NOT_FOUND", "Lesson not found.");
    const progress = await db.collection("lesson_progress").findOne({ userId: req.user._id, lessonId: id });
    return sendSuccess(res, { lesson: serializeDoc(lesson), progress: serializeDoc(progress) });
  })
);

const progressSchema = z.object({
  status: z.enum(["not_started", "in_progress", "completed"]).optional(),
  videoPositionSec: z.number().int().min(0).optional(),
  studyNotes: z.string().max(10000).optional(),
  bookmarked: z.boolean().optional()
});

router.patch(
  "/lessons/:id/progress",
  requireAuth,
  validate(progressSchema),
  asyncHandler(async (req, res) => {
    const lessonId = toObjectId(req.params.id);
    if (!lessonId) throw new AppError(400, "INVALID_ID", "Invalid lesson ID.");
    const db = getDb();
    const lesson = await db.collection("lessons").findOne({ _id: lessonId });
    if (!lesson) throw new AppError(404, "LESSON_NOT_FOUND", "Lesson not found.");
    const now = new Date();
    const $set = { ...req.body, courseId: lesson.courseId, serverUpdatedAt: now };
    if (req.body.status === "completed") $set.completedAt = now;
    const updated = await db.collection("lesson_progress").findOneAndUpdate(
      { userId: req.user._id, lessonId },
      { $set, $inc: { version: 1 } },
      { upsert: true, returnDocument: "after" }
    );
    let xpResult = null;
    if (req.body.status === "completed" && lesson.xpReward > 0) {
      xpResult = await awardXp({
        userId: req.user._id,
        amount: lesson.xpReward,
        sourceType: "lesson",
        sourceId: lesson._id,
        description: `Completed lesson: ${lesson.title}`,
        idempotencyKey: `lesson:${req.user._id}:${lesson._id}`
      });
    }
    return sendSuccess(res, { progress: serializeDoc(updated), xp: xpResult });
  })
);

router.get(
  "/quizzes/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid quiz ID.");
    const quiz = await getDb().collection("quizzes").findOne(
      { _id: id },
      { projection: { "questions.correctOptionKey": 0 } }
    );
    if (!quiz) throw new AppError(404, "QUIZ_NOT_FOUND", "Quiz not found.");
    return sendSuccess(res, serializeDoc(quiz));
  })
);

const attemptSchema = z.object({
  answers: z.array(z.object({ questionId: z.string(), selectedKey: z.string() })).min(1),
  clientMutationId: z.string().optional()
});

router.post(
  "/quizzes/:id/attempts",
  requireAuth,
  validate(attemptSchema),
  asyncHandler(async (req, res) => {
    const quizId = toObjectId(req.params.id);
    if (!quizId) throw new AppError(400, "INVALID_ID", "Invalid quiz ID.");
    const db = getDb();
    const quiz = await db.collection("quizzes").findOne({ _id: quizId });
    if (!quiz) throw new AppError(404, "QUIZ_NOT_FOUND", "Quiz not found.");

    const keyMap = new Map((quiz.questions || []).map((q) => [String(q.questionId), q]));
    let correct = 0;
    const graded = req.body.answers.map((a) => {
      const q = keyMap.get(a.questionId);
      const isCorrect = Boolean(q && q.correctOptionKey === a.selectedKey);
      if (isCorrect) correct++;
      return { questionId: a.questionId, selectedKey: a.selectedKey, isCorrect, explanation: q?.explanation || null };
    });
    const maxScore = (quiz.questions || []).length || graded.length;
    const scorePct = maxScore > 0 ? Math.round((correct / maxScore) * 10000) / 100 : 0;
    const passed = scorePct >= (quiz.passingScorePct || 80);

    const attempt = {
      userId: req.user._id,
      quizId,
      score: correct,
      maxScore,
      scorePct: toDecimal(scorePct),
      passed,
      xpAwarded: passed ? quiz.xpReward || 0 : 0,
      answers: graded,
      clientMutationId: req.body.clientMutationId || req.headers["x-idempotency-key"] || null,
      attemptedAt: new Date()
    };
    const { insertedId } = await db.collection("quiz_attempts").insertOne(attempt);
    let xpResult = null;
    if (passed && quiz.xpReward > 0) {
      xpResult = await awardXp({
        userId: req.user._id,
        amount: quiz.xpReward,
        sourceType: "quiz",
        sourceId: quizId,
        description: `Passed quiz: ${quiz.title}`,
        idempotencyKey: `quiz:${req.user._id}:${quizId}`
      });
    }
    return sendSuccess(res, { attempt: serializeDoc({ _id: insertedId, ...attempt }), xp: xpResult }, 201);
  })
);

router.get(
  "/mastery",
  requireAuth,
  asyncHandler(async (req, res) => {
    const docs = await getDb()
      .collection("user_concept_mastery")
      .find({ userId: req.user._id })
      .sort({ nextReviewAt: 1 })
      .toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

export default router;
