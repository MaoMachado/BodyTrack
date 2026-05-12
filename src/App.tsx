import { useState } from "react";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import Compare from "./pages/Compare";
import UserList from "./pages/UserList";

type Page = "list" | "dashboard" | "register" | "history" | "compare";

function App() {
  const [page, setPage] = useState<Page>("list");
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [compareData, setCompareData] = useState<{ a: any; b: any, userName: string } | null>(
    null,
  );

  function handleSelectUser(userId: number) {
    setSelectedUserId(userId);
    setPage("dashboard");
  }

  function handleCompare(recordA: any, recordB: any) {
    setCompareData(prev => ({
      a: recordA,
      b: recordB,
      userName: prev?.userName || ''
    }))

    setPage('compare')
  }

  return (
    <>
      {page === "list" && (
        <UserList
          onSelectUser={handleSelectUser}
          onNewUser={() => setPage("register")}
        />
      )}
      {page === "register" && (
        <Register
          onBack={() => setPage("list")}
          onSaved={() => setPage("list")}
        />
      )}
      {page === "dashboard" && selectedUserId !== null && (
        <Dashboard
          userId={selectedUserId}
          onBack={() => setPage("list")}
          onHistory={(records, userName) => {
            setRecords(records);
            setCompareData(prev => ({ ...prev!, userName }))
            setPage("history");
          }}
        />
      )}
      {page === "history" && (
        <History
          records={records}
          onCompare={handleCompare}
          onBack={() => setPage("dashboard")}
        />
      )}
      {page === "compare" && compareData && (
        <Compare
          recordA={compareData.a}
          recordB={compareData.b}
          userName={compareData.userName}
          onBack={() => setPage("dashboard")}
        />
      )}
    </>
  );
}

export default App;
