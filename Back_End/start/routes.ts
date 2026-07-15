/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'
import ClinicasController from '#controllers/clinicas_controller'
import EspecialidadesController from '#controllers/especialidades_controller'
import AgendaController from '#controllers/agenda_controller'
import MedicosController from '#controllers/medicos_controller'
import { middleware } from '#start/kernel' // protecao das rotas
import PacientesController from '#controllers/pacientes_controller'

//Login usuario e medico
router.post('/', [PacientesController, 'storeLoginPac'])
router.post('/login-med', [MedicosController, 'storeLoginMed'])
router.post('/login-user', [ClinicasController, 'storeLogin'])

router
  .group(() => {
    router.get('/home-clinica', [ClinicasController, 'index'])
    router.post('/add_agenda', [AgendaController, 'store'])
    router.post('/add_especialidade', [EspecialidadesController, 'store'])
    router.post('/add', [ClinicasController, 'store'])
    router.get('/agendaMedica/:id', [ClinicasController, 'show'])
    router.patch('/agenda/:id/status', [AgendaController, 'updateStatus'])
    router.patch('/agenda/:id/remarcar', [AgendaController, 'remarcar'])
    router.patch('/medico/agenda/:id/concluir', [AgendaController, 'concluirPeloMedico'])
    router.get('/pacientes', [ClinicasController, 'indexPacientes'])
    router.get('/especialidades', [EspecialidadesController, 'index'])
    router.put('/agenda/:id', [AgendaController, 'update'])
    router.post('/logout-user', [ClinicasController, 'destroyLogin'])
    router.post('/logout-med', [MedicosController, 'destroyLogin'])
    router.post('/logout-pac', [PacientesController, 'destroyLogin'])
    router.patch('/medico/:id/status', [MedicosController, 'updateStatus'])
    router.patch('/paciente/:id/status', [PacientesController, 'updateStatus'])
    router.get('/me', [ClinicasController, 'me'])
  })
  .use(middleware.auth({ guards: ['web', 'medico', 'paciente'] }))
