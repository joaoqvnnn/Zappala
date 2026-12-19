import TelegramBot from 'node-telegram-bot-api';
import { requestWhatsAppPairing } from './whatsapp.js';

const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

bot.onText(/\/pair\s+(\d{10,15})/, async (msg, match) => {
  const chatId = msg.chat.id;
  const phone = match[1].replace(/\D/g, ''); // só números, com DDI

  await bot.sendMessage(chatId, `📲 Solicitando código de pareamento para ${phone}...`);

  try {
    const code = await requestWhatsAppPairing(phone);
    await bot.sendMessage(chatId,
      `🔑 *Código de pareamento:*\n\`${code}\`\n\n` +
      `📲 *Como usar:*\n` +
      `1. Abra o WhatsApp no número ${phone}\n` +
      `2. Configurações → Dispositivos vinculados\n` +
      `3. Vincular com número de telefone\n` +
      `4. Digite o código acima\n\n` +
      `⏳ O código expira em ~5 minutos.`,
      { parse_mode: 'Markdown' }
    );
  } catch (err) {
    await bot.sendMessage(chatId, `❌ Falha ao gerar código: ${err.message}`);
  }
});

export default bot;
