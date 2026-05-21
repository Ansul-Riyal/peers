import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./components/UI/Navbar.jsx";
import CircularProgress from "@mui/joy/CircularProgress";

function App() {

  return (
      <>
          <Navbar/>
          <Suspense fallback={<div className="size-full flex justify-center items-center"><CircularProgress color="neutral" size="sm" type="soft"/> </div>}>
              <Outlet />
          </Suspense>
      </>
  )
}

export default App;
