import { useState } from "react";
import { Box, BoxBody, BoxHead } from "../components/Box";
import Spinner from "../components/Spinner";
import {
  useAddFriend,
  useAddedFriends,
  useFriendsWhoAddedYou,
  useRemoveFriend,
} from "../hooks/useFriends";
import { AddFriendResult } from "../types";

export default function FriendsPage() {
  const { data: added, isLoading: loadingAdded } = useAddedFriends();
  const { data: addedBy, isLoading: loadingAddedBy } = useFriendsWhoAddedYou();
  const addFriend = useAddFriend();
  const removeFriend = useRemoveFriend();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    addFriend.mutate(email, {
      onSuccess: ({ code }) => {
        if (code === AddFriendResult.EmailNotFound) setMessage("Email address does not exist.");
        else if (code === AddFriendResult.CannotAddSelf) setMessage("You can not add yourself.");
        else setEmail("");
      },
    });
  }

  return (
    <div className="columns" style={{ gap: 25 }}>
      <div className="left-column" style={{ flex: 1 }}>
        <Box>
          <BoxHead>
            <img src="/img/users.svg" alt="" />
            People you've added
          </BoxHead>
          <BoxBody>
            <form onSubmit={handleAdd}>
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ width: "70%" }}
              />{" "}
              <button type="submit" disabled={addFriend.isPending}>
                Add user
              </button>
            </form>
            {message && <p>{message}</p>}

            <hr />

            {loadingAdded && <Spinner />}
            {added?.length === 0 && <p className="nothing-info">You haven't added other users yet.</p>}
            {added && added.length > 0 && (
              <table className="box-table button-right-column">
                <tbody>
                  {added.map((friend) => (
                    <tr key={friend.userId} className="show-icons">
                      <td>
                        {friend.firstname} {friend.lastname}
                        {friend.bidirectional && " (mutual)"}
                      </td>
                      <td>{friend.email}</td>
                      <td>
                        <img
                          src="/img/close.svg"
                          alt="Remove"
                          title="Remove"
                          className="table-icon"
                          onClick={() => removeFriend.mutate(friend.userId)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </BoxBody>
        </Box>
      </div>

      <div className="right-column" style={{ flex: 1 }}>
        <Box>
          <BoxHead>
            <img src="/img/users.svg" alt="" />
            People who have added you
          </BoxHead>
          <BoxBody>
            {loadingAddedBy && <Spinner />}
            {addedBy?.length === 0 && <p className="nothing-info">No users have added you yet.</p>}
            {addedBy && addedBy.length > 0 && (
              <table className="box-table">
                <tbody>
                  {addedBy.map((friend) => (
                    <tr key={friend.userId}>
                      <td>
                        {friend.firstname} {friend.lastname}
                      </td>
                      <td>{friend.email}</td>
                      <td>
                        {!friend.bidirectional && (
                          <button
                            type="button"
                            className="inline"
                            onClick={() => addFriend.mutate(friend.email)}
                            disabled={addFriend.isPending}
                          >
                            Add user
                          </button>
                        )}
                      </td>
                    </tr>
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
