// Modelos de la API (JSON en PascalCase, igual que el backend).

export interface ResponseEntity<T> {
  Code: number;
  Message: string | null;
  Data: T;
}

/** Ids fijos de tb_estado (coinciden con los enums del backend). */
export enum EstadoId {
  Activo = 1,
  Inactivo = 2,
  Registrado = 3,
  EnProceso = 4,
  Respondido = 5,
  Cerrado = 6,
  Anulado = 7,
  Pendiente = 8,
  Enviado = 9,
  Error = 10,
}

export enum RolId {
  AdminEmpresa = 1,
  Gestor = 2,
  Consulta = 3,
}

export interface Estado {
  Id: number;
  Nombre: string;
}

export interface CatalogoItem {
  Id: number;
  Codigo: string;
  Nombre: string;
  Descripcion?: string | null;
}

export interface TipoDocumento {
  Id: number;
  Codigo: string;
  Nombre: string;
  LongitudMin: number;
  LongitudMax: number;
  SoloNumerico: boolean;
}

export interface Moneda {
  Id: number;
  Codigo: string;
  Nombre: string;
  Simbolo: string;
}

export interface Catalogos {
  TiposDocumento: TipoDocumento[];
  TiposIdentificador: TipoDocumento[];
  TiposReclamo: CatalogoItem[];
  TiposBien: CatalogoItem[];
  Monedas: Moneda[];
  EstadosReclamo: Estado[];
  EstadosCorreo: Estado[];
  Roles: CatalogoItem[];
}

export interface Paginado<T> {
  Items: T[];
  Total: number;
  Pagina: number;
  TamanoPagina: number;
}

// ---------- Sesion / empresas ----------

export interface Empresa {
  Id: number;
  TipoIdentificadorId: number;
  TipoIdentificador: string;
  Identificador: string;
  RazonSocial: string;
  NombreComercial?: string | null;
  Direccion: string;
  Email?: string | null;
  Telefono?: string | null;
  EmailsNotificacion: string;
  PlazoRespuestaDias: number;
  LogoUrl?: string | null;
  Estado?: Estado | null;
}

export interface EmpresaUsuario {
  Empresa: Empresa;
  RolId: number;
  Rol: string;
}

export interface UserProfile {
  IdUsuario: number;
  Nombre: string;
  Email: string;
  Token: string;
  TokenRefresh: string;
  Empresas: EmpresaUsuario[];
}

export interface EmpresaMiembro {
  Id: number;
  UsuarioId: number;
  Email: string;
  Nombre?: string | null;
  RolId: number;
  Rol: string;
  Estado?: Estado | null;
  FechaCreacion: string;
}

export interface Sucursal {
  Id: number;
  EmpresaId: number;
  /** Identificador público: va en el enlace del libro (/libro/{Uuid}). */
  Uuid: string;
  Codigo: string;
  Nombre: string;
  Direccion: string;
  Email?: string | null;
  Telefono?: string | null;
  Estado?: Estado | null;
}

// ---------- Reclamos ----------

export interface ReclamoResumen {
  Id: number;
  EmpresaId: number;
  Numero: string;
  TipoReclamoId: number;
  TipoReclamo: string;
  SucursalId: number;
  Sucursal: string;
  Consumidor: string;
  ConsumidorDocumento: string;
  Estado: Estado;
  FechaRegistro: string;
  FechaLimite: string;
  FechaRespuesta?: string | null;
  Vencido: boolean;
}

export interface ReclamoRespuesta {
  Id: number;
  Texto: string;
  Fecha: string;
  Usuario?: string | null;
  CorreoId?: number | null;
}

export interface ReclamoHistorial {
  Id: number;
  EstadoAnterior?: Estado | null;
  EstadoNuevo: Estado;
  Usuario?: string | null;
  Comentario?: string | null;
  Fecha: string;
}

export interface Reclamo extends ReclamoResumen {
  CodigoSeguimiento: string;
  ConsumidorNombres: string;
  ConsumidorApellidos: string;
  TipoDocumento: string;
  ConsumidorEmail: string;
  ConsumidorTelefono?: string | null;
  ConsumidorDireccion: string;
  Departamento?: string | null;
  Provincia?: string | null;
  Distrito?: string | null;
  MenorEdad: boolean;
  ApoderadoNombres?: string | null;
  ApoderadoTipoDocumento?: string | null;
  ApoderadoDocumento?: string | null;
  TipoBienId: number;
  TipoBien: string;
  Moneda?: string | null;
  MonedaSimbolo?: string | null;
  Monto?: number | null;
  BienDescripcion: string;
  FechaIncidente?: string | null;
  Detalle: string;
  Pedido: string;
  FechaCierre?: string | null;
  Respuestas: ReclamoRespuesta[];
  Historial: ReclamoHistorial[];
}

export interface ConteoEstado {
  EstadoId: number;
  Estado: string;
  Cantidad: number;
}

export interface ConteoPeriodo {
  Periodo: string;
  Cantidad: number;
}

export interface ConteoCategoria {
  Nombre: string;
  Cantidad: number;
}

export interface Dashboard {
  Total: number;
  Vencidos: number;
  PorVencer: number;
  TiempoRespuestaPromedioDias: number | null;
  CumplimientoPlazoPorcentaje: number | null;
  PorEstado: ConteoEstado[];
  ReclamosPorMes: ConteoPeriodo[];
  PorTipo: ConteoCategoria[];
  PorSucursal: ConteoCategoria[];
  Recientes: ReclamoResumen[];
}

// ---------- Correos ----------

export interface BitacoraCorreo {
  Id: number;
  PlantillaId?: number | null;
  Plantilla?: string | null;
  EmpresaId?: number | null;
  ReclamoId?: number | null;
  ReclamoNumero?: string | null;
  Destinatarios: string;
  Asunto: string;
  Cuerpo?: string | null;
  Estado: Estado;
  Intentos: number;
  UltimoError?: string | null;
  FechaCreacion: string;
  FechaUltimoIntento?: string | null;
  FechaEnvio?: string | null;
}

// ---------- Publico ----------

export interface EmpresaPublica {
  Identificador: string;
  TipoIdentificador: string;
  RazonSocial: string;
  NombreComercial?: string | null;
  Direccion: string;
  LogoUrl?: string | null;
  PlazoRespuestaDias: number;
}

/** Sucursal del enlace público del libro, con los datos de su empresa y los catálogos del formulario. */
export interface SucursalPublica {
  Uuid: string;
  Codigo: string;
  Nombre: string;
  Direccion: string;
  Empresa: EmpresaPublica;
  Catalogos: Catalogos;
}

export interface RegistroReclamo {
  Numero: string;
  CodigoSeguimiento: string;
  FechaRegistro: string;
  FechaLimite: string;
}

export interface SeguimientoRespuesta {
  Texto: string;
  Fecha: string;
}

export interface Seguimiento {
  Numero: string;
  Empresa: string;
  TipoReclamo: string;
  Sucursal: string;
  Estado: string;
  FechaRegistro: string;
  FechaLimite: string;
  Respuestas: SeguimientoRespuesta[];
}

// ---------- Requests ----------

export interface EmpresaRequest {
  TipoIdentificadorId: number;
  Identificador: string;
  RazonSocial: string;
  NombreComercial?: string | null;
  Direccion: string;
  Email?: string | null;
  Telefono?: string | null;
  EmailsNotificacion: string;
  PlazoRespuestaDias: number;
  LogoUrl?: string | null;
  EstadoId?: number | null;
}

export interface SucursalRequest {
  Codigo: string;
  Nombre: string;
  Direccion: string;
  Email?: string | null;
  Telefono?: string | null;
  EstadoId?: number | null;
}

export interface AgregarMiembroRequest {
  Email: string;
  RolId: number;
}

export interface ActualizarMiembroRequest {
  RolId: number;
  EstadoId: number;
}

export interface RegistrarReclamoRequest {
  SucursalUuid: string;
  TipoReclamoId: number;
  ConsumidorNombres: string;
  ConsumidorApellidos: string;
  TipoDocumentoId: number;
  ConsumidorDocumento: string;
  ConsumidorEmail: string;
  ConsumidorTelefono?: string | null;
  ConsumidorDireccion: string;
  Departamento?: string | null;
  Provincia?: string | null;
  Distrito?: string | null;
  MenorEdad: boolean;
  ApoderadoNombres?: string | null;
  ApoderadoTipoDocumentoId?: number | null;
  ApoderadoDocumento?: string | null;
  TipoBienId: number;
  MonedaId?: number | null;
  Monto?: number | null;
  BienDescripcion: string;
  FechaIncidente?: string | null;
  Detalle: string;
  Pedido: string;
  AceptaTerminos: boolean;
}

export interface BuscarReclamosRequest {
  EmpresaId: number;
  SucursalId?: number | null;
  EstadoId?: number | null;
  TipoReclamoId?: number | null;
  Texto?: string | null;
  FechaDesde?: string | null;
  FechaHasta?: string | null;
  SoloVencidos: boolean;
  Pagina: number;
  TamanoPagina: number;
}

export interface BuscarCorreosRequest {
  EmpresaId: number;
  EstadoId?: number | null;
  ReclamoId?: number | null;
  Texto?: string | null;
  FechaDesde?: string | null;
  FechaHasta?: string | null;
  Pagina: number;
  TamanoPagina: number;
}
