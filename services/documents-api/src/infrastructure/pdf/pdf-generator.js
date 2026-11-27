import { createWriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import PDFDocument from "pdfkit";

function drawHeader(doc, request, template) {
  const definition=template?.definition||{};
  const color=definition.primaryColor||"#1F7A5A";
  const minimal=definition.layout==="minimal";
  doc.save().fillOpacity(1);
  if(minimal)doc.rect(48,87,500,3).fill(color);
  else doc.rect(0,0,doc.page.width,90).fill(color);
  doc.fillColor(minimal?color:"#FFFFFF").font("Helvetica-Bold").fontSize(20)
    .text(definition.organizationName||"NUTRIMEJOR",48,28,{width:definition.logoDataUri?390:500,height:25,ellipsis:true,lineBreak:false});
  doc.font("Helvetica").fontSize(10).text(({meal_plan:"PLAN ALIMENTARIO",progress_report:"REPORTE DE EVOLUCIÓN",clinical_summary:"RESUMEN CLÍNICO",recommendations:"RECOMENDACIONES"}[request.documentType]||request.documentType),48,58,{lineBreak:false});
  if(definition.logoDataUri) {
    doc.rect(460,18,88,54).fill("#FFFFFF");
    doc.image(Buffer.from(definition.logoDataUri.split(",")[1],"base64"),464,21,{fit:[80,48],align:"center",valign:"center"});
  }
  doc.restore();
  doc.fillColor("#1F2937");doc.x=48;doc.y=112;
}

function ensureSpace(doc, height = 60) {
  if (doc.y + height > doc.page.height - 70) doc.addPage();
}

export async function generatePdf(request, template, outputPath) {
  const brandColor = template?.definition?.primaryColor || "#1F7A5A";
  await mkdir(path.dirname(outputPath), { recursive: true });
  const doc = new PDFDocument({ size: "A4", margin: 48, bufferPages: true, info: { Title: request.title } });
  const stream = createWriteStream(outputPath);
  const completed = new Promise((resolve,reject)=>{
    stream.on("finish",resolve);stream.on("error",reject);doc.on("error",reject);
  });
  doc.pipe(stream);
  doc.on("pageAdded", () => { doc.x=48;doc.y=112; });
  doc.x=48;doc.y=112;
  doc.font("Helvetica-Bold").fontSize(18).text(request.title);
  doc.moveDown(0.4).font("Helvetica").fontSize(10).fillColor("#4B5563")
    .text(`Paciente: ${request.payload.patientDisplayName}`)
    .text(`Fecha de emisión: ${new Date(request.payload.issuedAt).toLocaleDateString("es-BO")}`);
  doc.moveDown(1.2).fillColor("#1F2937");

  for (const section of request.payload.sections) {
    doc.x = 48;
    ensureSpace(doc);
    if (section.type === "heading") {
      doc.moveDown(0.7).font("Helvetica-Bold").fontSize(14).fillColor(brandColor).text(section.text);
      doc.moveDown(0.35).fillColor("#1F2937");
    } else if (section.type === "paragraph") {
      doc.font("Helvetica").fontSize(10.5).fillColor("#1F2937")
        .text(section.text, { lineGap: 3, align: "justify" }).moveDown(0.7);
    } else if (section.type === "key_value") {
      for (const item of section.items) {
        ensureSpace(doc, 24);
        const y = doc.y;
        doc.font("Helvetica-Bold").fontSize(9.5).fillColor("#374151").text(item.label, 48, y, { width: 150 });
        doc.font("Helvetica").fillColor("#111827").text(item.value, 204, y, { width: 340 });
        doc.y = Math.max(doc.y, y + 18);
      }
      doc.moveDown(0.5);
    } else if (section.type === "table") {
      const width = 500 / section.columns.length;
      const drawRow = (values, header = false) => {
        doc.font(header ? "Helvetica-Bold" : "Helvetica").fontSize(8.5);
        const height=Math.max(24,...values.map(value=>doc.heightOfString(String(value),{width:width-8})+10));
        if(doc.y+height>doc.page.height-70) {
          doc.addPage();
          if(!header)drawRow(section.columns,true);
        }
        const y=doc.y;
        if(header)doc.save().fillOpacity(0.12).rect(48,y,500,height).fill(brandColor).restore();
        values.forEach((value,index)=>{
          doc.font(header ? "Helvetica-Bold" : "Helvetica").fontSize(8.5)
            .fillColor("#1F2937").text(String(value),52+width*index,y+4,{width:width-8});
        });
        doc.y=y+height;doc.x=48;
      };
      drawRow(section.columns,true);
      section.rows.forEach(row=>drawRow(row));
      doc.x = 48;
      doc.moveDown(0.5);
    }
  }
  const definition=template?.definition||{};
  if(definition.signatureDataUri||definition.signerName) {
    ensureSpace(doc,100);
    const y=doc.y+12;
    if(definition.signatureDataUri)doc.image(Buffer.from(definition.signatureDataUri.split(",")[1],"base64"),48,y,{fit:[160,48]});
    doc.moveTo(48,y+54).lineTo(260,y+54).lineWidth(0.5).stroke("#9CA3AF");
    doc.font("Helvetica").fontSize(10).fillColor("#374151").text(definition.signerName||"Firma profesional",48,y+60,{width:350});
  }
  const footer = template?.definition?.footer || "Documento generado por NUTRIMEJOR";
  const pages = doc.bufferedPageRange?.();
  if (pages) {
    for (let index = pages.start; index < pages.start + pages.count; index += 1) {
      doc.switchToPage(index);
      drawHeader(doc,request,template);
      const bottomMargin = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;
      doc.font("Helvetica").fontSize(8).fillColor("#6B7280")
        .text(`${footer}  |  Página ${index + 1}`, 48, doc.page.height - 28, {
          width: 500,
          align: "center",
          lineBreak: false,
        });
      doc.page.margins.bottom = bottomMargin;
    }
  }
  doc.end();
  await completed;
}
