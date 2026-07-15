import vine from '@vinejs/vine'

const login = vine.create(
  vine.object({
    email: vine.string().email().trim(),
    senha: vine.string(),
  })
)

export default login
