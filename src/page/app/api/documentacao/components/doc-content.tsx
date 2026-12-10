import { BookOpen, Copy, KeyRound, Lightbulb, Server } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import { API_BASE_URL, apiDocContent } from '../data'

type DocContentProps = {
  sectionId: string
}

export function DocContent({ sectionId }: DocContentProps) {
  const content = apiDocContent[sectionId] ?? apiDocContent.introducao
  const isIntro = sectionId === 'introducao'

  async function copyToClipboard(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      toast.success('Copiado para a área de transferência.')
    } catch {
      toast.error('Não foi possível copiar.')
    }
  }

  return (
    <div className="min-w-0 flex-1 space-y-6">
      <div className="space-y-2">
        {isIntro ? (
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <BookOpen className="size-3.5" />
            Referência da API
          </div>
        ) : null}
        <h2 className="text-2xl font-semibold tracking-tight">{content.title}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{content.description}</p>
      </div>

      {isIntro ? (
        <>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">URL</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3 py-2.5">
                <code className="truncate font-mono text-sm">{API_BASE_URL}</code>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Copiar URL base"
                  onClick={() => copyToClipboard(API_BASE_URL)}
                >
                  <Copy className="size-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
            <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" />
            <div className="space-y-1">
              <p className="text-sm font-medium">Ambiente de desenvolvimento</p>
              <p className="text-sm text-muted-foreground">
                Os endpoints abaixo são referências planejadas. Os contratos podem ser ajustados
                antes da integração final.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center gap-3 space-y-0 pb-2">
                <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
                  <KeyRound className="size-4" />
                </div>
                <CardTitle className="text-base">Autenticação</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Todas as requisições devem usar HTTPS e incluir o token no header{' '}
                <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
                  Authorization: Bearer
                </code>
                .
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center gap-3 space-y-0 pb-2">
                <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
                  <Server className="size-4" />
                </div>
                <CardTitle className="text-base">Formato</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Dados em JSON, exceto upload de arquivos. Datas em ISO 8601 (UTC).
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}

      {content.details ? (
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          {content.details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      ) : null}

      {content.example ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium">Exemplo</CardTitle>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Copiar exemplo"
              onClick={() => copyToClipboard(content.example!)}
            >
              <Copy className="size-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <pre className="overflow-x-auto rounded-lg border bg-muted/40 p-4 font-mono text-sm">
              {content.example}
            </pre>
          </CardContent>
        </Card>
      ) : null}

      {isIntro ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-medium">Exemplo de autenticação</CardTitle>
              <Badge variant="outline">cURL</Badge>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Copiar exemplo cURL"
              onClick={() =>
                copyToClipboard(
                  `curl -X GET "${API_BASE_URL}/creditos/saldo" \\\n  -H "Authorization: Bearer {seu_token}"`,
                )
              }
            >
              <Copy className="size-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <pre className="overflow-x-auto rounded-lg border bg-muted/40 p-4 font-mono text-sm whitespace-pre-wrap">{`curl -X GET "${API_BASE_URL}/creditos/saldo" \\
  -H "Authorization: Bearer {seu_token}"`}</pre>
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}
