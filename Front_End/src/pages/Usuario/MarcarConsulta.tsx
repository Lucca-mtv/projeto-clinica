import { useEffect, useState } from "react";
import {
  Form,
  Select,
  DatePicker,
  TimePicker,
  Button,
  Typography,
  message,
} from "antd";
import dayjs from "dayjs";
import { api } from "../../services/api";

// Tipos vindos do backend
type Medico = { id: number; nome: string; crm: string };
type Paciente = { id: number; nome: string };
type Especialidade = { id: number; nome: string };

// Props recebidas do LayoutUser
type Props = {
  medicos: Medico[];
  userId: number;
};

// Tipo dos valores do formulário quando submetido
type FormValues = {
  paciente_id: number;
  medico_id: number;
  especialidade_id: number;
  data: dayjs.Dayjs;
  hora: dayjs.Dayjs;
  tipo: "eletiva" | "retorno";
  convenioPaciente: "particular" | "convênio";
};

const MarcarConsulta = ({ medicos, userId }: Props) => {
  const [form] = Form.useForm();
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [especialidades, setEspecialidades] = useState<Especialidade[]>([]);
  const [carregando, setCarregando] = useState(false);

  // Busca pacientes e especialidades ao montar o formulário
  useEffect(() => {
    api
      .get<Paciente[]>("/pacientes")
      .then(({ data }) => setPacientes(data));

    api
      .get<Especialidade[]>("/especialidades")
      .then(({ data }) => setEspecialidades(data));
  }, []);

  const onFinish = async (values: FormValues) => {
    setCarregando(true);
    try {
      await api.post("/add_agenda", {
        paciente_id: values.paciente_id,
        medico_id: values.medico_id,
        especialidade_id: values.especialidade_id,
        data: values.data.format("YYYY-MM-DD"),
        hora: values.hora.format("HH:mm"),
        tipo: values.tipo,
        status_agenda: "agendada", // sempre começa como agendada
        usuario_id: userId,
        convenioPaciente: values.convenioPaciente,
      });
      message.success("Consulta agendada com sucesso!");
      form.resetFields();
    } catch {
      message.error("Erro ao agendar consulta. Verifique os dados.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div style={{ maxWidth: 500 }}>
      <Typography.Title level={3}>Marcar Consulta</Typography.Title>

      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item
          name="paciente_id"
          label="Paciente"
          rules={[{ required: true, message: "Selecione o paciente" }]}
        >
          <Select
            showSearch
            placeholder="Selecione o paciente"
            options={pacientes.map((p) => ({ value: p.id, label: p.nome }))}
          />
        </Form.Item>

        <Form.Item
          name="medico_id"
          label="Médico"
          rules={[{ required: true, message: "Selecione o médico" }]}
        >
          <Select
            showSearch
            placeholder="Selecione o médico"
            options={medicos.map((m) => ({ value: m.id, label: m.nome }))}
          />
        </Form.Item>

        <Form.Item
          name="especialidade_id"
          label="Especialidade"
          rules={[{ required: true, message: "Selecione a especialidade" }]}
        >
          <Select
            placeholder="Selecione a especialidade"
            options={especialidades.map((e) => ({
              value: e.id,
              label: e.nome,
            }))}
          />
        </Form.Item>

        <Form.Item
          name="data"
          label="Data"
          rules={[{ required: true, message: "Selecione a data" }]}
        >
          <DatePicker
            style={{ width: "100%" }}
            format="DD/MM/YYYY"
            disabledDate={(d) => d.isBefore(dayjs(), "day")} // bloqueia datas passadas
          />
        </Form.Item>

        <Form.Item
          name="hora"
          label="Horário"
          rules={[{ required: true, message: "Selecione o horário" }]}
        >
          <TimePicker
            style={{ width: "100%" }}
            format="HH:mm"
            minuteStep={15}
          />
        </Form.Item>

        <Form.Item
          name="tipo"
          label="Tipo de consulta"
          rules={[{ required: true, message: "Selecione o tipo" }]}
        >
          <Select
            options={[
              { value: "eletiva", label: "Eletiva" },
              { value: "retorno", label: "Retorno" },
            ]}
          />
        </Form.Item>

        <Form.Item
          name="convenioPaciente"
          label="Convênio"
          rules={[{ required: true, message: "Selecione o convênio" }]}
        >
          <Select
            options={[
              { value: "particular", label: "Particular" },
              { value: "convênio", label: "Convênio" },
            ]}
          />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={carregando} block>
            Agendar Consulta
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default MarcarConsulta;
