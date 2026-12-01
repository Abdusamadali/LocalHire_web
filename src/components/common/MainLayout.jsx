import { Outlet } from "react-router-dom";
import Header from "../common/Header";
import Footer from "./Footer";

function MainLayout() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main>
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default MainLayout;
