import { useEffect, useRef, useState } from "react";
import { Box, BoxBody, BoxHead } from "../../components/Box";
import { useUploadAnswers } from "../../hooks/useQuiz";
import { QuizSession } from "../../lib/quiz";
import type { AnswerUpload, QuizWord } from "../../types";
import type { QuizConfig } from "./QuizSetup";

export default function QuizRunner({
  words,
  config,
  onFinish,
}: {
  words: QuizWord[];
  config: QuizConfig;
  onFinish: () => void;
}) {
  const sessionRef = useRef<QuizSession>(
    new QuizSession(words, config.algorithm, config.direction),
  );
  const session = sessionRef.current;

  const [, forceRender] = useState(0);
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [autoUpload, setAutoUpload] = useState(true);

  const pendingAnswers = useRef<AnswerUpload[]>([]);
  const [uploadedCount, setUploadedCount] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const uploadAnswers = useUploadAnswers();

  const item = session.current;

  useEffect(() => {
    if (config.answerMode !== "buttons" || !revealed || !item) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "j") rate(true);
      else if (e.key === "k") rate("unsure");
      else if (e.key === "l") rate(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.answerMode, revealed, item]);

  if (!item) {
    return (
      <Box>
        <BoxHead>
          <img src="/img/question.svg" alt="" />
          Test finished!
        </BoxHead>
        <BoxBody>
          <p>
            Uploaded {uploadedCount}/{totalAnswered} answers.
          </p>
          {uploadedCount < totalAnswered && (
            <button type="button" onClick={flushPending} style={{ marginTop: 8 }}>
              Upload remaining answers
            </button>
          )}{" "}
          <button type="button" onClick={onFinish} style={{ marginTop: 8 }}>
            Back to setup
          </button>
        </BoxBody>
      </Box>
    );
  }

  const prompt = item.direction === 1 ? item.word.language1 : item.word.language2;
  const expected = item.direction === 1 ? item.word.language2 : item.word.language1;

  function recordAnswer(correct: boolean) {
    pendingAnswers.current.push({
      wordId: item!.word.wordId,
      listId: item!.word.listId,
      correct,
      direction: item!.direction,
      type: config.answerMode === "text" ? 1 : 2,
    });
    setTotalAnswered((n) => n + 1);
    session.submitAnswer(correct);
    if (autoUpload) flushPending();
  }

  function flushPending() {
    const toUpload = pendingAnswers.current.slice(uploadedCount);
    if (toUpload.length === 0) return;
    uploadAnswers.mutate(toUpload, {
      onSuccess: () => setUploadedCount((n) => n + toUpload.length),
    });
  }

  function checkTextAnswer() {
    const normalize = (s: string) => (caseSensitive ? s.trim() : s.trim().toLowerCase());
    const correct = normalize(answer) === normalize(expected);
    setIsCorrect(correct);
    setSubmitted(true);
  }

  function acceptAnswer() {
    setIsCorrect(true);
  }

  function nextQuestion() {
    if (config.answerMode === "text") recordAnswer(isCorrect);
    setAnswer("");
    setSubmitted(false);
    setIsCorrect(false);
    setRevealed(false);
    forceRender((n) => n + 1);
  }

  function rate(rating: true | "unsure" | false) {
    recordAnswer(rating !== false);
    setRevealed(false);
    forceRender((n) => n + 1);
  }

  const progress = session.progress;

  return (
    <Box>
      <BoxHead>
        <img src="/img/question.svg" alt="" />
        Test — question {progress.asked + 1} ({progress.total} words selected)
      </BoxHead>
      <BoxBody>
        <table className="form-table" style={{ width: "100%" }}>
          <tbody>
            <tr>
              <td style={{ whiteSpace: "nowrap" }}>Prompt:</td>
              <td style={{ width: "100%", fontWeight: "bold", fontSize: "13pt" }}>{prompt}</td>
            </tr>

            {config.answerMode === "text" ? (
              <tr>
                <td>Answer:</td>
                <td>
                  {!submitted ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        checkTextAnswer();
                      }}
                    >
                      <input
                        type="text"
                        className="unremarkable"
                        style={{
                          width: "100%",
                          borderBottom: "1px solid #bbb",
                          fontSize: "13pt",
                          fontWeight: "bold",
                          padding: "2px 0",
                        }}
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        autoFocus
                        autoComplete="off"
                        spellCheck={false}
                      />
                    </form>
                  ) : (
                    <span style={{ color: isCorrect ? "#2e7d32" : "#c00101", fontWeight: "bold" }}>
                      {isCorrect ? "Correct!" : `Wrong — correct answer: ${expected}`}
                    </span>
                  )}
                </td>
              </tr>
            ) : (
              revealed && (
                <tr>
                  <td>Answer:</td>
                  <td style={{ fontWeight: "bold" }}>{expected}</td>
                </tr>
              )
            )}

            {item.word.comment && (
              <tr>
                <td>Comment:</td>
                <td>{item.word.comment}</td>
              </tr>
            )}
          </tbody>
        </table>

        <hr />

        {config.answerMode === "text" ? (
          <div>
            {!submitted ? (
              <button type="button" onClick={checkTextAnswer}>
                Check
              </button>
            ) : (
              <>
                {!isCorrect && (
                  <button type="button" onClick={acceptAnswer}>
                    Accept answer
                  </button>
                )}{" "}
                <button type="button" onClick={nextQuestion}>
                  Next
                </button>
              </>
            )}
            <p style={{ marginTop: 10 }}>
              <label>
                <input
                  type="checkbox"
                  checked={caseSensitive}
                  onChange={(e) => setCaseSensitive(e.target.checked)}
                />
                &nbsp;Case sensitive
              </label>
            </p>
          </div>
        ) : (
          <div>
            {!revealed ? (
              <button type="button" onClick={() => setRevealed(true)}>
                Show answer
              </button>
            ) : (
              <table style={{ width: "100%" }}>
                <tbody>
                  <tr>
                    <td style={{ width: "33%" }}>
                      <button type="button" style={{ width: "100%" }} onClick={() => rate(true)}>
                        (J) I know it
                      </button>
                    </td>
                    <td style={{ width: "33%" }}>
                      <button
                        type="button"
                        style={{ width: "100%" }}
                        onClick={() => rate("unsure")}
                      >
                        (K) Not sure
                      </button>
                    </td>
                    <td style={{ width: "33%" }}>
                      <button type="button" style={{ width: "100%" }} onClick={() => rate(false)}>
                        (L) No idea
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            )}
          </div>
        )}

        <hr />

        <p>
          <label>
            <input
              type="checkbox"
              checked={autoUpload}
              onChange={(e) => setAutoUpload(e.target.checked)}
            />
            &nbsp;Auto-upload answers
          </label>{" "}
          Uploaded {uploadedCount}/{totalAnswered} test answers.
          {!autoUpload && (
            <>
              {" "}
              <button type="button" className="inline" onClick={flushPending}>
                Upload answers
              </button>
            </>
          )}
        </p>
      </BoxBody>
    </Box>
  );
}
