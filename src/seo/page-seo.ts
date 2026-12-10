export type PageSeoConfig = {
  title: string
  description: string
}

export const SITE_NAME = 'Telegram Checker'
export const SITE_URL = 'https://app.telegramchecker.com.br'
export const DEFAULT_OG_IMAGE = `${SITE_URL}/favicon.png`

export const DEFAULT_SEO: PageSeoConfig = {
  title: 'Verificação de perfis Telegram',
  description:
    'Verifique perfis e dados no Telegram por número ou e-mail em massa. Acompanhe resultados, créditos, histórico e integre via API.',
}

export const SIGN_IN_SEO: PageSeoConfig = {
  title: 'Entrar',
  description:
    'Acesse sua conta do Telegram Checker para verificar perfis do Telegram por número ou e-mail em massa.',
}

/** Rotas estáticas (mais específicas primeiro). */
const STATIC_PAGE_SEO: Array<{ path: string; seo: PageSeoConfig }> = [
  {
    path: '/',
    seo: {
      title: 'Dashboard',
      description:
        'Visão geral das consultas recentes, créditos disponíveis e acesso rápido às ferramentas do Telegram Checker.',
    },
  },
  {
    path: '/termos-de-servico',
    seo: {
      title: 'Termos de Serviço',
      description: 'Consulte os Termos de Serviço da plataforma Telegram Checker.',
    },
  },
  {
    path: '/politica-de-privacidade',
    seo: {
      title: 'Política de Privacidade',
      description: 'Consulte a Política de Privacidade da plataforma Telegram Checker.',
    },
  },
  {
    path: '/checker',
    seo: {
      title: 'Checker',
      description:
        'Envie planilhas de números ou e-mails para verificar perfis do Telegram em massa.',
    },
  },
  {
    path: '/checker/novo',
    seo: {
      title: 'Nova consulta',
      description:
        'Analise a planilha, revise avisos e confirme o custo estimado antes de criar o pedido de verificação no Telegram.',
    },
  },
  {
    path: '/api/historico',
    seo: {
      title: 'Histórico da API',
      description:
        'Acompanhe as requisições realizadas via API do Telegram Checker, com endpoints, status e origem das consultas.',
    },
  },
  {
    path: '/api/documentacao',
    seo: {
      title: 'Documentação da API',
      description:
        'Consulte endpoints, exemplos e orientações de integração da API do Telegram Checker para verificação de perfis.',
    },
  },
  {
    path: '/credits',
    seo: {
      title: 'Créditos',
      description:
        'Consulte o saldo de créditos disponíveis e o histórico de movimentações na plataforma Telegram Checker.',
    },
  },
  {
    path: '/statement',
    seo: {
      title: 'Extrato',
      description:
        'Veja o extrato de créditos com descrições, tipos de movimentação, valores e saldo atualizado.',
    },
  },
  {
    path: '/plans',
    seo: {
      title: 'Planos',
      description:
        'Conheça os planos disponíveis para consultas de perfis Telegram e uso da API no Telegram Checker.',
    },
  },
  {
    path: '/bonus',
    seo: {
      title: 'Bônus',
      description: 'Acompanhe bônus ativos e benefícios disponíveis na sua conta do Telegram Checker.',
    },
  },
  {
    path: '/clients',
    seo: {
      title: 'Clientes',
      description:
        'Gerencie clientes, créditos e bônus vinculados às contas da plataforma Telegram Checker.',
    },
  },
  {
    path: '/clients/historic-clients',
    seo: {
      title: 'Histórico de clientes',
      description:
        'Consulte o histórico de movimentações de créditos e bônus dos clientes do Telegram Checker.',
    },
  },
  {
    path: '/users',
    seo: {
      title: 'Usuários',
      description: 'Gerencie usuários, níveis de acesso e permissões da plataforma Telegram Checker.',
    },
  },
]

export function getPageSeo(pathname: string, options?: { isAuthenticated?: boolean }): PageSeoConfig {
  const normalized = pathname.replace(/\/+$/, '') || '/'

  if (options?.isAuthenticated === false && normalized === '/') {
    return SIGN_IN_SEO
  }

  const staticMatch = STATIC_PAGE_SEO.find((entry) => entry.path === normalized)
  if (staticMatch) return staticMatch.seo

  if (/^\/checker\/[^/]+\/statistics$/.test(normalized)) {
    return {
      title: 'Estatísticas do arquivo',
      description:
        'Visualize estatísticas do arquivo consultado no Telegram Checker.',
    }
  }

  if (/^\/checker\/[^/]+$/.test(normalized)) {
    return {
      title: 'Visualizar arquivo',
      description:
        'Explore os resultados da consulta em massa de perfis Telegram com filtros e detalhes.',
    }
  }

  return DEFAULT_SEO
}

export function buildDocumentTitle(title: string) {
  return `${title} | ${SITE_NAME}`
}
