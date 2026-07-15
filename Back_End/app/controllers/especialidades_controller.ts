import Especialidade from '#models/especialidade'
import UsuarioPolicy from '#policies/usuario_policy'
import type { HttpContext } from '@adonisjs/core/http'

export default class EspecialidadesController {
  async index({ response, bouncer }: HttpContext) {
    if (await bouncer.with(UsuarioPolicy).denies('show')) {
      return response.forbidden('Sem autorização')
    }
    const especialidades = await Especialidade.all()
    return especialidades
  }

  async store({ request, response, bouncer }: HttpContext) {
    if (await bouncer.with(UsuarioPolicy).denies('create')) {
      return response.forbidden(
        'Sem autorização para essa tela. Por favor, contacte o adminsitrador do sistema'
      )
    }

    const data = request.only(['nome'])
    const especialidadesMedicas = await Especialidade.create(data)
    return response.created(especialidadesMedicas)
  }
}
