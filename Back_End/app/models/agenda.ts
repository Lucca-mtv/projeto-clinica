import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import Paciente from './paciente.js'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Medico from './medico.js'
import Especialidade from './especialidade.js'
import Usuario from './usuario.js'

export default class Agenda extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare pacienteId: number

  @belongsTo(() => Paciente)
  declare paciente: BelongsTo<typeof Paciente>

  @column()
  declare medicoId: number

  @belongsTo(() => Medico)
  declare medico: BelongsTo<typeof Medico>

  @column()
  declare especialidadeId: number

  @belongsTo(() => Especialidade)
  declare especialidade: BelongsTo<typeof Especialidade>

  @column()
  declare data: string

  @column()
  declare hora: string

  @column()
  declare tipo: 'retorno' | 'eletiva'

  @column()
  declare statusAgenda: 'agendada' | 'cancelada' | 'concluida'

  @column()
  declare convenioPaciente: 'particular' | 'convênio'

  @column()
  declare usuario_id: number

  @belongsTo(() => Usuario)
  declare usuario: BelongsTo<typeof Usuario>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
