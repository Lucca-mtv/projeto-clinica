// import type { HttpContext } from '@adonisjs/core/http'

import Agenda from '#models/agenda'
import Especialidade from '#models/especialidade'
import Medico from '#models/medico'
import Paciente from '#models/paciente'
import Usuario from '#models/usuario'
import UsuarioPolicy from '#policies/usuario_policy'
import validadorAgenda from '#validators/validador_agendum'
import statusAgenda from '#validators/status_agenta'
import remarcar from '#validators/remarcar'
import { HttpContext } from '@adonisjs/core/http'

export default class AgendaController {
  async store({ request, response, bouncer }: HttpContext) {
    if (await bouncer.with(UsuarioPolicy).denies('create')) {
      return response.forbidden(
        'Sem autorização para essa tela. Por favor, contacte o adminsitrador do sistema'
      )
    }

    const usuarioAgenda = await request.validateUsing(validadorAgenda)
    const verificaMedico = await Medico.find(usuarioAgenda.medico_id)
    const verificaPaciente = await Paciente.find(usuarioAgenda.paciente_id)
    const verificaUsuario = await Usuario.find(usuarioAgenda.usuario_id)
    const verificaEspecialidade = await Especialidade.find(usuarioAgenda.especialidade_id)

    if (!verificaMedico) {
      return response.badRequest({ message: 'Medico não encontrado' })
    }

    if (!verificaPaciente) {
      return response.badRequest({ message: 'Paciente não encontrado' })
    }

    if (!verificaUsuario) {
      return response.badRequest({ message: 'Usuario não encontrado' })
    }

    if (!verificaEspecialidade) {
      return response.badRequest({ message: 'Especialidade não encontrado' })
    }

    const agenda = await Agenda.create({
      pacienteId: usuarioAgenda.paciente_id,
      medicoId: usuarioAgenda.medico_id,
      especialidadeId: usuarioAgenda.especialidade_id,
      statusAgenda: usuarioAgenda.status_agenda,
      usuario_id: usuarioAgenda.usuario_id,
      convenioPaciente: usuarioAgenda.convenioPaciente,
      data: usuarioAgenda.data,
      hora: usuarioAgenda.hora,
      tipo: usuarioAgenda.tipo,
    })

    return response.created(agenda)
  }

  async update({ params, request, response, bouncer }: HttpContext) {
    if (await bouncer.with(UsuarioPolicy).denies('create')) {
      return response.forbidden(
        'Sem autorização para essa tela. Por favor, contacte o adminsitrador do sistema'
      )
    }

    // 1. Busca o agendamento pelo id da URL
    const agenda = await Agenda.find(params.id)
    if (!agenda) {
      return response.notFound({ message: 'Agendamento não encontrado' })
    }

    // 2. Valida a entrada
    const usuarioAgenda = await request.validateUsing(validadorAgenda)

    // 3. Confere se as referências existem
    const verificaMedico = await Medico.find(usuarioAgenda.medico_id)
    const verificaPaciente = await Paciente.find(usuarioAgenda.paciente_id)
    const verificaEspecialidade = await Especialidade.find(usuarioAgenda.especialidade_id)

    if (!verificaMedico) {
      return response.badRequest({ message: 'Medico não encontrado' })
    }

    if (!verificaPaciente) {
      return response.badRequest({ message: 'Paciente não encontrado' })
    }

    if (!verificaEspecialidade) {
      return response.badRequest({ message: 'Especialidade não encontrado' })
    }

    // 4. Altera os campos em memória (mesmo mapeamento snake -> camel do store)
    agenda.merge({
      pacienteId: usuarioAgenda.paciente_id,
      medicoId: usuarioAgenda.medico_id,
      especialidadeId: usuarioAgenda.especialidade_id,
      statusAgenda: usuarioAgenda.status_agenda,
      convenioPaciente: usuarioAgenda.convenioPaciente,
      data: usuarioAgenda.data,
      hora: usuarioAgenda.hora,
      tipo: usuarioAgenda.tipo,
    })

    // 5. Grava as mudanças no banco
    await agenda.save()

    return response.ok(agenda)
  }

  async updateStatus({ params, request, response, bouncer }: HttpContext) {
    if (await bouncer.with(UsuarioPolicy).denies('create')) {
      return response.forbidden(
        'Sem autorização para essa tela. Por favor, contacte o adminsitrador do sistema'
      )
    }

    // 1. Busca o agendamento pelo id da URL
    const agenda = await Agenda.find(params.id)
    if (!agenda) {
      return response.notFound({ message: 'Agendamento não encontrado' })
    }

    // 2. Valida apenas o status
    const dados = await request.validateUsing(statusAgenda)

    // 3. Altera somente o campo statusAgenda e grava
    agenda.merge({ statusAgenda: dados.status_agenda })
    await agenda.save()

    return response.ok(agenda)
  }

  async remarcar({ params, request, response, bouncer }: HttpContext) {
    if (await bouncer.with(UsuarioPolicy).denies('create')) {
      return response.forbidden(
        'Sem autorização para essa tela. Por favor, contacte o adminsitrador do sistema'
      )
    }

    const agenda = await Agenda.find(params.id)
    if (!agenda) {
      return response.notFound({ message: 'Agendamento não encontrado' })
    }

    // Valida e altera somente data e hora
    const dados = await request.validateUsing(remarcar)
    agenda.merge({ data: dados.data, hora: dados.hora })
    await agenda.save()

    return response.ok(agenda)
  }

  // O próprio médico logado conclui uma consulta da agenda dele
  async concluirPeloMedico({ params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    // garante que quem chama é um médico
    if (user.permissao !== 'medico') {
      return response.forbidden('Apenas o médico pode concluir suas consultas')
    }

    const agenda = await Agenda.find(params.id)
    if (!agenda) {
      return response.notFound({ message: 'Agendamento não encontrado' })
    }

    // garante que a consulta pertence ao médico logado
    if (agenda.medicoId !== user.id) {
      return response.forbidden('Você só pode concluir suas próprias consultas')
    }

    agenda.merge({ statusAgenda: 'concluida' })
    await agenda.save()

    return response.ok(agenda)
  }
}
