import { getQuestionLinks } from './links';
import { escapeXml, MAX_BACKUP_BYTES, safeJsonParse, validateAndSanitizeBackup } from './security';

/**
 * Exports full progress & notes as an Excel-compatible SpreadsheetML (.xls) file
 * with spreadsheet formula-injection neutralization and XML escaping.
 */
export function exportToExcel({ profile, sections, progress, notes, stats }) {
  const chunks = [];

  chunks.push(`
      <Row>
        <Cell ss:StyleID="Header"><Data ss:Type="String">Candidate Name</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(profile.name)}</Data></Cell>
        <Cell ss:StyleID="Header"><Data ss:Type="String">Target LPA</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(profile.targetLpa)}</Data></Cell>
        <Cell ss:StyleID="Header"><Data ss:Type="String">Overall Progress</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(`${stats.solved} / ${stats.total} (${stats.percent}%)`)}</Data></Cell>
      </Row>
      <Row>
        <Cell ss:StyleID="Header"><Data ss:Type="String">Designation</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(profile.designation)}</Data></Cell>
        <Cell ss:StyleID="Header"><Data ss:Type="String">Experience / Age</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(`${profile.experience} | Age ${profile.age}`)}</Data></Cell>
        <Cell ss:StyleID="Header"><Data ss:Type="String">Export Date</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(new Date().toLocaleDateString())}</Data></Cell>
      </Row>
      <Row></Row>
      <Row>
        <Cell ss:StyleID="TableHead"><Data ss:Type="String">Section / Month</Data></Cell>
        <Cell ss:StyleID="TableHead"><Data ss:Type="String">#</Data></Cell>
        <Cell ss:StyleID="TableHead"><Data ss:Type="String">Problem / Topic</Data></Cell>
        <Cell ss:StyleID="TableHead"><Data ss:Type="String">Difficulty</Data></Cell>
        <Cell ss:StyleID="TableHead"><Data ss:Type="String">Status</Data></Cell>
        <Cell ss:StyleID="TableHead"><Data ss:Type="String">Java 17 DS Used</Data></Cell>
        <Cell ss:StyleID="TableHead"><Data ss:Type="String">Time &amp; Space Complexity</Data></Cell>
        <Cell ss:StyleID="TableHead"><Data ss:Type="String">Revision Notes</Data></Cell>
        <Cell ss:StyleID="TableHead"><Data ss:Type="String">Practice Link</Data></Cell>
      </Row>
    `);

  sections.forEach((sec) => {
    sec.questions.forEach((q) => {
      const st = (progress[q.id] || 'unsolved').toUpperCase();
      const qNote = notes[q.id] || {};
      const links = getQuestionLinks(q);
      const safeNum = Number.isFinite(Number(q.num)) ? Number(q.num) : 0;

      chunks.push(`
          <Row>
            <Cell><Data ss:Type="String">${escapeXml(sec.title)}</Data></Cell>
            <Cell><Data ss:Type="Number">${safeNum}</Data></Cell>
            <Cell><Data ss:Type="String">${escapeXml(q.title)}</Data></Cell>
            <Cell><Data ss:Type="String">${escapeXml(q.difficulty)}</Data></Cell>
            <Cell><Data ss:Type="String">${escapeXml(st)}</Data></Cell>
            <Cell><Data ss:Type="String">${escapeXml(qNote.javaDs || '')}</Data></Cell>
            <Cell><Data ss:Type="String">${escapeXml(qNote.complexity || '')}</Data></Cell>
            <Cell><Data ss:Type="String">${escapeXml(qNote.revisionNote || '')}</Data></Cell>
            <Cell><Data ss:Type="String">${escapeXml(links.leetcode)}</Data></Cell>
          </Row>
        `);
    });
  });

  const xmlWorkbook = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal">
   <Alignment ss:Vertical="Center"/>
   <Font ss:FontName="Calibri" ss:Size="11"/>
  </Style>
  <Style ss:ID="Header">
   <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1"/>
   <Interior ss:Color="#F3F4F6" ss:Pattern="Solid"/>
  </Style>
  <Style ss:ID="TableHead">
   <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#1F2937" ss:Pattern="Solid"/>
  </Style>
 </Styles>
 <Worksheet ss:Name="DSA_Mastery_Progress">
  <Table>
   <Column ss:Width="210"/>
   <Column ss:Width="35"/>
   <Column ss:Width="240"/>
   <Column ss:Width="80"/>
   <Column ss:Width="90"/>
   <Column ss:Width="160"/>
   <Column ss:Width="140"/>
   <Column ss:Width="220"/>
   <Column ss:Width="250"/>
   ${chunks.join('')}
  </Table>
 </Worksheet>
</Workbook>`;

  const blob = new Blob([xmlWorkbook], { type: 'application/vnd.ms-excel' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = (profile.name || 'DSA_Prep').replace(/[^a-zA-Z0-9]/g, '_').slice(0, 40) || 'DSA_Prep';
  a.href = url;
  a.download = `${safeName}_DSA_Java_Tracker.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Exports non-sensitive state (excludes AI API keys) as a JSON backup.
 */
export function exportToJson({ profile, sections, progress, notes, theme }) {
  const payload = { profile, sections, progress, notes, theme };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'dsa_tracker_backup.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Reads, size-checks, prototype-strips, and schema-validates a JSON backup file.
 */
export function parseBackupFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected.'));
      return;
    }
    if (file.size > MAX_BACKUP_BYTES) {
      reject(new Error('Backup file exceeds 5 MB limit.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const parsed = safeJsonParse(event.target?.result, null);
      if (!parsed) {
        reject(new Error('Invalid JSON backup file.'));
        return;
      }
      try {
        resolve(validateAndSanitizeBackup(parsed));
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsText(file);
  });
}
