import { toast } from 'sonner';

export const toastSuccess = (message) => {
  toast.success(message, {
    position: 'top-center',
    duration: 1000,
    style: {
      background: '#07bc0c',
      color: '#fff',
      fontWeight: 500,
      borderRadius: '8px',
      padding: '10px 16px',
      border: '0px',
    },
  });
};

export const toastError = (message) => {
  toast.error(message, {
    position: 'top-center',
    duration: 1000,
    style: {
      background: '#F44336',
      color: '#fff',
      fontWeight: 500,
      borderRadius: '8px',
      padding: '10px 16px',
      border: '0px',
    },
  });
};
