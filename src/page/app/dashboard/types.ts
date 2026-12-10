export type ConsultationType = 'lote' | 'simples'

export type ConsultationStatus = 'completed' | 'processing' | 'error'

export type RecentConsultation = {
  id: string
  type: ConsultationType
  fileName: string
  status: ConsultationStatus
  createdAt: Date
  canView: boolean
}
