import { useState } from "react";
import { useAuth } from "../auth/AuthProvider";
import { Box, BoxBody, BoxHead } from "../components/Box";
import { ApiError } from "../lib/api";
import { useChangePassword, useDeleteAccount, useUpdateProfile } from "../hooks/useSettings";

type SettingsPageId = "profile" | "email-notifications" | "account";

export default function SettingsPage() {
  const { appUser, signOut } = useAuth();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();
  const deleteAccount = useDeleteAccount();
  const [page, setPage] = useState<SettingsPageId>("profile");

  const [firstname, setFirstname] = useState(appUser?.firstname ?? "");
  const [lastname, setLastname] = useState(appUser?.lastname ?? "");
  const [profileMessage, setProfileMessage] = useState<string | null>(null);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);

  const [deletePassword, setDeletePassword] = useState("");
  const [deleteMessage, setDeleteMessage] = useState<string | null>(null);

  if (!appUser) return null;

  function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileMessage(null);
    updateProfile.mutate(
      { firstname, lastname },
      {
        onSuccess: () => setProfileMessage("Your name has been updated successfully."),
        onError: () => setProfileMessage("Couldn't save — try again."),
      },
    );
  }

  function submitPassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordMessage(null);
    changePassword.mutate(
      { oldPassword, newPassword },
      {
        onSuccess: () => {
          setPasswordMessage("Your password has been updated successfully.");
          setOldPassword("");
          setNewPassword("");
        },
        onError: (err) =>
          setPasswordMessage(err instanceof ApiError ? err.message : "Couldn't change password."),
      },
    );
  }

  async function handleDelete(e: React.FormEvent) {
    e.preventDefault();
    if (!confirm("Delete your account? This can't be undone.")) return;
    setDeleteMessage(null);
    try {
      await deleteAccount.mutateAsync(appUser!.hasPassword ? deletePassword : undefined);
      await signOut();
    } catch (err) {
      setDeleteMessage(err instanceof ApiError ? err.message : "Couldn't delete account.");
    }
  }

  return (
    <div className="columns">
      <div className="left-column" style={{ flex: 3 }}>
        <Box>
          <BoxHead>
            <img src="/img/settings.svg" alt="" />
            Settings
          </BoxHead>
          <BoxBody>
            <table className="box-table cursor-pointer">
              <tbody>
                <tr className={page === "profile" ? "active" : ""} onClick={() => setPage("profile")}>
                  <td>Profile</td>
                </tr>
                <tr
                  className={page === "email-notifications" ? "active" : ""}
                  onClick={() => setPage("email-notifications")}
                >
                  <td>Email notifications</td>
                </tr>
                <tr className={page === "account" ? "active" : ""} onClick={() => setPage("account")}>
                  <td>Account</td>
                </tr>
              </tbody>
            </table>
          </BoxBody>
        </Box>
      </div>

      <div className="right-column" style={{ flex: 7 }}>
        {page === "profile" && (
          <>
            <Box>
              <BoxHead>Change name</BoxHead>
              <BoxBody>
                <form onSubmit={saveProfile}>
                  <input
                    value={firstname}
                    onChange={(e) => setFirstname(e.target.value)}
                    placeholder="First name"
                  />{" "}
                  <input
                    value={lastname}
                    onChange={(e) => setLastname(e.target.value)}
                    placeholder="Last name"
                  />{" "}
                  <button type="submit" disabled={updateProfile.isPending}>
                    Change name
                  </button>
                  {profileMessage && <p>{profileMessage}</p>}
                </form>
              </BoxBody>
            </Box>

            {appUser.hasPassword && (
              <Box>
                <BoxHead>Change password</BoxHead>
                <BoxBody>
                  <form onSubmit={submitPassword}>
                    <table className="form-table">
                      <tbody>
                        <tr>
                          <td>Old password</td>
                          <td>
                            <input
                              type="password"
                              value={oldPassword}
                              onChange={(e) => setOldPassword(e.target.value)}
                              required
                            />
                          </td>
                        </tr>
                        <tr>
                          <td>New password</td>
                          <td>
                            <input
                              type="password"
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              required
                            />
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <button type="submit" disabled={changePassword.isPending}>
                              Change password
                            </button>
                          </td>
                          <td></td>
                        </tr>
                      </tbody>
                    </table>
                    {passwordMessage && <p>{passwordMessage}</p>}
                  </form>
                </BoxBody>
              </Box>
            )}
          </>
        )}

        {page === "email-notifications" && (
          <Box>
            <BoxHead>Email notifications</BoxHead>
            <BoxBody>
              <p>{appUser.email}</p>
              <label>
                <input
                  type="checkbox"
                  checked={appUser.newsletterEnabled}
                  onChange={(e) => updateProfile.mutate({ newsletterEnabled: e.target.checked })}
                />
                &nbsp;Newsletter
              </label>
            </BoxBody>
          </Box>
        )}

        {page === "account" && (
          <Box>
            <BoxHead>Delete account</BoxHead>
            <BoxBody>
              <p>Be careful, this can't be undone.</p>
              <form onSubmit={handleDelete} style={{ marginTop: 8 }}>
                {appUser.hasPassword && (
                  <input
                    type="password"
                    required
                    placeholder="Password"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                  />
                )}{" "}
                <button type="submit" className="danger" disabled={deleteAccount.isPending}>
                  Delete account
                </button>
              </form>
              {deleteMessage && <p role="alert">{deleteMessage}</p>}
            </BoxBody>
          </Box>
        )}
      </div>
    </div>
  );
}
