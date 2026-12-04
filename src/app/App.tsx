import { Spinner } from "react-bootstrap";
import { Suspense, useState } from "react";
import { Sidebar } from "../components/navigation/Sidebar/Sidebar.tsx";
import { Outlet, useLocation } from "react-router";
import { ToTopBtn } from "../components/buttons/ToTopButton/ToTopBtn.tsx";

import { AppNavbar } from "../components/navigation/Navbar/Navbar.tsx";
// import {Screenshots} from "./temp/screenshots.ts";

export type ContextType = {
  randomCityPage: number;
  setRandomCityPage: (page: number) => void;
};

const App = () => {
  const [isAsideOpened, setIsAsideOpened] = useState<boolean>(false);
  const [randomCityPage, setRandomCityPage] = useState<number>(0);

  const location = useLocation();

  const contextParams = {
    randomCityPage,
    setRandomCityPage,
  };

  return (
    <>
      <a id="mainContentLink" href="#mainContent">
        Skip to main content
      </a>
      <h1 className="visually-hidden">Hall of Fame Viewer</h1>
      <AppNavbar
        isAsideOpened={isAsideOpened}
        setIsAsideOpened={setIsAsideOpened}
      />
      <ToTopBtn />
      <div className="d-flex flex-grow-1 flex-column flex-nowrap">
        <div className="d-flex flex-row flex-grow-1">
          <Sidebar
            isOpened={isAsideOpened}
            setIsOpened={setIsAsideOpened}
          />
          <main
            id="mainContent"
            className="mt-3 mt-lg-5 mb-5 d-flex flex-grow-1 justify-content-center"
          >
            <Suspense
              key={location.pathname}
              fallback={
                <div className="d-flex align-items-center justify-content-center h-100">
                  <Spinner animation="grow" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </Spinner>
                </div>
              }
            >
              <Outlet context={contextParams satisfies ContextType} />
            </Suspense>
          </main>
        </div>
      </div>
    </>
  );
};

export default App;
