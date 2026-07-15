import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'agenda'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('paciente_id').unsigned().references('id').inTable('pacientes')
      table.integer('medico_id').unsigned().references('id').inTable('medicos')
      table.integer('especialidade_id').unsigned().references('id').inTable('especialidades')
      table.string('data')
      table.time('hora')
      table.timestamp('created_at')
      table.timestamp('updated_at')
      table.enu('status_agenda', ['agendada', 'cancelada', 'concluida'], {
        useNative: true,
        enumName: 'status_agenda',
      })
      table.enu('convenio_paciente', ['particular', 'convênio'], {
        useNative: true,
        enumName: 'convenio_paciente',
      })
      table.enu('tipo', ['eletiva', 'retorno'], {
        useNative: true,
        enumName: 'tipo',
      })
      table.integer('usuario_id').unsigned().references('id').inTable('usuarios')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
