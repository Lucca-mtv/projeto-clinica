import { Button, Form, Input, Layout, theme, type FormProps, App } from "antd";
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router";
import { useContext } from "react";
import { LoginContext } from "../../context/LoginContext";
import { api } from "../../services/api";

const { Content } = Layout;

type FieldType = {
  email: string; //tem que ser igual ao que está no back-end
  senha: string; //tem que ser igual ao que está no back-end
};

const UsuarioContent = () => {
  const contexUser = useContext(LoginContext);

  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const navegate = useNavigate();
  const { message } = App.useApp();

  const onFinish: FormProps<FieldType>["onFinish"] = async (values) => {
    try {
      await api.post("/login-user", values);
      message.success("Bem vindo de volta!");
      contexUser.setTipo("usuario");
      navegate("/home-clinica");
    } catch (error) {
      message.error("Erro ao realizar o login");
    }
  };

  return (
    <Layout>
      <h1
        style={{
          display: "flex",
          justifyContent: "center",
          maxHeight: 50,
          height: 100,
        }}
      >
        Login Usuário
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
                initialValues={{ remember: false }}
                style={{ maxWidth: 360 }}
                onFinish={onFinish}
              >
                <Form.Item
                  name="email"
                  rules={[
                    {
                      required: true,
                      min: 5,
                      type: "email",
                    },
                  ]}
                >
                  <Input
                    prefix={<UserOutlined />}
                    placeholder="example@gmail.com"
                  />
                </Form.Item>
                <Form.Item
                  name="senha"
                  rules={[
                    {
                      required: true,
                      message: "Please input your Password!",
                      min: 5,
                    },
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

export default UsuarioContent;
