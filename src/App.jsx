import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import CustomCursor from "./components/CustomCursor";
import Home from "./Pages/Home";

function App() {
  return (
    <BrowserRouter>
      <CustomCursor />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<h1>About</h1>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;