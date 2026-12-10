export const statementQueryKeys = {
  all: ['statement'] as const,
  list: () => [...statementQueryKeys.all, 'list'] as const,
}
