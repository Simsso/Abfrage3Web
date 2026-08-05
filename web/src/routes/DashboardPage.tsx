import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { Box, BoxBody, BoxHead } from "../components/Box";
import Spinner from "../components/Spinner";
import { useDashboard } from "../hooks/useDashboard";
import { relativeTime } from "../lib/time";

export default function DashboardPage() {
  const { appUser } = useAuth();
  const { data, isLoading } = useDashboard();

  return (
    <div className="columns">
      <div className="left-column">
        <Box>
          <BoxHead>Hey {appUser?.firstname}!</BoxHead>
        </Box>

        <Box>
          <BoxHead>
            <img src="/img/feed.svg" alt="" />
            Feed
          </BoxHead>
          <BoxBody>
            {isLoading && <Spinner />}
            {data?.feed.length === 0 && <p className="nothing-info">Nothing new since your last visit.</p>}
            {data && data.feed.length > 0 && (
              <table className="box-table">
                <tbody>
                  {data.feed.map((event, i) => (
                    <tr key={i}>
                      <td>
                        <img src="/img/users.svg" alt="" className="table-icon" style={{ opacity: 1 }} />
                      </td>
                      <td>
                        {event.user.firstname} {event.user.lastname} added you &nbsp;
                        {relativeTime(event.at)}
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
            <img src="/img/history.svg" alt="" />
            Recently used
          </BoxHead>
          <BoxBody>
            {data?.recentLists.length === 0 && <p className="nothing-info">Open a word list to see it here.</p>}
            {data && data.recentLists.length > 0 && (
              <table className="box-table cursor-pointer">
                <tbody>
                  {data.recentLists.map((list) => (
                    <tr key={list.listId}>
                      <td>
                        <Link to={`/word-lists/${list.listId}`}>{list.name}</Link>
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
