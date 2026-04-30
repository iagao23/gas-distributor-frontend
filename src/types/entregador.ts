export interface EntregadorDto {
  id: string;
  nome: string;
  telefone: string;
  cnh?: string | null;
  ativo: boolean;
  criadoEm: string;
}

export interface CriarEntregadorDto {
  nome: string;
  telefone: string;
  cnh?: string;
}

export interface AtualizarEntregadorDto {
  nome: string;
  telefone: string;
  cnh?: string;
  ativo: boolean;
}
