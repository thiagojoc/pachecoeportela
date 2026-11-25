const PLANILHA_ID = '10lAx0R4TP29EL40YolThYrOJ_c-UghH-QPRSmzEDEHg';
const ABA_ID = 12012026;
const INTERESSES = {
  entender_regras: 'Entender quando posso me aposentar',
  revisar_contribuicoes: 'Revisar minhas contribuições ao INSS'
};

function doPost(e) {
  try {
    const dados = JSON.parse(e.postData.contents);
    const nome = typeof dados.nome === 'string' ? dados.nome.trim() : '';
    const id = dados.inscricao_id;
    if (!nome || nome.length > 150 || !/^\d{8,15}$/.test(dados.whatsapp) ||
        typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id)) {
      return resposta(false);
    }
    const interesses = String(dados.categoria).split(',');
    if (!interesses.length || !interesses.every(item => Object.hasOwn(INTERESSES, item))) {
      return resposta(false);
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const aba = SpreadsheetApp.openById(PLANILHA_ID).getSheetById(ABA_ID);
      const ultimaLinha = aba.getLastRow();
      const existe = ultimaLinha > 1 && aba.getRange(2, 6, ultimaLinha - 1, 1)
        .createTextFinder(id).matchEntireCell(true).findNext();
      if (!existe) {
        aba.appendRow([
          Utilities.formatDate(new Date(), 'Europe/Lisbon', 'yyyy-MM-dd HH:mm:ss'),
          "'" + nome, "'" + dados.whatsapp, interesses.map(item => INTERESSES[item]).join(', '),
          'Workshop Planejamento Previdenciário Portugal', id
        ]);
        SpreadsheetApp.flush();
      }
    } finally {
      lock.releaseLock();
    }
    return resposta(true);
  } catch (erro) {
    console.error(String(erro));
    return resposta(false);
  }
}

function resposta(ok) {
  return ContentService.createTextOutput(JSON.stringify({ok}))
    .setMimeType(ContentService.MimeType.JSON);
}
