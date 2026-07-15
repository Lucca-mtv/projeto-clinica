import {
  Button,
  Form,
  Input,
  Layout,
  theme,
  message,
  type FormProps,
} from "antd";
import { Content } from "antd/es/layout/layout";
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { useContext } from "react";
import { useNavigate } from "react-router";
import { LoginContext } from "../../context/LoginContext";
import { api } from "../../services/api";

const PacienteContent = () => {
  const contexUser = useContext(LoginContext);
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  type FieldType = {
    email: string; //tem que ser igual ao que está no back-end
    senha: string; //tem que ser igual ao que está no back-end
  };

  const onFinish: FormProps<FieldType>["onFinish"] = async (values) => {
    try {
      await api.post("/", values);
      messageApi.open({
        type: "success",
        content: "Login realizado com sucesso",
      });
      contexUser.setTipo("paciente");
      navigate("/home-paciente");
    } catch (error) {
      messageApi.open({
        type: "error",
        content: "Erro ao realizar o login",
      });
    }
  };
  return (
    <Layout>
      {contextHolder}
      <h1
        style={{
          display: "flex",
          justifyContent: "center",
          maxHeight: 50,
          height: 100,
        }}
      >
        Login Paciente
      </h1>
      <Content style={{ padding: "0 50px" }}>
        <div
          style={{
            background: colorBgContainer,
            minHeight: 600,
            padding: 140,
            borderRadius: borderRadiusLG,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <div style={{ width: 360 }}>
              <Form
                name="login"
                initialValues={{ remember: true }}
                style={{ maxWidth: 360 }}
                onFinish={onFinish}
              >
                <Form.Item
                  name="email"
                  rules={[{ required: true, min: 5, type: "email" }]}
                >
                  <Input
                    prefix={<UserOutlined />}
                    placeholder="example@gmail.com"
                  />
                </Form.Item>
                <Form.Item
                  name="senha"
                  rules={[
                    { required: true, message: "Please input your Password!" },
                  ]}
                >
                  <Input
                    prefix={<LockOutlined />}
                    type="password"
                    placeholder="Password"
                  />
                </Form.Item>
                <Form.Item>
                  <Button block type="primary" htmlType="submit">
                    Login
                  </Button>
                </Form.Item>
              </Form>
            </div>
          </div>
        </div>
      </Content>
    </Layout>
  );
};

export default PacienteContent;
