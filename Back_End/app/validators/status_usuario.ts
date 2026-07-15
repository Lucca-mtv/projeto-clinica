import vine from '@vinejs/vine'

const statusUsuario = vine.create(
  vine.object({
    status: vine.enum(['ativo', 'desativado']),
  })
)

export default statusUsuario
