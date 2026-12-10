/**
 * Modal reutilizável de upload de arquivos.
 *
 * Anexa o arquivo, configura colunas e envia. O progresso do processamento
 * é acompanhado na tabela (coluna Status).
 */
export { UploadFiles, UploadFiles as UploadFilesModal } from './upload-files-modal'
export type {
  UploadFilesColumnSelect,
  UploadFilesOutputColumnsSelect,
  UploadFilesProps,
  UploadSubmitHelpers,
  UploadSubmitProgress,
  UploadSubmitProgressStats,
} from './types'
export {
  DEFAULT_UPLOAD_ACCEPT,
  formatFileSize,
  getAcceptedExtensionsLabel,
  isAcceptedFile,
} from './utils'
