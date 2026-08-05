import { useState } from "react";
import { Box, BoxBody, BoxHead } from "../../components/Box";
import type { QuizAlgorithm, QuizDirectionSetting } from "../../lib/quiz";
import type { QuizList } from "../../types";

export interface QuizConfig {
  listIds: string[];
  algorithm: QuizAlgorithm;
  direction: QuizDirectionSetting;
  answerMode: "text" | "buttons";
}

const algorithms: { value: QuizAlgorithm; label: string; description: string }[] = [
  {
    value: "group",
    label: "Group words",
    description: "Drills small batches until each word is answered correctly, then moves on.",
  },
  {
    value: "belowAverage",
    label: "Words below average",
    description: "Prioritizes words you get wrong most often.",
  },
  { value: "random", label: "Random", description: "Every word once, in random order." },
  { value: "inOrder", label: "In order", description: "Every word once, in list order." },
];

const directions: { value: QuizDirectionSetting; label: string }[] = [
  { value: "forward", label: "Language 1 to Language 2" },
  { value: "reverse", label: "Language 2 to Language 1" },
  { value: "both", label: "Both directions" },
];

export default function QuizSetup({
  lists,
  onStart,
}: {
  lists: QuizList[];
  onStart: (config: QuizConfig) => void;
}) {
  const [listIds, setListIds] = useState<string[]>([]);
  const [algorithm, setAlgorithm] = useState<QuizAlgorithm>("group");
  const [direction, setDirection] = useState<QuizDirectionSetting>("both");
  const [answerMode, setAnswerMode] = useState<"text" | "buttons">("text");

  function toggleList(listId: string) {
    setListIds((prev) =>
      prev.includes(listId) ? prev.filter((id) => id !== listId) : [...prev, listId],
    );
  }

  const selectedWordCount = lists
    .filter((list) => listIds.includes(list.listId))
    .reduce((sum, list) => sum + list.words.length, 0);

  return (
    <div className="columns">
      <div className="left-column">
        <Box>
          <BoxHead>
            <img src="/img/tags.svg" alt="" />
            Select word lists
          </BoxHead>
          <BoxBody>
            <button
              type="button"
              style={{ width: "100%" }}
              disabled={listIds.length === 0 || selectedWordCount === 0}
              onClick={() => onStart({ listIds, algorithm, direction, answerMode })}
            >
              Start test
            </button>

            <hr />

            {lists.length === 0 && <p className="nothing-info">You haven't created any word lists yet.</p>}
            {lists.length > 0 && (
              <table className="box-table">
                <tbody>
                  <tr className="no-hover">
                    <th>Lists</th>
                  </tr>
                  {lists.map((list) => (
                    <tr
                      key={list.listId}
                      className="cursor-pointer"
                      onClick={() => toggleList(list.listId)}
                    >
                      <td>
                        <input
                          type="checkbox"
                          readOnly
                          checked={listIds.includes(list.listId)}
                          style={{ marginRight: 8 }}
                        />
                        {list.name} ({list.words.length})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </BoxBody>
        </Box>
      </div>

      <div className="right-column">
        <Box>
          <BoxHead>
            <img src="/img/algorithm.svg" alt="" />
            Test algorithm
          </BoxHead>
          <BoxBody>
            <table className="box-table cursor-pointer">
              <tbody>
                {algorithms.map((a) => (
                  <tr
                    key={a.value}
                    className={algorithm === a.value ? "active" : ""}
                    onClick={() => setAlgorithm(a.value)}
                    title={a.description}
                  >
                    <td>{a.label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </BoxBody>
        </Box>

        <Box>
          <BoxHead>
            <img src="/img/settings.svg" alt="" />
            Test settings
          </BoxHead>
          <BoxBody>
            <table className="box-table cursor-pointer">
              <tbody>
                <tr className={answerMode === "text" ? "active" : ""} onClick={() => setAnswerMode("text")}>
                  <td>Text box</td>
                </tr>
                <tr
                  className={answerMode === "buttons" ? "active" : ""}
                  onClick={() => setAnswerMode("buttons")}
                >
                  <td>Buttons</td>
                </tr>
              </tbody>
            </table>
          </BoxBody>
        </Box>

        <Box>
          <BoxHead>
            <img src="/img/swap.svg" alt="" />
            Test direction
          </BoxHead>
          <BoxBody>
            <table className="box-table cursor-pointer">
              <tbody>
                {directions.map((d) => (
                  <tr
                    key={d.value}
                    className={direction === d.value ? "active" : ""}
                    onClick={() => setDirection(d.value)}
                  >
                    <td>{d.label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </BoxBody>
        </Box>
      </div>
    </div>
  );
}
