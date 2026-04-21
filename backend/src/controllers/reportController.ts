import { Request, Response } from 'express';
import prisma from '../lib/prisma';

const Printer = require('pdfmake/src/printer');

export const generateReport = async (req: Request, res: Response) => {
  try {
    const { title, reportType, filters } = req.body;

    const fonts = {
      Roboto: {
        normal: 'Helvetica',
        bold: 'Helvetica-Bold',
        italics: 'Helvetica-Oblique',
        bolditalics: 'Helvetica-BoldOblique'
      }
    };

    const PdfPrinter = typeof Printer.default === 'function' ? Printer.default : Printer;
    const printer = new PdfPrinter(fonts);

    const where: any = { role: "STUDENT", profile: {} };

    if (filters.class && filters.class !== "Any" && filters.class !== "") {
      where.profile.class = filters.class;
    }

    if (reportType === "skill" && filters.skill) {
     
      where.profile.skills = { has: filters.skill };
    }

    if (reportType === "cgpa") {
      where.profile.cgpa = {
        gte: filters.cgpaMin ? parseFloat(filters.cgpaMin) : 0,
        lte: filters.cgpaMax ? parseFloat(filters.cgpaMax) : 10,
      };
    }

    const students = await prisma.user.findMany({
      where,
      include: { profile: true },
      orderBy: { profile: { name: 'asc' } }
    });

    const docDefinition: any = {
      content: [
        { text: title || 'Student Report', style: 'header' },
        {
          canvas: [{ type: 'line', x1: 0, y1: 5, x2: 515, y2: 5, lineWidth: 1, lineColor: '#e2e8f0' }]
        },
        {
          text: [
            { text: '\nApplied Filters:\_ ', bold: true, fontSize: 10 },
            { text: `Type: ${reportType.toUpperCase()} | Class: ${filters.class || 'Any'} | Criteria: ${filters.skill || filters.cgpaMin || 'None'}`, fontSize: 10, color: '#64748b' }
          ],
          margin: [0, 5, 0, 20]
        },
        {
          table: {
            headerRows: 1,
            widths: [70, '*', 50, 40, '*'], 
            body: [
              [
                { text: 'Roll No', style: 'tableHeader' },
                { text: 'Name', style: 'tableHeader' },
                { text: 'Class', style: 'tableHeader' },
                { text: 'CGPA', style: 'tableHeader' },
                { text: 'Skills', style: 'tableHeader' } 

              ],
              ...students.map(s => [
                { text: s.profile?.rollNo || '-', fontSize: 9 },
                { text: s.profile?.name || 'N/A', fontSize: 9, bold: true },
                { text: s.profile?.class || '-', fontSize: 9 },
                { text: s.profile?.cgpa?.toString() || '-', fontSize: 9 },
                { text: s.profile?.skills?.join(', ') || '-', fontSize: 8, color: '#475569' } // List skills
              ])
            ]
          },
          layout: {
            fillColor: (rowIndex: number) => (rowIndex % 2 === 0 && rowIndex !== 0) ? '#f9fafb' : null,
            hLineWidth: () => 0.5,
            vLineWidth: () => 0,
            hLineColor: () => '#e2e8f0'
          }
        },
        {
          text: `\nTotal Students Found: ${students.length}`,
          style: 'footer'
        }
      ],
      styles: {
        header: { fontSize: 20, bold: true, color: '#0f172a' },
        tableHeader: { bold: true, fontSize: 10, color: '#1d4ed8', fillColor: '#eff6ff', margin: [0, 5, 0, 5] },
        footer: { fontSize: 11, bold: true, margin: [0, 10, 0, 0] }
      },
      defaultStyle: { font: 'Roboto' }
    };

    const pdfDoc = printer.createPdfKitDocument(docDefinition);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=report.pdf');
    pdfDoc.pipe(res);
    pdfDoc.end();

  } catch (error: any) {
    console.error("PDF_ERROR:", error);
    res.status(500).json({ message: "Error generating report", error: error.message });
  }
};