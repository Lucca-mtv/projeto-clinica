import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'app.usuarios'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('nome', 20).notNullable()
      table.string('email', 25).notNullable().unique()
      table.string('senha', 255).notNullable()
      table.string('data_nascimento', 15)
      table
        .enu('permissao', ['usuario'], {
          useNative: true,
          enumName: 'permissao',
        })
        .notNullable()
      table
        .enu('status', ['ativo', 'desativado'], {
          useNative: true,
          enumName: 'status',
        })
        .notNullable()
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
