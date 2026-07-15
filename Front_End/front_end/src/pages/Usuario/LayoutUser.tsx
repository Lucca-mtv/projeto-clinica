import { useState, useEffect } from "react";
import { Layout, Menu, theme, Spin } from "antd";
import AgendaMedica from "./AgendaMedica";
import MarcarConsulta from "./MarcarConsulta";
import AddMedico from "./AddMedico";
import AddEspecialidade from "./AddEspecialidade";
import AddPacientes from "./AddPacientes";
import GerenciarUsuarios from "./GerenciarUsuarios";
import { api } from "../../services/api";

const { Content, Sider } = Layout;

type Medico = {
  id: number;
  nome: string;
  crm: string;
};

// Tipo da resposta de GET /home-clinica
type HomeData = {
  message: string;
  userId: number;
  medico: Medico[];
};

const LayoutUser = () => {
  const [selectedKey, setSelectedKey] = useState("welcome");
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [userId, setUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // Busca médicos e userId do backend assim que o componente aparece na tela
  useEffect(() => {
    api
      .get<HomeData>("/home-clinica")
      .then(({ data }) => {
        setMedicos(data.medico);
        setUserId(data.userId);
      })
      .finally(() => setLoading(false));
  }, []); // [] = executa só uma vez, ao montar

  // Monta os itens do menu com os médicos reais do banco
  const menuItems = [
    {
      key: "agendas",
      label: "Agendas Médicas",
      children: medicos.map((m) => ({
        key: String(m.id),
        label: m.nome,
      })),
    },
    {
      key: "marcar-consulta",
      label: "Marcar Consulta",
    },
    {
      key: "gerenciar",
      label: "Gerenciar Usuários",
    },
    {
      key: "cadastros",
      label: "Cadastros",
      children: [
        { key: "add-medico", label: "Adicionar Médico" },
        { key: "add-paciente", label: "Adicionar Paciente" },
        { key: "add-especialidade", label: "Adicionar Especialidade" },
      ],
    },
  ];

  // Encontra o médico selecionado pelo ID que está em selectedKey
  const medicoSelecionado = medicos.find((m) => String(m.id) === selectedKey);

  const renderContent = () => {
    if (selectedKey === "marcar-consulta")
      return <MarcarConsulta medicos={medicos} userId={userId!} />;

    if (selectedKey === "gerenciar")
      return <GerenciarUsuarios />;

    if (selectedKey === "add-medico")
      return <AddMedico />;

    if (selectedKey === "add-paciente")
      return <AddPacientes />;

    if (selectedKey === "add-especialidade")
      return <AddEspecialidade />;

    if (medicoSelecionado)
      return (
        <AgendaMedica id={medicoSelecionado.id} nome={medicoSelecionado.nome} />
      );

    return (
      <h1 style={{ textAlign: "center", paddingTop: 100 }}>Bem vindo!</h1>
    );
  };

  return (
    <Layout>
      <div style={{ padding: "0 48px" }}>
        <Layout
          style={{
            padding: "24px 0",
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
        >
          <Sider style={{ background: colorBgContainer }} width={200}>
            {loading ? (
              <Spin style={{ display: "block", margin: "20px auto" }} />
            ) : (
              <Menu
                mode="inline"
                selectedKeys={[selectedKey]}
                style={{ height: "100%" }}
                items={menuItems}
                onClick={({ key }) => setSelectedKey(key)}
              />
            )}
          </Sider>

          <Content style={{ padding: "0 24px", minHeight: 280 }}>
            {renderContent()}
          </Content>
        </Layout>
      </div>
    </Layout>
  );
};

export default LayoutUser;
