import api from "./client";
import { unwrap } from "./unwrap";
import type {
  LoginDto,
  LoginResponseDto,
  RegistrarDistribuidoraDto,
  RegistroUsuarioDto,
  UsuarioDto,
} from "@/types/auth";

export const authApi = {
  login: (dto: LoginDto) =>
    unwrap<LoginResponseDto>(api.post("/api/auth/login", dto)),

  registrarDistribuidora: (dto: RegistrarDistribuidoraDto) =>
    unwrap<LoginResponseDto>(api.post("/api/auth/registrar-distribuidora", dto)),

  registrarUsuario: (dto: RegistroUsuarioDto) =>
    unwrap<UsuarioDto>(api.post("/api/auth/registro", dto)),

  me: () => unwrap<UsuarioDto>(api.get("/api/auth/me")),
};
