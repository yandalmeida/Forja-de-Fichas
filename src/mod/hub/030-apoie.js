/* ================= APOIE A FORJA: PIX (hub) =================
   Pix estático, sem valor fixo (a pessoa escolhe quanto no app do banco). O código "copia e cola" segue o padrão BRASAS Code
   do Banco Central; o QR code abaixo foi gerado a partir dele (versão 8, correção M) e desenhado como SVG, sem biblioteca.
   Se a chave mudar, gere os dois de novo (o código termina num CRC16 que depende de tudo antes dele). */

const PIX_CODIGO = '00020126580014br.gov.bcb.pix0136077973cb-5c0d-457b-9958-a514734ab2c25204000053039865802BR5913YAN D ALMEIDA6007NITEROI62070503***630425DA';
const PIX_QR_TAMANHO = 49;
const PIX_QR_CAMINHO =
  'M0 0h7v1h-7zM11 0h1v1h-1zM14 0h1v1h-1zM16 0h4v1h-4zM21 0h3v1h-3zM27 0h1v1h-1zM29 0h2v1h-2zM32 0h3v1h-3zM37 0h1v1h-1zM40 0h1v1h-1z' +
  'M42 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h3v1h-3zM15 1h1v1h-1zM17 1h1v1h-1zM20 1h5v1h-5zM27 1h2v1h-2zM30 1h1v1h-1zM33 1h2v1h-2zM36 1h1v1h-1z' +
  'M38 1h3v1h-3zM42 1h1v1h-1zM48 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h1v1h-1zM12 2h3v1h-3zM16 2h1v1h-1zM19 2h1v1h-1zM21 2h1v1h-1z' +
  'M24 2h1v1h-1zM26 2h2v1h-2zM30 2h1v1h-1zM33 2h1v1h-1zM35 2h1v1h-1zM39 2h2v1h-2zM42 2h1v1h-1zM44 2h3v1h-3zM48 2h1v1h-1zM0 3h1v1h-1z' +
  'M2 3h3v1h-3zM6 3h1v1h-1zM8 3h3v1h-3zM12 3h1v1h-1zM15 3h2v1h-2zM20 3h1v1h-1zM23 3h1v1h-1zM26 3h3v1h-3zM31 3h2v1h-2zM36 3h1v1h-1zM39 3h1v1h-1z' +
  'M42 3h1v1h-1zM44 3h3v1h-3zM48 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM10 4h1v1h-1zM13 4h2v1h-2zM16 4h2v1h-2zM19 4h8v1h-8zM29 4h2v1h-2z' +
  'M33 4h1v1h-1zM35 4h3v1h-3zM42 4h1v1h-1zM44 4h3v1h-3zM48 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM9 5h1v1h-1zM12 5h3v1h-3zM17 5h2v1h-2zM20 5h1v1h-1z' +
  'M22 5h1v1h-1zM26 5h2v1h-2zM34 5h1v1h-1zM37 5h2v1h-2zM42 5h1v1h-1zM48 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1z' +
  'M14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h1v1h-1zM28 6h1v1h-1zM30 6h1v1h-1zM32 6h1v1h-1z' +
  'M34 6h1v1h-1zM36 6h1v1h-1zM38 6h1v1h-1zM40 6h1v1h-1zM42 6h7v1h-7zM8 7h1v1h-1zM11 7h1v1h-1zM13 7h1v1h-1zM16 7h1v1h-1zM19 7h4v1h-4z' +
  'M26 7h8v1h-8zM35 7h1v1h-1zM37 7h1v1h-1zM40 7h1v1h-1zM0 8h1v1h-1zM6 8h1v1h-1zM8 8h1v1h-1zM11 8h3v1h-3zM22 8h6v1h-6zM30 8h1v1h-1zM36 8h2v1h-2z' +
  'M40 8h3v1h-3zM45 8h3v1h-3zM3 9h3v1h-3zM7 9h1v1h-1zM13 9h2v1h-2zM17 9h4v1h-4zM22 9h1v1h-1zM26 9h1v1h-1zM30 9h3v1h-3zM34 9h3v1h-3z' +
  'M38 9h1v1h-1zM40 9h1v1h-1zM42 9h1v1h-1zM44 9h3v1h-3zM1 10h1v1h-1zM3 10h1v1h-1zM5 10h2v1h-2zM8 10h1v1h-1zM11 10h5v1h-5zM17 10h2v1h-2z' +
  'M21 10h1v1h-1zM23 10h1v1h-1zM25 10h3v1h-3zM29 10h1v1h-1zM34 10h1v1h-1zM37 10h3v1h-3zM41 10h1v1h-1zM47 10h2v1h-2zM3 11h2v1h-2zM8 11h3v1h-3z' +
  'M15 11h3v1h-3zM19 11h1v1h-1zM23 11h1v1h-1zM27 11h4v1h-4zM32 11h1v1h-1zM35 11h1v1h-1zM42 11h3v1h-3zM47 11h1v1h-1zM0 12h2v1h-2zM5 12h3v1h-3z' +
  'M11 12h5v1h-5zM17 12h2v1h-2zM20 12h1v1h-1zM23 12h3v1h-3zM28 12h3v1h-3zM32 12h1v1h-1zM34 12h1v1h-1zM36 12h3v1h-3zM42 12h3v1h-3zM47 12h2v1h-2z' +
  'M0 13h2v1h-2zM3 13h3v1h-3zM7 13h1v1h-1zM10 13h2v1h-2zM13 13h1v1h-1zM15 13h2v1h-2zM18 13h1v1h-1zM25 13h1v1h-1zM27 13h1v1h-1zM30 13h1v1h-1z' +
  'M32 13h1v1h-1zM42 13h2v1h-2zM45 13h3v1h-3zM0 14h3v1h-3zM5 14h3v1h-3zM9 14h6v1h-6zM16 14h1v1h-1zM18 14h2v1h-2zM23 14h2v1h-2zM26 14h3v1h-3z' +
  'M31 14h2v1h-2zM34 14h1v1h-1zM36 14h4v1h-4zM41 14h1v1h-1zM44 14h1v1h-1zM46 14h1v1h-1zM48 14h1v1h-1zM1 15h1v1h-1zM4 15h2v1h-2zM7 15h2v1h-2z' +
  'M12 15h4v1h-4zM17 15h1v1h-1zM20 15h1v1h-1zM22 15h2v1h-2zM27 15h2v1h-2zM30 15h1v1h-1zM32 15h1v1h-1zM34 15h2v1h-2zM38 15h1v1h-1zM42 15h2v1h-2z' +
  'M45 15h2v1h-2zM48 15h1v1h-1zM2 16h1v1h-1zM4 16h3v1h-3zM10 16h1v1h-1zM14 16h6v1h-6zM24 16h2v1h-2zM27 16h1v1h-1zM30 16h2v1h-2zM33 16h1v1h-1z' +
  'M36 16h3v1h-3zM40 16h1v1h-1zM42 16h1v1h-1zM45 16h1v1h-1zM48 16h1v1h-1zM0 17h3v1h-3zM5 17h1v1h-1zM10 17h4v1h-4zM15 17h1v1h-1zM18 17h2v1h-2z' +
  'M23 17h3v1h-3zM27 17h1v1h-1zM30 17h1v1h-1zM41 17h4v1h-4zM48 17h1v1h-1zM1 18h2v1h-2zM4 18h1v1h-1zM6 18h1v1h-1zM10 18h3v1h-3zM14 18h1v1h-1z' +
  'M17 18h2v1h-2zM20 18h3v1h-3zM24 18h7v1h-7zM32 18h1v1h-1zM36 18h2v1h-2zM39 18h3v1h-3zM43 18h4v1h-4zM48 18h1v1h-1zM0 19h3v1h-3zM5 19h1v1h-1z' +
  'M8 19h1v1h-1zM15 19h1v1h-1zM17 19h1v1h-1zM20 19h1v1h-1zM23 19h1v1h-1zM30 19h1v1h-1zM32 19h4v1h-4zM39 19h1v1h-1zM43 19h2v1h-2zM0 20h1v1h-1z' +
  'M2 20h5v1h-5zM8 20h4v1h-4zM19 20h2v1h-2zM22 20h1v1h-1zM24 20h2v1h-2zM29 20h1v1h-1zM33 20h2v1h-2zM36 20h1v1h-1zM40 20h1v1h-1zM42 20h1v1h-1z' +
  'M46 20h1v1h-1zM48 20h1v1h-1zM0 21h2v1h-2zM5 21h1v1h-1zM7 21h1v1h-1zM9 21h2v1h-2zM12 21h1v1h-1zM14 21h1v1h-1zM18 21h1v1h-1zM20 21h1v1h-1z' +
  'M22 21h2v1h-2zM26 21h5v1h-5zM33 21h4v1h-4zM38 21h1v1h-1zM40 21h1v1h-1zM42 21h1v1h-1zM44 21h1v1h-1zM46 21h2v1h-2zM0 22h2v1h-2zM3 22h7v1h-7z' +
  'M12 22h2v1h-2zM17 22h2v1h-2zM21 22h6v1h-6zM28 22h1v1h-1zM31 22h8v1h-8zM40 22h7v1h-7zM48 22h1v1h-1zM1 23h4v1h-4zM8 23h2v1h-2zM11 23h2v1h-2z' +
  'M15 23h1v1h-1zM18 23h1v1h-1zM22 23h1v1h-1zM26 23h1v1h-1zM28 23h5v1h-5zM34 23h2v1h-2zM37 23h1v1h-1zM40 23h1v1h-1zM44 23h1v1h-1zM48 23h1v1h-1z' +
  'M1 24h1v1h-1zM4 24h1v1h-1zM6 24h1v1h-1zM8 24h1v1h-1zM10 24h1v1h-1zM12 24h1v1h-1zM14 24h2v1h-2zM17 24h2v1h-2zM21 24h2v1h-2zM24 24h1v1h-1z' +
  'M26 24h1v1h-1zM28 24h1v1h-1zM31 24h6v1h-6zM40 24h1v1h-1zM42 24h1v1h-1zM44 24h2v1h-2zM47 24h2v1h-2zM0 25h1v1h-1zM2 25h1v1h-1zM4 25h1v1h-1z' +
  'M8 25h1v1h-1zM11 25h1v1h-1zM14 25h1v1h-1zM16 25h2v1h-2zM22 25h1v1h-1zM26 25h2v1h-2zM30 25h2v1h-2zM35 25h3v1h-3zM40 25h1v1h-1zM44 25h1v1h-1z' +
  'M0 26h2v1h-2zM3 26h8v1h-8zM12 26h1v1h-1zM14 26h3v1h-3zM18 26h2v1h-2zM22 26h6v1h-6zM29 26h1v1h-1zM31 26h1v1h-1zM33 26h2v1h-2zM38 26h1v1h-1z' +
  'M40 26h5v1h-5zM46 26h3v1h-3zM0 27h1v1h-1zM3 27h2v1h-2zM8 27h1v1h-1zM12 27h1v1h-1zM15 27h1v1h-1zM17 27h1v1h-1zM24 27h3v1h-3zM30 27h1v1h-1z' +
  'M34 27h1v1h-1zM38 27h4v1h-4zM44 27h1v1h-1zM46 27h2v1h-2zM1 28h2v1h-2zM4 28h1v1h-1zM6 28h3v1h-3zM10 28h1v1h-1zM12 28h1v1h-1zM14 28h2v1h-2z' +
  'M17 28h2v1h-2zM21 28h1v1h-1zM23 28h2v1h-2zM30 28h1v1h-1zM34 28h3v1h-3zM38 28h7v1h-7zM46 28h1v1h-1zM48 28h1v1h-1zM1 29h1v1h-1zM3 29h1v1h-1z' +
  'M5 29h1v1h-1zM11 29h1v1h-1zM14 29h1v1h-1zM17 29h4v1h-4zM24 29h1v1h-1zM29 29h2v1h-2zM32 29h2v1h-2zM36 29h2v1h-2zM40 29h2v1h-2zM46 29h2v1h-2z' +
  'M0 30h2v1h-2zM3 30h4v1h-4zM8 30h1v1h-1zM14 30h2v1h-2zM17 30h1v1h-1zM19 30h1v1h-1zM22 30h1v1h-1zM24 30h7v1h-7zM32 30h1v1h-1zM34 30h1v1h-1z' +
  'M36 30h4v1h-4zM41 30h3v1h-3zM46 30h3v1h-3zM0 31h4v1h-4zM5 31h1v1h-1zM9 31h5v1h-5zM17 31h6v1h-6zM24 31h3v1h-3zM29 31h1v1h-1zM33 31h1v1h-1z' +
  'M35 31h1v1h-1zM38 31h2v1h-2zM41 31h1v1h-1zM48 31h1v1h-1zM1 32h1v1h-1zM5 32h3v1h-3zM12 32h1v1h-1zM15 32h1v1h-1zM18 32h1v1h-1zM22 32h2v1h-2z' +
  'M28 32h1v1h-1zM31 32h1v1h-1zM33 32h1v1h-1zM36 32h1v1h-1zM38 32h3v1h-3zM42 32h3v1h-3zM46 32h1v1h-1zM1 33h1v1h-1zM3 33h3v1h-3zM8 33h1v1h-1z' +
  'M10 33h1v1h-1zM13 33h3v1h-3zM19 33h4v1h-4zM24 33h2v1h-2zM29 33h1v1h-1zM31 33h2v1h-2zM34 33h1v1h-1zM38 33h1v1h-1zM44 33h1v1h-1zM46 33h3v1h-3z' +
  'M0 34h2v1h-2zM5 34h2v1h-2zM8 34h2v1h-2zM12 34h1v1h-1zM14 34h2v1h-2zM17 34h1v1h-1zM20 34h5v1h-5zM28 34h1v1h-1zM30 34h2v1h-2zM34 34h1v1h-1z' +
  'M38 34h3v1h-3zM42 34h4v1h-4zM47 34h2v1h-2zM0 35h1v1h-1zM2 35h1v1h-1zM7 35h1v1h-1zM9 35h2v1h-2zM15 35h6v1h-6zM24 35h3v1h-3zM30 35h1v1h-1z' +
  'M33 35h1v1h-1zM35 35h1v1h-1zM39 35h1v1h-1zM41 35h1v1h-1zM47 35h2v1h-2zM1 36h6v1h-6zM9 36h1v1h-1zM13 36h1v1h-1zM17 36h2v1h-2zM26 36h1v1h-1z' +
  'M28 36h2v1h-2zM32 36h1v1h-1zM35 36h5v1h-5zM42 36h2v1h-2zM48 36h1v1h-1zM0 37h4v1h-4zM5 37h1v1h-1zM9 37h1v1h-1zM11 37h1v1h-1zM15 37h1v1h-1z' +
  'M17 37h1v1h-1zM22 37h1v1h-1zM24 37h1v1h-1zM30 37h2v1h-2zM33 37h1v1h-1zM40 37h1v1h-1zM42 37h2v1h-2zM45 37h3v1h-3zM1 38h1v1h-1zM5 38h2v1h-2z' +
  'M10 38h2v1h-2zM14 38h1v1h-1zM16 38h3v1h-3zM25 38h1v1h-1zM28 38h1v1h-1zM33 38h2v1h-2zM36 38h3v1h-3zM40 38h1v1h-1zM42 38h2v1h-2zM48 38h1v1h-1z' +
  'M1 39h3v1h-3zM7 39h1v1h-1zM10 39h2v1h-2zM14 39h2v1h-2zM18 39h1v1h-1zM20 39h1v1h-1zM24 39h1v1h-1zM26 39h1v1h-1zM30 39h2v1h-2zM33 39h1v1h-1z' +
  'M35 39h1v1h-1zM38 39h3v1h-3zM43 39h2v1h-2zM46 39h1v1h-1zM48 39h1v1h-1zM0 40h3v1h-3zM6 40h3v1h-3zM11 40h1v1h-1zM13 40h1v1h-1zM15 40h2v1h-2z' +
  'M18 40h3v1h-3zM22 40h5v1h-5zM29 40h1v1h-1zM36 40h1v1h-1zM38 40h7v1h-7zM46 40h1v1h-1zM48 40h1v1h-1zM8 41h2v1h-2zM11 41h2v1h-2zM16 41h1v1h-1z' +
  'M22 41h1v1h-1zM26 41h1v1h-1zM30 41h2v1h-2zM33 41h1v1h-1zM35 41h2v1h-2zM40 41h1v1h-1zM44 41h1v1h-1zM47 41h1v1h-1zM0 42h7v1h-7zM11 42h1v1h-1z' +
  'M14 42h3v1h-3zM18 42h1v1h-1zM21 42h2v1h-2zM24 42h1v1h-1zM26 42h1v1h-1zM28 42h1v1h-1zM31 42h3v1h-3zM37 42h1v1h-1zM40 42h1v1h-1zM42 42h1v1h-1z' +
  'M44 42h5v1h-5zM0 43h1v1h-1zM6 43h1v1h-1zM9 43h1v1h-1zM13 43h1v1h-1zM15 43h1v1h-1zM19 43h1v1h-1zM22 43h1v1h-1zM26 43h3v1h-3zM30 43h3v1h-3z' +
  'M34 43h2v1h-2zM39 43h2v1h-2zM44 43h1v1h-1zM47 43h1v1h-1zM0 44h1v1h-1zM2 44h3v1h-3zM6 44h1v1h-1zM9 44h2v1h-2zM12 44h3v1h-3zM16 44h4v1h-4z' +
  'M21 44h6v1h-6zM29 44h3v1h-3zM36 44h1v1h-1zM38 44h7v1h-7zM46 44h3v1h-3zM0 45h1v1h-1zM2 45h3v1h-3zM6 45h1v1h-1zM12 45h1v1h-1zM14 45h1v1h-1z' +
  'M16 45h1v1h-1zM18 45h1v1h-1zM20 45h2v1h-2zM23 45h1v1h-1zM25 45h1v1h-1zM29 45h3v1h-3zM33 45h7v1h-7zM41 45h3v1h-3zM45 45h2v1h-2zM48 45h1v1h-1z' +
  'M0 46h1v1h-1zM2 46h3v1h-3zM6 46h1v1h-1zM10 46h4v1h-4zM16 46h1v1h-1zM18 46h2v1h-2zM24 46h1v1h-1zM26 46h1v1h-1zM28 46h1v1h-1zM30 46h4v1h-4z' +
  'M36 46h2v1h-2zM39 46h1v1h-1zM45 46h2v1h-2zM0 47h1v1h-1zM6 47h1v1h-1zM14 47h1v1h-1zM16 47h1v1h-1zM18 47h1v1h-1zM21 47h7v1h-7zM30 47h3v1h-3z' +
  'M38 47h1v1h-1zM42 47h1v1h-1zM44 47h1v1h-1zM48 47h1v1h-1zM0 48h7v1h-7zM8 48h1v1h-1zM13 48h2v1h-2zM18 48h3v1h-3zM22 48h7v1h-7zM30 48h4v1h-4z' +
  'M35 48h3v1h-3zM39 48h2v1h-2zM43 48h2v1h-2zM48 48h1v1h-1z';

function pixQrSVG() {
  const borda = 2;
  const lado = PIX_QR_TAMANHO + borda * 2;
  return (
    `<svg class="hubQr" viewBox="${-borda} ${-borda} ${lado} ${lado}" role="img"` +
    ` aria-label="QR code do Pix para apoiar a Forja" shape-rendering="crispEdges">` +
    `<rect x="${-borda}" y="${-borda}" width="${lado}" height="${lado}" fill="#fff"/>` +
    `<path d="${PIX_QR_CAMINHO}" fill="#000"/></svg>`
  );
}

function hubApoioHTML() {
  return (
    `<section class="hubVidro hubSecao"><h2>Apoie a Forja</h2><div class="hubPix">${pixQrSVG()}` +
    `<div>` +
    `<p>A Forja é feita por uma pessoa só, nas horas vagas. Um Pix de qualquer valor ajuda a manter o site no ar e` +
    ` crescendo.</p><div class="hubConta"><button class="btn hubSec" data-a="hubpix">Copiar código Pix</button>` +
    `<button class="btn hubSec" data-a="jadoei">Já doei</button></div></div></div></section>`
  );
}

Object.assign(act, {
  /* "Pix copia e cola": a pessoa cola no app do banco, na opção Pix Copia e Cola */
  async hubpix(botao) {
    try {
      await navigator.clipboard.writeText(PIX_CODIGO);
      botao.textContent = 'Código copiado!';
      avisoHub('Código Pix copiado. No app do banco, escolha "Pix Copia e Cola" e cole.');
    } catch (e) {
      abreJanela(
        `<h3>Código Pix</h3><p class="mute">Copie o código abaixo e cole no app do banco, em "Pix Copia e Cola".</p>` +
          `<textarea readonly rows="4">${esc(PIX_CODIGO)}</textarea>`
      );
    }
  }
});
