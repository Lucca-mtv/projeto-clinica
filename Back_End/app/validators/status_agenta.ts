import vine from '@vinejs/vine'

const statusAgenda = vine.create(
  vine.object({
    status_agenda: vine.enum(['agendada', 'cancelada', 'concluida']),
  })
)

export default statusAgenda
