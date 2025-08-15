import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle, HeadingLevel } from "docx";

interface ComplaintData {
  complaint_number: string;
  customer_name: string;
  product_category: string;
  issue_description: string;
  defect_type: string;
  complaint_date: string;
  status: string;
  severity: string;
  assigned_to?: string;
  created_at: string;
  resolution_notes?: string;
  // Additional fields that may be available
  complaint_reported_by?: string;
  branch_name?: string;
  date_of_mounting?: string;
  m_order_number?: string;
  product?: string;
  type_of_card?: string;
  product_type?: string;
  production_rate?: string;
  type_of_mixing?: string;
  yarn_count?: string;
  silver_hank?: string;
  complaint_image?: string;
}

// Helper function to check if a field has meaningful content
const hasContent = (value: string | undefined | null): boolean => {
  return value != null && value.toString().trim() !== '';
};

// Helper function to create a field paragraph only if it has content
const createFieldParagraph = (label: string, value: string | undefined | null, spacing = 200): Paragraph | null => {
  if (!hasContent(value)) return null;
  
  return new Paragraph({
    children: [
      new TextRun({ text: `${label}: `, bold: true }),
      new TextRun({ text: value!.toString() }),
    ],
    spacing: { after: spacing },
  });
};

// Helper function to create numbered field paragraph only if it has content
const createNumberedFieldParagraph = (number: string, label: string, value: string | undefined | null, spacing = 200): Paragraph | null => {
  if (!hasContent(value)) return null;
  
  return new Paragraph({
    children: [
      new TextRun({ text: `${number}) ${label}: `, bold: true }),
      new TextRun({ text: value!.toString() }),
    ],
    spacing: { after: spacing },
  });
};

export const generateComplaintInvestigationReport = async (complaintData: ComplaintData) => {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          // Header section with document details
          new Table({
            width: {
              size: 100,
              type: WidthType.PERCENTAGE,
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    children: [new Paragraph({ text: "Cross Ref – BOM/05", style: "small" })],
                    width: { size: 25, type: WidthType.PERCENTAGE },
                  }),
                  new TableCell({
                    children: [new Paragraph({ text: "Rev No – 04", style: "small" })],
                    width: { size: 25, type: WidthType.PERCENTAGE },
                  }),
                  new TableCell({
                    children: [new Paragraph({ text: "Doc No – BOM F02", style: "small" })],
                    width: { size: 25, type: WidthType.PERCENTAGE },
                  }),
                  new TableCell({
                    children: [new Paragraph({ text: "PAGE NO. 1 OF 1", style: "small" })],
                    width: { size: 25, type: WidthType.PERCENTAGE },
                  }),
                ],
              }),
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 },
              insideHorizontal: { style: BorderStyle.SINGLE, size: 1 },
              insideVertical: { style: BorderStyle.SINGLE, size: 1 },
            },
          }),

          // Company Header
          new Paragraph({
            children: [
              new TextRun({
                text: "THE INDIAN CARD CLOTHING CO. LTD.",
                bold: true,
                size: 24,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          }),

          // Title
          new Paragraph({
            children: [
              new TextRun({
                text: "Complaint Investigation Report",
                bold: true,
                size: 20,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),

          // Mills and No. section
          new Paragraph({
            children: [
              new TextRun({ text: "MILLS: ", bold: true }),
              new TextRun({ text: `M/S ${complaintData.customer_name}` }),
              new TextRun({ text: `\t\t\t\t\t\tNO. : ${complaintData.complaint_number}` }),
            ],
            spacing: { after: 200 },
          }),

          // Date section
          new Paragraph({
            children: [
              new TextRun({ text: `Date: ${new Date(complaintData.complaint_date).toLocaleDateString('en-GB')}` }),
            ],
            spacing: { after: 400 },
          }),

          // All 16 fields in exact order as specified
          new Paragraph({
            children: [
              new TextRun({ text: "1) CIR Number :- ", bold: true }),
              new TextRun({ text: complaintData.complaint_number || "" }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "2) Product category :- ", bold: true }),
              new TextRun({ text: complaintData.product_category || "" }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "3) Mill Name :- ", bold: true }),
              new TextRun({ text: complaintData.customer_name || "" }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "4) Complaint reported by :- ", bold: true }),
              new TextRun({ text: complaintData.complaint_reported_by || "" }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "5) Type of complaint :- ", bold: true }),
              new TextRun({ text: complaintData.defect_type || "" }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "6) Branch Name :- ", bold: true }),
              new TextRun({ text: complaintData.branch_name || "" }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "7) Date of mounting :- ", bold: true }),
              new TextRun({ text: complaintData.date_of_mounting || "" }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "8) Date of problem occurred :- ", bold: true }),
              new TextRun({ text: complaintData.complaint_date ? new Date(complaintData.complaint_date).toLocaleDateString('en-GB') : "" }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "9) M-order Number :- ", bold: true }),
              new TextRun({ text: complaintData.m_order_number || "" }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "10) Product :- ", bold: true }),
              new TextRun({ text: complaintData.product || "" }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "11) Type of card :- ", bold: true }),
              new TextRun({ text: complaintData.type_of_card || "" }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "12) Product type :- ", bold: true }),
              new TextRun({ text: complaintData.product_type || "" }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "13) Production rate :- ", bold: true }),
              new TextRun({ text: complaintData.production_rate || "" }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "14) Type of Mixing :- ", bold: true }),
              new TextRun({ text: complaintData.type_of_mixing || "" }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "    A) Yarn Count :- ", bold: true }),
              new TextRun({ text: complaintData.yarn_count || "" }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "    B) Silver Hank :- ", bold: true }),
              new TextRun({ text: complaintData.silver_hank || "" }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "15) Investigating Official's observations :- ", bold: true }),
              new TextRun({ text: complaintData.resolution_notes || "" }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "16) Upload complaint image :- ", bold: true }),
              new TextRun({ text: complaintData.complaint_image || "" }),
            ],
            spacing: { after: 200 },
          }),

          // Signature section
          new Paragraph({
            children: [
              new TextRun({ text: "" }),
            ],
            spacing: { after: 400 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "(Signature of Investigating Official)" }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "Note: This report contains original complaint data only" }),
            ],
            spacing: { after: 200 },
          }),
        ],
      },
    ],
  });

  return await Packer.toBlob(doc);
};