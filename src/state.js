import { getSocket } from './whatsapp.js';
import * as db from './db.js';
import { createPixCharge } from './mercadopago.js';
import { buildHistoryPdf } from './pdf.js';
import { v4 as uuid } from 'uuid';

const userState = new Map(); // jid -> { state, data, lastKey }

export async function handleMessage(sock, msg) {
  const jid = msg.key.remoteJid;
  const text =
    msg.message?.conversation ||
    msg.message?.extendedTextMessage?.text ||
    msg.message?.buttonsResponseMessage?.selectedButtonId ||
    msg.message?.listResponseMessage?.singleSelectReply?.selectedRowId ||
    '';
  const userId = jid.split('@')[0];
  const user = await db.getOrCreateUser(userId);

  // 1) GATE: verifica inscrição no canal/grupo
  if (!(await isSubscribed(sock, jid))) {
    const lock = await sock.sendMessage(jid, {
      text:
        '⚠️ Para acessar esse bot é obrigatório que se inscreva no canal abaixo!\n\n' +
        'Inscreva-se agora clicando abaixo para poder começar a usar o bot:',
      templateButtons: [
        { index: 1, urlButton: { displayText: '📢 Entrar no Canal', url: 'https://whatsapp.com/channel/...' } },
        { index: 2, urlButton: { displayText: '👥 Entrar no Grupo', url: 'https://chat.whatsapp.com/...' } }
      ]
    });
    userState.set(jid, { state: 'LOCKED', lastKey: lock.key });
    return;
  }

  // 2) Se estava bloqueado e agora inscrito, edita a mensagem para WELCOME
  const st = userState.get(jid) || { state: 'IDLE' };
  if (st.state === 'LOCKED' && st.lastKey) {
    await editToWelcome(sock, jid, st.lastKey, user);
    userState.set(jid, { state: 'WELCOME' });
    return;
  }

  // 3) Roteamento por estado
  switch (st.state) {
    case 'WELCOME':
      await handleWelcome(sock, jid, text, user);
      break;
    case 'CATALOG':
      await handleCatalog(sock, jid, text, user, st);
      break;
    case 'PRODUCT':
      await handleProduct(sock, jid, text, user, st);
      break;
    case 'TOPUP':
      await handleTopup(sock, jid, text, user, st);
      break;
    case 'PROFILE':
      await handleProfile(sock, jid, text, user, st);
      break;
    default:
      await sendWelcome(sock, jid, user);
  }
}
