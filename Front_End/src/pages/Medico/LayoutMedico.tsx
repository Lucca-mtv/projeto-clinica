import { useState, useEffect, useCallback } from "react";
import {
  Layout,
  Menu,
  Table,
  Tag,
  Spin,
  Typography,
  theme,
  Button,
  message,
} from "antd";
import { api } from "../../services/api";

// Cada consulta da agenda do médico (formato vindo de GET /home-clinica)
type Consulta = {
  id: number;
  pacienteId: string; // o backend retorna o NOME do paciente nesse campo
  especialidadeId: string; // e o NOME da especialidade aqui
  data: string;
  hora: string;
  tipo: "eletiva" | "retorno";
  statusAgenda: "agendada" | "cancelada" | "concluida";
};

// Resposta de GET /home-clinica quando quem está logado é um médico
type HomeData = {
  message: string;
  medicoLogado: string[]; // [crm]
  agendaMedica: Consulta[][];
};

const corStatus: Record<Consulta["statusAgenda"], string> = {
  agendada: "blue",
  concluida: "green",
  cancelada: "red",
};

const menuItems = [{ key: "consultas", label: "Minha Agenda" }];

const LayoutMedico = () => {
  const [selectedKey, setSelectedKey] = useState("consultas");
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [crm, setCrm] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // Busca a agenda do médico logado. useCallback para reusar após concluir.
  const carregar = useCallback(() => {
    setLoading(true);
    api
      .get<HomeData>("/home-clinica")
      .then(({ data }) => {
        setConsultas(data.agendaMedica[0] ?? []);
        setCrm(data.medicoLogado[0] ?? "");
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  // Médico conclui a própria consulta (PATCH /medico/agenda/:id/concluir)
  const concluir = async (consultaId: number) => {
    try {
      await api.patch(`/medico/agenda/${consultaId}/concluir`);
      message.success("Consulta concluída!");
      carregar();
    } catch {
      message.error("Não foi possível concluir a consulta.");
    }
  };

  const colunas = [
    { title: "Paciente", dataIndex: "pacienteId", key: "paciente" },
    {
      title: "Especialidade",
      dataIndex: "especialidadeId",
      key: "especialidade",
    },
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
    {
      title: "Ações",
      key: "acoes",
      render: (_: unknown, consulta: Consulta) => (
        <Button
          size="small"
          type="primary"
          disabled={consulta.statusAgenda !== "agendada"}
          onClick={() => concluir(consulta.id)}
        >
          Concluir consulta
        </Button>
      ),
    },
  ];

  const renderContent = () => {
    if (selectedKey === "consultas") {
      return (
        <>
          <Typography.Title level={3}>
            Minha Agenda {crm && `— CRM ${crm}`}
          </Typography.Title>
          {loading ? (
            <Spin style={{ display: "block", margin: "40px auto" }} />
          ) : (
            <Table
              dataSource={consultas}
              columns={colunas}
              rowKey={(r) => r.id}
              locale={{ emptyText: "Você não possui consultas na agenda." }}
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
          <Layout.Sider style={{ background: colorBgContainer }} width={200}>
            <Menu
              mode="inline"
              selectedKeys={[selectedKey]}
              style={{ height: "100%" }}
              items={menuItems}
              onClick={({ key }) => setSelectedKey(key)}
            />
          </Layout.Sider>

          <Layout.Content style={{ padding: "0 24px", minHeight: 280 }}>
            {renderContent()}
          </Layout.Content>
        </Layout>
      </div>
    </Layout>
  );
};

export default LayoutMedico;
