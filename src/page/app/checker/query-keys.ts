export const checkerQueryKeys = {
  all: ['checker'] as const,
  pedidos: () => [...checkerQueryKeys.all, 'pedidos'] as const,
  pedidosList: (params?: { page?: number; limit?: number }) =>
    [...checkerQueryKeys.pedidos(), params ?? {}] as const,
  config: () => [...checkerQueryKeys.all, 'config'] as const,
  pedido: (id: string | number) => [...checkerQueryKeys.all, 'pedido', String(id)] as const,
  pedidoExport: (id: string | number) =>
    [...checkerQueryKeys.pedido(id), 'export'] as const,
}
