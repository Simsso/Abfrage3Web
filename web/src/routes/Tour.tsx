import { Box, BoxBody, BoxHead } from "../components/Box";

// Static marketing walkthrough shown on the landing page, ported from the
// original html-include/tour.php. Purely illustrative mocked-up example UI,
// not wired to any real data.
export default function Tour() {
  return (
    <Box>
      <BoxBody>
        <div style={{ textAlign: "center" }}>
          <h2 style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            Welcome to <img src="/logo-color.png" alt="Abfrage3" style={{ height: 28 }} />
          </h2>
          <p style={{ margin: "15px 0" }}>
            Abfrage3 is an online vocabulary trainer with functionality to create, share and
            organize word lists. Its purpose is to make learning vocabulary of a foreign
            language more efficient.
          </p>
          <img src="/mockup-image.jpg" alt="Abfrage3" className="full-width" />
          <p style={{ fontStyle: "italic", marginTop: 15 }}>Here is how it works:</p>
        </div>

        <div className="tour-element">
          <hr />
          <h2>Create lists and add words</h2>
          <div className="tour-row">
            <div className="col-l">
              <p>Define a name and create a new list for your words.</p>
            </div>
            <div className="col-r">
              <Box>
                <BoxHead>
                  <img src="/img/server.svg" alt="" />
                  Your word lists
                </BoxHead>
                <BoxBody>
                  <input type="text" placeholder="Word list name" /> <button type="button">Create list</button>
                  <hr />
                  <table className="box-table cursor-pointer">
                    <tbody>
                      <tr>
                        <td>My first word list</td>
                      </tr>
                      <tr>
                        <td>Difficult new words</td>
                      </tr>
                    </tbody>
                  </table>
                </BoxBody>
              </Box>
            </div>
          </div>

          <div className="tour-row">
            <div className="col-l">
              <p>Add words to your lists to learn them later.</p>
              <p>If you already have some words, e.g. in a file, you can simply import them.</p>
            </div>
            <div className="col-r">
              <Box>
                <BoxHead>
                  <img src="/img/grid.svg" alt="" />
                  Words
                </BoxHead>
                <BoxBody>
                  <input type="text" placeholder="German" /> <input type="text" placeholder="English" />{" "}
                  <button type="button">Add word</button>
                  <hr />
                  <table className="box-table button-right-column">
                    <tbody>
                      <tr className="bold no-hover">
                        <td>German</td>
                        <td>English</td>
                        <td></td>
                      </tr>
                      <tr>
                        <td>abwechslungsreich</td>
                        <td>diversified</td>
                        <td>
                          <button type="button" className="inline">Edit</button>{" "}
                          <button type="button" className="inline">Remove</button>
                        </td>
                      </tr>
                      <tr>
                        <td>Vorschlag</td>
                        <td>proposal</td>
                        <td>
                          <button type="button" className="inline">Edit</button>{" "}
                          <button type="button" className="inline">Remove</button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </BoxBody>
              </Box>
            </div>
          </div>
        </div>

        <div className="tour-element">
          <hr />
          <h2>Learn words</h2>
          <div className="tour-row">
            <div className="col-l">
              <p>
                Learn the added words using the <span className="language">Test</span> feature.
                Your answers (correct or not) will be saved to personalize your tests.
              </p>
              <p>
                You can select different algorithms e.g. <span className="language">Random</span>{" "}
                or <span className="language">Below average</span> to make the test even more
                efficient.
              </p>
            </div>
            <div className="col-r">
              <Box>
                <BoxHead>
                  <img src="/img/question.svg" alt="" />
                  Test
                </BoxHead>
                <BoxBody>
                  <table className="form-table" style={{ width: "100%" }}>
                    <tbody>
                      <tr>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <span className="language">English</span>:
                        </td>
                        <td style={{ fontWeight: "bold" }}>swift</td>
                      </tr>
                      <tr>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <span className="language">German</span>:
                        </td>
                        <td style={{ width: "100%" }}>
                          <input
                            type="text"
                            className="unremarkable"
                            style={{
                              borderBottom: "1px solid #bbb",
                              width: "100%",
                              fontSize: "inherit",
                              fontWeight: "bold",
                            }}
                          />
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </BoxBody>
              </Box>
            </div>
          </div>

          <div className="tour-row">
            <div className="col-l">
              <p>Too lazy to type? Use buttons to learn the words instead of typing the answer every time.</p>
            </div>
            <div className="col-r">
              <Box>
                <BoxBody>
                  <table className="form-table" style={{ width: "100%" }}>
                    <tbody>
                      <tr>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <span className="language">English</span>:
                        </td>
                        <td style={{ fontWeight: "bold" }}>leverage</td>
                      </tr>
                    </tbody>
                  </table>
                  <table style={{ width: "100%", marginTop: 8 }}>
                    <tbody>
                      <tr>
                        <td style={{ width: "33%" }}>
                          <button type="button" style={{ width: "100%" }}>I know it</button>
                        </td>
                        <td style={{ width: "33%" }}>
                          <button type="button" style={{ width: "100%" }}>Not sure</button>
                        </td>
                        <td style={{ width: "33%" }}>
                          <button type="button" style={{ width: "100%" }}>No idea</button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </BoxBody>
              </Box>
            </div>
          </div>
        </div>

        <div className="tour-element">
          <hr />
          <h2>Share your word lists</h2>
          <div className="tour-row">
            <div className="col-l">
              <p>
                To share lists with other users add them by their email address and define
                whether they have permissions to view or edit the list.
              </p>
              <p>
                Keep in mind: to prevent spamming, other users can only see lists you've shared
                with them if they've added you in the <span className="language">Friends</span>{" "}
                section.
              </p>
            </div>
            <div className="col-r">
              <Box>
                <BoxHead>
                  <img src="/img/share.svg" alt="" />
                  Share
                </BoxHead>
                <BoxBody>
                  <input type="text" placeholder="Email address" />{" "}
                  <select defaultValue="2">
                    <option value="2">Can view</option>
                    <option value="1">Can edit</option>
                  </select>{" "}
                  <button type="button">Share</button>
                  <hr />
                  <table className="box-table button-right-column">
                    <tbody>
                      <tr className="bold no-hover">
                        <td>Name</td>
                        <td></td>
                        <td></td>
                      </tr>
                      <tr>
                        <td>My classmate</td>
                        <td>Can view</td>
                        <td>
                          <button type="button" className="inline">Stop sharing</button>
                        </td>
                      </tr>
                      <tr>
                        <td>Another guy</td>
                        <td>Can edit</td>
                        <td>
                          <button type="button" className="inline">Stop sharing</button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </BoxBody>
              </Box>
            </div>
          </div>

          <div className="tour-row">
            <div className="col-l">
              <p>Add other users to see lists they've shared with you.</p>
            </div>
            <div className="col-r">
              <Box>
                <BoxHead>
                  <img src="/img/users.svg" alt="" />
                  People you've added
                </BoxHead>
                <BoxBody>
                  <input type="email" placeholder="Email address" /> <button type="button">Add user</button>
                  <hr />
                  <table className="box-table button-right-column">
                    <tbody>
                      <tr className="bold no-hover">
                        <td>Name</td>
                        <td>Email address</td>
                        <td></td>
                      </tr>
                      <tr>
                        <td>My classmate</td>
                        <td>bla@gmail.com</td>
                        <td>
                          <button type="button" className="inline">Remove</button>
                        </td>
                      </tr>
                      <tr>
                        <td>Another guy</td>
                        <td>email2@gmail.com</td>
                        <td>
                          <button type="button" className="inline">Remove</button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </BoxBody>
              </Box>
            </div>
          </div>
        </div>
      </BoxBody>
    </Box>
  );
}
