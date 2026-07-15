import { useState } from "react";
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

type FormValues = {
  nome: string;
  email: string;
  senha: string;
  status: "ativo" | "desativado";
  data_nascimento: dayjs.Dayjs;
};

const AddPacientes = () => {
  const [form] = Form.useForm();
  const [carregando, setCarregando] = useState(false);

  const onFinish = async (values: FormValues) => {
    setCarregando(true);
    try {
      await api.post("/add", {
        nome: values.nome,
        email: values.email,
        senha: values.senha,
        status: values.status,
        data_nascimento: values.data_nascimento.format("DD/MM/YYYY"),
        permissao: "paciente", // fixo — este form é só para pacientes
      });
      message.success(`Paciente "${values.nome}" cadastrado com sucesso!`);
      form.resetFields();
    } catch {
      message.error("Erro ao cadastrar paciente. Verifique os dados.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div style={{ maxWidth: 500 }}>
      <Typography.Title level={3}>Adicionar Paciente</Typography.Title>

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
          <Input placeholder="paciente@email.com" />
        </Form.Item>

        <Form.Item
          name="senha"
          label="Senha"
          rules={[{ required: true, message: "Informe a senha" }]}
        >
          <Input.Password placeholder="Senha de acesso" />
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
            Cadastrar Paciente
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default AddPacientes;
