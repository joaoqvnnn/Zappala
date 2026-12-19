import { MercadoPagoConfig, Payment } from 'mercadopago';

const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN
});

const payment = new Payment(client);

export async function createPixCharge({ amount, externalId, userId }) {
  const body = {
    transaction_amount: Number(amount),
    description: `Recarga de saldo - Usuário ${userId}`,
    payment_method_id: 'pix',
    external_reference: externalId,
    payer: {
      email: `user${userId}@storebot.com`
    }
  };

  const result = await payment.create({ body });

  return {
    txid: result.id,
    status: result.status,
    qrCode: result.point_of_interaction.transaction_data.qr_code,
    qrCodeBase64: result.point_of_interaction.transaction_data.qr_code_base64,
    expiresAt: result.date_of_expiration
  };
}

export async function getPaymentById(id) {
  return await payment.get({ id });
}
