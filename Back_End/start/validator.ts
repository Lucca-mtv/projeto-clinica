import vine, { SimpleMessagesProvider } from '@vinejs/vine'

vine.messagesProvider = new SimpleMessagesProvider({
  // Global messages applicable to all fields
  required: 'Por favor, o campo {{field}} é obrigatório',
  email: 'E-mail inválido. Por favor coloque um e-mail válido',
  minLength: 'A senha tem que ser no mínimo {{min}} caracteres',
  enum: 'Nao existe a {{ field }}. Por favor coloque a correta',
})
