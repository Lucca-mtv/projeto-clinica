import Agenda from '#models/agenda'
import Medico from '#models/medico'
import Paciente from '#models/paciente'
import Usuario from '#models/usuario'
import UsuarioPolicy from '#policies/usuario_policy'
import login from '#validators/login'
import userCreate from '#validators/user_create'
import { HttpContext } from '@adonisjs/core/http'

export default class ClinicasController {
  //Login do usuario
  async storeLogin({ request, auth, response }: HttpContext) {
    await request.validateUsing(login)
    const { email, senha } = request.only(['email', 'senha'])
    const usuario = await Usuario.verifyCredentials(email, senha)
    await auth.use('web').login(usuario)
    return response.ok({
      message: 'Login efetuado com sucesso',
      tipo: usuario.permissao,
    })

    // return redirect('/home')
  }

  //Deslogar
  async destroyLogin({ response, auth }: HttpContext) {
    await auth.use('web').logout()
    return response.ok({
      message: 'Logout efetuado com sucesso!',
    })
  }

  async index({ auth, response }: HttpContext) {
    const user = auth.user!

    if (user.permissao === 'usuario') {
      const medico = await Medico.all()
      return {
        message: `Bem vindo de volta ${auth.user!.nome}`,
        userId: user.id,
        medico,
      }
    }

    if (user.permissao === 'medico') {
      const medicoLogado = await Medico.find(user.id)
      const agendaMedica = await Agenda.query()
        .where('medico_id', user.id)
        .preload('paciente')
        .preload('especialidade')

      return {
        message: `Bem vindo de volta! ${auth.user!.nome}`,
        medicoLogado: [medicoLogado?.crm],
        agendaMedica: [
          agendaMedica.map((p) => ({
            id: p.id,
            pacienteId: p.paciente.nome,
            medicoId: p.medicoId,
            especialidadeId: p.especialidade.nome,
            statusAgenda: p.statusAgenda,
            tipo: p.tipo,
            data: p.data,
            hora: p.hora,
          })),
        ],
      }
    }

    if (user.permissao === 'paciente') {
      await Paciente.find(user.id)
      const agendaPaciente = await Agenda.query()
        .where('paciente_id', user.id)
        .preload('paciente')
        .preload('medico')
        .preload('especialidade')
      return {
        message: `Bem vindo de volta! ${auth.user!.nome}`,
        agendaPaciente: [
          agendaPaciente.map((a) => ({
            pacienteNome: a.paciente.nome,
            medicoId: a.medico.nome,
            especialidadeId: a.especialidade.nome,
            data: a.data,
            hora: a.hora,
            tipo: a.tipo,
            statusAgenda: a.statusAgenda,
          })),
        ],
      }
    }

    return response.unauthorized({ mensagem: 'Sem permissão' })
  }

  //criar usuario e paciente
  async store({ request, response, bouncer }: HttpContext) {
    const createUser = await request.validateUsing(userCreate)

    if (await bouncer.with(UsuarioPolicy).denies('create')) {
      return response.forbidden(
        'Sem autorização para essa tela. Por favor, contacte o adminsitrador do sistema'
      )
    }

    if (createUser.permissao === 'paciente') {
      await Paciente.create({
        nome: createUser.nome,
        email: createUser.email,
        data_nascimento: createUser.data_nascimento,
        senha: createUser.senha,
        status: createUser.status,
        permissao: 'paciente',
      })
    }
    if (createUser.permissao === 'medico') {
      await Medico.create({
        nome: createUser.nome,
        email: createUser.email,
        senha: createUser.senha,
        crm: createUser.crm,
        especialidadeID: createUser.especialidade_id,
        status: createUser.status,
        permissao: 'medico',
        data_nascimento: createUser.data_nascimento,
      })
    } else if (createUser.permissao === 'usuario') {
      await Usuario.create(createUser)
    }

    return response.created(createUser)
  }

  async indexPacientes({ response, bouncer }: HttpContext) {
    if (await bouncer.with(UsuarioPolicy).denies('show')) {
      return response.forbidden('Sem autorização')
    }
    const pacientes = await Paciente.all()
    return pacientes
  }

  async show({ params, response, bouncer }: HttpContext) {
    if (await bouncer.with(UsuarioPolicy).denies('show')) {
      return response.forbidden(
        'Sem autorização para essa tela. Por favor, contacte o adminsitrador do sistema'
      )
    }

    const verificaIdMedico = await Medico.find(params.id)

    if (!verificaIdMedico) {
      return response.notFound('Médico não encontrado')
    }

    const agendaPaciente = await Agenda.query()
      .where('medico_id', verificaIdMedico!.id)
      .preload('paciente')

    return {
      agendaPaciente: [
        agendaPaciente.map((a) => ({
          id: a.id,
          pacienteNome: a.paciente.nome,
          data: a.data,
          hora: a.hora,
          statusAgenda: a.statusAgenda,
        })),
      ],
    }
  }

  async me({ auth, response }: HttpContext) {
    const user = auth.getUserOrFail()
    return response.ok({
      id: user.id,
      nome: user.nome,
      email: user.email,
      permissao: user.permissao,
    })
  }
}
