import { jsPDF } from 'jspdf';

const formatMoney = (value) => {
  const num = parseFloat(value) || 0;
  return `$ ${num.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

// Recorta el círculo del logo sin dejar bordes ni fondo blanco
const loadCircularLogoDataUrl = (url) =>
  new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;

        // 1. Dibujar en canvas temporal para detectar el bounding box real del círculo violeta
        const tmp = document.createElement('canvas');
        tmp.width = w;
        tmp.height = h;
        const tctx = tmp.getContext('2d');
        tctx.drawImage(img, 0, 0);
        const data = tctx.getImageData(0, 0, w, h).data;

        let minX = w, minY = h, maxX = 0, maxY = 0;
        for (let y = 0; y < h; y += 2) {
          for (let x = 0; x < w; x += 2) {
            const i = (y * w + x) * 4;
            const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
            // Ignorar transparente o blanco casi puro
            const isContent = a > 30 && !(r > 245 && g > 245 && b > 245);
            if (isContent) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        if (maxX <= minX || maxY <= minY) {
          minX = 0; minY = 0; maxX = w; maxY = h;
        }

        const bw = maxX - minX;
        const bh = maxY - minY;
        const side = Math.min(bw, bh);
        const cx = minX + bw / 2;
        const cy = minY + bh / 2;

        // 2. Renderizar recortado en círculo perfecto (con 1% de recorte interior para eliminar halos blancos)
        const outSize = 360;
        const out = document.createElement('canvas');
        out.width = outSize;
        out.height = outSize;
        const octx = out.getContext('2d');
        octx.beginPath();
        octx.arc(outSize / 2, outSize / 2, outSize / 2 - 2, 0, Math.PI * 2);
        octx.closePath();
        octx.clip();

        const cropSide = side * 0.98;
        octx.drawImage(
          img,
          cx - cropSide / 2,
          cy - cropSide / 2,
          cropSide,
          cropSide,
          0,
          0,
          outSize,
          outSize
        );

        resolve(out.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });

export async function generateReceiptPdf(pedido) {
  // Formato vertical pensado para verse grande y nítido en celulares (105 mm de ancho)
  const pageW = 105;
  const margin = 8;
  const contentW = pageW - margin * 2;

  const rawItems = Array.isArray(pedido.items) && pedido.items.length > 0
    ? pedido.items
    : [{
        nombre: 'Pedido personalizado / Promoción PurrfectPrint',
        cantidad: 1,
        precio_unitario: parseFloat(pedido.total) || 0,
      }];

  let computedSubtotal = 0;
  rawItems.forEach((it) => {
    computedSubtotal += (parseInt(it.cantidad, 10) || 1) * (parseFloat(it.precio_unitario) || 0);
  });
  const totalFinal = parseFloat(pedido.total) || computedSubtotal;
  const diffPromo = totalFinal - computedSubtotal;

  const itemsToRender = [...rawItems];
  if (diffPromo > 0.01) {
    itemsToRender.push({
      nombre: 'Promociones / Artículos adicionales',
      cantidad: 1,
      precio_unitario: diffPromo,
    });
  }

  // Calcular alto dinámico del PDF según la cantidad de ítems y longitud de dirección
  const probe = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [pageW, 220] });
  probe.setFont('helvetica', 'normal');
  probe.setFontSize(8.5);
  const dirLinesProbe = probe.splitTextToSize(`Entrega: ${pedido.direccion_envio || 'A coordinar'}`, contentW - 10);

  let itemsHeight = 0;
  probe.setFont('helvetica', 'bold');
  probe.setFontSize(9);
  itemsToRender.forEach((it) => {
    const lines = probe.splitTextToSize(String(it.nombre || 'Producto'), contentW - 8);
    itemsHeight += lines.length * 4.2 + 9.5;
  });

  const dynamicH = Math.max(175, 118 + dirLinesProbe.length * 4.2 + itemsHeight + 36);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [pageW, dynamicH] });

  // Paleta PurrfectPrint
  const purple = [74, 63, 107];        // #4A3F6B
  const deepPurple = [54, 44, 84];     // #362C54
  const pink = [255, 183, 213];        // #FFB7D5
  const hotPink = [255, 105, 180];     // #FF69B4
  const softBg = [249, 246, 255];      // #F9F6FF
  const borderLight = [226, 217, 243]; // #E2D9F3
  const ink = [42, 35, 64];
  const muted = [115, 108, 138];

  // ── 1. CABECERA MÓVIL CENTRADA (VIOLETA + LOGO CIRCULAR SIN FONDO BLANCO) ──
  const headerH = 54;
  doc.setFillColor(...purple);
  doc.rect(0, 0, pageW, headerH, 'F');
  doc.setFillColor(...pink);
  doc.rect(0, headerH, pageW, 2, 'F');

  const assetBase = import.meta.env.BASE_URL;
  const logoData = (await loadCircularLogoDataUrl(`${assetBase}logo-kawaii.png`))
    || (await loadCircularLogoDataUrl(`${assetBase}logo-kawaii.webp`));

  if (logoData) {
    const logoD = 24;
    const lx = (pageW - logoD) / 2;
    const ly = 5.5;
    doc.addImage(logoData, 'PNG', lx, ly, logoD, logoD);
    // Anillo fino rosa pegado al borde circular del logo
    doc.setDrawColor(...pink);
    doc.setLineWidth(0.7);
    doc.circle(pageW / 2, ly + logoD / 2, logoD / 2, 'S');
  }

  // "PurrfectPrint" centrado
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  const w1 = doc.getTextWidth('Purrfect');
  const w2 = doc.getTextWidth('Print');
  const startX = (pageW - (w1 + w2)) / 2;
  doc.setTextColor(255, 255, 255);
  doc.text('Purrfect', startX, 38.5);
  doc.setTextColor(...pink);
  doc.text('Print', startX + w1, 38.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(235, 228, 248);
  doc.text('COMPROBANTE DE PEDIDO', pageW / 2, 44.5, { align: 'center' });
  doc.text('WhatsApp: +54 9 11 6932-6686', pageW / 2, 49.5, { align: 'center' });

  // ── 2. TARJETA DE N° DE PEDIDO, FECHA Y ESTADO ──
  let y = headerH + 7;
  const numStr = `#${String(pedido.id || 0).padStart(5, '0')}`;
  const fecha = pedido.created_at
    ? new Date(pedido.created_at).toLocaleString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : new Date().toLocaleDateString('es-AR');

  doc.setFillColor(...deepPurple);
  doc.roundedRect(margin, y, contentW, 12, 2.5, 2.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(255, 255, 255);
  doc.text(`PEDIDO ${numStr}`, margin + 4.5, y + 7.6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(225, 220, 242);
  doc.text(fecha, pageW - margin - 4.5, y + 7.6, { align: 'right' });

  // ── 3. DATOS DEL CLIENTE ──
  y += 16;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const dirLines = doc.splitTextToSize(`Entrega: ${pedido.direccion_envio || 'A coordinar'}`, contentW - 10);
  const clientCardH = 21 + dirLines.length * 4.2;

  doc.setFillColor(...softBg);
  doc.setDrawColor(...borderLight);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentW, clientCardH, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...purple);
  doc.text('DATOS DEL CLIENTE', margin + 5, y + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...ink);
  doc.text(String(pedido.nombre_cliente || 'Cliente'), margin + 5, y + 12.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...muted);
  doc.text(`Tel: ${pedido.telefono_cliente || 'No especificado'}`, margin + 5, y + 17.5);
  doc.text(dirLines, margin + 5, y + 22.2);

  // ── 4. DETALLE DE PRODUCTOS (ESTILO TICKET MÓVIL LEGIBLE) ──
  y += clientCardH + 6;
  doc.setFillColor(...purple);
  doc.roundedRect(margin, y, contentW, 8, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text('PRODUCTOS SOLICITADOS', margin + 4, y + 5.4);
  doc.text('SUBTOTAL', pageW - margin - 4, y + 5.4, { align: 'right' });
  y += 9;

  itemsToRender.forEach((item, idx) => {
    const qty = parseInt(item.cantidad, 10) || 1;
    const unit = parseFloat(item.precio_unitario) || 0;
    const sub = qty * unit;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    const nameLines = doc.splitTextToSize(String(item.nombre || 'Producto'), contentW - 8);
    const rowH = nameLines.length * 4.2 + 8.5;

    if (idx % 2 === 1) {
      doc.setFillColor(...softBg);
      doc.rect(margin, y, contentW, rowH, 'F');
    }

    doc.setTextColor(...ink);
    doc.text(nameLines, margin + 4, y + 4.8);

    const metaY = y + nameLines.length * 4.2 + 5.2;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...muted);
    doc.text(`${qty} × ${formatMoney(unit)}`, margin + 4, metaY);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...purple);
    doc.text(formatMoney(sub), pageW - margin - 4, metaY, { align: 'right' });

    doc.setDrawColor(...borderLight);
    doc.setLineWidth(0.25);
    doc.line(margin, y + rowH, pageW - margin, y + rowH);

    y += rowH;
  });

  // ── 5. TOTAL FINAL DESTACADO ──
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...muted);
  doc.text('Envío:', margin + 4, y + 3.5);
  doc.setTextColor(...ink);
  doc.text('A coordinar', pageW - margin - 4, y + 3.5, { align: 'right' });

  y += 7;
  doc.setFillColor(...purple);
  doc.roundedRect(margin, y, contentW, 13, 2.5, 2.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...pink);
  doc.text('TOTAL', margin + 5, y + 8.2);
  doc.setFontSize(12.5);
  doc.setTextColor(255, 255, 255);
  doc.text(formatMoney(totalFinal), pageW - margin - 5, y + 8.5, { align: 'right' });

  // ── 6. PIE DE PÁGINA ──
  y += 19;
  doc.setDrawColor(...pink);
  doc.setLineWidth(0.6);
  doc.line(margin, y, pageW - margin, y);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...purple);
  doc.text('¡Gracias por tu compra en PurrfectPrint!', pageW / 2, y + 6, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(...muted);
  doc.text('Comprobante interno — No válido como factura fiscal.', pageW / 2, y + 11, { align: 'center' });

  doc.save(`Recibo-PurrfectPrint-Pedido-${pedido.id}.pdf`);
}
