import { useState } from "react";
import Spinner from "../components/Spinner";
import { useQuizData } from "../hooks/useQuiz";
import type { QuizWord } from "../types";
import QuizRunner from "./quiz/QuizRunner";
import QuizSetup, { type QuizConfig } from "./quiz/QuizSetup";

export default function QuizPage() {
  const { data: lists, isLoading } = useQuizData();
  const [session, setSession] = useState<{ words: QuizWord[]; config: QuizConfig } | null>(null);

  if (isLoading) return <Spinner />;
  if (!lists) return <p>Couldn't load word lists.</p>;

  if (session) {
    return (
      <QuizRunner
        words={session.words}
        config={session.config}
        onFinish={() => setSession(null)}
      />
    );
  }

  function handleStart(config: QuizConfig) {
    const words = lists!
      .filter((list) => config.listIds.includes(list.listId))
      .flatMap((list) => list.words);
    setSession({ words, config });
  }

  return <QuizSetup lists={lists} onStart={handleStart} />;
}
