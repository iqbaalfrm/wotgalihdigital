import Swal from 'sweetalert2';

type ConfirmOptions = {
  title?: string;
  text: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
  icon?: 'warning' | 'question' | 'info' | 'error' | 'success';
  danger?: boolean;
};

export async function confirmAction({
  title = 'Konfirmasi',
  text,
  confirmButtonText = 'Ya, lanjutkan',
  cancelButtonText = 'Batal',
  icon = 'warning',
  danger = true,
}: ConfirmOptions): Promise<boolean> {
  const result = await Swal.fire({
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
    reverseButtons: true,
    confirmButtonColor: danger ? '#dc2626' : '#0f766e',
    cancelButtonColor: '#64748b',
  });
  return result.isConfirmed;
}
