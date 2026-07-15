import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'medicos'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('nome')
      table.string('crm')
      table.integer('especialidade_id').unsigned().references('id').inTable('especialidades')
      table.timestamp('created_at')
      table.timestamp('updated_at')
      table.string('email', 25).notNullable().unique()
      table.string('senha', 255).notNullable()
      table.enu('status', ['ativo', 'desativado'], {
        useNative: true,
        enumName: 'status',
      })
      table.enu('permissao', ['medico'], {
        useNative: true,
        enumName: 'permissao',
      })
      table.string('data_nascimento', 15)
    })
  }
  async down() {
    this.schema.dropTable(this.tableName)
  }
}
