import { Request, Response } from 'express';
import prisma from '../lib/prisma';


const Printer = require('pdfmake/src/printer');

export const generateReport = async (req: Request, res: Response) => {
  try {
    const { title, filters } = req.body;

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

   
    const students = await prisma.user.findMany({
      where: {
        role: "STUDENT",
        profile: {
          class: filters.class && filters.class !== "Any" ? filters.class : undefined,
          cgpa: {
            gte: filters.cgpaMin ? parseFloat(filters.cgpaMin) : undefined,
          },
          ...(filters.skill && {
            skills: { hasSome: [filters.skill] }
          })
        }
      },
      include: { profile: true },
      orderBy: { createdAt: 'desc' }
    });

    const docDefinition: any = {
      content: [
        { text: title || 'Student Report', fontSize: 18, bold: true, margin: [0, 0, 0, 10] },
        { text: `Generated: ${new Date().toLocaleDateString()}`, margin: [0, 0, 0, 20] },
        {
          table: {
            headerRows: 1,
            widths: ['auto', '*', 'auto', 'auto'],
            body: [
              [
                { text: 'Roll No', bold: true, fillColor: '#eeeeee' },
                { text: 'Name', bold: true, fillColor: '#eeeeee' },
                { text: 'Class', bold: true, fillColor: '#eeeeee' },
                { text: 'CGPA', bold: true, fillColor: '#eeeeee' }
              ],
              ...students.map(s => [
                s.profile?.rollNo || '-',
                s.profile?.name || s.email,
                s.profile?.class || '-',
                s.profile?.cgpa?.toString() || '-'
              ])
            ]
          }
        }
      ],
      defaultStyle: { font: 'Roboto' }
    };

    const pdfDoc = printer.createPdfKitDocument(docDefinition);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=report.pdf');

    pdfDoc.pipe(res);
    pdfDoc.end();

  } catch (error: any) {
    console.error("PDF_ERROR:", error);
    if (!res.headersSent) {
      res.status(500).json({ 
        message: "Failed to generate report", 
        error: error.message 
      });
    }
  }
};