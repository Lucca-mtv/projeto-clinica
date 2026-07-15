import { Button, Layout, Menu, App as AppAntd } from "antd";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import AppRoutes from "./router";
import "./style.css";
import { LoginContext } from "./context/LoginContext";
import { api } from "./services/api";

const { Header, Footer, Content } = Layout;

const items = [
  {
    key: "paciente",
    label: (
      <Link to="/home" style={{ color: "white" }}>
        Home
      </Link>
    ),
  },
  {
    key: "usuario",
    label: (
      <Link to="/login-user" style={{ color: "white" }}>
        Usuário
      </Link>
    ),
  },
  {
    key: "medico",
    label: (
      <Link to="/login-med" style={{ color: "white" }}>
        Médico
      </Link>
    ),
  },
];

const App = () => {
  const [current, setCurrent] = useState("paciente");

  const [tipo, setTipo] = useState<string | null>(null);

  // Ao carregar/atualizar a página, pergunta ao back "quem está logado?".
  // Se o cookie de sessão ainda vale, restaura o tipo (mostra o botão Sair).
  // Se não há sessão (401), o catch mantém deslogado.
  useEffect(() => {
    api
      .get<{ permissao: string }>("/me")
      .then(({ data }) => setTipo(data.permissao))
      .catch(() => setTipo(null));
  }, []);

  const currentYear = new Date().getFullYear();

  const navigate = useNavigate();

  // Logout de verdade: encerra a sessão no back (cada guard tem sua rota),
  // depois limpa o estado local e volta para a home.
  const handleLogout = async () => {
    const rota =
      tipo === "medico"
        ? "/logout-med"
        : tipo === "paciente"
          ? "/logout-pac"
          : "/logout-user";
    try {
      await api.post(rota);
    } catch {
      // mesmo se a chamada falhar, limpamos o estado local
    }
    setTipo(null);
    navigate("/home");
  };

  const onclick = (e: { key: string }) => {
    setCurrent(e.key);
    if (e.key === "sair") {
      setTipo(null);
    }
  };

  return (
    <AppAntd>
      <LoginContext.Provider value={{ isLogin: !!tipo, tipo, setTipo }}>
        <Layout>
          <Header style={{ display: "flex", alignItems: "center" }}>
            <Menu
              theme="dark"
              mode="horizontal"
              onClick={onclick}
              selectedKeys={[current]}
              items={tipo ? [] : items}
              style={{ flex: 1, minWidth: 0 }}
            />
            {/* esse IF dentro do menu faz com que o botão apareça quando o usuário loga */}
            {tipo && (
              <Button
                type="primary"
                danger
                style={{ marginLeft: "auto" }}
                onClick={handleLogout}
              >
                Sair
              </Button>
            )}
          </Header>
          <Content style={{ padding: "50px" }}>
            <AppRoutes />
          </Content>
          <Footer style={{ textAlign: "center" }}>
            Teste Clinica ©{currentYear} Created by Lucca Menezes
          </Footer>
        </Layout>
      </LoginContext.Provider>
    </AppAntd>
  );
};

export default App;
