"use server";

import { revalidatePath } from "next/cache";
import {
  completeDevelopmentLesson,
  enrollDevelopmentCourse,
  saveDevelopmentLessonProgress,
  submitDevelopmentQuiz,
} from "@/features/learning/learning-service";

export async function enrollInCourse(slug: string) {
  const result = await enrollDevelopmentCourse(slug);
  if (result.ok) {
    revalidatePath("/learn/courses");
    revalidatePath("/learn/my-courses");
    revalidatePath(`/learn/courses/${slug}`);
  }
  return result;
}

export async function markLessonComplete(slug: string) {
  const result = await completeDevelopmentLesson(slug);
  if (result.ok) {
    revalidatePath("/learn/courses");
    revalidatePath("/learn/my-courses");
    revalidatePath("/learn/roadmap");
  }
  return result;
}

export async function saveLessonProgress(slug: string, input: unknown) {
  const result = await saveDevelopmentLessonProgress(slug, input);
  return result;
}

export async function submitQuiz(slug: string, input: unknown) {
  const result = await submitDevelopmentQuiz(slug, input);
  return result;
}
