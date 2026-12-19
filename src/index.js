app.post('/webhook/mercadopago', async (req, res) => {
  try {
    const { type, data } = req.body;
    if (type !== 'payment') return res.sendStatus(200);

    const paymentId = data.id;
    const mpPayment = await getPaymentById(paymentId);

    if (mpPayment.status === 'approved') {
      const externalRef = mpPayment.external_reference;
      // credita saldo no banco
      await db.creditBalance(externalRef, mpPayment.transaction_amount);

      // notifica usuário no WhatsApp
      const sock = getSocket();
      const userJid = await db.getUserJidByTx(externalRef);
      if (sock && userJid) {
        await sock.sendMessage(userJid, {
          text: `✅ SALDO ADICIONADO!\n├💰 Valor: R$ ${mpPayment.transaction_amount.toFixed(2).replace('.', ',')}\n└🆔 Transação: ${paymentId}`
        });
      }
    }

    res.sendStatus(200);
  } catch (err) {
    console.error('Webhook erro:', err);
    res.sendStatus(500);
  }
});
