import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const generateReport = async (req: Request, res: Response) => {
  try {
    const Printer = require('pdfmake/src/printer');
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

    switch (reportType) {
      case "cgpa":
        where.profile.cgpa = {
          gte: filters.cgpaMin ? parseFloat(filters.cgpaMin) : 0,
          lte: filters.cgpaMax ? parseFloat(filters.cgpaMax) : 10,
        };
        break;

      case "skill":
        if (filters.skill) {
          where.profile.skills = { hasSome: [filters.skill] };
        }
        break;

      case "hackathon":
        if (filters.hackathonRole) {
          where.profile.techEvents = {
            some: { role: { equals: filters.hackathonRole, mode: 'insensitive' } }
          };
        }
        break;

      case "certification":
        if (filters.certName) {
          where.profile.certifications = {
            some: {
              OR: [
                { name: { contains: filters.certName, mode: 'insensitive' } },
                { issuer: { contains: filters.certName, mode: 'insensitive' } }
              ]
            }
          };
        }
        break;

      case "event":
        if (filters.eventName) {
          const eventCriteria = { eventName: { contains: filters.eventName, mode: 'insensitive' } };
          if (filters.eventType === "tech") where.profile.techEvents = { some: eventCriteria };
          else if (filters.eventType === "nonTech") where.profile.nonTechEvents = { some: eventCriteria };
          else if (filters.eventType === "organized") where.profile.organizedEvents = { some: eventCriteria };
          else {
              where.profile.techEvents = { some: eventCriteria }; // Default fallback
          }
        }
        break;

      case "class":
        if (filters.onboardingDone) where.isProfileComplete = true;
        break;

      case "custom":
        if (filters.cgpaMin) where.profile.cgpa = { gte: parseFloat(filters.cgpaMin) };
        if (filters.skill) where.profile.skills = { hasSome: [filters.skill] };
        if (filters.hackathonWinner) where.profile.techEvents = { some: { role: 'winner' } };
        if (filters.hasCertification) where.profile.certifications = { some: {} };
        break;
    }

    const students = await prisma.user.findMany({
      where,
      include: { 
        profile: {
          include: { 
            certifications: true, 
            techEvents: true,
            organizedEvents: true,
            nonTechEvents: true,
            achievements: true
          }
        } 
      },
      orderBy: { profile: { name: 'asc' } }
    });

    const docDefinition: any = {
      pageSize: 'A4',
      pageMargins: [40, 40, 40, 60],
      content: [
        {
          columns: [
            {
              text: [
                { text: 'IT DEPARTMENT\n', style: 'brandTitle' },
                { text: 'Student Activity Portal — Admin Reports', style: 'brandSub' }
              ]
            },
            {
              text: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
              alignment: 'right', style: 'dateText'
            }
          ]
        },
        { canvas: [{ type: 'line', x1: 0, y1: 10, x2: 515, y2: 10, lineWidth: 1.5, lineColor: '#0c447c' }] },

        { text: title.toUpperCase(), style: 'reportTitle', margin: [0, 25, 0, 5] },
        
        {
          stack: [
            {
              columns: [
                { text: 'FILTER TYPE:', bold: true, width: 80 },
                { text: reportType.toUpperCase(), width: 140 },
                { text: 'TARGET CLASS:', bold: true, width: 90 },
                { text: filters.class || 'All Classes' }
              ]
            },
            {
              columns: [
                { text: 'CRITERIA:', bold: true, width: 80 },
                { text: filters.skill || filters.certName || filters.eventName || filters.cgpaMin || 'Standard Report', color: '#1d4ed8' }
              ],
              margin: [0, 4, 0, 0]
            }
          ],
          style: 'filterSummary'
        },

        {
          table: {
            headerRows: 1,
            widths: [65, '*', 45, 35, 120],
            body: [
              [
                { text: 'ROLL NO', style: 'tableHeader' },
                { text: 'STUDENT NAME', style: 'tableHeader' },
                { text: 'CLASS', style: 'tableHeader' },
                { text: 'GPA', style: 'tableHeader' },
                { text: 'MATCHING DATA', style: 'tableHeader' }
              ],
              ...(students.length === 0 ? [[
                { text: 'No students found matching your search criteria.', colSpan: 5, alignment: 'center', margin: [0, 20, 0, 20], color: '#94a3b8', italics: true },
                {}, {}, {}, {}
              ]] : students.map(s => [
                { text: s.profile?.rollNo || '-', style: 'tableCell' },
                { text: s.profile?.name?.toUpperCase() || 'N/A', style: 'tableCellName' },
                { text: s.profile?.class || '-', style: 'tableCell' },
                { text: s.profile?.cgpa?.toFixed(2) || '-', style: 'tableCell' },
                { 
                  text: reportType === 'certification' 
                    ? s.profile?.certifications?.map(c => c.name).join(', ') 
                    : reportType === 'skill'
                    ? s.profile?.skills?.join(', ')
                    : s.profile?.techEvents?.slice(0, 2).map(e => e.eventName).join(', ') || '-', 
                  style: 'tableCellSmall' 
                }
              ]))
            ]
          },
          layout: {
            hLineWidth: (i: number, node: any) => (i === 0 || i === node.table.body.length) ? 0 : 0.5,
            vLineWidth: () => 0,
            hLineColor: () => '#e2e8f0',
            paddingTop: () => 8,
            paddingBottom: () => 8,
            fillColor: (rowIndex: number) => (rowIndex % 2 === 0 && rowIndex !== 0) ? '#f9fafb' : null
          }
        },

        {
          columns: [
            { text: `\nGenerated Records: ${students.length}`, style: 'footerText' },
            { text: '\nCertified by IT Admin', alignment: 'right', style: 'footerText', italics: true }
          ]
        }
      ],
      styles: {
        brandTitle: { fontSize: 13, bold: true, color: '#0c447c' },
        brandSub: { fontSize: 8, color: '#64748b', bold: true },
        dateText: { fontSize: 9, color: '#94a3b8' },
        reportTitle: { fontSize: 16, bold: true, color: '#0f172a', letterSpacing: 0.5 },
        filterSummary: { margin: [0, 10, 0, 25], padding: 12, background: '#f8fafc', fontSize: 9, color: '#475569' },
        tableHeader: { fontSize: 8, bold: true, color: '#0c447c', fillColor: '#eff6ff', margin: [0, 4, 0, 4] },
        tableCell: { fontSize: 9, color: '#334155' },
        tableCellName: { fontSize: 9, bold: true, color: '#0f172a' },
        tableCellSmall: { fontSize: 8, color: '#64748b' },
        footerText: { fontSize: 10, color: '#1e293b', bold: true }
      },
      defaultStyle: { font: 'Roboto' }
    };

    const pdfDoc = printer.createPdfKitDocument(docDefinition);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=report.pdf');
    pdfDoc.pipe(res);
    pdfDoc.end();

  } catch (error: any) {
    console.error("PDF_REPORT_GEN_ERROR:", error);
    if (!res.headersSent) {
      res.status(500).json({ message: "Internal server error during report generation", error: error.message });
    }
  }
};