import { useState, useEffect } from "react";
import { Layout, Menu, Table, Tag, Spin, Typography, theme } from "antd";
import { api } from "../../services/api";

const { Content, Sider } = Layout;

// Tipo de cada consulta retornada pelo backend
type Consulta = {
  pacienteNome: string;
  medicoId: string;        // o backend retorna o nome do médico nesse campo
  especialidadeId: string; // e o nome da especialidade aqui
  data: string;
  hora: string;
  tipo: "eletiva" | "retorno";
  statusAgenda: "agendada" | "cancelada" | "concluida";
};

// Tipo da resposta de GET /home-clinica para paciente
type HomeData = {
  message: string;
  agendaPaciente: Consulta[][];
};

// Cores do status para o Tag
const corStatus: Record<Consulta["statusAgenda"], string> = {
  agendada: "blue",
  concluida: "green",
  cancelada: "red",
};

const colunas = [
  { title: "Médico", dataIndex: "medicoId", key: "medico" },
  { title: "Especialidade", dataIndex: "especialidadeId", key: "especialidade" },
  { title: "Data", dataIndex: "data", key: "data" },
  { title: "Hora", dataIndex: "hora", key: "hora" },
  {
    title: "Tipo",
    dataIndex: "tipo",
    key: "tipo",
    render: (tipo: string) => tipo.charAt(0).toUpperCase() + tipo.slice(1),
  },
  {
    title: "Status",
    dataIndex: "statusAgenda",
    key: "status",
    render: (status: Consulta["statusAgenda"]) => (
      <Tag color={corStatus[status]}>{status.toUpperCase()}</Tag>
    ),
  },
];

const menuItems = [
  { key: "consultas", label: "Minhas Consultas" },
];

const LayoutPacient = () => {
  const [selectedKey, setSelectedKey] = useState("consultas");
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [loading, setLoading] = useState(true);

  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // Busca as consultas do paciente logado ao montar o componente
  useEffect(() => {
    api
      .get<HomeData>("/home-clinica")
      .then(({ data }) => {
        // o backend retorna agendaPaciente: [[ ...consultas ]]
        setConsultas(data.agendaPaciente[0] ?? []);
      })
      .finally(() => setLoading(false));
  }, []); // [] = executa só uma vez

  const renderContent = () => {
    if (selectedKey === "consultas") {
      return (
        <>
          <Typography.Title level={3}>Minhas Consultas</Typography.Title>
          {loading ? (
            <Spin style={{ display: "block", margin: "40px auto" }} />
          ) : (
            <Table
              dataSource={consultas}
              columns={colunas}
              rowKey={(r) => `${r.data}-${r.hora}-${r.medicoId}`}
              locale={{ emptyText: "Você não possui consultas agendadas." }}
            />
          )}
        </>
      );
    }
    return null;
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
            <Menu
              mode="inline"
              selectedKeys={[selectedKey]}
              style={{ height: "100%" }}
              items={menuItems}
              onClick={({ key }) => setSelectedKey(key)}
            />
          </Sider>

          <Content style={{ padding: "0 24px", minHeight: 280 }}>
            {renderContent()}
          </Content>
        </Layout>
      </div>
    </Layout>
  );
};

export default LayoutPacient;
