/**
 * Belíssima Spa - Google Apps Script (Backend gratuito)
 * ------------------------------------------------------------------
 * O que faz:
 * - Recebe pedidos de agendamento enviados pela landing page (POST JSON).
 * - Grava cada pedido como uma linha no Google Sheets.
 * - Devolve uma resposta JSON { ok: true, message: "..." }.
 *
 * Como instalar:
 * 1. Abra https://script.google.com/ e crie um "Novo projeto".
 * 2. Apague o conteúdo do ficheiro Code.gs e cole este código.
 * 3. Substitua SPREADSHEET_ID pelo ID da sua folha de cálculo.
 *    (O ID está no URL do Google Sheets:
 *     https://docs.google.com/spreadsheets/d/XXXXX/edit)
 * 4. No menu: Implementar > Nova implementação > Aplicação Web.
 * 5. Configuração:
 *      Executar como: Eu
 *      Quem tem acesso: Qualquer pessoa
 * 6. Autorize o scripts e copie o URL "/exec".
 * 7. Cole esse URL em js/script.js, na constante GOOGLE_APPS_SCRIPT_URL.
 *
 * A folha de cálculo é criada automaticamente com estes cabeçalhos:
 * dataHora | nome | telefone | servico | dataPretendida | horaPretendida | observacoes | estado | origem
 */

const SPREADSHEET_ID = '10snoeKPGZZ0nUn6L3K0m5xxGSP0WrOLWLB0QHvrtrFc';
const SHEET_NAME = 'Agendamentos';

const HEADERS = [
  'dataHora',
  'nome',
  'telefone',
  'servico',
  'dataPretendida',
  'horaPretendida',
  'observacoes',
  'estado',
  'origem'
];

/**
 * Recebe POST da landing page.
 * @param {GoogleAppsScript.Events.DoPost} e
 * @returns {GoogleAppsScript.Content.TextOutput}
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, message: 'Pedido inválido.' });
    }

    const data = JSON.parse(e.postData.contents);

    const validation = validatePayload(data);
    if (!validation.ok) {
      return jsonResponse({ ok: false, message: validation.message });
    }

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
    }

    ensureHeaders(sheet);

    const row = HEADERS.map(function (key) {
      const value = data[key];
      if (value === undefined || value === null) return '';
      return String(value).slice(0, 1000);
    });

    sheet.appendRow(row);

    return jsonResponse({
      ok: true,
      message: 'Pedido registado com sucesso.',
      id: sheet.getLastRow() - 1
    });
  } catch (error) {
    console.error('Erro no doPost:', error);
    return jsonResponse({
      ok: false,
      message: 'Erro interno ao registar o pedido.'
    });
  }
}

/**
 * Permite testar no editor do Apps Script (Executar > doGet).
 * @returns {GoogleAppsScript.Content.TextOutput}
 */
function doGet() {
  return jsonResponse({
    ok: true,
    message: 'API Belíssima Spa ativa. Use POST para registar agendamentos.'
  });
}

/**
 * Validação básica no backend.
 * @param {Object} data
 * @returns {{ok: boolean, message?: string}}
 */
function validatePayload(data) {
  if (!data || typeof data !== 'object') {
    return { ok: false, message: 'Dados inválidos.' };
  }

  const required = ['nome', 'telefone', 'servico', 'dataPretendida', 'horaPretendida'];
  for (let i = 0; i < required.length; i++) {
    const key = required[i];
    if (!data[key] || String(data[key]).trim() === '') {
      return { ok: false, message: 'Campo obrigatório em falta: ' + key };
    }
  }

  const phone = String(data.telefone).replace(/[\s\-().+]/g, '');
  if (!/^\d{9,15}$/.test(phone)) {
    return { ok: false, message: 'Telefone inválido.' };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(data.dataPretendida))) {
    return { ok: false, message: 'Data inválida.' };
  }

  if (!/^\d{2}:\d{2}$/.test(String(data.horaPretendida))) {
    return { ok: false, message: 'Hora inválida.' };
  }

  return { ok: true };
}

/**
 * Garante que a primeira linha contém os cabeçalhos esperados.
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 */
function ensureHeaders(sheet) {
  const lastColumn = sheet.getLastColumn();
  if (lastColumn === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    return;
  }

  const existing = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  const match = HEADERS.every(function (header, index) {
    return existing[index] === header;
  });

  if (!match) {
    sheet.insertRowBefore(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  }
}

/**
 * Devolve JSON com CORS aberto para a landing page.
 * @param {Object} payload
 * @returns {GoogleAppsScript.Content.TextOutput}
 */
function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
