const fs = require('fs');
const path = require('path');
const { PDFDocument, rgb, StandardFonts, degrees } = require('pdf-lib');

async function brandA(repoRoot) {
  const inPath = path.resolve(repoRoot, 'apps/marketing/public/docus/hazzard2026A.pdf');
  const outPath = path.resolve(repoRoot, 'apps/marketing/public/docus/hazzard2026A-saveonlabour.pdf');
  const bytes = fs.readFileSync(inPath);
  const pdf = await PDFDocument.load(bytes);
  const page = pdf.getPage(0);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);

  // Replace the scanned logo text block in the top-left FLHA panel.
  page.drawRectangle({
    x: 44,
    y: 606,
    width: 90,
    height: 144,
    color: rgb(1, 1, 1),
    opacity: 0.99,
  });

  page.drawText('Save On Labour', {
    x: 66,
    y: 624,
    size: 8,
    font: bold,
    color: rgb(0.1, 0.1, 0.1),
    rotate: degrees(90),
  });

  page.drawText('Concrete Ltd', {
    x: 82,
    y: 624,
    size: 8,
    font: bold,
    color: rgb(0.58, 0.14, 0.14),
    rotate: degrees(90),
  });

  fs.writeFileSync(outPath, await pdf.save());
}

function copyB(repoRoot) {
  const inPath = path.resolve(repoRoot, 'apps/marketing/public/docus/hazzard2026B.pdf');
  const outPath = path.resolve(repoRoot, 'apps/marketing/public/docus/hazzard2026B-saveonlabour.pdf');
  fs.copyFileSync(inPath, outPath);
}

(async () => {
  const repoRoot = process.cwd();
  await brandA(repoRoot);
  copyB(repoRoot);
  console.log('Created branded copies.');
})();
