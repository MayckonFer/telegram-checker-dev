import type { RecentConsultation } from '@/page/app/dashboard/types'

export const MOCK_RECENT_CONSULTATIONS: RecentConsultation[] = [
  {
    id: 'check-1',
    type: 'lote',
    fileName: 'base-whatsapp-marco.xlsx',
    status: 'completed',
    createdAt: new Date('2026-03-11T14:20:00'),
    canView: true,
  },
  {
    id: 'check-2',
    type: 'lote',
    fileName: 'leads-campanha-a.csv',
    status: 'processing',
    createdAt: new Date('2026-03-11T10:05:00'),
    canView: false,
  },
  {
    id: 'check-3',
    type: 'simples',
    fileName: 'consulta-5511999999999',
    status: 'completed',
    createdAt: new Date('2026-03-10T16:40:00'),
    canView: true,
  },
  {
    id: 'check-4',
    type: 'lote',
    fileName: 'lista-receptivo.xlsx',
    status: 'error',
    createdAt: new Date('2026-03-09T09:15:00'),
    canView: false,
  },
  {
    id: 'check-5',
    type: 'simples',
    fileName: 'consulta-5511888888888',
    status: 'completed',
    createdAt: new Date('2026-03-08T11:30:00'),
    canView: true,
  },
]
