import PDFDocument from 'pdfkit';

export function buildHistoryPdf(user, orders, payments) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40 });
    const chunks = [];

    doc.on('data', c => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.font('Courier').fontSize(10);
    doc.text(`HISTÓRICO DETALHADO @store_exemplo_robot`);
    doc.text('________________________________\n');
    doc.text('COMPRAS:\n');
    for (const o of orders) {
      doc.text(`Id login: ${o.id}`);
      doc.text(`Servico: ${o.service}`);
      doc.text(`Login: ${o.email}`);
      doc.text(`Senha: ${o.password}`);
      doc.text(`Valor: R$ ${o.amount.toFixed(2).replace('.', ',')}`);
      doc.text(`Data compra: ${new Date(o.createdAt).toLocaleString('pt-BR')}\n`);
    }
    doc.text('________________________________\n');
    doc.text('PAGAMENTOS:\n');
    for (const p of payments) {
      doc.text(`Id: ${p.id}`);
      doc.text(`Valor: R$ ${p.amount.toFixed(2).replace('.', ',')}`);
      doc.text(`Data: ${new Date(p.createdAt).toLocaleString('pt-BR')}`);
      doc.text(`Status: ${p.status}\n`);
    }

    doc.end();
  });
}
