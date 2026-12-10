import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'

import signInImageDark from '@/assets/sign-in-image-dark.webp'
import signInImageLight from '@/assets/sign-in-image-light.webp'
import { BrandLogo } from '@/components/brand-logo'
import { useTheme } from '@/components/theme-provider'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

import { useSignInController } from '../controller'

type SignInFormValues = {
  email: string
  password: string
}

function useResolvedTheme() {
  const { theme } = useTheme()
  const [resolvedTheme, setResolvedTheme] = useState<'dark' | 'light'>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  )

  useEffect(() => {
    const next =
      theme === 'system'
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : theme

    setResolvedTheme(next)
  }, [theme])

  return resolvedTheme
}

export function LoginForm({ className, ...props }: React.ComponentProps<'div'>) {
  const [showPassword, setShowPassword] = useState(false)
  const resolvedTheme = useResolvedTheme()
  const { signIn, isSigningIn } = useSignInController()
  const signInImage = resolvedTheme === 'dark' ? signInImageDark : signInImageLight

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormValues>({
    defaultValues: {
      email: '',
      password: '',
    },
  })

  async function onSubmit({ email, password }: SignInFormValues) {
    try {
      await signIn({ email: email.trim(), password })
    } catch {
      // Erro já tratado no controller (toast)
    }
  }

  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form className="p-6 md:p-8" onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <BrandLogo className="mb-2 h-10" />
                <h1 className="text-2xl font-bold">Bem-vindo de volta</h1>
                <p className="text-balance text-muted-foreground">Entre na sua conta</p>
              </div>

              <Controller
                name="email"
                control={control}
                rules={{
                  required: 'Informe o e-mail.',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Informe um e-mail válido.',
                  },
                }}
                render={({ field }) => (
                  <Field data-invalid={!!errors.email || undefined}>
                    <FieldLabel htmlFor="email">E-mail</FieldLabel>
                    <Input
                      id="email"
                      type="email"
                      placeholder="m@example.com"
                      autoComplete="email"
                      disabled={isSigningIn}
                      aria-invalid={!!errors.email}
                      {...field}
                    />
                    <FieldError errors={[errors.email]} />
                  </Field>
                )}
              />

              <Controller
                name="password"
                control={control}
                rules={{
                  required: 'Informe a senha.',
                  minLength: {
                    value: 6,
                    message: 'A senha deve ter pelo menos 6 caracteres.',
                  },
                }}
                render={({ field }) => (
                  <Field data-invalid={!!errors.password || undefined}>
                    <div className="flex items-center">
                      <FieldLabel htmlFor="password">Senha</FieldLabel>
                    </div>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        className="pr-10"
                        disabled={isSigningIn}
                        aria-invalid={!!errors.password}
                        {...field}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="absolute top-0 right-0 h-full px-3 hover:bg-transparent"
                        aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                        disabled={isSigningIn}
                        onClick={() => setShowPassword((prev) => !prev)}
                      >
                        {showPassword ? (
                          <EyeOff className="size-4" aria-hidden="true" />
                        ) : (
                          <Eye className="size-4" aria-hidden="true" />
                        )}
                      </Button>
                    </div>
                    <FieldError errors={[errors.password]} />
                  </Field>
                )}
              />

              <Field>
                <Button type="submit" disabled={isSigningIn}>
                  {isSigningIn ? (
                    <>
                      <Spinner />
                      Entrando...
                    </>
                  ) : (
                    'Entrar'
                  )}
                </Button>
              </Field>
            </FieldGroup>
          </form>
          <div className="relative hidden bg-muted md:block">
            <img
              src={signInImage}
              alt="Ilustração de login"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center">
        Ao clicar em continuar, você concorda com nossos{' '}
        <Link to="/termos-de-servico" className="underline underline-offset-4 hover:text-primary">
          Termos de Serviço
        </Link>{' '}
        e{' '}
        <Link
          to="/politica-de-privacidade"
          className="underline underline-offset-4 hover:text-primary"
        >
          Política de Privacidade
        </Link>
        .
      </FieldDescription>
    </div>
  )
}
