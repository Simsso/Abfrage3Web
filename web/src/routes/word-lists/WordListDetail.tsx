import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Box, BoxBody, BoxHead } from "../../components/Box";
import Spinner from "../../components/Spinner";
import {
  useAddWord,
  useDeleteList,
  useList,
  useRemoveWord,
  useRenameList,
  useSetListLanguages,
  useUpdateWord,
} from "../../hooks/useLists";
import type { Word } from "../../types";

export default function WordListDetail() {
  const { listId } = useParams<{ listId: string }>();
  const navigate = useNavigate();
  const { data: list, isLoading } = useList(listId!);
  const renameList = useRenameList(listId!);
  const setLanguages = useSetListLanguages(listId!);
  const deleteList = useDeleteList();
  const addWord = useAddWord(listId!);

  const [nameDraft, setNameDraft] = useState("");
  const [lang1Draft, setLang1Draft] = useState("");
  const [lang2Draft, setLang2Draft] = useState("");
  const [newLang1, setNewLang1] = useState("");
  const [newLang2, setNewLang2] = useState("");
  const [newComment, setNewComment] = useState("");

  if (isLoading) {
    return (
      <Box>
        <BoxHead>Loading word list</BoxHead>
        <BoxBody>
          <Spinner />
          <p style={{ textAlign: "center" }}>
            <Link to="/word-lists">Show all word lists</Link>
          </p>
        </BoxBody>
      </Box>
    );
  }
  if (!list) return <p>List not found.</p>;

  function commitName() {
    if (nameDraft.trim() && nameDraft !== list!.name) {
      renameList.mutate(nameDraft.trim());
    }
  }

  function commitLanguages() {
    setLanguages.mutate({
      language1: lang1Draft || list!.language1,
      language2: lang2Draft || list!.language2,
    });
  }

  async function handleDeleteList() {
    if (!confirm(`Delete "${list!.name}"? This can't be undone.`)) return;
    await deleteList.mutateAsync(list!.listId);
    navigate("/word-lists");
  }

  function handleAddWord(e: React.FormEvent) {
    e.preventDefault();
    if (!newLang1.trim() || !newLang2.trim()) return;
    addWord.mutate(
      { language1: newLang1.trim(), language2: newLang2.trim(), comment: newComment.trim() },
      {
        onSuccess: () => {
          setNewLang1("");
          setNewLang2("");
          setNewComment("");
        },
      },
    );
  }

  return (
    <div className="columns">
      <div className="left-column" style={{ flex: 3 }}>
        <Box>
          <BoxHead variant="active">
            <Link to="/word-lists" style={{ color: "inherit" }}>
              <img src="/img/menu-back.svg" alt="Back" style={{ height: 18, verticalAlign: "middle", marginRight: 8 }} />
            </Link>
            <input
              defaultValue={list.name}
              onChange={(e) => setNameDraft(e.target.value)}
              onBlur={commitName}
              aria-label="List name"
              className="unremarkable"
              style={{
                background: "transparent",
                border: "none",
                boxShadow: "none",
                color: "inherit",
                fontWeight: "bold",
                fontSize: "inherit",
                width: "80%",
              }}
            />
          </BoxHead>
        </Box>

        <Box>
          <BoxHead>
            <img src="/img/info.svg" alt="" />
            General
          </BoxHead>
          <BoxBody>
            <p>You own this list.</p>
            <p>Created: {new Date(list.createdAt).toLocaleDateString()}</p>
            <table className="form-table">
              <tbody>
                <tr>
                  <td>
                    <input
                      type="text"
                      defaultValue={list.language1}
                      onChange={(e) => setLang1Draft(e.target.value)}
                      onBlur={commitLanguages}
                      style={{ width: 100 }}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      defaultValue={list.language2}
                      onChange={(e) => setLang2Draft(e.target.value)}
                      onBlur={commitLanguages}
                      style={{ width: 100 }}
                    />
                  </td>
                </tr>
              </tbody>
            </table>
            <hr />
            <button type="button" className="danger" onClick={handleDeleteList}>
              Delete list
            </button>
          </BoxBody>
        </Box>
      </div>

      <div className="right-column" style={{ flex: 7 }}>
        <Box>
          <BoxHead>
            <img src="/img/grid.svg" alt="" />
            Words ({list.words.length})
          </BoxHead>
          <BoxBody>
            <form onSubmit={handleAddWord}>
              <input
                type="text"
                placeholder={list.language1}
                value={newLang1}
                onChange={(e) => setNewLang1(e.target.value)}
                autoComplete="off"
                spellCheck={false}
              />{" "}
              <input
                type="text"
                placeholder={list.language2}
                value={newLang2}
                onChange={(e) => setNewLang2(e.target.value)}
                autoComplete="off"
                spellCheck={false}
              />{" "}
              <input
                type="text"
                placeholder="Comment"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />{" "}
              <button type="submit" disabled={addWord.isPending}>
                Add word
              </button>
            </form>

            <hr />

            {list.words.length === 0 && (
              <p className="nothing-info">This list doesn't contain any words yet.</p>
            )}
            {list.words.length > 0 && (
              <table className="box-table button-right-column">
                <tbody>
                  <tr className="bold no-hover">
                    <td>{list.language1}</td>
                    <td>{list.language2}</td>
                    <td>Comment</td>
                    <td></td>
                  </tr>
                  {list.words.map((word) => (
                    <WordRow key={word.wordId} listId={list.listId} word={word} />
                  ))}
                </tbody>
              </table>
            )}
          </BoxBody>
        </Box>
      </div>
    </div>
  );
}

function WordRow({ listId, word }: { listId: string; word: Word }) {
  const updateWord = useUpdateWord(listId);
  const removeWord = useRemoveWord(listId);
  const [editing, setEditing] = useState(false);
  const [lang1, setLang1] = useState(word.language1);
  const [lang2, setLang2] = useState(word.language2);
  const [comment, setComment] = useState(word.comment);

  if (editing) {
    return (
      <tr>
        <td>
          <input className="inline" value={lang1} onChange={(e) => setLang1(e.target.value)} />
        </td>
        <td>
          <input className="inline" value={lang2} onChange={(e) => setLang2(e.target.value)} />
        </td>
        <td>
          <input className="inline" value={comment} onChange={(e) => setComment(e.target.value)} />
        </td>
        <td>
          <input
            type="button"
            value="Save"
            className="inline"
            onClick={() =>
              updateWord.mutate(
                { wordId: word.wordId, language1: lang1, language2: lang2, comment },
                { onSuccess: () => setEditing(false) },
              )
            }
          />
          <input type="button" value="Cancel" className="inline" onClick={() => setEditing(false)} />
        </td>
      </tr>
    );
  }

  return (
    <tr className="show-icons">
      <td>{word.language1}</td>
      <td>{word.language2}</td>
      <td>{word.comment}</td>
      <td>
        <img
          src="/img/pencil.svg"
          alt="Edit"
          className="table-icon"
          onClick={() => setEditing(true)}
        />
        <img
          src="/img/rubbish.svg"
          alt="Delete"
          className="table-icon"
          onClick={() => removeWord.mutate(word.wordId)}
        />
      </td>
    </tr>
  );
}
