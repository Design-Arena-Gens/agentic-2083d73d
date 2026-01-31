import { NextRequest, NextResponse } from 'next/server';
import * as XLSX from 'xlsx';

export async function POST(request: NextRequest) {
  try {
    const { contacts } = await request.json();

    const data = contacts.map((c: any, idx: number) => ({
      '#': idx + 1,
      'Name': c.name,
      'Phone': c.phone,
      'Status': c.status,
      'Remark': c.remark
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Results');

    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="calling_results.xlsx"'
      }
    });
  } catch (error) {
    console.error('Error creating download:', error);
    return NextResponse.json({ error: 'Error creating download' }, { status: 500 });
  }
}
