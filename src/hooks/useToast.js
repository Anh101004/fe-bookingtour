import toast from 'react-hot-toast'

const useToast = () => ({
  success: (msg) => toast.success(msg),
  error:   (msg) => toast.error(msg),
  warning: (msg) => toast(msg, { icon: '⚠️' }),
  info:    (msg) => toast(msg, { icon: 'ℹ️' }),
  promise: (promise, msgs) => toast.promise(promise, msgs),
})

export default useToast