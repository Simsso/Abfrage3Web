import { Route, Routes } from "react-router-dom";
import WordListDetail from "./word-lists/WordListDetail";
import WordListsOverview from "./word-lists/WordListsOverview";

export default function WordListsPage() {
  return (
    <Routes>
      <Route index element={<WordListsOverview />} />
      <Route path=":listId" element={<WordListDetail />} />
    </Routes>
  );
}
