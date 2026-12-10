import { useState } from 'react'
import { Loader2, Pencil } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useAuth } from '@/context/auth-provider'
import { canManageTargetUser, getAssignableRoles } from '@/enums/user-role.enum'

import type { User } from '../types'
import { UserRole } from '../types'
import { isUserFormValid, UserForm, type UserFormValues } from './user-form'

type EditUserDialogProps = {
  user: User
  onEdit?: (userId: string, values: UserFormValues) => void | Promise<void>
}

function mapUserToFormValues(user: User): UserFormValues {
  return {
    name: user.name,
    email: user.email,
    password: '',
    role: user.role,
    credito: String(user.credito),
    ativo: user.ativo,
  }
}

export function EditUserDialog({ user, onEdit }: EditUserDialogProps) {
  const { user: currentUser } = useAuth()
  const allowedRoles = getAssignableRoles(currentUser?.role)
  const canManage = canManageTargetUser(currentUser?.role, user.role)
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [values, setValues] = useState<UserFormValues>(() => mapUserToFormValues(user))

  function handleOpenChange(nextOpen: boolean) {
    if (!canManage) return

    setOpen(nextOpen)

    if (nextOpen) {
      setValues(mapUserToFormValues(user))
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!canManage || !isUserFormValid(values, false)) {
      return
    }

    if (!allowedRoles.includes(values.role as UserRole)) {
      toast.error('Você não tem permissão para definir este nível de usuário.')
      return
    }

    setIsSubmitting(true)

    try {
      if (onEdit) {
        await onEdit(user.id, values)
      }
      setOpen(false)
    } catch {
      // Erro já tratado no controller
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!canManage) {
    return null
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={`Editar usuário ${user.name}`}
        >
          <Pencil className="size-4" />
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Editar usuário</DialogTitle>
          <DialogDescription>Atualize os dados de {user.name}.</DialogDescription>
        </DialogHeader>

        <form id={`edit-user-form-${user.id}`} className="space-y-4" onSubmit={handleSubmit}>
          <UserForm
            id={`edit-user-${user.id}`}
            values={values}
            onChange={setValues}
            passwordRequired={false}
            passwordHint="Deixe em branco para manter a senha atual."
            allowedRoles={allowedRoles}
            showAtivo
          />
        </form>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => setOpen(false)}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form={`edit-user-form-${user.id}`}
            disabled={isSubmitting || !isUserFormValid(values, false)}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Salvando…
              </>
            ) : (
              'Salvar alterações'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
