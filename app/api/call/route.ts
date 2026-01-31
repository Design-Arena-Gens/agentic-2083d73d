import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { phone, name } = await request.json();

    await new Promise(resolve => setTimeout(resolve, 1000));

    const remarks = [
      'Answered - Interested in the offer',
      'Answered - Not interested',
      'No answer - Left voicemail',
      'No answer - Mailbox full',
      'Busy - Will call back later',
      'Call completed successfully',
      'Answered - Requested callback',
      'Number not in service',
    ];

    const isSuccess = Math.random() > 0.15;
    const remark = remarks[Math.floor(Math.random() * remarks.length)];

    return NextResponse.json({
      success: isSuccess,
      remark: remark,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error making call:', error);
    return NextResponse.json({
      success: false,
      remark: 'Error occurred during call'
    }, { status: 500 });
  }
}
