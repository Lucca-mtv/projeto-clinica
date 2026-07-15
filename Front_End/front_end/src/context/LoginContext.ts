 import { createContext } from "react";

export const LoginContext = createContext<{
  isLogin: boolean;
  tipo: string | null;
  setTipo: (t: string | null) => void;
}>({
  isLogin: false,
  tipo: null,
  setTipo: () => {},
});
