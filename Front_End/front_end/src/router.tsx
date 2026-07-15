import { Routes, Route, Navigate } from "react-router";
import UsuarioContent from "./pages/TelaLogin/UsuarioContent";
import MedicoContent from "./pages/TelaLogin/MedicoContent";
import PacienteContent from "./pages/TelaLogin/PacienteContent";
import LayoutUser from "./pages/Usuario/LayoutUser";
import LayoutPacient from "./pages/Paciente/layoutPacient";
import LayoutMedico from "./pages/Medico/LayoutMedico";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="*" element={<Navigate to="/home" />} />
      <Route path="/home" element={<PacienteContent />} />
      <Route path="/login-user" element={<UsuarioContent />} />
      <Route path="/home-clinica" element={<LayoutUser />} />
      <Route path="/home-paciente" element={<LayoutPacient />} />
      <Route path="/login-med" element={<MedicoContent />} />
      <Route path="/home-medico" element={<LayoutMedico />} />
    </Routes>
  );
};

export default AppRoutes;
