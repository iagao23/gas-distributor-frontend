export interface ClienteDto {
  id: string;
  nome: string;
  telefone: string;
  endereco: string;
  complemento?: string | null;
  bairro: string;
  cidade: string;
  latitude?: number | null;
  longitude?: number | null;
  observacoes?: string | null;
  ativo: boolean;
  criadoEm: string;
}

export interface CriarClienteDto {
  nome: string;
  telefone: string;
  endereco: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  latitude?: number;
  longitude?: number;
  observacoes?: string;
}

export interface AtualizarClienteDto {
  nome: string;
  telefone: string;
  endereco: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  latitude?: number;
  longitude?: number;
  observacoes?: string;
}

export interface ListClientesQuery {
  nome?: string;
  telefone?: string;
  page?: number;
  pageSize?: number;
}
