import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, BoxBody, BoxHead } from "../../components/Box";
import Spinner from "../../components/Spinner";
import { useCreateList, useLists } from "../../hooks/useLists";

export default function WordListsOverview() {
  const { data: lists, isLoading } = useLists();
  const createList = useCreateList();
  const navigate = useNavigate();
  const [newName, setNewName] = useState("");

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    createList.mutate(newName.trim(), { onSuccess: () => setNewName("") });
  }

  return (
    <Box>
      <BoxHead>Word lists</BoxHead>
      <BoxBody>
        <form onSubmit={handleCreate}>
          <input
            type="text"
            placeholder="Word list name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
            style={{ width: "70%" }}
          />{" "}
          <button type="submit" disabled={createList.isPending}>
            Add list
          </button>
        </form>

        <hr />

        {isLoading && <Spinner />}
        {lists && lists.length > 0 && (
          <table className="box-table cursor-pointer">
            <tbody>
              <tr className="no-hover">
                <th>Name</th>
                <th>Languages</th>
              </tr>
              {lists.map((list) => (
                <tr key={list.listId} onClick={() => navigate(`/word-lists/${list.listId}`)}>
                  <td>{list.name}</td>
                  <td>
                    {list.language1} - {list.language2}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {lists?.length === 0 && <p className="nothing-info">You haven't created any word lists yet.</p>}
      </BoxBody>
    </Box>
  );
}
