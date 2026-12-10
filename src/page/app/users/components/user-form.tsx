import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'

import { USER_ROLE_LABELS, UserRole } from '../types'

export type UserFormValues = {
  name: string
  email: string
  password: string
  role: UserRole | ''
  credito: string
  ativo: boolean
}

export const EMPTY_USER_FORM: UserFormValues = {
  name: '',
  email: '',
  password: '',
  role: '',
  credito: '0',
  ativo: true,
}

type UserFormProps = {
  id: string
  values: UserFormValues
  onChange: (values: UserFormValues) => void
  passwordRequired?: boolean
  passwordHint?: string
  allowedRoles?: UserRole[]
  showCredito?: boolean
  showAtivo?: boolean
}

export function UserForm({
  id,
  values,
  onChange,
  passwordRequired = true,
  passwordHint,
  allowedRoles,
  showCredito = false,
  showAtivo = false,
}: UserFormProps) {
  const [showPassword, setShowPassword] = useState(false)
  const roleOptions = (allowedRoles ?? [UserRole.Admin, UserRole.User]).map(
    (role) => [role, USER_ROLE_LABELS[role]] as const,
  )

  function updateField<K extends keyof UserFormValues>(field: K, value: UserFormValues[K]) {
    onChange({ ...values, [field]: value })
  }

  return (
    <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field>
        <FieldLabel htmlFor={`${id}-name`}>Nome</FieldLabel>
        <Input
          id={`${id}-name`}
          value={values.name}
          placeholder="Nome completo"
          required
          onChange={(event) => updateField('name', event.target.value)}
        />
      </Field>

      <Field>
        <FieldLabel htmlFor={`${id}-email`}>E-mail</FieldLabel>
        <Input
          id={`${id}-email`}
          type="email"
          value={values.email}
          placeholder="usuario@empresa.com"
          required
          onChange={(event) => updateField('email', event.target.value)}
        />
      </Field>

      <Field>
        <FieldLabel htmlFor={`${id}-password`}>Senha</FieldLabel>
        <div className="relative">
          <Input
            id={`${id}-password`}
            type={showPassword ? 'text' : 'password'}
            value={values.password}
            placeholder={passwordRequired ? 'Digite a senha' : 'Nova senha (opcional)'}
            required={passwordRequired}
            className="pr-10"
            onChange={(event) => updateField('password', event.target.value)}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="absolute top-0 right-0 h-full px-3 hover:bg-transparent"
            aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
            onClick={() => setShowPassword((prev) => !prev)}
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </Button>
        </div>
        {passwordHint ? <FieldDescription>{passwordHint}</FieldDescription> : null}
      </Field>

      <Field>
        <FieldLabel htmlFor={`${id}-role`}>Nível de usuário</FieldLabel>
        <Select
          value={values.role || undefined}
          onValueChange={(value) => updateField('role', value as UserRole)}
        >
          <SelectTrigger id={`${id}-role`} className="w-full">
            <SelectValue placeholder="Selecione o nível" />
          </SelectTrigger>
          <SelectContent>
            {roleOptions.map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      {showCredito ? (
        <Field>
          <FieldLabel htmlFor={`${id}-credito`}>Crédito inicial</FieldLabel>
          <Input
            id={`${id}-credito`}
            type="number"
            min="0"
            step="0.01"
            value={values.credito}
            placeholder="0"
            onChange={(event) => updateField('credito', event.target.value)}
          />
        </Field>
      ) : null}

      {showAtivo ? (
        <Field className="flex flex-row items-center justify-between gap-3 rounded-md border border-border/70 px-3 py-2 sm:col-span-2">
          <div className="space-y-0.5">
            <FieldLabel htmlFor={`${id}-ativo`}>Usuário ativo</FieldLabel>
            <FieldDescription>Desative para bloquear o acesso sem excluir a conta.</FieldDescription>
          </div>
          <Switch
            id={`${id}-ativo`}
            checked={values.ativo}
            onCheckedChange={(checked) => updateField('ativo', checked)}
          />
        </Field>
      ) : null}
    </FieldGroup>
  )
}

export function isUserFormValid(values: UserFormValues, passwordRequired: boolean): boolean {
  if (!values.name.trim() || !values.email.trim() || !values.role) {
    return false
  }

  if (passwordRequired && !values.password.trim()) {
    return false
  }

  if (values.credito.trim() !== '' && Number.isNaN(Number(values.credito))) {
    return false
  }

  return true
}
