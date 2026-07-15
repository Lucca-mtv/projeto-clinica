import vine from '@vinejs/vine'

const validadorAgenda = vine.create(
  vine.object({
    paciente_id: vine.number(),
    medico_id: vine.number(),
    especialidade_id: vine.number(),
    data: vine.string(),
    hora: vine.string(),
    tipo: vine.enum(['eletiva', 'retorno']),
    status_agenda: vine.enum(['agendada', 'cancelada', 'concluida']),
    usuario_id: vine.number().min(1),
    convenioPaciente: vine.enum(['particular', 'convênio']),
  })
)

export default validadorAgenda
