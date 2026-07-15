import { useEffect, useState, useCallback } from "react";
import {
  Table,
  Spin,
  Typography,
  Tag,
  Button,
  Space,
  message,
  Modal,
  Form,
  DatePicker,
  TimePicker,
} from "antd";
import dayjs from "dayjs";
import { api } from "../../services/api";

// Tipo de cada consulta que vem do backend
type Consulta = {
  id: number;
  pacienteNome: string;
  data: string;
  hora: string;
  statusAgenda: "agendada" | "cancelada" | "concluida";
};

// Props que o componente recebe do LayoutUser
type Props = {
  id: number;
  nome: string;
};

const corStatus: Record<Consulta["statusAgenda"], string> = {
  agendada: "blue",
  concluida: "green",
  cancelada: "red",
};

const AgendaMedica = ({ id, nome }: Props) => {
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [loading, setLoading] = useState(true);
  const [remarcarId, setRemarcarId] = useState<number | null>(null);
  const [form] = Form.useForm();

  // Busca a agenda do médico. useCallback para reusar após alterar um status.
  const carregar = useCallback(() => {
    setLoading(true);
    api
      .get<{ agendaPaciente: Consulta[][] }>(`/agendaMedica/${id}`)
      .then(({ data }) => {
        setConsultas(data.agendaPaciente[0] ?? []);
      })
      .finally(() => setLoading(false));
  }, [id]);

  // Re-executa sempre que trocar de médico
  useEffect(() => {
    carregar();
  }, [carregar]);

  // Chama o PATCH /agenda/:id/status e recarrega a tabela
  const mudarStatus = async (
    consultaId: number,
    status: "concluida" | "cancelada",
  ) => {
    try {
      await api.patch(`/agenda/${consultaId}/status`, {
        status_agenda: status,
      });
      message.success(
        status === "concluida" ? "Consulta concluída!" : "Consulta cancelada!",
      );
      carregar();
    } catch {
      message.error("Não foi possível atualizar a consulta.");
    }
  };

  // Confirma o modal de remarcação: PATCH /agenda/:id/remarcar
  const confirmarRemarcacao = async () => {
    let valores;
    try {
      valores = await form.validateFields();
    } catch {
      return; // campos inválidos: o próprio form mostra os erros
    }
    try {
      await api.patch(`/agenda/${remarcarId}/remarcar`, {
        data: valores.data.format("YYYY-MM-DD"),
        hora: valores.hora.format("HH:mm"),
      });
      message.success("Consulta remarcada!");
      setRemarcarId(null);
      form.resetFields();
      carregar();
    } catch {
      message.error("Não foi possível remarcar a consulta.");
    }
  };

  const colunas = [
    { title: "Paciente", dataIndex: "pacienteNome", key: "pacienteNome" },
    { title: "Data", dataIndex: "data", key: "data" },
    { title: "Hora", dataIndex: "hora", key: "hora" },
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
      render: (_: unknown, consulta: Consulta) => {
        // Só faz sentido agir sobre quem ainda está agendada
        const bloqueado = consulta.statusAgenda !== "agendada";
        return (
          <Space>
            <Button
              size="small"
              type="primary"
              disabled={bloqueado}
              onClick={() => mudarStatus(consulta.id, "concluida")}
            >
              Concluir
            </Button>
            <Button
              size="small"
              danger
              disabled={bloqueado}
              onClick={() => mudarStatus(consulta.id, "cancelada")}
            >
              Cancelar
            </Button>
            <Button
              size="small"
              disabled={bloqueado}
              onClick={() => setRemarcarId(consulta.id)}
            >
              Remarcar
            </Button>
          </Space>
        );
      },
    },
  ];

  if (loading)
    return <Spin style={{ display: "block", margin: "40px auto" }} />;

  return (
    <div>
      <Typography.Title level={3}>Agenda: {nome}</Typography.Title>
      <Table
        dataSource={consultas}
        columns={colunas}
        rowKey={(r) => r.id}
        locale={{ emptyText: "Nenhuma consulta agendada para este médico." }}
      />

      <Modal
        title="Remarcar consulta"
        open={remarcarId !== null}
        onOk={confirmarRemarcacao}
        onCancel={() => {
          setRemarcarId(null);
          form.resetFields();
        }}
        okText="Salvar"
        cancelText="Cancelar"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="data"
            label="Nova data"
            rules={[{ required: true, message: "Selecione a data" }]}
          >
            <DatePicker
              style={{ width: "100%" }}
              format="DD/MM/YYYY"
              disabledDate={(d) => d.isBefore(dayjs(), "day")}
            />
          </Form.Item>
          <Form.Item
            name="hora"
            label="Novo horário"
            rules={[{ required: true, message: "Selecione o horário" }]}
          >
            <TimePicker
              style={{ width: "100%" }}
              format="HH:mm"
              minuteStep={15}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AgendaMedica;
