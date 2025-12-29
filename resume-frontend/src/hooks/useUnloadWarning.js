import { useEffect } from 'react';

export default function useUnloadWarning(condition = true) {
  useEffect(() => {
    if (!condition) return;

    const beforeUnloadListener = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', beforeUnloadListener);

    const keydownListener = (event) => {
      if (event.key === 'F5' || (event.ctrlKey && event.key.toLowerCase() === 'r')) {
        event.preventDefault();
        const confirmReload = confirm(
          'Những thay đổi bạn đã thực hiện có thể không được lưu. Bạn có thực sự muốn tải lại?',
        );
        if (confirmReload) {
          window.removeEventListener('beforeunload', beforeUnloadListener);
          window.location.reload();
        }
      }
    };
    document.addEventListener('keydown', keydownListener);

    return () => {
      window.removeEventListener('beforeunload', beforeUnloadListener);
      document.removeEventListener('keydown', keydownListener);
    };
  }, [condition]);
}
