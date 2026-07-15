// import type { HttpContext } from '@adonisjs/core/http'

import Paciente from '#models/paciente'
import UsuarioPolicy from '#policies/usuario_policy'
import login from '#validators/login'
import status_usuario from '#validators/status_usuario'
import { HttpContext } from '@adonisjs/core/http'

export default class PacientesController {
  //Login Paciente
  async storeLoginPac({ request, response, auth }: HttpContext) {
    await request.validateUsing(login)
    const { email, senha } = request.only(['email', 'senha'])
    const paciente = await Paciente.verifyCredentials(email, senha)
    await auth.use('paciente').login(paciente)
    return response.ok({
      message: 'Login efetuado com sucesso',
      tipo: paciente.permissao,
    })
  }
  //Deslogar
  async destroyLogin({ response, auth }: HttpContext) {
    await auth.use('paciente').logout()
    return response.ok({
      message: 'Logout efetuado com sucesso!',
    })
  }

  async updateStatus({ response, request, params, bouncer }: HttpContext) {
    if (await bouncer.with(UsuarioPolicy).denies('create')) {
      return response.forbidden(
        'Sem autorização para essa tela. Por favor, contacte o adminsitrador do sistema'
      )
    }

    const paciente = await Paciente.find(params.id)
    if (!paciente) {
      return response.notFound({ message: 'Não encontrado' })
    }

    const dados = await request.validateUsing(status_usuario)
    paciente.merge({ status: dados.status })
    await paciente.save()

    return response.ok(paciente)
  }
}
