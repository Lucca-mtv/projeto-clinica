import vine from '@vinejs/vine'

const remarcar = vine.create(
  vine.object({
    data: vine.string(),
    hora: vine.string(),
  })
)

export default remarcar
