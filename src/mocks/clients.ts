export type MockClientBonus = {
  id: string
  reason: string
  remaining_amount: string
  expires_at: string
}

export type MockClient = {
  id: string
  name: string
  credits: string
  active_bonuses: MockClientBonus[]
  created_at: string
  updated_at: string
}

export const MOCK_CLIENTS: MockClient[] = [
  {
    id: 'client-1',
    name: 'Leadmedia',
    credits: '12500',
    active_bonuses: [
      {
        id: 'bonus-1',
        reason: 'Boas-vindas',
        remaining_amount: '500',
        expires_at: '2026-12-31T23:59:59.000Z',
      },
    ],
    created_at: '2025-11-01T10:00:00.000Z',
    updated_at: '2026-03-11T12:00:00.000Z',
  },
  {
    id: 'client-2',
    name: 'Acme Telecom',
    credits: '3200',
    active_bonuses: [],
    created_at: '2026-01-15T09:30:00.000Z',
    updated_at: '2026-03-05T18:20:00.000Z',
  },
  {
    id: 'client-3',
    name: 'Parceiro Digital',
    credits: '850',
    active_bonuses: [
      {
        id: 'bonus-2',
        reason: 'Campanha março',
        remaining_amount: '200',
        expires_at: '2026-04-30T23:59:59.000Z',
      },
      {
        id: 'bonus-3',
        reason: 'Indicação',
        remaining_amount: '100',
        expires_at: '2026-06-15T23:59:59.000Z',
      },
    ],
    created_at: '2026-02-20T14:10:00.000Z',
    updated_at: '2026-03-08T11:45:00.000Z',
  },
]
