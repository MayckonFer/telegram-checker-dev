export const creditsQueryKeys = {
  all: ['credits'] as const,
  me: () => [...creditsQueryKeys.all, 'me'] as const,
}
