import Usuario from '#models/usuario'
import { BasePolicy } from '@adonisjs/bouncer'
import type { AuthorizerResponse } from '@adonisjs/bouncer/types'

export default class UsuarioPolicy extends BasePolicy {
  create(user: Usuario): AuthorizerResponse {
    return user.permissao == 'usuario'
  }

  show(user: Usuario): AuthorizerResponse {
    return user.permissao == 'usuario'
  }
}
