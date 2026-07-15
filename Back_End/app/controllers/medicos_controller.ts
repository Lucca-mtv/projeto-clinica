import Medico from '#models/medico'
import UsuarioPolicy from '#policies/usuario_policy'
import login from '#validators/login'
import status_usuario from '#validators/status_usuario'
import type { HttpContext } from '@adonisjs/core/http'

export default class MedicosController {
  //Login Medico
  async storeLoginMed({ request, response, auth }: HttpContext) {
    await request.validateUsing(login)
    const { email, senha } = request.only(['email', 'senha'])
    const medico = await Medico.verifyCredentials(email, senha)
    await auth.use('medico').login(medico)
    return response.ok({
      message: 'Login efetuado com sucesso',
      tipo: medico.permissao,
    })
  }
  //Deslogar
  async destroyLogin({ response, auth }: HttpContext) {
    await auth.use('medico').logout()
    return response.ok({
      message: 'Logout efetuado com sucesso!',
    })
  }

  async updateStatus({ params, request, response, bouncer }: HttpContext) {
    if (await bouncer.with(UsuarioPolicy).denies('create')) {
      return response.forbidden(
        'Sem autorização para essa tela. Por favor, contacte o adminsitrador do sistema'
      )
    }

    const medico = await Medico.find(params.id)
    if (!medico) {
      return response.notFound({ message: 'Não encontrado' })
    }

    const dados = await request.validateUsing(status_usuario)

    medico.merge({ status: dados.status })
    await medico.save()

    return response.ok(medico)
  }
}
