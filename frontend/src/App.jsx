
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Donaciones from "./pages/Donaciones";
import Registro from "./pages/Registro";
import Login from "./pages/Login";
import Cuenta from "./pages/Cuenta";
import Publicar from "./pages/Publicar";
import Chat from "./pages/Chat";

// eslint-disable-next-line no-unused-vars
function Pendiente({ titulo }) {
    return (
        <main className="catalog">
            <h1>{titulo}</h1>
            <p>Esta sección estará disponible próximamente.</p>
        </main>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <Navbar />

            <Routes>
                <Route path="/" element={<Home />} />

                <Route
                    path="/donaciones"
                    element={<Donaciones />}
                />

                <Route
                    path="/publicar"
                    element={<Publicar />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/registro"
                    element={<Registro />}
                />

                <Route
                    path="/cuenta"
                    element={<Cuenta />}
                />

                <Route
                    path="/chat/:reservaId"
                    element={<Chat />}
                />
            </Routes>
        </BrowserRouter>
    );
}
