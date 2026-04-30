export type PerfilUsuario = "Admin" | "Operador" | "Entregador";

export interface LoginDto {
  tenantSlug: string;
  email: string;
  senha: string;
}

export interface RegistrarDistribuidoraDto {
  nomeDistribuidora: string;
  slug: string;
  nomeAdmin: string;
  emailAdmin: string;
  senhaAdmin: string;
}

export interface RegistroUsuarioDto {
  nome: string;
  email: string;
  senha: string;
  perfil: PerfilUsuario;
}

export interface UsuarioDto {
  id: string;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
  tenantId: string;
  tenantNome: string;
  tenantSlug: string;
}

export interface LoginResponseDto {
  token: string;
  expiraEm: string;
  usuario: UsuarioDto;
}

export interface JwtPayload {
  sub: string;
  email: string;
  tenantId: string;
  tenantSlug: string;
  role: string;
  name: string;
  exp: number;
  iat: number;
}
