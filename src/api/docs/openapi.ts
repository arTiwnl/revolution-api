import { s3Schema, s3UrlSchema } from '@api/integrations/storage/s3/validate/s3.schema';
import { templateDeleteSchema } from '@validate/templateDelete.schema';
import { templateEditSchema } from '@validate/templateEdit.schema';
import * as s from '@validate/validate.schema';
import { JSONSchema7 } from 'json-schema';

type Method = 'get' | 'post' | 'put' | 'delete';

type Options = {
  body?: JSONSchema7;
  query?: string[];
  upload?: boolean;
  public?: boolean;
};

type Route = [Method, string, string, Options?];

const get = (path: string, summary: string, options?: Options): Route => ['get', path, summary, options];
const post = (path: string, summary: string, options?: Options): Route => ['post', path, summary, options];
const put = (path: string, summary: string, options?: Options): Route => ['put', path, summary, options];
const del = (path: string, summary: string, options?: Options): Route => ['delete', path, summary, options];

const i = '/{instanceName}';

const send = (name: string, summary: string, body: JSONSchema7, upload = false) =>
  post(`/message/${name}${i}`, summary, { body, upload });

const chatbot = (
  base: string,
  idName: string,
  schemas: Record<'bot' | 'settings' | 'status' | 'ignoreJid', JSONSchema7>,
): Route[] => [
  post(`/${base}/create${i}`, 'Criar bot', { body: schemas.bot }),
  get(`/${base}/find${i}`, 'Listar bots'),
  get(`/${base}/fetch/{${idName}}${i}`, 'Buscar bot'),
  put(`/${base}/update/{${idName}}${i}`, 'Atualizar bot', { body: schemas.bot }),
  del(`/${base}/delete/{${idName}}${i}`, 'Excluir bot'),
  post(`/${base}/settings${i}`, 'Salvar configurações padrão', { body: schemas.settings }),
  get(`/${base}/fetchSettings${i}`, 'Consultar configurações'),
  post(`/${base}/changeStatus${i}`, 'Alterar status da sessão', { body: schemas.status }),
  get(`/${base}/fetchSessions/{${idName}}${i}`, 'Listar sessões'),
  post(`/${base}/ignoreJid${i}`, 'Ignorar contato', { body: schemas.ignoreJid }),
];

const eventTransport = (base: string, body: JSONSchema7): Route[] => [
  post(`/${base}/set${i}`, 'Configurar', { body }),
  get(`/${base}/find${i}`, 'Consultar configuração'),
];

const groupJid = { query: ['groupJid'] };

const sections: Record<string, Route[]> = {
  Geral: [get('/', 'Status e versão do servidor', { public: true }), post('/verify-creds', 'Validar a API key')],
  Instâncias: [
    post('/instance/create', 'Criar instância', { body: s.instanceSchema }),
    get('/instance/fetchInstances', 'Listar instâncias', { query: ['instanceName', 'instanceId'] }),
    get(`/instance/connect${i}`, 'Conectar (QR code ou código de pareamento)', { query: ['number'] }),
    get(`/instance/connectionState${i}`, 'Estado da conexão'),
    post(`/instance/restart${i}`, 'Reiniciar'),
    post(`/instance/setPresence${i}`, 'Definir presença', { body: s.presenceOnlySchema }),
    del(`/instance/logout${i}`, 'Desconectar'),
    del(`/instance/delete${i}`, 'Excluir'),
  ],
  Mensagens: [
    send('sendText', 'Enviar texto', s.textMessageSchema),
    send('sendMedia', 'Enviar mídia', s.mediaMessageSchema, true),
    send('sendPtv', 'Enviar vídeo redondo (PTV)', s.ptvMessageSchema, true),
    send('sendWhatsAppAudio', 'Enviar áudio', s.audioMessageSchema, true),
    send('sendSticker', 'Enviar figurinha', s.stickerMessageSchema, true),
    send('sendStatus', 'Publicar status', s.statusMessageSchema, true),
    send('sendLocation', 'Enviar localização', s.locationMessageSchema),
    send('sendContact', 'Enviar contato', s.contactMessageSchema),
    send('sendReaction', 'Reagir a mensagem', s.reactionMessageSchema),
    send('sendPoll', 'Enviar enquete', s.pollMessageSchema),
    send('sendList', 'Enviar lista', s.listMessageSchema),
    send('sendButtons', 'Enviar botões', s.buttonsMessageSchema),
    send('sendTemplate', 'Enviar template', s.templateMessageSchema),
    post(`/call/offer${i}`, 'Oferecer chamada', { body: s.offerCallSchema }),
  ],
  Chat: [
    post(`/chat/whatsappNumbers${i}`, 'Verificar números no WhatsApp', { body: s.whatsappNumberSchema }),
    post(`/chat/findChats${i}`, 'Listar conversas', { body: s.contactValidateSchema }),
    get(`/chat/findChatByRemoteJid${i}`, 'Buscar conversa por JID', { query: ['remoteJid'] }),
    post(`/chat/findContacts${i}`, 'Listar contatos', { body: s.contactValidateSchema }),
    post(`/chat/findMessages${i}`, 'Listar mensagens', { body: s.messageValidateSchema }),
    post(`/chat/findStatusMessage${i}`, 'Status de entrega das mensagens', { body: s.messageUpSchema }),
    post(`/chat/markMessageAsRead${i}`, 'Marcar como lida', { body: s.readMessageSchema }),
    post(`/chat/markChatUnread${i}`, 'Marcar conversa como não lida', { body: s.markChatUnreadSchema }),
    post(`/chat/archiveChat${i}`, 'Arquivar conversa', { body: s.archiveChatSchema }),
    del(`/chat/deleteMessageForEveryone${i}`, 'Apagar para todos', { body: s.deleteMessageSchema }),
    post(`/chat/updateMessage${i}`, 'Editar mensagem', { body: s.updateMessageSchema }),
    post(`/chat/sendPresence${i}`, 'Enviar presença no chat', { body: s.presenceSchema }),
    post(`/chat/updateBlockStatus${i}`, 'Bloquear ou desbloquear', { body: s.blockUserSchema }),
    post(`/chat/getBase64FromMediaMessage${i}`, 'Obter mídia em base64', { body: { type: 'object' } }),
  ],
  Perfil: [
    post(`/chat/fetchProfile${i}`, 'Consultar perfil', { body: s.profileSchema }),
    post(`/chat/fetchBusinessProfile${i}`, 'Consultar perfil comercial', { body: s.profilePictureSchema }),
    post(`/chat/fetchProfilePictureUrl${i}`, 'URL da foto de perfil', { body: s.profilePictureSchema }),
    post(`/chat/updateProfileName${i}`, 'Alterar nome', { body: s.profileNameSchema }),
    post(`/chat/updateProfileStatus${i}`, 'Alterar recado', { body: s.profileStatusSchema }),
    post(`/chat/updateProfilePicture${i}`, 'Alterar foto', { body: s.profilePictureSchema }),
    del(`/chat/removeProfilePicture${i}`, 'Remover foto'),
    get(`/chat/fetchPrivacySettings${i}`, 'Consultar privacidade'),
    post(`/chat/updatePrivacySettings${i}`, 'Alterar privacidade', { body: s.privacySettingsSchema }),
  ],
  Grupos: [
    post(`/group/create${i}`, 'Criar grupo', { body: s.createGroupSchema }),
    get(`/group/fetchAllGroups${i}`, 'Listar grupos', { query: ['getParticipants'] }),
    get(`/group/findGroupInfos${i}`, 'Dados do grupo', groupJid),
    get(`/group/participants${i}`, 'Participantes', groupJid),
    get(`/group/inviteCode${i}`, 'Código de convite', groupJid),
    get(`/group/inviteInfo${i}`, 'Dados do convite', { query: ['inviteCode'] }),
    get(`/group/acceptInviteCode${i}`, 'Aceitar convite', { query: ['inviteCode'] }),
    post(`/group/sendInvite${i}`, 'Enviar convite', { body: s.groupSendInviteSchema }),
    post(`/group/revokeInviteCode${i}`, 'Revogar convite', groupJid),
    post(`/group/updateGroupSubject${i}`, 'Alterar nome', { ...groupJid, body: s.updateGroupSubjectSchema }),
    post(`/group/updateGroupPicture${i}`, 'Alterar foto', { ...groupJid, body: s.updateGroupPictureSchema }),
    post(`/group/updateGroupDescription${i}`, 'Alterar descrição', {
      ...groupJid,
      body: s.updateGroupDescriptionSchema,
    }),
    post(`/group/updateParticipant${i}`, 'Gerenciar participantes', { ...groupJid, body: s.updateParticipantsSchema }),
    post(`/group/updateSetting${i}`, 'Alterar configurações', { ...groupJid, body: s.updateSettingsSchema }),
    post(`/group/toggleEphemeral${i}`, 'Mensagens temporárias', { ...groupJid, body: s.toggleEphemeralSchema }),
    del(`/group/leaveGroup${i}`, 'Sair do grupo', groupJid),
  ],
  Etiquetas: [
    get(`/label/findLabels${i}`, 'Listar etiquetas'),
    post(`/label/handleLabel${i}`, 'Aplicar ou remover etiqueta', { body: s.handleLabelSchema }),
  ],
  'Business e Templates': [
    post(`/business/getCatalog${i}`, 'Catálogo', { body: s.catalogSchema }),
    post(`/business/getCollections${i}`, 'Coleções', { body: s.collectionsSchema }),
    post(`/template/create${i}`, 'Criar template', { body: s.templateSchema }),
    post(`/template/edit${i}`, 'Editar template', { body: templateEditSchema }),
    del(`/template/delete${i}`, 'Excluir template', { body: templateDeleteSchema }),
    get(`/template/find${i}`, 'Listar templates'),
  ],
  'Configurações e Proxy': [
    post(`/settings/set${i}`, 'Salvar configurações', { body: s.settingsSchema }),
    get(`/settings/find${i}`, 'Consultar configurações'),
    post(`/proxy/set${i}`, 'Salvar proxy', { body: s.proxySchema }),
    get(`/proxy/find${i}`, 'Consultar proxy'),
  ],
  Webhook: eventTransport('webhook', s.webhookSchema),
  WebSocket: eventTransport('websocket', s.eventSchema),
  RabbitMQ: eventTransport('rabbitmq', s.eventSchema),
  SQS: eventTransport('sqs', s.eventSchema),
  NATS: eventTransport('nats', s.eventSchema),
  Kafka: eventTransport('kafka', s.eventSchema),
  Pusher: eventTransport('pusher', s.pusherSchema),
  Chatwoot: [
    ...eventTransport('chatwoot', s.chatwootSchema),
    post(`/chatwoot/webhook${i}`, 'Receber eventos do Chatwoot', { body: { type: 'object' }, query: ['apikey'] }),
  ],
  Typebot: [
    ...chatbot('typebot', 'typebotId', {
      bot: s.typebotSchema,
      settings: s.typebotSettingSchema,
      status: s.typebotStatusSchema,
      ignoreJid: s.typebotIgnoreJidSchema,
    }),
    post(`/typebot/start${i}`, 'Iniciar fluxo', { body: s.typebotStartSchema }),
  ],
  OpenAI: [
    post(`/openai/creds${i}`, 'Cadastrar credencial', { body: s.openaiCredsSchema }),
    get(`/openai/creds${i}`, 'Listar credenciais'),
    del(`/openai/creds/{openaiCredsId}${i}`, 'Excluir credencial'),
    ...chatbot('openai', 'openaiBotId', {
      bot: s.openaiSchema,
      settings: s.openaiSettingSchema,
      status: s.openaiStatusSchema,
      ignoreJid: s.openaiIgnoreJidSchema,
    }),
    get(`/openai/getModels${i}`, 'Listar modelos', { query: ['openaiCredsId'] }),
  ],
  Dify: chatbot('dify', 'difyId', {
    bot: s.difySchema,
    settings: s.difySettingSchema,
    status: s.difyStatusSchema,
    ignoreJid: s.difyIgnoreJidSchema,
  }),
  Flowise: chatbot('flowise', 'flowiseId', {
    bot: s.flowiseSchema,
    settings: s.flowiseSettingSchema,
    status: s.flowiseStatusSchema,
    ignoreJid: s.flowiseIgnoreJidSchema,
  }),
  n8n: chatbot('n8n', 'n8nId', {
    bot: s.n8nSchema,
    settings: s.n8nSettingSchema,
    status: s.n8nStatusSchema,
    ignoreJid: s.n8nIgnoreJidSchema,
  }),
  EvoAI: chatbot('evoai', 'evoaiId', {
    bot: s.evoaiSchema,
    settings: s.evoaiSettingSchema,
    status: s.evoaiStatusSchema,
    ignoreJid: s.evoaiIgnoreJidSchema,
  }),
  'Bot nativo': chatbot('evolutionBot', 'evolutionBotId', {
    bot: s.evolutionBotSchema,
    settings: s.evolutionBotSettingSchema,
    status: s.evolutionBotStatusSchema,
    ignoreJid: s.evolutionBotIgnoreJidSchema,
  }),
  Armazenamento: [
    post(`/s3/getMedia${i}`, 'Listar mídias', { body: s3Schema }),
    post(`/s3/getMediaUrl${i}`, 'URL da mídia', { body: s3UrlSchema }),
  ],
  'Baileys (baixo nível)': [
    'onWhatsapp',
    'profilePictureUrl',
    'assertSessions',
    'createParticipantNodes',
    'getUSyncDevices',
    'generateMessageTag',
    'sendNode',
    'signalRepositoryDecryptMessage',
    'getAuthState',
  ].map((name) => post(`/baileys/${name}${i}`, name, { body: { type: 'object' } })),
  'Webhooks de entrada': [
    post('/webhook/evolution', 'Eventos do canal Evolution', { body: { type: 'object' }, public: true }),
    get('/webhook/meta', 'Verificação do webhook da Meta', {
      query: ['hub.verify_token', 'hub.challenge'],
      public: true,
    }),
    post('/webhook/meta', 'Eventos da Meta', { body: { type: 'object' }, public: true }),
  ],
};

// Validation schemas carry keywords that only matter to the validator and local `$defs`
// references, which do not resolve once embedded in the OpenAPI document.
function toOpenApiSchema(schema: any, defs = schema?.$defs): any {
  if (Array.isArray(schema)) return schema.map((item) => toOpenApiSchema(item, defs));
  if (!schema || typeof schema !== 'object') return schema;
  if (schema.$ref) return toOpenApiSchema(defs[schema.$ref.split('/').pop()], defs);

  const ignored = ['$id', '$defs', 'if', 'then', 'propertyNames'];

  return Object.fromEntries(
    Object.entries(schema)
      .filter(([key]) => !ignored.includes(key))
      .map(([key, value]) => [key, toOpenApiSchema(value, defs)]),
  );
}

function toOperation(tag: string, path: string, summary: string, options: Options = {}) {
  const pathParams = [...path.matchAll(/{(\w+)}/g)].map(([, name]) => ({ name, in: 'path', required: true }));
  const queryParams = (options.query ?? []).map((name) => ({ name, in: 'query', required: false }));
  const parameters = [...pathParams, ...queryParams].map((param) => ({ ...param, schema: { type: 'string' } }));

  let requestBody: object;
  if (options.body) {
    const schema = toOpenApiSchema(options.body);
    requestBody = { content: { 'application/json': { schema } } };

    if (options.upload) {
      requestBody['content']['multipart/form-data'] = {
        schema: { ...schema, properties: { ...schema.properties, file: { type: 'string', format: 'binary' } } },
      };
    }
  }

  return {
    tags: [tag],
    summary,
    parameters,
    requestBody,
    security: options.public ? [] : undefined,
    responses: { '2XX': { description: 'Sucesso' }, '4XX': { description: 'Erro na requisição' } },
  };
}

export function buildOpenApiDocument(version: string) {
  const paths: Record<string, Record<string, object>> = {};

  Object.entries(sections).forEach(([tag, routes]) =>
    routes.forEach(([method, path, summary, options]) => {
      paths[path] = { ...paths[path], [method]: toOperation(tag, path, summary, options) };
    }),
  );

  return {
    openapi: '3.1.0',
    info: {
      title: 'Revolution API',
      version,
      description:
        'API REST para WhatsApp. Informe a API key global ou o token da instância em **Authorize**.\n\nBaseada na Evolution API.',
    },
    components: { securitySchemes: { apikey: { type: 'apiKey', in: 'header', name: 'apikey' } } },
    security: [{ apikey: [] }],
    paths,
  };
}
