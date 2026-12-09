
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Donaciones from "./pages/Donaciones";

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
                <Route path="/donaciones" element={<Donaciones />} />
                <Route path="/publicar" element={<Pendiente titulo="Publicar donación" />} />
                <Route path="/login" element={<Pendiente titulo="Iniciar sesión" />} />
                <Route path="/registro" element={<Pendiente titulo="Crear cuenta" />} />
            </Routes>
        </BrowserRouter>
    );
}
