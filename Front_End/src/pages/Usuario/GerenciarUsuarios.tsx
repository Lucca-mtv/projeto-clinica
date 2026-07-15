import { useEffect, useState, useCallback } from "react";
import { Table, Tag, Button, Typography, message, Spin } from "antd";
import { api } from "../../services/api";

type Status = "ativo" | "desativado";
type Medico = {
  id: number;
  nome: string;
  crm: string;
  email: string;
  status: Status;
};
type Paciente = { id: number; nome: string; email: string; status: Status };

const GerenciarUsuarios = () => {
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [loading, setLoading] = useState(true);

  // Busca médicos (de /home-clinica) e pacientes (de /pacientes) juntos.
  // useCallback para reusar após alternar um status.
  const carregar = useCallback(() => {
    setLoading(true);
    Promise.all([
      api.get<{ medico: Medico[] }>("/home-clinica"),
      api.get<Paciente[]>("/pacientes"),
    ])
      .then(([home, pac]) => {
        setMedicos(home.data.medico ?? []);
        setPacientes(pac.data ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  // Inverte o status (ativo <-> desativado) via PATCH e recarrega
  const alternar = async (
    tipo: "medico" | "paciente",
    id: number,
    statusAtual: Status,
  ) => {
    const novo: Status = statusAtual === "ativo" ? "desativado" : "ativo";
    try {
      await api.patch(`/${tipo}/${id}/status`, { status: novo });
      message.success(
        `${tipo === "medico" ? "Médico" : "Paciente"} ${
          novo === "ativo" ? "ativado" : "desativado"
        }!`,
      );
      carregar();
    } catch {
      message.error("Não foi possível atualizar o status.");
    }
  };

  const colStatus = {
    title: "Status",
    dataIndex: "status",
    key: "status",
    render: (s: Status) => (
      <Tag color={s === "ativo" ? "green" : "red"}>{s.toUpperCase()}</Tag>
    ),
  };

  const colunasMedico = [
    { title: "Nome", dataIndex: "nome", key: "nome" },
    { title: "CRM", dataIndex: "crm", key: "crm" },
    { title: "E-mail", dataIndex: "email", key: "email" },
    colStatus,
    {
      title: "Ação",
      key: "acao",
      render: (_: unknown, m: Medico) => (
        <Button
          size="small"
          danger={m.status === "ativo"}
          onClick={() => alternar("medico", m.id, m.status)}
        >
          {m.status === "ativo" ? "Desativar" : "Ativar"}
        </Button>
      ),
    },
  ];

  const colunasPaciente = [
    { title: "Nome", dataIndex: "nome", key: "nome" },
    { title: "E-mail", dataIndex: "email", key: "email" },
    colStatus,
    {
      title: "Ação",
      key: "acao",
      render: (_: unknown, p: Paciente) => (
        <Button
          size="small"
          danger={p.status === "ativo"}
          onClick={() => alternar("paciente", p.id, p.status)}
        >
          {p.status === "ativo" ? "Desativar" : "Ativar"}
        </Button>
      ),
    },
  ];

  if (loading)
    return <Spin style={{ display: "block", margin: "40px auto" }} />;

  return (
    <div>
      <Typography.Title level={3}>Gerenciar Médicos</Typography.Title>
      <Table
        dataSource={medicos}
        columns={colunasMedico}
        rowKey={(r) => r.id}
        style={{ marginBottom: 40 }}
        locale={{ emptyText: "Nenhum médico cadastrado." }}
      />

      <Typography.Title level={3}>Gerenciar Pacientes</Typography.Title>
      <Table
        dataSource={pacientes}
        columns={colunasPaciente}
        rowKey={(r) => r.id}
        locale={{ emptyText: "Nenhum paciente cadastrado." }}
      />
    </div>
  );
};

export default GerenciarUsuarios;
