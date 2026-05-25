export const required = (val) => (!val || !String(val).trim() ? 'Trường này là bắt buộc' : null)

export const minLength = (min) => (val) =>
  val && val.length < min ? `Tối thiểu ${min} ký tự` : null

export const maxLength = (max) => (val) =>
  val && val.length > max ? `Tối đa ${max} ký tự` : null

export const isEmail = (val) =>
  val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? 'Email không hợp lệ' : null

export const isPhone = (val) =>
  val && !/^(0|\+84)[0-9]{9}$/.test(val.replace(/\s/g, '')) ? 'Số điện thoại không hợp lệ' : null

export const passwordMatch = (pw, confirm) =>
  pw !== confirm ? 'Mật khẩu xác nhận không khớp' : null

/**
 * Validate một object theo schema:
 * schema = { fieldName: [validator1, validator2, ...] }
 * Trả về object errors { fieldName: 'message' }
 */
export const validateForm = (data, schema) => {
  const errors = {}
  for (const [field, validators] of Object.entries(schema)) {
    for (const fn of validators) {
      const err = fn(data[field])
      if (err) { errors[field] = err; break }
    }
  }
  return errors
}