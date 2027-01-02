import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPublishedQuiz } from "@/features/learning/learning-service";
import { QuizEngine } from "@/features/learning/quiz-engine";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublishedQuiz(slug);
  return {
    title: data?.quiz.title ?? "Quiz",
    description: "ASSETIFY learning quiz",
  };
}

export default async function QuizPage({ params }: Props) {
  const { slug } = await params;
  const data = await getPublishedQuiz(slug);
  if (!data) notFound();
  return (
    <div className="learning-page">
      <Link href="/learn/my-courses" className="learning-back-link">
        <ArrowLeft size={14} />
        My courses
      </Link>
      <QuizEngine
        quiz={data.quiz}
        initialHistory={data.history}
        courseSlug={data.courseSlug}
      />
    </div>
  );
}
