import { useEffect, useState } from "react";
import {
  Form,
  Input,
  Select,
  DatePicker,
  Button,
  Typography,
  message,
} from "antd";
import dayjs from "dayjs";
import { api } from "../../services/api";

type Especialidade = { id: number; nome: string };

type FormValues = {
  nome: string;
  email: string;
  senha: string;
  crm: string;
  especialidade_id: number;
  status: "ativo" | "desativado";
  data_nascimento: dayjs.Dayjs;
};

const AddMedico = () => {
  const [form] = Form.useForm();
  const [especialidades, setEspecialidades] = useState<Especialidade[]>([]);
  const [carregando, setCarregando] = useState(false);

  // Busca especialidades para popular o Select
  useEffect(() => {
    api
      .get<Especialidade[]>("/especialidades")
      .then(({ data }) => setEspecialidades(data));
  }, []);

  const onFinish = async (values: FormValues) => {
    setCarregando(true);
    try {
      await api.post("/add", {
        nome: values.nome,
        email: values.email,
        senha: values.senha,
        crm: values.crm,
        especialidade_id: values.especialidade_id,
        status: values.status,
        data_nascimento: values.data_nascimento.format("DD/MM/YYYY"),
        permissao: "medico", // fixo — este form é só para médicos
      });
      message.success(`Médico "${values.nome}" cadastrado com sucesso!`);
      form.resetFields();
    } catch {
      message.error("Erro ao cadastrar médico. Verifique os dados.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div style={{ maxWidth: 500 }}>
      <Typography.Title level={3}>Adicionar Médico</Typography.Title>

      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item
          name="nome"
          label="Nome"
          rules={[
            { required: true, message: "Informe o nome" },
            { min: 3, message: "Mínimo 3 caracteres" },
          ]}
        >
          <Input placeholder="Nome completo" />
        </Form.Item>

        <Form.Item
          name="email"
          label="E-mail"
          rules={[
            { required: true, message: "Informe o e-mail" },
            { type: "email", message: "E-mail inválido" },
          ]}
        >
          <Input placeholder="medico@clinica.com" />
        </Form.Item>

        <Form.Item
          name="senha"
          label="Senha"
          rules={[{ required: true, message: "Informe a senha" }]}
        >
          <Input.Password placeholder="Senha de acesso" />
        </Form.Item>

        <Form.Item
          name="crm"
          label="CRM"
          rules={[
            { required: true, message: "Informe o CRM" },
            { len: 6, message: "O CRM deve ter exatamente 6 caracteres" },
          ]}
        >
          <Input placeholder="123456" maxLength={6} />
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
          name="data_nascimento"
          label="Data de Nascimento"
          rules={[{ required: true, message: "Informe a data de nascimento" }]}
        >
          <DatePicker
            style={{ width: "100%" }}
            format="DD/MM/YYYY"
            disabledDate={(d) => d.isAfter(dayjs())} // bloqueia datas futuras
          />
        </Form.Item>

        <Form.Item
          name="status"
          label="Status"
          initialValue="ativo"
          rules={[{ required: true, message: "Selecione o status" }]}
        >
          <Select
            options={[
              { value: "ativo", label: "Ativo" },
              { value: "desativado", label: "Desativado" },
            ]}
          />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={carregando} block>
            Cadastrar Médico
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default AddMedico;
