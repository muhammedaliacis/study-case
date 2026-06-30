import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useToast } from '@hooks/useToast';
import {
  useGetAdminUsersQuery,
  useCreateAdminUserMutation,
  useUpdateAdminUserMutation,
  useDeleteAdminUserMutation,
  type CreateUserPayload,
} from '@store/services/users/api';
import type { AdminUser } from '@app-types/users';
import { UserTable, UserFormModal, DeleteUserModal } from '@features/users';
import Button from '@components/ui/Button/Button';
import styles from './Users.module.scss';

export default function UsersPage() {
  const { t } = useTranslation();
  const { open: openToast } = useToast();
  const { data: users = [], isLoading } = useGetAdminUsersQuery();

  const [createUser, { isLoading: isCreating }] = useCreateAdminUserMutation();
  const [updateUser, { isLoading: isUpdating }] = useUpdateAdminUserMutation();
  const [deleteUser, { isLoading: isDeleting }] = useDeleteAdminUserMutation();

  const [formTarget, setFormTarget] = useState<AdminUser | null | 'new'>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);

  const handleEdit = useCallback((user: AdminUser) => setFormTarget(user), []);
  const handleDelete = useCallback((user: AdminUser) => setDeleteTarget(user), []);

  async function handleFormConfirm(payload: CreateUserPayload) {
    try {
      if (formTarget === 'new') {
        await createUser(payload).unwrap();
        openToast({ message: t('users.toast.created'), icon: '✅' });
      } else if (formTarget) {
        await updateUser({ id: formTarget.id, body: payload }).unwrap();
        openToast({ message: t('users.toast.updated'), icon: '✅' });
      }
      setFormTarget(null);
    } catch {
      openToast({ message: t('users.toast.error'), icon: '❌' });
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    try {
      await deleteUser(deleteTarget.id).unwrap();
      openToast({ message: t('users.toast.deleted'), icon: '✅' });
      setDeleteTarget(null);
    } catch {
      openToast({ message: t('users.toast.deleteError'), icon: '❌' });
    }
  }

  const isFormOpen = formTarget !== null;
  const editingUser = formTarget !== null && formTarget !== 'new' ? formTarget : null;
  const isFormLoading = isCreating || isUpdating;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{t('users.page.title')}</h1>
          <p className={styles.subtitle}>{t('users.page.subtitle')}</p>
        </div>
        <Button variant="outline" leftIcon="plus" onClick={() => setFormTarget('new')}>
          {t('users.page.addUser')}
        </Button>
      </div>

      <UserTable
        users={users}
        isLoading={isLoading}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <UserFormModal
        isOpen={isFormOpen}
        editingUser={editingUser}
        isLoading={isFormLoading}
        onConfirm={handleFormConfirm}
        onClose={() => setFormTarget(null)}
      />

      <DeleteUserModal
        isOpen={!!deleteTarget}
        user={deleteTarget}
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
