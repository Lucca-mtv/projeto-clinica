import { Form, Input, Button, Typography, message } from "antd";
import { useState } from "react";
import { api } from "../../services/api";

type FormValues = {
  nome: string;
};

const AddEspecialidade = () => {
  const [form] = Form.useForm();
  const [carregando, setCarregando] = useState(false);

  const onFinish = async (values: FormValues) => {
    setCarregando(true);
    try {
      await api.post("/add_especialidade", { nome: values.nome });
      message.success(`Especialidade "${values.nome}" cadastrada com sucesso!`);
      form.resetFields();
    } catch {
      message.error("Erro ao cadastrar especialidade.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div style={{ maxWidth: 400 }}>
      <Typography.Title level={3}>Adicionar Especialidade</Typography.Title>

      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item
          name="nome"
          label="Nome da Especialidade"
          rules={[
            { required: true, message: "Informe o nome da especialidade" },
            { min: 3, message: "Mínimo 3 caracteres" },
          ]}
        >
          <Input placeholder="Ex: Cardiologia" />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={carregando} block>
            Cadastrar
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default AddEspecialidade;
