import vine from '@vinejs/vine'

const schemaMedico = vine.group([
  vine.group.if((data) => data.permissao === 'medico', {
    crm: vine.string().minLength(6).maxLength(6),
    especialidade_id: vine.number(),
  }),
  vine.group.else({
    crm: vine.any().optional(),
    especialidade_id: vine.any().optional(),
  }),
])

const userCreate = vine.create(
  vine
    .object({
      nome: vine.string().minLength(3),
      email: vine.string().email().trim(),
      senha: vine.string(),
      permissao: vine.enum(['usuario', 'paciente', 'medico']),
      status: vine.enum(['ativo', 'desativado']),
      data_nascimento: vine.string(),
    })
    .merge(schemaMedico)
)

export default userCreate
