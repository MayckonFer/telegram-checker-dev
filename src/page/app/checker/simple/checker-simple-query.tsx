import { Download, Loader2, Search, X } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'

import type { ColumnDef } from '@tanstack/react-table'

import { DataTable, DataTablePagination, DataTableProvider } from '@/components/data-table'
import { DownloadFile } from '@/components/download-file'
import { HoverCard } from '@/components/hover-card'
import { InputDDI } from '@/components/input-ddi'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import type { SpreadsheetDownloadFormat } from '@/utils/spreadsheet-download.util'

import type { SimpleQueryResult } from '../types'
import { simpleQueryColumns } from './simple-query-columns'

type CheckerSimpleQueryFormValues = {
  /** Número em E.164 (ex.: +5562992580656), pronto para a API. */
  phone: string
}

type CheckerSimpleQueryProps = {
  columns?: ColumnDef<SimpleQueryResult>[]
  onSearch: (phone: string) => Promise<SimpleQueryResult[] | null> | SimpleQueryResult[] | null
  emptyMessage?: string
  description?: string
  onExport?: (
    results: SimpleQueryResult[],
    format: SpreadsheetDownloadFormat,
    phone: string,
  ) => void | Promise<void>
  exportFileName?: string
}

export function CheckerSimpleQuery({
  columns = simpleQueryColumns,
  onSearch,
  emptyMessage = 'Nenhum resultado encontrado para este telefone.',
  description,
  onExport,
  exportFileName = 'consulta-telefone-telegram',
}: CheckerSimpleQueryProps) {
  const [inputKey, setInputKey] = useState(0)
  const [isPhoneValid, setIsPhoneValid] = useState(false)
  const [results, setResults] = useState<SimpleQueryResult[]>([])
  const [hasSearched, setHasSearched] = useState(false)
  const [isSearching, setIsSearching] = useState(false)

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<CheckerSimpleQueryFormValues>({
    defaultValues: {
      phone: '',
    },
  })

  const phoneValue = watch('phone')
  const canClear = Boolean(phoneValue?.trim()) || hasSearched || isPhoneValid
  const hasResults = results.length > 0

  async function onSubmit({ phone }: CheckerSimpleQueryFormValues) {
    const value = phone?.trim() ?? ''

    if (!value) {
      setError('phone', { type: 'required', message: 'Informe um telefone.' })
      return
    }

    if (!isPhoneValid) {
      setError('phone', { type: 'validate', message: 'Informe um telefone válido.' })
      toast.error('Informe um telefone válido.')
      return
    }

    clearErrors('phone')
    setIsSearching(true)

    try {
      const nextResults = await onSearch(value)
      setResults(nextResults ?? [])
      setHasSearched(true)
    } finally {
      setIsSearching(false)
    }
  }

  function handleClear() {
    reset({ phone: '' })
    setIsPhoneValid(false)
    setResults([])
    setHasSearched(false)
    clearErrors('phone')
    setInputKey((key) => key + 1)
  }

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight">Consulta simples</h2>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>

      <form
        className="space-y-2 rounded-xl border border-border bg-card p-4"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <div className="flex flex-wrap items-end gap-2">
          <Field className="w-auto gap-1.5 *:w-auto">
            <FieldLabel htmlFor="checker-simple-query-phone">Telefone</FieldLabel>
            <Controller
              name="phone"
              control={control}
              rules={{
                required: 'Informe um telefone.',
              }}
              render={({ field }) => (
                <InputDDI
                  key={inputKey}
                  initialValue={field.value}
                  disabled={isSearching}
                  onChangeNumber={(number) => {
                    field.onChange(number ?? '')
                    if (number) clearErrors('phone')
                  }}
                  onChangeValidity={(valid) => {
                    setIsPhoneValid(valid)
                    if (valid) clearErrors('phone')
                  }}
                  inputProps={{
                    id: 'checker-simple-query-phone',
                    name: field.name,
                    onBlur: field.onBlur,
                  }}
                />
              )}
            />
          </Field>

          <Button type="submit" size="sm" disabled={isSearching || !phoneValue?.trim()}>
            {isSearching ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Search className="size-4" />
            )}
            {hasSearched ? 'Consultar novamente' : 'Consultar'}
          </Button>

          {canClear ? (
            <HoverCard content="Limpar" side="top" closeDelay={0.5} openDelay={0.5}>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                disabled={isSearching}
                aria-label="Limpar consulta"
                onClick={handleClear}
              >
                <X className="size-4" />
              </Button>
            </HoverCard>
          ) : null}
        </div>

        {errors.phone ? <FieldError>{errors.phone.message}</FieldError> : null}
      </form>

      <DataTableProvider
        columns={columns}
        data={results}
        options={{
          pagination: { pageSize: 20 },
        }}
      >
        <div className="space-y-4 overflow-hidden rounded-xl border border-border bg-card p-4">
          {hasResults && onExport ? (
            <div className="flex justify-end">
              <DownloadFile
                fileId={exportFileName}
                fileName={exportFileName}
                showFileId={false}
                title="Exportar resultados"
                description="Escolha o formato do arquivo para baixar os resultados da consulta."
                confirmLabel="Baixar"
                resultStats={[
                  {
                    count: results.length,
                    singular: 'resultado',
                    plural: 'resultados',
                  },
                ]}
                trigger={
                  <Button type="button" variant="outline" size="sm">
                    <Download className="size-4" />
                    Exportar resultados
                  </Button>
                }
                onDownload={async (_id, format) => {
                  await onExport(results, format, phoneValue)
                }}
              />
            </div>
          ) : null}
          <DataTable
            isLoading={isSearching}
            emptyMessage={hasSearched ? emptyMessage : 'Nenhuma consulta realizada'}
            emptyDescription={
              hasSearched
                ? 'Tente consultar outro telefone ou limpe para iniciar uma nova busca.'
                : 'Informe o telefone com DDI e clique em Consultar para visualizar os resultados.'
            }
          />
          {hasResults ? <DataTablePagination /> : null}
        </div>
      </DataTableProvider>
    </section>
  )
}
